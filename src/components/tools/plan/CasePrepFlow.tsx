// 상황별 상담 준비서. Logic: lib/case-prep-2026.ts. 사건 파일은 이 브라우저(localStorage)에만 저장해요.
// 2026-12-01 세운 "상담하러 온 사람과 상담하는 사람 모두 편한 화면":
// - 처음이에요(한 문제씩): 큰 단추, 진행 막대, 이전으로. 처음 온 사람과 어르신용.
// - 상담하는 분(한눈에): 질문을 한 화면에 모아 빨리 고르고, 결과 위에 상담 요약표.
// - 챙길 서류 체크리스트는 두 화면 모두. 움직임은 global.css의 motion-* (모션 감소 설정이면 멈춰요).
import { useEffect, useState, type CSSProperties } from "react";
import EasyRead from "../EasyRead";
import { CASE_FLOWS, buildCasePrep, caseFileKey, isValidInput, parseCasePrepFile, toCasePrepFile, type CaseFlowId, type CaseInput } from "../../../lib/case-prep-2026";

type View = "easy" | "pro";
const VIEW_KEY = "oiyo-case-view";
const field = "mt-1 min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base";
const chip = (on: boolean) => `min-h-11 rounded-full border px-4 text-sm ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`;
const bigChoice = (on: boolean) => `flex min-h-14 w-full items-center gap-3 rounded-xl border-2 px-4 text-left text-lg font-semibold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary"}`;
const num = (s: string) => Number(s.replace(/[^\d]/g, "")) || undefined;

