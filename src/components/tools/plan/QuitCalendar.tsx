// 퇴사·이직 날짜 달력 (2026-12-25). 계산: lib/kr-quit-calendar-2026.ts (기존 퇴직금·구직급여·연차 엔진을 이어 씀).
// 입사일·마지막 근무일을 한 번 넣으면 받을 돈, 실제 마감 날짜, 날짜 하나로 바뀌는 것을 한 장에 보여 줘요. 입력값은 서버로 보내지 않아요.
import { useState, type CSSProperties } from "react";
import { quitCalendar, QUIT_CALENDAR_AS_OF, type QuitEvent, type QuitEventKind } from "../../../lib/kr-quit-calendar-2026";
import MoneyField from "../viz/MoneyField";
import NumberField from "../payroll/NumberField";
import ModeToggle from "../viz/ModeToggle";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { track } from "../viz/track";

const TOOL_ID = "quit-date-calendar";
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const field = "mt-1 min-h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base";
const WD = ["일", "월", "화", "수", "목", "금", "토"];
const fmt = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일 (${WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]})`;
};
const KIND: Record<QuitEventKind, { label: string; dot: string }> = {
  work: { label: "퇴사", dot: "bg-muted-foreground" },
  money: { label: "받을 돈", dot: "bg-primary" },
  deadline: { label: "내가 할 일", dot: "bg-warning" },
  limit: { label: "끝나는 날", dot: "bg-destructive" },
  tax: { label: "세금", dot: "bg-foreground" },
};

function icsFile(events: QuitEvent[]) {
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const d = (s: string) => s.replaceAll("-", "");
  const next = (s: string) => new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10) + 1)).toISOString().slice(0, 10);
  const body = events.map((e) => ["BEGIN:VEVENT", `UID:${d(e.date)}-${e.id}@tools.oiyo.net`, `DTSTAMP:${d(QUIT_CALENDAR_AS_OF)}T000000Z`, `DTSTART;VALUE=DATE:${d(e.date)}`, `DTEND;VALUE=DATE:${d(next(e.date))}`, `SUMMARY:${esc(e.title)}`, `DESCRIPTION:${esc(`${e.detail} (${e.law})`)}`, "END:VEVENT"].join("\r\n"));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//OIYO//quit-date-calendar//KO", "CALSCALE:GREGORIAN", ...body, "END:VCALENDAR"].join("\r\n");
}

/** 마지막 근무일부터 가장 늦은 날까지를 한 줄 위에 점으로 */
function Track({ events }: { events: QuitEvent[] }) {
  const shown = events.filter((e) => e.day <= 550);
  const span = Math.max(30, ...shown.map((e) => e.day));
  return (
    <figure className="mt-4" aria-hidden="true">
      <div className="relative h-6">
        <div className="absolute top-1/2 h-0.5 w-full -translate-y-1/2 bg-border" />
        {shown.map((e) => (
          <span key={e.id} className={`absolute top-1/2 left-(--dot-x) size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-background ${KIND[e.kind].dot}`} style={{ "--dot-x": `${(e.day / span) * 100}%` } as CSSProperties} />
        ))}
      </div>
      <figcaption className="mt-1 flex justify-between text-xs text-muted-foreground"><span>마지막 근무일</span><span>{Math.round(span / 30)}개월 뒤</span></figcaption>
    </figure>
  );
}

export default function QuitCalendar() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const expert = mode === "expert";
  const [start, setStart] = useState("2023-03-02");
  const [last, setLast] = useState("2026-12-31");
  const [wage, setWage] = useState(3_000_000);
  const [inv, setInv] = useState(true);
  const [over50, setOver50] = useState(false);
  const [over55, setOver55] = useState(false);
  const [useIns, setUseIns] = useState(false);
  const [ins, setIns] = useState(3);
  const [leaveDays, setLeaveDays] = useState(0);
  const touch = () => track("tool_calculate", { tool_id: TOOL_ID }, true);

  let r: ReturnType<typeof quitCalendar> | null = null;
  let err = "";
  try {
    r = quitCalendar({ start, last, monthlyWage: wage, involuntary: inv, age50OrDisabled: over50, age55: over55, insuredYears: useIns ? ins : undefined, unusedLeaveDays: leaveDays });
  } catch (e) {
    err = (e as Error).message === "order" ? "마지막 근무일이 입사일보다 앞서요." : (e as Error).message === "date" ? "있는 날짜인지 확인해 주세요." : "월급을 확인해 주세요.";
  }
  const download = () => {
    if (!r) return;
    const url = URL.createObjectURL(new Blob([icsFile(r.events)], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `퇴사-달력-${last}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    track("tool_export", { tool_id: TOOL_ID, format: "ics" }, true);
  };
  const check = (label: string, v: boolean, set: (b: boolean) => void) => (
    <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v} onChange={(e) => { set(e.target.checked); touch(); }} />{label}</label>
  );

  return (
    <div className="space-y-4">
      <ModeToggle mode={mode} onChange={setMode} />
      <section className="space-y-3 rounded-md border border-border bg-card px-4 py-4" aria-labelledby="qc-in">
        <h2 id="qc-in" className="text-base font-semibold">한 번만 넣어요</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">입사일<input type="date" className={field} value={start} onChange={(e) => { setStart(e.target.value); touch(); }} /></label>
          <label className="block text-sm">마지막 근무일<input type="date" className={field} value={last} onChange={(e) => { setLast(e.target.value); touch(); }} /></label>
          <MoneyField label="월급(세전, 최근 3개월 평균)" value={wage} onChange={(v) => { setWage(v); touch(); }} quick={[100_000, 500_000]} />
          <NumberField label="남은 연차" value={leaveDays} onChange={(v) => { setLeaveDays(v); touch(); }} suffix="일" min={0} />
        </div>
        {check("권고사직·계약 만료처럼 회사 사정으로 그만둬요 (실업급여)", inv, setInv)}
        {check("그만두는 날 만 50세 이상이거나 장애인이에요", over50, setOver50)}
        {expert && (
          <div className="space-y-2 border-t border-border pt-3">
            {check("그만두는 날 만 55세 이상이에요 (퇴직금을 IRP 대신 통장으로)", over55, setOver55)}
            {check("이전 직장 고용보험 기간도 합쳐요", useIns, setUseIns)}
            {useIns && <NumberField label="합친 고용보험 기간" value={ins} onChange={(v) => { setIns(v); touch(); }} suffix="년" min={0} />}
            {useIns && <p className="text-xs text-muted-foreground">이전 직장을 그만둔 지 3년 안에 지금 회사에 들어왔고, 그 기간으로 실업급여를 받지 않았을 때만 합쳐요(고용보험법 제50조 제4항).</p>}
          </div>
        )}
      </section>

      {err && <p role="alert" className="rounded-md border border-border bg-muted px-4 py-3 text-sm">{err}</p>}
      {r && (
        <section className="rounded-md border border-border bg-muted px-4 py-4" aria-live="polite" aria-labelledby="qc-out">
          <h2 id="qc-out" className="text-base font-semibold">이어서 계산했어요</h2>
          <p className="mt-2 text-xl font-bold">받을 돈 약 {won(r.total)} <span className="text-sm font-normal text-muted-foreground">(추정)</span></p>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
            <div><dt className="text-muted-foreground">퇴직금(세후)</dt><dd className="font-semibold tabular-nums">{won(r.severance.net)}</dd></div>
            <div><dt className="text-muted-foreground">연차수당</dt><dd className="font-semibold tabular-nums">{won(r.leavePay)}</dd></div>
            <div><dt className="text-muted-foreground">실업급여</dt><dd className="font-semibold tabular-nums">{won(r.unemployment.total)}</dd></div>
          </dl>
          {expert && (
            <p className="mt-2 text-xs text-muted-foreground">
              근무 {r.tenureDays.toLocaleString("ko-KR")}일{r.severanceEligible ? `(${r.years}년)` : ""}{r.severanceEligible ? ` → 퇴직금 세전 ${won(r.severance.gross)} − 퇴직소득세 ${won(r.severance.tax)}` : " → 1년 미만이라 퇴직금 없음"}. 실업급여 하루 {won(r.unemployment.daily)} × {r.unemployment.days}일(고용보험 {r.insuredYears}년){!r.unemployment.eligible && " — 자진 퇴사라 0원으로 넣었어요"}. 마지막 달 내 몫 건강보험·국민연금 약 {won(r.lastMonthInsurance)}.
            </p>
          )}

          {r.tips.length > 0 && (
            <div className="mt-4 rounded-md bg-warning/15 px-3 py-3 ring-1 ring-warning/40">
              <h3 className="text-sm font-semibold">날짜 하나로 바뀌어요</h3>
              <ul className="mt-1 space-y-2 text-sm">
                {r.tips.map((t) => <li key={t.id}><p className="font-medium">{t.title}</p><p>{t.detail}{expert && <span className="text-xs text-muted-foreground"> ({t.law})</span>}</p></li>)}
              </ul>
            </div>
          )}

          <h3 className="mt-4 font-semibold">내 퇴사 달력</h3>
          <Track events={r.events} />
          <ol className="mt-3 space-y-3 border-l-2 border-border pl-4 text-sm">
            {r.events.map((e) => (
              <li key={e.id} className="relative">
                <span aria-hidden="true" className={`absolute top-1.5 -left-5.5 size-3 rounded-full ring-2 ring-muted ${KIND[e.kind].dot}`} />
                <p className="tabular-nums"><span className="font-semibold">{fmt(e.date)}</span> <span className="text-muted-foreground">{e.day === 0 ? "" : `${e.day}일 뒤`} · {KIND[e.kind].label}</span></p>
                <p className="font-medium">{e.title}</p>
                {(expert || e.kind === "deadline") && <p className="text-muted-foreground">{e.detail}</p>}
                {expert && <p className="text-xs text-muted-foreground">{e.law}{e.approx ? " · 어림 날짜" : ""}</p>}
              </li>
            ))}
          </ol>
          <button type="button" onClick={download} className="mt-4 min-h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">내 달력에 넣기 (.ics)</button>
          <p className="mt-3 text-sm">공식 창구: <a className="underline underline-offset-4" href="https://www.work24.go.kr/" target="_blank" rel="noopener">고용24(실업급여)</a> · <a className="underline underline-offset-4" href="https://www.nhis.or.kr/" target="_blank" rel="noopener">국민건강보험공단(임의계속가입)</a> · <a className="underline underline-offset-4" href="https://minwon.moel.go.kr/" target="_blank" rel="noopener">고용노동부 민원(체불 진정)</a> · <a className="underline underline-offset-4" href="https://www.hometax.go.kr/" target="_blank" rel="noopener">홈택스(5월 신고)</a></p>
          {expert && <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">{r.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>}
        </section>
      )}
      <p className="text-xs leading-5 text-muted-foreground">일반 정보예요. 퇴직금·실업급여는 어림이고, 실제 금액과 자격은 회사 정산과 고용센터 심사로 정해져요. 기준일 {QUIT_CALENDAR_AS_OF}. 입력값은 서버로 보내지 않아요.</p>
    </div>
  );
}
