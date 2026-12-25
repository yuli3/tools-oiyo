// 아이 첫해 한 장 (2026-12-26). 계산: lib/kr-baby-first-year-2026.ts (출산휴가·배우자 휴가·육아휴직·부모급여·연말정산 엔진을 이어 씀).
// 출생일과 부모 월급을 한 번 넣으면 첫 12달 받는 돈과 놓치면 안 되는 날짜를 한 장으로 보여 줘요. 입력값은 서버로 보내지 않아요.
import { useState, type CSSProperties } from "react";
import { babyFirstYear, BABY_FLOW_AS_OF, type BabyEvent, type MonthRow, type Region } from "../../../lib/kr-baby-first-year-2026";
import type { BirthKind } from "../../../lib/kr-welfare-2026";
import MoneyField from "../viz/MoneyField";
import NumberField from "../payroll/NumberField";
import ModeToggle from "../viz/ModeToggle";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { track } from "../viz/track";

const TOOL_ID = "baby-first-year-flow";
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const field = "mt-1 min-h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base";
const WD = ["일", "월", "화", "수", "목", "금", "토"];
const fmt = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일 (${WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]})`;
};
const SEG = [
  { key: "gov", label: "부모급여·아동수당", cls: "bg-primary" },
  { key: "maternity", label: "출산휴가 급여", cls: "bg-warning" },
  { key: "spouseLeave", label: "배우자 출산휴가", cls: "bg-destructive/70" },
  { key: "momLeave", label: "엄마 육아휴직", cls: "bg-foreground/70" },
  { key: "dadLeave", label: "아빠 육아휴직", cls: "bg-primary/45" },
] as const;
const segValue = (r: MonthRow, k: (typeof SEG)[number]["key"]) => (k === "gov" ? r.parentPay + r.childAllowance : r[k]);

function MonthBars({ rows }: { rows: MonthRow[] }) {
  const max = Math.max(1, ...rows.map((r) => r.total));
  return (
    <figure className="mt-4">
      <div className="flex h-36 items-end gap-1" role="img" aria-label={rows.map((r) => `${r.index}개월 ${won(r.total)}`).join(", ")}>
        {rows.map((r) => (
          <div key={r.ym} className="flex h-full min-w-0 flex-1 flex-col-reverse">
            {SEG.map((s) => { const v = segValue(r, s.key); return v > 0 && <span key={s.key} className={`h-(--seg-h) w-full ${s.cls}`} style={{ "--seg-h": `${(v / max) * 100}%` } as CSSProperties} />; })}
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-1 text-center text-xs text-muted-foreground" aria-hidden="true">
        {rows.map((r) => <span key={r.ym} className="min-w-0 flex-1">{Number(r.ym.slice(5))}</span>)}
      </div>
      <figcaption className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {SEG.map((s) => <span key={s.key} className="inline-flex items-center gap-1"><span aria-hidden="true" className={`size-2.5 rounded-sm ${s.cls}`} />{s.label}</span>)}
      </figcaption>
    </figure>
  );
}

function icsFile(events: BabyEvent[]) {
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const d = (s: string) => s.replaceAll("-", "");
  const next = (s: string) => new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10) + 1)).toISOString().slice(0, 10);
  const body = events.map((e) => ["BEGIN:VEVENT", `UID:${d(e.date)}-${e.id}@tools.oiyo.net`, `DTSTAMP:${d(BABY_FLOW_AS_OF)}T000000Z`, `DTSTART;VALUE=DATE:${d(e.date)}`, `DTEND;VALUE=DATE:${d(next(e.date))}`, `SUMMARY:${esc(e.label)}`, `DESCRIPTION:${esc(e.law || "아이 첫해 한 장")}`, "END:VEVENT"].join("\r\n"));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//OIYO//baby-first-year//KO", "CALSCALE:GREGORIAN", ...body, "END:VCALENDAR"].join("\r\n");
}

export default function BabyFirstYear() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const expert = mode === "expert";
  const [birth, setBirth] = useState("2027-03-15");
  const [order, setOrder] = useState<1 | 2 | 3>(1);
  const [kind, setKind] = useState<BirthKind>("single");
  const [momInsured, setMomInsured] = useState(true);
  const [momWage, setMomWage] = useState(3_000_000);
  const [momFirm, setMomFirm] = useState(true);
  const [momLeave, setMomLeave] = useState(12);
  const [dadInsured, setDadInsured] = useState(true);
  const [dadWage, setDadWage] = useState(3_500_000);
  const [dadFirm, setDadFirm] = useState(true);
  const [dadLeave, setDadLeave] = useState(0);
  const [dadStart, setDadStart] = useState(3);
  const [spouseLeave, setSpouseLeave] = useState(true);
  const [daycare, setDaycare] = useState(0);
  const [region, setRegion] = useState<Region>("capital");
  const [preferred, setPreferred] = useState(false);
  const [taxSalary, setTaxSalary] = useState(42_000_000);
  const [taxPersons, setTaxPersons] = useState(1);
  const touch = () => track("tool_calculate", { tool_id: TOOL_ID }, true);
  const check = (label: string, v: boolean, set: (b: boolean) => void) => (
    <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v} onChange={(e) => { set(e.target.checked); touch(); }} />{label}</label>
  );

  let r: ReturnType<typeof babyFirstYear> | null = null;
  let err = "";
  try {
    r = babyFirstYear({
      birthDate: birth, birthOrder: order, kind,
      mom: { insured: momInsured, monthlyWage: momWage, priorityFirm: momFirm, leaveMonths: momLeave },
      dad: { insured: dadInsured, monthlyWage: dadWage, priorityFirm: dadFirm, leaveMonths: dadLeave, leaveStartMonth: dadStart, spouseLeave: dadInsured && spouseLeave },
      daycareFromMonth: daycare || undefined, region, preferredRegion: preferred, taxSalary, taxPersons,
    });
  } catch {
    err = "2025~2028년 안의 있는 날짜를 넣어 주세요.";
  }
  const download = () => {
    if (!r) return;
    const url = URL.createObjectURL(new Blob([icsFile(r.events)], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `아이-첫해-${birth}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    track("tool_export", { tool_id: TOOL_ID, format: "ics" }, true);
  };

  return (
    <div className="space-y-4">
      <ModeToggle mode={mode} onChange={setMode} />
      <section className="space-y-3 rounded-md border border-border bg-card px-4 py-4" aria-labelledby="bf-in">
        <h2 id="bf-in" className="text-base font-semibold">한 번만 넣어요</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">출생일 (또는 출산 예정일)
            <input type="date" className={field} value={birth} min="2025-01-01" max="2028-12-31" onChange={(e) => { setBirth(e.target.value); touch(); }} />
          </label>
          <label className="block text-sm">몇째인가요
            <select className={field} value={order} onChange={(e) => { setOrder(Number(e.target.value) as 1 | 2 | 3); touch(); }}>
              <option value={1}>첫째</option>
              <option value={2}>둘째</option>
              <option value={3}>셋째 이상</option>
            </select>
          </label>
          <MoneyField label="엄마 월급 (통상임금)" value={momWage} onChange={(v) => { setMomWage(v); touch(); }} quick={[100_000, 500_000]} />
          <NumberField label="엄마 육아휴직 (출산휴가 다음 날부터)" value={momLeave} onChange={(v) => { setMomLeave(v); touch(); }} suffix="개월" min={0} />
          <MoneyField label="아빠 월급 (통상임금)" value={dadWage} onChange={(v) => { setDadWage(v); touch(); }} quick={[100_000, 500_000]} />
          <NumberField label="아빠 육아휴직" value={dadLeave} onChange={(v) => { setDadLeave(v); touch(); }} suffix="개월" min={0} />
        </div>
        {check("엄마가 고용보험에 든 직장인이에요 (180일 이상)", momInsured, setMomInsured)}
        {check("아빠가 고용보험에 든 직장인이에요 (180일 이상)", dadInsured, setDadInsured)}
        {dadInsured && check("아빠가 배우자 출산휴가 20일을 써요", spouseLeave, setSpouseLeave)}
        {expert && (
          <div className="space-y-3 border-t border-border pt-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">출산 형태
                <select className={field} value={kind} onChange={(e) => { setKind(e.target.value as BirthKind); touch(); }}>
                  <option value="single">한 명 (90일)</option>
                  <option value="premature">미숙아 (100일)</option>
                  <option value="multiple">쌍둥이 이상 (120일)</option>
                </select>
              </label>
              <NumberField label="아빠 육아휴직 시작 (아이 몇 개월째)" value={dadStart} onChange={(v) => { setDadStart(v); touch(); }} suffix="개월째" min={0} />
              <NumberField label="0세 어린이집 시작 (0이면 집에서)" value={daycare} onChange={(v) => { setDaycare(v); touch(); }} suffix="개월째" min={0} />
              <label className="block text-sm">사는 곳 (아동수당 추가분)
                <select className={field} value={region} onChange={(e) => { setRegion(e.target.value as Region); touch(); }}>
                  <option value="capital">수도권</option>
                  <option value="nonCapital">비수도권 (+5천 원)</option>
                  <option value="depopulation">인구감소지역 (+1만 원)</option>
                  <option value="depopulationSpecial">장관 고시 인구감소지역 (+2만 원)</option>
                </select>
              </label>
              <MoneyField label="아이를 연말정산에 올릴 부모 연봉" value={taxSalary} onChange={(v) => { setTaxSalary(v); touch(); }} />
              <NumberField label="그 부모의 지금 공제 인원 (본인 포함)" value={taxPersons} onChange={(v) => { setTaxPersons(v); touch(); }} suffix="명" min={1} />
            </div>
            {check("엄마 회사가 중소기업(우선지원대상기업)이에요", momFirm, setMomFirm)}
            {check("아빠 회사가 중소기업(우선지원대상기업)이에요", dadFirm, setDadFirm)}
            {birth >= "2027" && check("아이맞이지원금 우대지역에 살아요 (예정, +500만 원)", preferred, setPreferred)}
          </div>
        )}
      </section>

      {err && <p className="text-sm text-destructive" role="alert">{err}</p>}
      {r && (
        <section className="rounded-md border border-border bg-muted px-4 py-4" aria-live="polite" aria-labelledby="bf-out">
          <h2 id="bf-out" className="text-base font-semibold">첫 12달을 이어서 계산했어요</h2>
          <p className="mt-2 text-xl font-bold">첫해 받는 돈 약 {won(r.firstYearTotal)} <span className="text-sm font-normal text-muted-foreground">(추정)</span></p>
          <p className="text-sm text-muted-foreground">이 중 회사가 주는 몫 {won(r.fromEmployer)} · 출산 전 출산휴가 급여 {won(r.beforeBirth)} 포함</p>
          <MonthBars rows={r.rows} />

          {r.welcome && (
            <p className="mt-3 rounded-md bg-warning/15 px-3 py-2 text-sm ring-1 ring-warning/40">
              2027년생이라 아이맞이지원금 <span className="font-semibold">{won(r.welcome.amount)}</span>(예정)이 생길 수 있어요. 위 합계에는 넣지 않았어요. {r.welcome.note}
            </p>
          )}

          <h3 className="mt-4 font-semibold">무엇이 얼마나</h3>
          <dl className="mt-1 space-y-1 text-sm">
            <div className="flex justify-between gap-3"><dt>부모급여 (0세 월 100만 원)</dt><dd className="shrink-0 text-right tabular-nums">{won(r.cash.parentPay)}</dd></div>
            <div className="flex justify-between gap-3"><dt>아동수당 (월 10만 원{region !== "capital" && " + 지역 추가"})</dt><dd className="shrink-0 text-right tabular-nums">{won(r.cash.childAllowance)}</dd></div>
            <div className="flex justify-between gap-3"><dt>첫만남이용권 (바우처, 2년 안에 사용)</dt><dd className="shrink-0 text-right tabular-nums">{won(r.cash.firstMeeting)}</dd></div>
            <div className="flex justify-between gap-3"><dt>{r.uninsuredBirth ? "고용보험 미적용자 출산급여" : "출산전후휴가 급여"}</dt><dd className="shrink-0 text-right tabular-nums">{won(r.cash.maternity)}</dd></div>
            {r.spouse && <><div className="flex justify-between gap-3"><dt>배우자 출산휴가 20일</dt><dd className="shrink-0 text-right tabular-nums">{won(r.cash.spouseLeave)}</dd></div></>}
            {(r.leave.mom || r.leave.dad) && <><div className="flex justify-between gap-3"><dt>육아휴직 급여 (첫 12달 안{r.leave.sixPlusSix && ", 6+6"})</dt><dd className="shrink-0 text-right tabular-nums">{won(r.cash.leave)}</dd></div></>}
            {r.tax && <><div className="flex justify-between gap-3"><dt>연말정산 ({r.tax.year}년분{r.tax.birthCreditGone ? ", 기본공제만" : ", 기본공제 + 출산공제"})</dt><dd className="shrink-0 text-right tabular-nums">{won(r.cash.tax)}</dd></div></>}
            {r.cash.daycareVoucher > 0 && <><div className="flex justify-between gap-3"><dt className="text-muted-foreground">어린이집 보육료 (합계 밖, 어린이집으로 감)</dt><dd className="shrink-0 text-right tabular-nums text-muted-foreground">{won(r.cash.daycareVoucher)}</dd></div></>}
          </dl>
          {expert && (
            <div className="mt-2 space-y-0.5 text-xs text-muted-foreground">
              {r.maternity && <p>출산휴가 {r.maternity.start} ~ {r.maternity.end}: 처음 {r.maternity.employerDays}일은 통상임금(하루 {won(r.maternity.dailyWage)}), 그 뒤 하루 {won(r.maternity.insuredDaily)}. 보험 {won(r.maternity.insurance)}, 회사 {won(r.maternity.employerPay)}.</p>}
              {r.leave.mom && <p>엄마 육아휴직 {r.leave.mom.start}부터 {r.leave.mom.months}개월, 전체 {won(r.leave.mom.total)} (첫 12달 안 {won(r.leave.mom.inYear)}).</p>}
              {r.leave.dad && <p>아빠 육아휴직 {r.leave.dad.start}부터 {r.leave.dad.months}개월, 전체 {won(r.leave.dad.total)} (첫 12달 안 {won(r.leave.dad.inYear)}).</p>}
              {r.tax && <p>아이 기본공제로 {won(r.tax.personal)}{!r.tax.birthCreditGone && `, 출산 세액공제로 ${won(r.tax.birthCredit)}`} 세금이 줄어요(지방소득세 포함, 낸 세금 안에서만).</p>}
            </div>
          )}
          {r.tips.length > 0 && <ul className="mt-3 space-y-1 text-sm">{r.tips.map((t) => <li key={t.id} className="rounded-md bg-background px-3 py-2">{t.text}</li>)}</ul>}

          <h3 className="mt-4 font-semibold">날짜 순서</h3>
          <ol className="mt-1 space-y-1.5 text-sm">
            {r.events.map((e) => (
              <li key={e.id + e.date} className="flex gap-2">
                <span aria-hidden="true" className={`mt-1.5 size-2.5 shrink-0 rounded-full ${e.deadline ? "bg-warning" : e.id === "birth" ? "bg-primary" : "bg-muted-foreground"}`} />
                <span><span className="font-medium tabular-nums">{fmt(e.date)}</span>{e.deadline && <span className="ml-1 text-xs font-medium">마감</span>} {e.label}{expert && e.law && <span className="text-xs text-muted-foreground"> ({e.law})</span>}</span>
              </li>
            ))}
          </ol>
          <button type="button" onClick={download} className="mt-4 min-h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">내 달력에 넣기 (.ics)</button>

          <p className="mt-3 text-sm">공식 창구: <a className="underline underline-offset-4" href="https://www.bokjiro.go.kr/" target="_blank" rel="noopener">복지로(부모급여·아동수당·첫만남)</a> · <a className="underline underline-offset-4" href="https://www.gov.kr/" target="_blank" rel="noopener">정부24(출생신고·행복출산 원스톱)</a> · <a className="underline underline-offset-4" href="https://www.work24.go.kr/" target="_blank" rel="noopener">고용24(출산휴가·육아휴직 급여)</a> · <a className="underline underline-offset-4" href="https://www.hometax.go.kr/" target="_blank" rel="noopener">홈택스(연말정산)</a> · 보건복지상담센터 129 · 고용노동부 고객상담센터 1350</p>
          <p className="mt-2 text-sm">계산기 하나씩: <a className="underline underline-offset-4" href="/ko/maternity-leave-pay-calculator/">출산휴가 급여</a> · <a className="underline underline-offset-4" href="/ko/parental-leave-calculator/">육아휴직 6+6</a> · <a className="underline underline-offset-4" href="/ko/childcare-service-fee-calculator/">아이돌봄</a> · <a className="underline underline-offset-4" href="/ko/policy-housing-loan-eligibility-checker/">신생아 특례대출</a></p>
          {expert && <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">{r.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>}
        </section>
      )}
      <p className="text-xs leading-5 text-muted-foreground">일반 정보예요. 급여는 고용센터, 부모급여·아동수당은 주민센터 심사로 정해져요. 기준일 {BABY_FLOW_AS_OF}. 입력값은 서버로 보내지 않아요.</p>
    </div>
  );
}
