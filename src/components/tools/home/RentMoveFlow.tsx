// 월세 이사 한 장: 한 번 넣은 보증금·월세·연봉이 중개보수 → 월세 세액공제 → 청년월세 지원으로 이어져요.
// 계산: lib/kr-rent-move-flow-2026.ts (기존 엔진만 씀). 입력값은 서버로 보내지 않아요.
import { useEffect, useState, type CSSProperties } from "react";
import { localIsoDate } from "../../../lib/local-date";
import { rentMoveFlow, RENT_MOVE_AS_OF, type StepState } from "../../../lib/kr-rent-move-flow-2026";
import MoneyField from "../viz/MoneyField";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";
import ModeToggle from "../viz/ModeToggle";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";

const TOOL_ID = "monthly-rent-move-flow";
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const BADGE: Record<StepState, { text: string; cls: string }> = {
  ok: { text: "받아요", cls: "bg-primary/10 text-primary" },
  check: { text: "확인 필요", cls: "bg-warning/15 text-foreground ring-1 ring-warning/40" },
  no: { text: "해당 없음", cls: "bg-muted text-muted-foreground" },
};
const Badge = ({ s }: { s: StepState }) => <span className={`ml-2 rounded px-1.5 py-0.5 text-xs font-medium ${BADGE[s].cls}`}>{BADGE[s].text}</span>;

/** 첫 1년 돈 흐름을 막대 하나로: 중개보수 + 내가 내는 월세 + 돌려받거나 지원받는 몫 = 월세 그대로 낼 때 */
function YearBar({ oneTime, paid, saved }: { oneTime: number; paid: number; saved: number }) {
  const total = Math.max(1, oneTime + paid + saved);
  const seg = [
    { label: "중개보수", v: oneTime, cls: "bg-warning" },
    { label: "내가 내는 월세", v: paid, cls: "bg-primary" },
    { label: "지원·공제로 줄어드는 몫", v: saved, cls: "bg-primary/25" },
  ];
  return (
    <figure className="mt-3">
      <div className="flex h-4 w-full overflow-hidden rounded" role="img" aria-label={seg.map((x) => `${x.label} ${won(x.v)}`).join(", ")}>
        {seg.map((x) => x.v > 0 && <span key={x.label} className={`w-(--bar-w) ${x.cls}`} style={{ "--bar-w": `${(x.v / total) * 100}%` } as CSSProperties} />)}
      </div>
      <figcaption className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {seg.map((x) => <span key={x.label} className="inline-flex items-center gap-1"><span aria-hidden="true" className={`size-2.5 rounded-sm ${x.cls}`} />{x.label} {won(x.v)}</span>)}
      </figcaption>
    </figure>
  );
}

