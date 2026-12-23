// 사건 파일 (2026-12-23). 사실을 한 번만 적고 계산기·AI·세무 대리인에게 같은 것을 넘겨요.
// 세운 원칙: 한 가지씩 묻고, 기한 그림 먼저, 우리가 먼저 묻고 답도 준비하고, 자세한 정보는 펼치면 차례로.
// 정리 규칙: lib/tax-case.ts(질문·기한은 법령 길잡이와 같은 코드). 저장: lib/tax-case-store.ts(이 기기에만).
import { useEffect, useMemo, useRef, useState } from "react";
import { CASE_FACES, caseGuide, reliefSteps } from "../../../lib/tax-case-guide";
import { CASE_MAX_CHARS, caseMarkdown, caseTopics, caseView, cleanAnswers, exportCase, newCase, parseCase, type TaxCase } from "../../../lib/tax-case";
import { MAX_CASES, activeCase, localToday, newId, putCase, readBox, writeBox, type CaseBox } from "../../../lib/tax-case-store";
import { receiptText } from "../../../lib/tax-receipt";
import { TOPICS, monthsSince, visibleQuestions, type Question } from "../../../lib/kr-expert-guide-2026";
import CompareBars from "../viz/CompareBars";
import DeadlineChart from "../viz/DeadlineChart";
import MoneyField from "../viz/MoneyField";
import { track } from "../viz/track";
import { copyText, saveBlob } from "./copyText";
import { AskFirst, Pick, PickGrid, ReadyAnswers, button, field, more, textLink, useAdsAfter, wide } from "./GuideParts";

const TOOL = { tool_id: "tax-case-file" };
const UNIT: Record<string, string> = { months: "개월", days: "일", people: "명", count: "채·개", years: "년", sqm: "㎡" };

function Answer({ q, value, onChange }: { q: Question; value: unknown; onChange: (v: string | number | undefined) => void }) {
  const id = `case-${q.key}`;
  if (q.kind === "number" && q.unit === "won") return <MoneyField label={q.ask} hint={q.why} value={typeof value === "number" ? value : 0} onChange={(v) => onChange(v > 0 ? v : undefined)} />;
  const options = q.kind === "yesno" ? [{ value: "yes", label: "예" }, { value: "no", label: "아니요" }] : q.options;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-foreground">{q.ask}{q.kind === "number" ? ` (${UNIT[q.unit ?? "count"] ?? ""})` : ""}</label>
      {options ? (
        <select id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value || undefined)} className={field}>
          <option value="">아직 몰라요</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input id={id} type={q.kind === "date" ? "date" : "number"} min={q.kind === "number" ? 0 : undefined} inputMode={q.kind === "number" ? "decimal" : undefined} value={value === undefined ? "" : String(value)}
          onChange={(e) => onChange(e.target.value === "" ? undefined : q.kind === "number" ? Number(e.target.value) : e.target.value)} className={field} />
      )}
      <p className="mt-1 text-xs text-muted-foreground">{q.why}</p>
    </div>
  );
}

const optionsOf = (q: Question) => (q.kind === "yesno" ? [{ value: "yes", label: "네" }, { value: "no", label: "아니요" }] : q.options);
const YES_NO: Record<string, string> = { yes: "⭕", no: "❌" };

