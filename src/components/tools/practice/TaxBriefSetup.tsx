// 세금 알림 브리프 (2026-12-23). 세운 원칙: 그림 먼저, 복잡한 것은 우리가, 질문도 우리가 먼저, 자세한 정보는 펼치면 차례로.
// 엔진 lib/tax-brief.ts, 질문과 답 lib/tax-brief-guide.ts. AI 비서(get_kr_tax_brief)도 같은 질문을 써요.
import { useEffect, useMemo, useRef, useState } from "react";
import { BRIEF_APPS, BRIEF_MCP, briefCalendar, briefPrompt, decodeProfile, encodeProfile, profileLabel, scheduleText, taxBrief, type BriefDue, type BriefProfile } from "../../../lib/tax-brief";
import { guideFor, lateSteps, lawLink } from "../../../lib/tax-brief-guide";
import { localToday } from "../../../lib/tax-case-store";
import CompareBars from "../viz/CompareBars";
import { track } from "../viz/track";
import { copyText } from "./copyText";
import TaxBriefCalendar from "./TaxBriefCalendar";

const TOOL = { tool_id: "ai-tax-brief" };
const SAVE = "oiyo-tax-brief-code";
const field = "mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground";
const button = "motion-press min-h-11 rounded-md border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-muted";
const chip = (on: boolean) => `motion-press min-h-11 rounded-full border px-4 text-sm font-semibold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted"}`;
const START: BriefProfile = { entity: "indiv", vat: "general", employer: false };
const won = (n: number) => (n === 0 ? "0원" : `${(Math.round(n / 1000) / 10).toLocaleString("ko-KR")}만 원`);
const dday = (n: number) => (n === 0 ? "오늘" : `D-${n}`);
const md = (s: string) => `${+s.slice(5, 7)}월 ${+s.slice(8, 10)}일`;

type Choice = { icon: string; label: string; hint?: string; patch: Partial<BriefProfile> };
const ASK: { q: string; choices: Choice[]; when?: (p: BriefProfile) => boolean }[] = [
  { q: "어떤 사업을 하세요?", choices: [
    { icon: "🧑‍💼", label: "개인사업자", patch: { entity: "indiv" } },
    { icon: "🏢", label: "법인", hint: "12월 결산", patch: { entity: "corp" } }] },
  { q: "사업자등록증에 뭐라고 적혀 있나요?", choices: [
    { icon: "🧾", label: "일반과세자", patch: { vat: "general" } },
    { icon: "🍪", label: "간이과세자", patch: { vat: "simple" } },
    { icon: "📚", label: "면세사업자", patch: { vat: "exempt" } },
    { icon: "🤔", label: "잘 모르겠어요", hint: "일반과세로 볼게요", patch: { vat: "general" } }] },
  { q: "직원, 알바, 외주에게 돈을 주나요?", choices: [
    { icon: "🙋", label: "혼자 해요", patch: { employer: false, payday: undefined, halfYearWithholding: false } },
    { icon: "👥", label: "네, 줘요", patch: { employer: true } }] },
  { q: "월급날이 언제예요?", when: (p) => p.employer, choices: [
    { icon: "🔟", label: "10일", patch: { payday: 10 } },
    { icon: "📅", label: "25일", patch: { payday: 25 } },
    { icon: "🌙", label: "말일", patch: { payday: 31 } },
    { icon: "➖", label: "정해진 날 없음", patch: { payday: undefined } }] },
];