export default function CasePrepFlow({ flow: id }: { flow: CaseFlowId }) {
  const flow = CASE_FLOWS[id];
  const [view, setView] = useState<View>("easy");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [dates, setDates] = useState<Record<string, string>>({});
  const [amount, setAmount] = useState("");
  const [wants, setWants] = useState("");
  const [questions, setQuestions] = useState("");
  const [have, setHave] = useState<string[]>([]);
  const [saved, setSaved] = useState("");
  const [stored, setStored] = useState<ReturnType<typeof parseCasePrepFile>>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try { setStored(parseCasePrepFile(id, window.localStorage.getItem(caseFileKey(id)))); } catch { setStored(null); }
    try { const v = window.localStorage.getItem(VIEW_KEY); if (v === "pro" || v === "easy") setView(v); } catch { /* storage blocked */ }
  }, [id]);
  const input: CaseInput = { answers, dates, amount: num(amount), wants, questions: questions.split("\n"), have };
  const ready = isValidInput(flow, input);
  const r = ready ? buildCasePrep(id, input) : null;
  const total = flow.questions.length;
  const answered = flow.questions.filter((q) => answers[q.id]).length;
  const touch = () => { setCopied(false); setSaved(""); };
  const pickView = (v: View) => { setView(v); try { window.localStorage.setItem(VIEW_KEY, v); } catch { /* storage blocked */ } };
  const answer = (qid: string, cid: string, advance: boolean) => {
    setAnswers({ ...answers, [qid]: cid }); touch();
    if (advance) setStep((s) => Math.min(s + 1, total));
  };
  const toggleDoc = (doc: string) => { setHave(have.includes(doc) ? have.filter((h) => h !== doc) : [...have, doc]); touch(); };
  const load = () => {
    const i = stored?.input; if (!i) return;
    setAnswers(i.answers); setDates(i.dates ?? {}); setAmount(i.amount ? String(i.amount) : ""); setWants(i.wants ?? ""); setQuestions((i.questions ?? []).join("\n")); setHave(i.have ?? []); setStep(total); touch();
  };
  const save = () => { if (!ready) return; try { const f = toCasePrepFile(id, input); window.localStorage.setItem(caseFileKey(id), JSON.stringify(f)); setStored(f); setSaved("이 브라우저에 저장했어요."); } catch { setSaved("이 브라우저에서는 저장할 수 없어요. 준비서를 복사해 두세요."); } };
  const forget = () => { try { window.localStorage.removeItem(caseFileKey(id)); } catch { /* storage blocked */ } setStored(null); setSaved("저장한 사건 파일을 지웠어요."); };
  const q = flow.questions[Math.min(step, total - 1)];
  const showResult = r && (view === "pro" || step >= total);

  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="화면 고르기" className="motion-seg grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted p-1">
        <span aria-hidden="true" data-at={view === "pro" ? "1" : "0"} className="motion-seg-thumb bg-background shadow-sm" />
        {([["easy", "처음이에요", "한 문제씩 크게"], ["pro", "상담하는 분", "한눈에 빠르게"]] as const).map(([v, label, sub]) => (
          <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => pickView(v)} className={`min-h-12 rounded-lg px-3 text-sm transition-colors ${view === v ? "font-bold text-foreground" : "text-muted-foreground"}`}>
            {label}<span className="block text-xs font-normal">{sub}</span>
          </button>
        ))}
      </div>

      {stored && answered === 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-4 text-sm">
          <span>{stored.savedAt}에 저장한 사건 파일이 있어요.</span>
          <button type="button" onClick={load} className="motion-press min-h-11 rounded-md bg-primary px-4 font-semibold text-primary-foreground">불러오기</button>
          <button type="button" onClick={forget} className="motion-press min-h-11 rounded-md border border-border px-4">지우기</button>
        </div>
      )}

      {view === "easy" ? (
        <section className="space-y-4 rounded-xl border border-border bg-card p-4" aria-live="polite">
          <div>
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>{step < total ? `질문 ${step + 1} / ${total}` : "다 골랐어요"}</span>
              <span className="text-muted-foreground">{answered}개 답함</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered} aria-label="진행">
              <div className="motion-bar h-full w-(--progress) rounded-full bg-primary" style={{ "--progress": `${(answered / total) * 100}%` } as CSSProperties} />
            </div>
          </div>
          {step < total ? (
            <div key={q.id} className="motion-step-in space-y-3">
              <h2 className="text-xl font-bold leading-8">{q.label}</h2>
              <div className="space-y-2" role="group" aria-label={q.label}>
                {q.choices.map((c) => (
                  <button key={c.id} type="button" aria-pressed={answers[q.id] === c.id} onClick={() => answer(q.id, c.id, true)} className={bigChoice(answers[q.id] === c.id)}>
                    <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-current text-sm">{answers[q.id] === c.id ? "✓" : ""}</span>
                    <span className="min-w-0 break-words">{c.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="motion-step-in text-lg font-semibold">아래에서 먼저 확인할 것과 준비서를 보세요.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="min-h-12 rounded-xl border-2 border-border bg-background px-4 text-base font-semibold">← 이전 질문</button>}
            {step < total && answers[q.id] && <button type="button" onClick={() => setStep(step + 1)} className="min-h-12 rounded-xl border-2 border-primary bg-background px-4 text-base font-semibold">다음 →</button>}
          </div>
        </section>
      ) : (
        <section className="space-y-4 rounded-xl border border-border bg-card p-4">
          <h2 className="text-lg font-bold">1. 어떤 상황인가요? ({answered}/{total})</h2>
          {flow.questions.map((qq) => (
            <div key={qq.id} className="space-y-2">
              <p className="text-sm font-semibold">{qq.label}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label={qq.label}>
                {qq.choices.map((c) => <button key={c.id} type="button" aria-pressed={answers[qq.id] === c.id} onClick={() => answer(qq.id, c.id, false)} className={chip(answers[qq.id] === c.id)}>{c.label}</button>)}
              </div>
            </div>
          ))}
        </section>
      )}

      {r && showResult && (
        <>
          {view === "pro" && (
            <section className="motion-step-in rounded-xl border-2 border-primary/40 bg-card p-4">
              <h2 className="text-lg font-bold">상담 요약</h2>
              <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
                {flow.questions.map((qq) => (
                  <div key={qq.id} className="contents">
                    <dt className="text-muted-foreground">{qq.label}</dt>
                    <dd className="font-semibold">{qq.choices.find((c) => c.id === answers[qq.id])?.label}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-sm">확인할 것 {r.checks.length}개 · 할 일 {r.steps.length}개 · 아직 없는 서류 {r.missing.length}개</p>
            </section>
          )}
          <section className="space-y-3 rounded-xl border border-border bg-card p-4">
            <h2 className="text-lg font-bold">2. 날짜와 금액 (아는 것만)</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {flow.dates.map((f) => <label key={f.id} className="block text-sm">{f.label}<input type="date" className={field} value={dates[f.id] ?? ""} onChange={(e) => { setDates({ ...dates, [f.id]: e.target.value }); touch(); }} /></label>)}
              <label className="block text-sm">{flow.amountLabel}<input inputMode="numeric" className={field} value={amount} onChange={(e) => { setAmount(e.target.value); touch(); }} placeholder="예: 5000000" /></label>
              <label className="block text-sm">원하는 결과<input className={field} value={wants} onChange={(e) => { setWants(e.target.value); touch(); }} placeholder="예: 돈을 돌려받고 싶어요" /></label>
            </div>
            <label className="block text-sm">묻고 싶은 것 (한 줄에 하나)<textarea className={`${field} min-h-20 py-2`} value={questions} onChange={(e) => { setQuestions(e.target.value); touch(); }} /></label>
          </section>
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-lg font-bold">챙길 서류 ({r.docs.length - r.missing.length}/{r.docs.length})</h2>
            <p className="mt-1 text-sm text-muted-foreground">가진 것을 누르면 준비서에 표시돼요.</p>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {r.docs.map((doc) => {
                const on = have.includes(doc);
                return (
                  <li key={doc}>
                    <button type="button" role="checkbox" aria-checked={on} onClick={() => toggleDoc(doc)} className={`flex min-h-12 w-full items-center gap-3 rounded-lg border px-3 text-left text-sm ${on ? "border-primary bg-accent" : "border-border bg-background"}`}>
                      <span aria-hidden="true" className={`flex size-6 shrink-0 items-center justify-center rounded border-2 ${on ? "motion-pop border-primary bg-primary text-primary-foreground" : "border-border"}`}>{on ? "✓" : ""}</span>
                      <span className="min-w-0 break-words">{doc}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
          <EasyRead
            items={[
              ...r.checks.map((c) => ({ kind: "warn" as const, text: c })),
              ...r.steps.map((st) => ({ kind: "todo" as const, text: `${st.when}: ${st.what}${st.law ? ` (${st.law})` : ""}` })),
              ...r.help.map((h) => ({ kind: "call" as const, text: h })),
            ]}
          />
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-lg font-bold">먼저 확인할 것</h2>
            <ul className={`motion-stagger mt-2 list-disc space-y-1 pl-5 ${view === "easy" ? "text-base leading-7" : "text-sm"}`}>{r.checks.map((c) => <li key={c}>{c}</li>)}</ul>
          </section>
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-lg font-bold">{r.title}: 할 일</h2>
            <ol className={`motion-stagger mt-2 space-y-2 ${view === "easy" ? "text-base leading-7" : "text-sm"}`}>{r.steps.map((s) => <li key={s.what}><strong>{s.when}</strong> · {s.what}{s.law ? <span className="text-muted-foreground"> ({s.law})</span> : null}</li>)}</ol>
          </section>
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-lg font-bold">3. 금액과 기한 계산</h2>
            <p className="mt-1 text-sm text-muted-foreground">기한 날짜는 여기서 계산하지 않아요. 아래 도구에서 날짜를 넣어 확인하세요.</p>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">{r.tools.map((t) => <li key={t.href}><a href={t.href} className="flex min-h-11 items-center rounded-lg border border-border px-3 text-sm text-primary underline-offset-4 hover:underline">{t.title}</a></li>)}</ul>
          </section>
          <section className="rounded-xl border border-border bg-muted p-4" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">4. 상담 준비서</h2>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={save} className="min-h-11 rounded-md border border-border bg-background px-4 text-sm">이 브라우저에 저장</button>
                <button type="button" onClick={() => window.print()} className="min-h-11 rounded-md border border-border bg-background px-4 text-sm">인쇄·PDF</button>
                <button key={copied ? "done" : "idle"} type="button" onClick={() => navigator.clipboard?.writeText(r.memo).then(() => setCopied(true)).catch(() => setCopied(false))} className={`min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground ${copied ? "motion-pop" : ""}`}>{copied ? "✓ 복사했어요" : "준비서 복사"}</button>
              </div>
            </div>
            {saved && <p className="mt-2 text-sm">{saved}</p>}
            <pre className="mt-3 whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-3 text-sm leading-6">{r.memo}</pre>
          </section>
        </>
      )}
      <p className="text-sm text-muted-foreground">입력한 내용은 서버로 보내지 않아요. 저장을 누를 때만 이 브라우저에 남고, 언제든 지울 수 있어요.</p>
    </div>
  );
}