/** 한 번에 질문 하나. 고르는 질문은 누르면 바로 넘어가고, 적는 질문은 「다음」에서 저장해요. */
function OneQuestion({ q, value, onAnswer, onSkip }: { q: Question; value: unknown; onAnswer: (v: string | number) => void; onSkip: () => void }) {
  const [draft, setDraft] = useState<string | number | undefined>(value as string | number | undefined);
  const options = optionsOf(q);
  const unit = UNIT[q.unit ?? ""] ?? "";
  return (
    <>
      <h2 className="mt-1 text-xl font-bold leading-8 text-foreground">{q.ask}</h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{q.why}</p>
      {options ? (
        <PickGrid>{options.map((o) => <Pick key={o.value} icon={q.kind === "yesno" ? YES_NO[o.value] : undefined} label={o.label} onClick={() => onAnswer(o.value)} />)}</PickGrid>
      ) : (
        <form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); if (draft !== undefined) onAnswer(draft); }}>
          {q.kind === "number" && q.unit === "won"
            ? <MoneyField label="대략 적어도 돼요 (예: 3억 5천)" value={typeof draft === "number" ? draft : 0} onChange={(v) => setDraft(v > 0 ? v : undefined)} />
            : (
              <label className="block text-sm text-muted-foreground">{q.kind === "date" ? "날짜" : `숫자${unit ? ` (${unit})` : ""}`}
                <input className={field} type={q.kind === "date" ? "date" : "number"} min={q.kind === "number" ? 0 : undefined} step={q.kind === "number" ? "any" : undefined} inputMode={q.kind === "number" ? "decimal" : undefined} value={draft ?? ""}
                  onChange={(e) => setDraft(e.target.value === "" ? undefined : q.kind === "number" ? Number(e.target.value) : e.target.value)} />
              </label>
            )}
          <button type="submit" className={wide} disabled={draft === undefined}>다음</button>
        </form>
      )}
      <button type="button" className={`mt-2 ${textLink}`} onClick={onSkip}>아직 몰라요</button>
    </>
  );
}

