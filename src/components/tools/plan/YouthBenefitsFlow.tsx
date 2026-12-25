// 청년 혜택 한 장 (2026-12-26). 계산: lib/kr-youth-benefits-flow-2026.ts (기존 연말정산·청년월세·청년미래적금 엔진을 이어 씀).
// 나이·연봉·월세를 한 번 넣으면 네 가지 혜택이 서로 얽히는 방식(같은 세금을 두 번 돌려받지 않음)까지 계산해요. 입력값은 서버로 보내지 않아요.
import { useState, type CSSProperties } from "react";
import { youthBenefitsFlow, YOUTH_FLOW_AS_OF, type FlowState } from "../../../lib/kr-youth-benefits-flow-2026";
import type { HouseholdBand, WorkKind } from "../../../lib/kr-youth-savings-2026";
import MoneyField from "../viz/MoneyField";
import NumberField from "../payroll/NumberField";
import ModeToggle from "../viz/ModeToggle";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { track } from "../viz/track";

const TOOL_ID = "youth-benefits-flow";
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const select = "mt-1 min-h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base";
const BADGE: Record<FlowState, { text: string; cls: string }> = {
  ok: { text: "받아요", cls: "bg-primary/10 text-primary" },
  check: { text: "확인 필요", cls: "bg-warning/15 text-foreground ring-1 ring-warning/40" },
  no: { text: "해당 없음", cls: "bg-muted text-muted-foreground ring-1 ring-border" },
};
const Badge = ({ s, text }: { s: FlowState; text?: string }) => <span className={`ml-2 rounded px-1.5 py-0.5 text-xs font-medium ${BADGE[s].cls}`}>{text ?? BADGE[s].text}</span>;
const SEG = [
  { key: "sme", label: "중소기업 감면", cls: "bg-primary" },
  { key: "rentCredit", label: "월세 세액공제", cls: "bg-primary/60" },
  { key: "rentSupport", label: "청년월세 지원", cls: "bg-warning" },
  { key: "savings", label: "적금 정부기여금", cls: "bg-foreground/70" },
] as const;

function YearBar({ yearly }: { yearly: Record<(typeof SEG)[number]["key"], number> }) {
  const total = Math.max(1, SEG.reduce((s, x) => s + yearly[x.key], 0));
  return (
    <figure className="mt-3">
      <div className="flex h-4 w-full overflow-hidden rounded bg-background" role="img" aria-label={SEG.map((x) => `${x.label} ${won(yearly[x.key])}`).join(", ")}>
        {SEG.map((x) => yearly[x.key] > 0 && <span key={x.key} className={`w-(--bar-w) ${x.cls}`} style={{ "--bar-w": `${(yearly[x.key] / total) * 100}%` } as CSSProperties} />)}
      </div>
      <figcaption className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {SEG.map((x) => <span key={x.key} className="inline-flex items-center gap-1"><span aria-hidden="true" className={`size-2.5 rounded-sm ${x.cls}`} />{x.label} {won(yearly[x.key])}</span>)}
      </figcaption>
    </figure>
  );
}