export default function RentMoveFlow() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const expert = mode === "expert";
  const [deposit, setDeposit] = useState(10_000_000);
  const [rent, setRent] = useState(500_000);
  const [salary, setSalary] = useState(30_000_000);
  const [age, setAge] = useState(28);
  const [eligible, setEligible] = useState(false);
  const [apart, setApart] = useState(true);
  const [assets, setAssets] = useState(5_000_000);
  const [knowParent, setKnowParent] = useState(false);
  const [parentIncome, setParentIncome] = useState(4_000_000);
  const [parentAssets, setParentAssets] = useState(200_000_000);
  // 빌드한 해와 보는 해가 다를 수 있어 화면이 뜬 뒤에 올해로 맞춰요(2027년에 낸 월세부터 한도 1,400만 원).
  const [year, setYear] = useState(2026);
  useEffect(() => setYear(Math.max(2026, Number(localIsoDate().slice(0, 4)))), []);
  const r = rentMoveFlow({
    year,
    deposit, monthlyRent: rent, salary, age, rentCreditEligible: eligible, livesApart: apart, youthAssets: assets,
    parentIncome: knowParent ? parentIncome : undefined, parentAssets: knowParent ? parentAssets : undefined,
  });
  const touch = () => track("tool_calculate", { tool_id: TOOL_ID }, true);
  const check = (label: string, v: boolean, set: (b: boolean) => void) => (
    <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v} onChange={(e) => { set(e.target.checked); touch(); }} />{label}</label>
  );

  return (
    <div className="space-y-4">
      <ModeToggle mode={mode} onChange={setMode} />
      <section className="space-y-3 rounded-md border border-border bg-card px-4 py-4" aria-labelledby="rm-in">
        <h2 id="rm-in" className="text-base font-semibold">한 번만 넣어요</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <MoneyField label="보증금" value={deposit} onChange={(v) => { setDeposit(v); touch(); }} quick={[5_000_000, 10_000_000]} />
          <MoneyField label="월세" value={rent} onChange={(v) => { setRent(v); touch(); }} quick={[50_000, 100_000]} />
          <MoneyField label="연봉(세전)" value={salary} onChange={(v) => { setSalary(v); touch(); }} quick={[1_000_000, 5_000_000]} />
          <NumberField label="만 나이" value={age} onChange={(v) => { setAge(v); touch(); }} suffix="세" min={15} />
        </div>
        {check("무주택 세대주이고, 집이 85㎡ 이하이거나 기준시가 4억 원 이하예요 (월세 세액공제 요건)", eligible, setEligible)}
        {age <= 34 && (
          <div className="space-y-3 border-t border-border pt-3">
            <p className="text-sm font-medium">청년월세 지원 확인 (만 19~34세)</p>
            {check("부모와 따로 살고 내 집이 없어요", apart, setApart)}
            <MoneyField label="내 재산(예금·차·보증금 포함)" value={assets} onChange={(v) => { setAssets(v); touch(); }} />
            {age < 30 && check("부모님 월 소득과 재산을 알아요", knowParent, setKnowParent)}
            {age < 30 && knowParent && (
              <div className="grid gap-3 sm:grid-cols-2">
                <MoneyField label="부모님 가구 월 소득" value={parentIncome} onChange={setParentIncome} />
                <MoneyField label="부모님 가구 재산" value={parentAssets} onChange={setParentAssets} />
              </div>
            )}
          </div>
        )}
      </section>

      <section className="rounded-md border border-border bg-muted px-4 py-4" aria-live="polite" aria-labelledby="rm-out">
        <h2 id="rm-out" className="text-base font-semibold">이어서 계산했어요</h2>
        <p className="mt-2 text-xl font-bold">첫 1년 실제 부담 약 {won(r.firstYearNet)} <span className="text-sm font-normal text-muted-foreground">(추정)</span></p>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
          <div><dt className="text-muted-foreground">이사할 때 한 번</dt><dd className="font-semibold tabular-nums">{won(r.oneTime)}</dd></div>
          <div><dt className="text-muted-foreground">매달 실제</dt><dd className="font-semibold tabular-nums">{won(r.monthlyNet)}</dd></div>
          <div><dt className="text-muted-foreground">월세 그대로</dt><dd className="tabular-nums text-muted-foreground">{won(rent)}</dd></div>
        </dl>
        <YearBar oneTime={r.oneTime} paid={r.monthlyNet * 12} saved={Math.max(0, rent * 12 - r.monthlyNet * 12)} />
        <ol className="mt-4 space-y-3 text-sm">
          <li>
            <p className="font-semibold">1 중개보수 상한</p>
            {!expert && <p>부가세 포함 최대 {won(r.brokerage.total)} (협의로 더 낮출 수 있어요)</p>}
            {expert && <p>보증금 {won(deposit)} + 월세 {won(rent)} → 거래금액 {won(r.base)} × {(r.brokerage.rate * 100).toFixed(1)}%{r.brokerage.cap ? ` (한도 ${won(r.brokerage.cap)})` : ""} = {won(r.brokerage.fee)}, 부가세 포함 {won(r.brokerage.total)}</p>}
            <a className="inline-block py-1 text-primary underline underline-offset-4" href="/ko/brokerage-calculator/">중개보수 자세히</a>
          </li>
          <li>
            <p className="font-semibold">2 월세 세액공제<Badge s={r.rentCredit.state} /></p>
            {r.rentCredit.state === "no" ? <p>연봉 8천만 원을 넘으면 받을 수 없어요.</p> : (
              <>
                <p>실제로 줄어드는 세금 1년 <span className="font-semibold tabular-nums">{won(r.rentCredit.actual)}</span>{r.rentCredit.state === "check" && " — 위 요건 칸을 확인하면 합계에 넣어요."}</p>
                {expert && <p className="text-xs text-muted-foreground">계산식으로는 월세 {won(r.rentCredit.rentBase)} × 12 × {(r.rentCredit.rate * 100).toFixed(0)}% (지방세 포함) = {won(r.rentCredit.potential)}이지만, {r.rentCredit.limitedByTax ? `이 연봉이면 1년 세금이 약 ${won(r.rentCredit.taxBefore)}이라 그보다 많이 돌려받지 못하고, 월세 공제를 받으면 표준세액공제 13만 원이 빠져요.` : "낸 세금 안이라 거의 그대로 받아요(표준세액공제 13만 원 대신)."}{r.rentCredit.rentBase < rent && " 청년월세 지원금만큼은 뺀 월세로 계산했어요."} 1인 가구·4대보험만 넣은 어림이에요.</p>}
              </>
            )}
            <a className="inline-block py-1 text-primary underline underline-offset-4" href="/ko/monthly-rent-tax-credit-calculator/">월세 세액공제 자세히</a>
          </li>
          <li>
            <p className="font-semibold">3 청년월세 지원<Badge s={r.youth.state} /></p>
            <p>{r.youth.state === "no" ? `해당하지 않아요${r.youth.failed.length ? `: ${r.youth.checks.filter((c) => !c.ok).map((c) => c.label).slice(0, 2).join(", ")}` : ""}.` : `월 ${won(r.youth.monthly)} × 최대 ${r.youth.months}개월 = ${won(r.youth.total)}`}{r.youth.state === "check" && " — 부모님 소득·재산을 넣으면 판단해요."}</p>
            <a className="inline-block py-1 text-primary underline underline-offset-4" href="/ko/youth-monthly-rent-support-checker/">청년월세 지원 자세히</a>
          </li>
        </ol>
        <h3 className="mt-4 font-semibold">할 일과 기한</h3>
        <ul className="mt-1 space-y-1 text-sm">{r.deadlines.map((d) => <li key={d.what}><span className="font-medium">{d.when}</span>: {d.what} {expert && <span className="text-xs text-muted-foreground">({d.law})</span>}</li>)}</ul>
        <p className="mt-2 text-sm">공식 창구: <a className="underline underline-offset-4" href="https://rtms.molit.go.kr/" target="_blank" rel="noopener">부동산거래관리시스템(임대차 신고)</a> · <a className="underline underline-offset-4" href="https://www.gov.kr/" target="_blank" rel="noopener">정부24(전입신고)</a> · <a className="underline underline-offset-4" href="https://www.iros.go.kr/" target="_blank" rel="noopener">인터넷등기소(확정일자)</a> · <a className="underline underline-offset-4" href="https://www.bokjiro.go.kr/" target="_blank" rel="noopener">복지로(청년월세)</a> · <a className="underline underline-offset-4" href="https://www.hometax.go.kr/" target="_blank" rel="noopener">홈택스(월세 세액공제)</a></p>
        {expert && <p className="mt-2 text-xs text-muted-foreground">{r.report.reason}</p>}
      </section>
      <p className="text-xs leading-5 text-muted-foreground">일반 정보예요. 중개보수는 법정 상한이고 실제 금액은 협의해요. 청년월세는 지자체 심사로 정해져요. 기준일 {RENT_MOVE_AS_OF}. 입력값은 서버로 보내지 않아요.</p>
    </div>
  );
}