export default function TaxCaseFile() {
  const [box, setBox] = useState<CaseBox>({ active: null, cases: [] });
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState("");
  const [askDelete, setAskDelete] = useState(false);
  const [paste, setPaste] = useState("");
  const [picking, setPicking] = useState(false);
  // 「아직 몰라요」와 「이전 질문」은 이 화면에서만 기억해요. 사건 파일에는 답만 남아요.
  const [skipped, setSkipped] = useState<string[]>([]);
  const [back, setBack] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const today = localToday();
  useEffect(() => {
    setBox(readBox());
    setReady(true);
  }, []);
  const c = activeCase(box);
  const view = useMemo(() => (c ? caseView(c, today) : null), [c, today]);

  const store = (next: CaseBox, message = "") => {
    if (next.active !== box.active) {
      setSkipped([]);
      setBack(null);
    }
    setBox(next);
    setAskDelete(false);
    setNote(writeBox(next) ? message : "이 브라우저가 저장을 막았어요. 창을 닫기 전에 파일로 내려받아 주세요.");
  };
  const put = (next: TaxCase, message = "") => {
    const b = putCase(box, next);
    if (!b) return setNote(`사건은 ${MAX_CASES}건까지 담아요. 안 쓰는 사건을 지워 주세요.`);
    store(b, message);
  };
  const patch = (p: Partial<TaxCase>) => c && put({ ...c, ...p, updatedOn: today });
  const answer = (key: string, value: string | number | undefined) => {
    if (!c) return;
    const next = { ...c.answers };
    if (value === undefined) delete next[key];
    else next[key] = value;
    patch({ answers: cleanAnswers(c.topic, next).answers });
  };
  const load = (text: string) => {
    try {
      const r = parseCase(text, today);
      put(r.case, r.dropped.length ? `불러왔어요. 모양이 맞지 않은 ${r.dropped.length}칸은 뺐어요: ${r.dropped.join(", ")}` : "사건을 불러왔어요.");
      setPaste("");
      setPicking(false);
    } catch (e) {
      setNote(e instanceof Error && /[가-힣]/.test(e.message) ? e.message : "사건 파일을 읽지 못했어요.");
    }
  };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > CASE_MAX_CHARS * 3) setNote("파일이 너무 커요. 사건 파일이 맞는지 확인해 주세요.");
    else load(await f.text());
    if (file.current) file.current.value = "";
  };
  const copy = async (text: string, ok: string) => setNote((await copyText(text)) ? ok : "이 브라우저가 복사를 막았어요. 파일로 내려받아 주세요.");
  const topic = c && TOPICS.find((t) => t.id === c.topic);
  const questions = c && topic ? visibleQuestions(topic, c.answers) : [];
  const has = (q: Question) => c?.answers[q.key] !== undefined;
  const cur = questions.find((q) => q.key === back) ?? questions.find((q) => !has(q) && !skipped.includes(q.key));
  useAdsAfter(ready && !!c && !cur && !picking);
  const at = cur ? questions.indexOf(cur) : questions.length;
  const guide = c ? caseGuide(c.topic, c.answers) : null;
  const relief = c ? reliefSteps(c.answers.direction, monthsSince(String(c.answers.dueDate ?? ""), today)) : [];
  const next = view ? (view.deadlines.filter((d) => d.daysLeft >= 0).sort((x, y) => x.daysLeft - y.daysLeft)[0] ?? view.deadlines[0]) : undefined;
  const waiting = questions.find((q) => q.kind === "date" && !has(q));
  const known = questions.filter(has).length;
  const start = (id: string) => {
    put(newCase(id, today, newId()));
    setPicking(false);
    track("case_new", { ...TOOL, topic: id }, true);
  };
  const go = (q: Question, v?: string | number) => {
    setBack(null);
    if (v === undefined) {
      setSkipped((x) => (x.includes(q.key) ? x : [...x, q.key]));
      answer(q.key, undefined);
    } else answer(q.key, v);
  };

  if (!ready) return <p className="text-sm text-muted-foreground">사건을 읽고 있어요.</p>;
  const importer = (
    <details>
      <summary className={more}>저장한 파일이나 AI가 준 사건 불러오기</summary>
      <div className="space-y-2 pb-2">
        <label className={`inline-flex cursor-pointer items-center ${button}`}>사건 파일 고르기<input ref={file} type="file" accept=".json,application/json" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} /></label>
        <label className="block text-xs text-muted-foreground">또는 AI가 준 글(JSON) 붙여 넣기<textarea value={paste} onChange={(e) => setPaste(e.target.value)} spellCheck={false} className="mt-1 h-24 w-full rounded-md border border-border bg-background p-3 font-mono text-base text-foreground" /></label>
        <button type="button" className={button} disabled={!paste.trim()} onClick={() => load(paste)}>불러오기</button>
      </div>
    </details>
  );
  const message = <p className="mt-2 text-sm text-foreground empty:hidden" aria-live="polite">{note}</p>;

  if (!c || !view || !topic || picking) return (
    <section aria-labelledby="tc-pick" className="motion-step-in">
      <h2 id="tc-pick" className="text-xl font-bold text-foreground">어떤 일이에요?</h2>
      <PickGrid>{caseTopics().map((t) => <Pick key={t.id} {...(CASE_FACES[t.id] ?? { label: t.label })} onClick={() => start(t.id)} />)}</PickGrid>
      {box.cases.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-muted-foreground">하던 일 이어서 하기</h3>
          <ul className="mt-1 divide-y divide-border">
            {box.cases.map((x) => (
              <li key={x.id}><button type="button" className="flex min-h-11 w-full items-center justify-between gap-3 py-2 text-left text-sm font-semibold text-foreground" onClick={() => { store({ ...box, active: x.id }); setPicking(false); }}><span>{x.title}</span><span className="shrink-0 text-xs font-normal text-muted-foreground">{x.updatedOn}</span></button></li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-2">{importer}</div>
      {message}
      <p className="mt-2 text-xs leading-5 text-muted-foreground">적은 내용은 이 브라우저에만 저장하고 서버로 보내지 않아요. 이름·주민등록번호·계좌번호는 적지 않아도 돼요.</p>
    </section>
  );

  return (
    <div className="space-y-8">
      <section aria-label="아는 것 적기">
        <p className="flex items-center justify-between gap-3 text-sm text-foreground">
          <span className="min-w-0 break-words">{c.title} · {questions.length}가지 중 {known}가지 적음</span>
          <button type="button" className="min-h-11 shrink-0 font-semibold text-primary underline" onClick={() => setPicking(true)}>다른 일</button>
        </p>
        <div className="flex gap-1" aria-hidden="true">{questions.map((q) => <span key={q.key} className={`h-1.5 flex-1 rounded-full ${has(q) ? "bg-primary" : q === cur ? "bg-primary/40" : "bg-muted"}`} />)}</div>
        <div className="mt-4" aria-live="polite">
          {cur ? (
            <div key={`${c.id}-${cur.key}`} className="motion-step-in">
              <p className="text-xs font-semibold text-primary">{at + 1} / {questions.length}</p>
              <OneQuestion q={cur} value={c.answers[cur.key]} onAnswer={(v) => go(cur, v)} onSkip={() => go(cur)} />
              {at > 0 && <button type="button" className={`ml-4 ${textLink}`} onClick={() => setBack(questions[at - 1].key)}>이전 질문</button>}
            </div>
          ) : view.missing.length > 0 ? (
            <div>
              <p className="text-base font-semibold text-foreground">나중에 알게 되면 눌러서 적으세요</p>
              <ul>{view.missing.map((q) => <li key={q.key}><button type="button" className="min-h-11 text-left text-sm font-semibold text-primary underline" onClick={() => setBack(q.key)}>{q.ask}</button></li>)}</ul>
            </div>
          ) : <p className="text-base font-semibold text-foreground">물어볼 것은 다 적었어요.</p>}
        </div>
      </section>

      {(known > 0 || !cur) && (
        <section aria-labelledby="tc-next">
          {next ? (
            <>
              <h2 id="tc-next" className="text-2xl font-bold leading-9 text-foreground">{next.daysLeft >= 0 ? <>가까운 기한은 <span className="text-primary">{next.daysLeft === 0 ? "오늘" : `${next.daysLeft.toLocaleString("ko-KR")}일 뒤`}</span>예요</> : <>기한이 <span className="text-destructive">{(-next.daysLeft).toLocaleString("ko-KR")}일</span> 지났어요</>}</h2>
              <p className="mb-3 mt-1 text-sm text-muted-foreground">{next.due} · {next.label}{next.note ? ` (${next.note})` : ""}</p>
              <DeadlineChart title="오늘부터 남은 날" rows={view.deadlines} />
            </>
          ) : (
            <h2 id="tc-next" className="text-xl font-bold leading-8 text-foreground">{relief.length ? "빨리 고칠수록 가산세가 줄어요" : waiting ? "날짜를 적으면 기한이 그림으로 나와요" : view.flags.length ? "적은 내용으로 보면 이래요" : "조금만 더 알려 주세요"}</h2>
          )}
          {relief.length > 0 && <div className="mt-4"><CompareBars title="스스로 신고할 때 남는 신고 가산세" caption="신고 가산세 전체를 100으로 본 그림이에요. 늦게 낸 날만큼 붙는 이자는 따로예요. (국세기본법 제48조②)" items={relief} format={(n) => `${n}%`} /></div>}
          {view.flags.length > 0 && <ul className="mt-4 space-y-3">{view.flags.map((f) => <li key={f.text} className={`border-l-4 pl-3 text-sm leading-6 text-foreground ${f.tone === "warn" ? "border-warning" : "border-primary"}`}>{f.text}{f.cite && <span className="block text-xs text-muted-foreground">근거: {f.cite}</span>}</li>)}</ul>}
          {view.handOff && <p className="mt-3 text-sm font-semibold leading-6 text-foreground">{view.handOff}</p>}
        </section>
      )}

      {known > 0 && guide && (guide.ask || guide.ready.length > 0) && (
        <section aria-label="먼저 확인할 것" key={`${c.id}-${guide.ask?.id}`}>
          {guide.ask && <AskFirst ask={guide.ask} onPick={() => track("case_ask", { ...TOOL, topic: c.topic }, true)} />}
          <ReadyAnswers ready={guide.ready} onOpen={() => track("case_ready", { ...TOOL, topic: c.topic }, true)} />
        </section>
      )}

      <section aria-labelledby="tc-do">
        <h2 id="tc-do" className="text-base font-semibold text-foreground">이어서 계산하기</h2>
        <p className="mt-2 flex flex-wrap gap-2">{view.tools.map((t) => <a key={t.href} href={t.href} className="motion-press inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted">{t.label}</a>)}</p>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">양도세·상속세·증여세 계산기에서 「사건 파일 값 불러오기」를 누르면 여기 적은 값이 들어가요.</p>
        {c.receipts.length > 0 && (
          <details className="mt-2">
            <summary className={more}>담아 둔 계산과 근거 {c.receipts.length}건</summary>
            <ul className="divide-y divide-border">
              {c.receipts.map((r, i) => (
                <li key={`${r.tool}-${i}`} className="py-3 text-sm">
                  <p className="font-semibold text-foreground">{r.title ?? r.ruling?.docNo ?? r.tool}</p>
                  {r.answer && <p className="mt-1 leading-6 text-foreground">{r.answer}</p>}
                  {r.hasExample && <p className="mt-1 text-xs text-muted-foreground">예시 값이 섞인 계산이에요.</p>}
                  {r.changed && <p className="mt-1 text-foreground">해석이 바뀐 기록이 있어요. 바뀐 해석을 확인하세요.</p>}
                  <details className="mt-1">
                    <summary className="min-h-11 cursor-pointer py-2 text-xs text-muted-foreground">영수증 보기</summary>
                    <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-5 text-foreground">{receiptText(r)}</pre>
                    <button type="button" className={`mt-2 ${button}`} onClick={() => patch({ receipts: c.receipts.filter((_, j) => j !== i) })}>이 영수증 빼기</button>
                  </details>
                </li>
              ))}
            </ul>
          </details>
        )}
        <details>
          <summary className={more}>챙길 서류와 법 조문 보기</summary>
          <div className="space-y-3 pb-2 text-sm leading-6 text-foreground">
            <div><h3 className="font-semibold">챙길 서류</h3><ul className="list-disc pl-5">{view.documents.map((d) => <li key={d}>{d}</li>)}</ul></div>
            <div><h3 className="font-semibold">법 조문</h3><ul>{view.statutes.map((x) => <li key={x.cite}><a className="inline-flex min-h-11 items-center text-primary underline" href={x.url} target="_blank" rel="noopener">{x.cite} {x.title}</a></li>)}</ul></div>
          </div>
        </details>
        <details>
          <summary className={more}>적은 내용 모두 보고 고치기</summary>
          <div className="space-y-4 pb-2">
            <label className="block text-sm font-semibold text-foreground">사건 이름<input value={c.title} maxLength={80} onChange={(e) => patch({ title: e.target.value })} className={field} /></label>
            {questions.map((q) => <Answer key={`${c.id}-${q.key}`} q={q} value={c.answers[q.key]} onChange={(v) => answer(q.key, v)} />)}
            <label className="block text-sm font-semibold text-foreground">메모<textarea value={c.memo} maxLength={4000} onChange={(e) => patch({ memo: e.target.value })} className="mt-1 h-24 w-full rounded-md border border-border bg-background p-3 text-base font-normal text-foreground" /></label>
          </div>
        </details>
      </section>

      <section aria-labelledby="tc-take" className="space-y-3">
        <h2 id="tc-take" className="text-xl font-bold text-foreground">같은 설명을 두 번 하지 마세요</h2>
        <p className="text-sm leading-6 text-muted-foreground">정리한 글을 AI나 세무 대리인에게 그대로 넘기세요. 아직 모르는 것까지 적혀 있어 빠진 질문부터 이어서 물어봐요.</p>
        <button type="button" className={wide} onClick={() => void copy(caseMarkdown(c, today), "정리한 글을 복사했어요. AI나 세무 대리인에게 붙여 넣으세요.")}>정리한 글 복사</button>
        <button type="button" className={`w-full ${button}`} onClick={() => { saveBlob(new Blob([JSON.stringify(exportCase(c, today), null, 2)], { type: "application/json" }), `사건파일-${today}.json`); track("case_export", TOOL, true); }}>파일로 내려받기</button>
        {message}
        <details>
          <summary className={more}>불러오기와 지우기</summary>
          <div className="space-y-2 pb-2">
            {importer}
            {askDelete ? (
              <button type="button" className={button} onClick={() => { const cases = box.cases.filter((x) => x.id !== c.id); store({ active: cases[0]?.id ?? null, cases }, "사건을 이 기기에서 지웠어요."); }}>정말 지우기</button>
            ) : (
              <button type="button" className={button} onClick={() => setAskDelete(true)}>이 사건 지우기</button>
            )}
            <p className="text-xs leading-5 text-muted-foreground">사건은 이 브라우저에만 저장하고 서버로 보내지 않아요. 여럿이 쓰는 컴퓨터라면 파일로 내려받은 뒤 지워 주세요.</p>
          </div>
        </details>
      </section>
    </div>
  );
}