export default function YouthBenefitsFlow() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const expert = mode === "expert";
  const [age, setAge] = useState(27);
  const [salary, setSalary] = useState(30_000_000);
  const [sme, setSme] = useState(true);
  const [rent, setRent] = useState(500_000);
  const [deposit, setDeposit] = useState(10_000_000);
  const [eligible, setEligible] = useState(true);
  const [apart, setApart] = useState(true);
  const [assets, setAssets] = useState(5_000_000);
  const [knowParent, setKnowParent] = useState(false);
  const [parentIncome, setParentIncome] = useState(4_000_000);
  const [parentAssets, setParentAssets] = useState(200_000_000);
  const [saving, setSaving] = useState(500_000);
  const [work, setWork] = useState<WorkKind>("smeEmployee");
  const [household, setHousehold] = useState<HouseholdBand>("upTo150");
  const [year2027, setYear2027] = useState(false);
  const touch = () => track("tool_calculate", { tool_id: TOOL_ID }, true);
  const check = (label: string, v: boolean, set: (b: boolean) => void) => (
    <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v} onChange={(e) => { set(e.target.checked); touch(); }} />{label}</label>
  );

  let r: ReturnType<typeof youthBenefitsFlow> | null = null;
  try {
    r = youthBenefitsFlow({
      age, salary, smeYouth: sme, monthlyRent: rent, deposit, rentEligible: eligible, livesApart: apart, youthAssets: assets,
      parentIncome: knowParent ? parentIncome : undefined, parentAssets: knowParent ? parentAssets : undefined,
      savingsMonthly: saving, work, household, rentYear: year2027 ? 2027 : 2026,
    });
  } catch { r = null; }
  const fails = r ? r.rentSupport.checks.filter((c) => !c.ok && !(r!.rentSupport.parentPending && (c.id === "parentIncome" || c.id === "parentAssets"))).map((c) => c.label) : [];

  return (
    <div className="space-y-4">
      <ModeToggle mode={mode} onChange={setMode} />
      <section className="space-y-3 rounded-md border border-border bg-card px-4 py-4" aria-labelledby="yb-in">
        <h2 id="yb-in" className="text-base font-semibold">한 번만 넣어요</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField label="만 나이" value={age} onChange={(v) => { setAge(v); touch(); }} suffix="세" min={15} />
          <MoneyField label="연봉(세전)" value={salary} onChange={(v) => { setSalary(v); touch(); }} quick={[1_000_000, 5_000_000]} />
          <MoneyField label="월세" value={rent} onChange={(v) => { setRent(v); touch(); }} quick={[50_000, 100_000]} />
          <MoneyField label="청년미래적금에 매달 넣을 돈 (최대 50만 원)" value={saving} onChange={(v) => { setSaving(v); touch(); }} quick={[100_000, 500_000]} />
        </div>
        {check("중소기업에 다니고, 입사할 때 만 34세 이하였어요 (군 복무 기간은 최대 6년까지 빼고 셈, 소득세 90% 감면)", sme, setSme)}
        {check("무주택 세대주이고 집이 85㎡ 이하이거나 기준시가 4억 원 이하예요 (월세 세액공제)", eligible, setEligible)}
        {check("부모님과 따로 살고 내 집이 없어요 (청년월세 지원)", apart, setApart)}
        {expert && (
          <div className="space-y-3 border-t border-border pt-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <MoneyField label="월세 보증금" value={deposit} onChange={(v) => { setDeposit(v); touch(); }} />
              <MoneyField label="내 재산(예금·차·보증금 포함)" value={assets} onChange={(v) => { setAssets(v); touch(); }} />
              <label className="block text-sm">직장 (적금 우대형 판정)
                <select className={select} value={work} onChange={(e) => { setWork(e.target.value as WorkKind); touch(); }}>
                  <option value="smeEmployee">중소기업 재직</option>
                  <option value="smeNewHire">중소기업 입사 6개월 안</option>
                  <option value="otherEmployee">그 밖의 직장</option>
                </select>
              </label>
              <label className="block text-sm">가구소득 (기준중위소득)
                <select className={select} value={household} onChange={(e) => { setHousehold(e.target.value as HouseholdBand); touch(); }}>
                  <option value="upTo150">150% 이하</option>
                  <option value="upTo200">150~200%</option>
                  <option value="over200">200% 넘음</option>
                </select>
              </label>
            </div>
            {age < 30 && check("부모님 월 소득과 재산을 알아요 (만 30세 미만 청년월세 심사)", knowParent, setKnowParent)}
            {age < 30 && knowParent && (
              <div className="grid gap-3 sm:grid-cols-2">
                <MoneyField label="부모님 가구 월 소득" value={parentIncome} onChange={(v) => { setParentIncome(v); touch(); }} />
                <MoneyField label="부모님 가구 재산" value={parentAssets} onChange={(v) => { setParentAssets(v); touch(); }} />
              </div>
            )}
            {check("2027년에 내는 월세로 계산해요 (월세 공제 한도 1,400만 원)", year2027, setYear2027)}
          </div>
        )}
      </section>

      {r && (
        <section className="rounded-md border border-border bg-muted px-4 py-4" aria-live="polite" aria-labelledby="yb-out">
          <h2 id="yb-out" className="text-base font-semibold">이어서 계산했어요</h2>
          <p className="mt-2 text-xl font-bold">첫 1년 받는 혜택 약 {won(r.firstYear)} <span className="text-sm font-normal text-muted-foreground">(추정)</span></p>
          <p className="text-sm text-muted-foreground">받을 수 있는 기간 전체로는 약 {won(r.wholeTotal)} · 1년 세금 {won(r.taxBefore)}</p>
          <YearBar yearly={r.yearly} />
          {r.sme.on && r.rentCredit.lostToSme > 0 && (
            <p className="mt-3 rounded-md bg-warning/15 px-3 py-2 text-sm ring-1 ring-warning/40">
              계산기를 따로 쓰면 중소기업 감면 {won(r.sme.saving)}과 월세 공제 {won(r.rentCredit.alone)}를 둘 다 받을 것 같지만, 감면이 세금을 먼저 줄여서 월세 공제는 {won(r.rentCredit.actual)}만 남아요. 공제는 낸 세금을 넘지 못해요.
            </p>
          )}
          <ol className="mt-4 space-y-3 text-sm">
            <li>
              <p className="font-semibold">1 중소기업 취업 청년 소득세 감면<Badge s={r.sme.on ? "ok" : "no"} /></p>
              <p>{r.sme.on ? <>1년 세금이 <span className="font-semibold tabular-nums">{won(r.sme.saving)}</span> 줄어요 (90%, 연 200만 원 한도, 5년).</> : "중소기업 감면 대상이면 위 칸을 표시하세요."}</p>
              {expert && r.sme.on && <p className="text-xs text-muted-foreground">감면세액(국세) {won(r.sme.reductionNational)}, 근로소득세액공제가 감면 비율만큼 줄어 실제 차이는 지방세 포함 {won(r.sme.saving)}이에요.</p>}
              <a className="inline-block py-1 text-primary underline underline-offset-4" href="/ko/sme-youth-income-tax-reduction-calculator/">감면 자세히</a>
            </li>
            <li>
              <p className="font-semibold">2 월세 세액공제{r.rentCredit.state === "ok" && r.rentCredit.actual === 0 ? <Badge s="check" text={r.sme.on && r.rentCredit.alone > 0 ? "0원 (감면이 먼저 적용)" : "0원 (낼 세금 없음)"} /> : <Badge s={r.rentCredit.state} />}</p>
              <p>{r.rentCredit.state === "no" ? "월세가 없거나 연봉 8천만 원을 넘어요." : <>실제로 줄어드는 세금 <span className="font-semibold tabular-nums">{won(r.rentCredit.actual)}</span>{r.rentCredit.state === "check" && " — 요건 칸을 표시하면 합계에 넣어요."}</>}</p>
              {expert && r.rentCredit.state !== "no" && <p className="text-xs text-muted-foreground">공제 대상 월세 {won(r.rentCredit.rentBase)}(청년월세 지원 몫 뺌) × 12, {r.rentCredit.year}년분. 감면 없이 월세 공제만 받으면 {won(r.rentCredit.alone)}.</p>}
              <a className="inline-block py-1 text-primary underline underline-offset-4" href="/ko/monthly-rent-tax-credit-calculator/">월세 세액공제 자세히</a>
            </li>
            <li>
              <p className="font-semibold">3 청년월세 지원<Badge s={r.rentSupport.state} /></p>
              <p>{r.rentSupport.state === "no" ? `해당하지 않아요${fails.length ? `: ${fails.slice(0, 2).join(", ")}` : ""}.` : `월 ${won(r.rentSupport.monthly)} × 최대 ${r.rentSupport.months}개월`}{r.rentSupport.state === "check" && " — 부모님 소득·재산을 넣으면 판단해요(전문가 모드)."}</p>
              <a className="inline-block py-1 text-primary underline underline-offset-4" href="/ko/youth-monthly-rent-support-checker/">청년월세 지원 자세히</a>
            </li>
            <li>
              <p className="font-semibold">4 청년미래적금 정부기여금<Badge s={r.savings.state} /></p>
              <p>{r.savings.state === "ok" ? <>매달 {won(r.savings.monthlyContribution)}, 3년 {won(r.savings.contribution)} ({r.savings.kind === "preferred" ? "우대형 12%" : r.savings.kind === "general" ? "일반형 6%" : "비과세만"})</> : r.savings.reason}</p>
              {expert && r.savings.state === "ok" && <p className="text-xs text-muted-foreground">{r.savings.reason} 3년 만기 원금 {won(r.savings.monthly * 36)} + 이자 {won(r.savings.interest)} + 기여금 = {won(r.savings.total)}.</p>}
              <a className="inline-block py-1 text-primary underline underline-offset-4" href="/ko/youth-future-savings-calculator/">청년미래적금 자세히</a>
            </li>
          </ol>
          {r.steps.length > 0 && (
            <>
              <h3 className="mt-4 font-semibold">할 일</h3>
              <ul className="mt-1 space-y-1 text-sm">{r.steps.map((s) => <li key={s.id}><span className="font-medium">{s.when}</span>: {s.what}{expert && <span className="text-xs text-muted-foreground"> ({s.law})</span>}</li>)}</ul>
            </>
          )}
          <p className="mt-3 text-sm">공식 창구: <a className="underline underline-offset-4" href="https://www.hometax.go.kr/" target="_blank" rel="noopener">홈택스(감면 경정청구·연말정산)</a> · <a className="underline underline-offset-4" href="https://www.bokjiro.go.kr/" target="_blank" rel="noopener">복지로(청년월세)</a> · <a className="underline underline-offset-4" href="https://www.kinfa.or.kr/" target="_blank" rel="noopener">서민금융진흥원(청년미래적금)</a> · <a className="underline underline-offset-4" href="https://www.youthcenter.go.kr/" target="_blank" rel="noopener">온통청년(다른 청년 정책)</a></p>
          {expert && <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">{r.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>}
          <p className="mt-3 text-sm">더 보기: <a className="underline underline-offset-4" href="/ko/kkok-2027-youth/">꼭 챙기세요 2027 청년호</a></p>
        </section>
      )}
      <p className="text-xs leading-5 text-muted-foreground">일반 정보예요. 세금은 1인 가구 어림이고, 청년월세·청년미래적금은 기관 심사로 정해져요. 기준일 {YOUTH_FLOW_AS_OF}. 입력값은 서버로 보내지 않아요.</p>
    </div>
  );
}