function Task({ task }: { task: BriefDue }) {
  const g = guideFor(task.title);
  const [pick, setPick] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const law = lawLink(task.basis);
  const late = g?.late ? lateSteps(g.late, task.due) : null;
  return (
    <article className="border-t border-border py-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold leading-7 text-foreground">{g?.plain ?? task.title}</h3>
        <span className={`shrink-0 rounded-md px-2 py-1 text-sm font-bold tabular-nums ${task.daysLeft <= 7 ? "bg-warning text-warning-foreground" : "bg-muted text-foreground"}`}>{dday(task.daysLeft)}</span>
      </div>
      <p className="mt-1 text-sm text-foreground">{md(task.due)}까지 · {task.where}</p>
      {task.headsUp && <p className="mt-1 text-sm font-semibold text-foreground">{task.headsUp}</p>}

      {g && (
        <div className="mt-4">
          <p className="text-base font-semibold text-foreground">{g.ask.q}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {g.ask.options.map((o, i) => <button key={o.label} type="button" aria-pressed={pick === i} className={chip(pick === i)} onClick={() => { setPick(i); track("brief_ask", { ...TOOL, topic: g.id }, true); }}>{o.label}</button>)}
          </div>
          <p className="mt-2 border-l-4 border-primary pl-3 text-sm leading-6 text-foreground empty:hidden" aria-live="polite">{pick !== null ? g.ask.options[pick].then : ""}</p>
        </div>
      )}

      {g && g.ready.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-semibold text-muted-foreground">이런 것도 궁금하시죠?</p>
          <ul className="mt-1">
            {g.ready.map((r, i) => (
              <li key={r.q}>
                <button type="button" aria-expanded={open === i} className="flex min-h-11 w-full items-center justify-between gap-2 text-left text-sm font-semibold text-foreground" onClick={() => { setOpen(open === i ? null : i); track("brief_ready", { ...TOOL, topic: g.id }, true); }}>
                  {r.q}<span aria-hidden="true" className="text-muted-foreground">{open === i ? "−" : "+"}</span>
                </button>
                {open === i && <p className="pb-2 text-sm leading-6 text-foreground">{r.a}<span className="mt-1 block text-xs text-muted-foreground">근거: {r.basis}</span></p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <details className="mt-2">
        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-primary">더 자세히 보기</summary>
        <div className="space-y-4 pb-2">
          {late && <CompareBars title="늦을수록 커지는 가산세" caption={`낼 세금이 100만 원이고 ${md(task.due)}이 기한일 때의 어림이에요. ${g?.late === "none" ? "늦게라도 스스로 신고한 경우이고, 세금계산서 가산세는 뺐어요." : "늦게 낸 날에 따라 붙어요."}`} items={late.map((x) => ({ label: x.label, value: x.total }))} format={won} />}
          <dl className="space-y-2 text-sm leading-6 text-foreground">
            <div><dt className="font-semibold">정식 이름</dt><dd>{task.title}</dd></div>
            <div><dt className="font-semibold">법 근거</dt><dd>{task.basis}</dd></div>
            {task.note && <div><dt className="font-semibold">알아 둘 것</dt><dd>{task.note}</dd></div>}
          </dl>
          <p className="flex flex-wrap gap-x-4 text-sm">
            {task.tool && <a className="inline-flex min-h-11 items-center font-semibold text-primary underline" href={task.tool}>금액 계산해 보기</a>}
            {late && <a className="inline-flex min-h-11 items-center font-semibold text-primary underline" href="/ko/tax-penalty-calculator/">내 금액으로 가산세 보기</a>}
            {law && <a className="inline-flex min-h-11 items-center text-primary underline" href={law.url} target="_blank" rel="noopener">{law.label} 원문</a>}
          </p>
        </div>
      </details>
    </article>
  );
}

export default function TaxBriefSetup() {
  const [p, setP] = useState<BriefProfile>(START);
  const [step, setStep] = useState(0);
  const [today, setToday] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [watch, setWatch] = useState("");
  const [appId, setAppId] = useState(BRIEF_APPS[0].id);
  const [note, setNote] = useState("");
  const taskRef = useRef<HTMLElement>(null);
  const save = (next: BriefProfile) => {
    setP(next);
    setPicked(null);
    setNote("");
    try {
      localStorage.setItem(SAVE, encodeProfile(next));
    } catch {
      /* 저장이 막힌 브라우저에서는 이번 화면에서만 써요 */
    }
  };
  useEffect(() => {
    setToday(localToday());
    try {
      const saved = localStorage.getItem(SAVE);
      if (saved) {
        setP(decodeProfile(saved));
        setStep(ASK.length);
      }
    } catch {
      /* 저장이 막혔거나 옛 코드면 처음 질문부터 시작해요 */
    }
  }, []);
  const cal = useMemo(() => (today ? briefCalendar(p, today) : null), [p, today]);
  const day = picked ?? cal?.due[0]?.due;
  const tasks = cal?.due.filter((t) => t.due === day) ?? [];
  const next = cal?.due[0];
  const speak = useMemo(() => {
    if (!today) return null;
    const now = taxBrief(p, today);
    const b = now.notify || !now.nextAlertOn ? now : taxBrief(p, now.nextAlertOn);
    return b.notify ? b : null;
  }, [p, today]);
  const app = BRIEF_APPS.find((a) => a.id === appId)!;
  const prompt = briefPrompt(p, watch);
  const asks = ASK.filter((a) => !a.when || a.when(p));
  const cur = asks[step];
  const copy = async (text: string, ok: string, what: string) => {
    setNote((await copyText(text)) ? ok : "이 브라우저가 복사를 막았어요. 아래 「AI에 들어가는 글」을 길게 눌러 복사해 주세요.");
    track("brief_copy", { ...TOOL, what, app: appId }, true);
  };

  return (
    <div className="space-y-8">
      <section aria-label="내 사업 고르기" aria-live="polite">
        {cur ? (
          <div key={step} className="motion-step-in">
            <p className="text-xs font-semibold text-primary">{step + 1} / {asks.length}</p>
            <h2 className="mt-1 text-xl font-bold text-foreground">{cur.q}</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {cur.choices.map((c) => (
                <button key={c.label} type="button" className="motion-press min-h-20 rounded-md border border-border bg-background px-3 py-3 text-left hover:bg-muted" onClick={() => { save({ ...p, ...c.patch }); setStep(step + 1); }}>
                  <span aria-hidden="true" className="block text-2xl leading-8">{c.icon}</span>
                  <span className="block text-base font-semibold text-foreground">{c.label}</span>
                  {c.hint && <span className="block text-xs text-muted-foreground">{c.hint}</span>}
                </button>
              ))}
            </div>
            {step > 0 && <button type="button" className="mt-2 min-h-11 text-sm text-muted-foreground underline" onClick={() => setStep(step - 1)}>이전 질문</button>}
          </div>
        ) : (
          <p className="flex items-center justify-between gap-3 text-sm text-foreground">
            <span>{profileLabel(p)}</span>
            <button type="button" className="min-h-11 shrink-0 font-semibold text-primary underline" onClick={() => setStep(0)}>바꾸기</button>
          </p>
        )}
      </section>

      {cal && next && (
        <section aria-labelledby="tb-next">
          <h2 id="tb-next" className="text-2xl font-bold leading-9 text-foreground">다음 마감은 <span className="text-primary">{next.daysLeft === 0 ? "오늘" : `${next.daysLeft}일 뒤`}</span>예요</h2>
          <p className="mb-4 mt-1 text-sm text-muted-foreground">{md(next.due)} · {guideFor(next.title)?.plain ?? next.title}{cur ? " (지금 고른 것까지로 본 달력이에요)" : ""}</p>
          <TaxBriefCalendar key={encodeProfile(p)} months={cal.months} due={cal.due} alertDays={cal.alertDays} today={today} selected={day} onSelect={(d) => { setPicked(d); taskRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />
        </section>
      )}

      {tasks.length > 0 && day && (
        <section ref={taskRef} aria-labelledby="tb-task" className="scroll-mt-20">
          <h2 id="tb-task" className="mb-2 text-base font-semibold text-foreground">{md(day)}에 할 일 {tasks.length}가지</h2>
          {tasks.map((t) => <Task key={`${t.due}-${t.title}`} task={t} />)}
        </section>
      )}

      <section aria-labelledby="tb-ai" className="space-y-4">
        <div>
          <h2 id="tb-ai" className="text-xl font-bold text-foreground">챙기는 일은 AI에게 맡기세요</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">복사해서 쓰는 AI 대화창에 한 번 붙여 넣으면 끝이에요. 알릴 날에만 말을 걸어요.</p>
        </div>
        {speak && (
          <figure>
            <figcaption className="text-xs text-muted-foreground">{speak.today === today ? "오늘" : md(speak.today)} 아침에 이렇게 말해요</figcaption>
            <div className="mt-1 max-w-sm rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-6 text-foreground">
              {speak.due.slice(0, 2).map((t) => <p key={t.title}>{guideFor(t.title)?.plain ?? t.title}, {t.daysLeft === 0 ? "오늘까지예요." : `${t.daysLeft}일 남았어요.`}</p>)}
              {speak.due.length > 2 && <p>그 밖에 {speak.due.length - 2}건이 더 있어요.</p>}
              {speak.due.length === 0 && speak.values.slice(0, 2).map((v) => <p key={v.label}>{md(v.from)}부터 {v.label}이 {v.value}로 바뀌어요.</p>)}
              {speak.askFirst && <p className="mt-1 font-semibold">{speak.askFirst.q}</p>}
            </div>
          </figure>
        )}
        <div role="group" aria-label="쓰는 AI" className="flex flex-wrap gap-2">
          {BRIEF_APPS.map((a) => <button key={a.id} type="button" aria-pressed={a.id === appId} className={chip(a.id === appId)} onClick={() => { setAppId(a.id); setNote(""); }}>{a.name}</button>)}
        </div>
        <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-foreground">{app.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        <div className="flex flex-wrap gap-2">
          {app.fit === "us"
            ? <button type="button" className="motion-press min-h-12 w-full rounded-md bg-primary px-4 text-base font-bold text-primary-foreground" onClick={() => void copy(scheduleText(p, today || localToday()), "마감 일정표를 복사했어요. 대화창에 붙여 넣으세요.", "schedule")}>마감 일정표 복사</button>
            : <button type="button" className="motion-press min-h-12 w-full rounded-md bg-primary px-4 text-base font-bold text-primary-foreground" onClick={() => void copy(prompt, "복사했어요. AI 대화창에 붙여 넣으세요.", "prompt")}>{app.name}에 붙일 글 복사</button>}
          {appId === "duet" || appId === "other" ? <button type="button" className={button} onClick={() => void copy(BRIEF_MCP, "연결 주소를 복사했어요.", "mcp")}>연결 주소 복사</button> : null}
        </div>
        <p className="text-sm font-semibold text-foreground empty:hidden" aria-live="polite">{note}</p>

        <details>
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-primary">더 맞추기와 AI에 들어가는 글 보기</summary>
          <div className="space-y-4 pb-2">
            {p.employer && (
              <label className="block text-sm font-semibold text-foreground">월급날 직접 적기
                <input className={field} type="number" min={1} max={31} inputMode="numeric" value={p.payday ?? ""} onChange={(e) => { const n = Math.floor(Number(e.target.value)); save({ ...p, payday: n >= 1 && n <= 31 ? n : undefined }); }} />
              </label>
            )}
            {p.employer && <label className="flex min-h-11 items-center gap-2 text-sm text-foreground"><input type="checkbox" className="h-5 w-5" checked={!!p.halfYearWithholding} onChange={(e) => save({ ...p, halfYearWithholding: e.target.checked })} />원천세를 6개월에 한 번 내도록 승인받았어요</label>}
            <label className="flex min-h-11 items-center gap-2 text-sm text-foreground"><input type="checkbox" className="h-5 w-5" checked={!!p.sincere} onChange={(e) => save({ ...p, sincere: e.target.checked })} />성실신고확인 대상이에요</label>
            <label className="block text-sm font-semibold text-foreground">새 국세청 해석도 챙길 낱말
              <input className={field} value={watch} maxLength={40} placeholder="예: 업무용승용차" onChange={(e) => setWatch(e.target.value)} />
            </label>
            <pre className="whitespace-pre-wrap break-words border-l-4 border-border pl-3 font-sans text-sm leading-6 text-muted-foreground">{prompt}</pre>
            <p className="text-sm text-foreground">{app.name}: {app.status} · <a className="text-primary underline" href={app.source.url} target="_blank" rel="noopener">{app.source.label}</a></p>
          </div>
        </details>
      </section>
    </div>
  );
}
