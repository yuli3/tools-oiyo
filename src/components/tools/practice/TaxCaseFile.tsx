// 사건 파일 (2026-12-23). 사실을 한 번만 적고 계산기·AI·세무 대리인에게 같은 것을 넘겨요.
// 세운 원칙: 한 가지씩 묻고, 기한 그림 먼저, 우리가 먼저 묻고 답도 준비하고, 자세한 정보는 펼치면 차례로.
// 2026-12-27: 처음 보이는 것은 쉬운 화면(한 번에 하나씩 묻기 → 할 일 통장)이고, 전에 있던 화면은 「자세히 보기」예요.
// 정리 규칙: lib/tax-case.ts(질문·기한은 법령 길잡이와 같은 코드). 저장: lib/tax-case-store.ts(이 기기에만).
import { useEffect, useMemo, useRef, useState } from "react";
import { CASE_FACES, caseGuide, reliefSteps } from "../../../lib/tax-case-guide";
import { CASE_MAX_CHARS, caseMarkdown, caseTopics, caseView, cleanAnswers, exportCase, newCase, parseCase, type TaxCase } from "../../../lib/tax-case";
import { MAX_CASES, activeCase, localToday, newId, putCase, readBox, readMarks, writeBox, writeMarks, type CaseBox, type Marks } from "../../../lib/tax-case-store";
import { easyQuestions, koDate } from "../../../lib/tax-easy";
import { receiptText } from "../../../lib/tax-receipt";
import { TOPICS, monthsSince, visibleQuestions, type Question } from "../../../lib/kr-expert-guide-2026";
import CompareBars from "../viz/CompareBars";
import DeadlineChart from "../viz/DeadlineChart";
import MoneyField from "../viz/MoneyField";
import { track } from "../viz/track";
import { copyText, saveBlob } from "./copyText";
import { HelpBar, bigSub, useHeadingFocus } from "./EasyParts";
import { AskFirst, Pick, PickGrid, ReadyAnswers, button, field, more, useAdsAfter, wide } from "./GuideParts";
import { EasyAsk, EasyResult } from "./TaxCaseEasy";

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

export default function TaxCaseFile() {
  const [box, setBox] = useState<CaseBox>({ active: null, cases: [] });
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState("");
  const [askDelete, setAskDelete] = useState(false);
  const [paste, setPaste] = useState("");
  const [picking, setPicking] = useState(false);
  const [detail, setDetail] = useState(false);
  // 「잘 모르겠어요」와 도장은 이 기기에 따로 적어요. 사건 파일에는 답만 남아요.
  const [marks, setMarksState] = useState<Marks>({ done: [], skipped: [] });
  const [back, setBack] = useState<string | null>(null);
  // 사용자가 한 번이라도 고른 뒤에만 새 제목으로 초점을 옮겨요. 처음 열 때는 움직이지 않아요.
  const moved = useRef(false);
  const file = useRef<HTMLInputElement>(null);
  const today = localToday();
  useEffect(() => {
    const saved = readBox();
    setBox(saved);
    if (saved.active) setMarksState(readMarks(saved.active));
    setReady(true);
  }, []);
  const c = activeCase(box);
  const view = useMemo(() => (c ? caseView(c, today) : null), [c, today]);

  const store = (next: CaseBox, message = "") => {
    if (next.active !== box.active) {
      setMarksState(next.active ? readMarks(next.active) : { done: [], skipped: [] });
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
  const setMarks = (m: Marks) => {
    setMarksState(m);
    if (c) writeMarks(c.id, m);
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
  const cur = questions.find((q) => q.key === back) ?? questions.find((q) => !has(q) && !marks.skipped.includes(q.key));
  useAdsAfter(ready && !!c && !cur && !picking);
  const easy = c ? easyQuestions(c.topic, c.answers) : [];
  const curEasy = cur && easy.find((q) => q.key === cur.key);
  const pickHead = useHeadingFocus(!c || picking ? "pick" : "work");
  const at = cur ? questions.indexOf(cur) : questions.length;
  const guide = c ? caseGuide(c.topic, c.answers) : null;
  const relief = c ? reliefSteps(c.answers.direction, monthsSince(String(c.answers.dueDate ?? ""), today)) : [];
  const next = view ? (view.deadlines.filter((d) => d.daysLeft >= 0).sort((x, y) => x.daysLeft - y.daysLeft)[0] ?? view.deadlines[0]) : undefined;
  const waiting = questions.find((q) => q.kind === "date" && !has(q));
  const known = questions.filter(has).length;
  const start = (id: string) => {
    moved.current = true;
    put(newCase(id, today, newId()));
    setPicking(false);
    track("case_new", { ...TOOL, topic: id }, true);
  };
  const go = (q: Question, v?: string | number) => {
    moved.current = true;
    setBack(null);
    if (v === undefined) {
      if (!marks.skipped.includes(q.key)) setMarks({ ...marks, skipped: [...marks.skipped, q.key] });
      answer(q.key, undefined);
    } else answer(q.key, v);
  };

  if (!ready) return <p className="text-lg text-muted-foreground">사건을 읽고 있어요.</p>;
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
    <section aria-labelledby="tc-pick" className="motion-step-in break-keep">
      <h2 id="tc-pick" ref={pickHead} tabIndex={-1} className="scroll-mt-20 font-sans text-2xl font-bold leading-9 text-foreground outline-none">어떤 일이 있으세요?</h2>
      <PickGrid>{caseTopics().map((t) => <Pick key={t.id} {...(CASE_FACES[t.id] ?? { label: t.label })} onClick={() => start(t.id)} />)}</PickGrid>
      {box.cases.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-bold text-foreground">하던 일 이어서 하기</h3>
          <ul className="mt-1 divide-y divide-border">
            {box.cases.map((x) => (
              <li key={x.id}><button type="button" className="flex min-h-14 w-full items-center justify-between gap-3 py-2 text-left text-lg font-semibold text-foreground" onClick={() => { store({ ...box, active: x.id }); setPicking(false); }}><span>{x.title}</span><span className="shrink-0 text-base font-normal text-muted-foreground">{koDate(x.updatedOn)}</span></button></li>
            ))}
          </ul>
        </div>
      )}
      <p className="my-5 text-base leading-7 text-muted-foreground">적은 내용은 이 기기에만 남아요. 이름이나 주민등록번호는 묻지 않아요.</p>
      <HelpBar />
      <div className="mt-2">{importer}</div>
      {message}
    </section>
  );

  const progress = <div className="flex gap-1.5" role="img" aria-label={`질문 ${questions.length}개 가운데 ${Math.min(at + 1, questions.length)}번째`}>{questions.map((q, i) => <span key={q.key} className={`h-2 flex-1 rounded-full ${i < at ? "bg-primary" : i === at ? "bg-primary/50" : "bg-muted"}`} />)}</div>;
  if (cur && curEasy) return (
    <section aria-label="질문" className="space-y-6 break-keep">
      <div>
        <p className="mb-3 flex items-center justify-between gap-3">
          <button type="button" className="min-h-12 text-lg font-bold text-primary" onClick={() => (at > 0 ? setBack(questions[at - 1].key) : setPicking(true))}>← 뒤로</button>
          <span className="text-lg text-muted-foreground">{at + 1} / {questions.length}</span>
        </p>
        {progress}
      </div>
      <EasyAsk key={`${c.id}-${cur.key}`} q={curEasy} value={c.answers[cur.key]} today={today} focus={moved.current || back !== null} onAnswer={(v) => go(cur, v)} onSkip={() => go(cur)} />
      <HelpBar />
    </section>
  );
  if (!detail) return (
    <>
      <EasyResult focus={moved.current} c={c} view={view} relief={relief} questions={easy} marks={marks} today={today} onMarks={setMarks} onEdit={setBack} onOther={() => setPicking(true)} onDetail={() => { setDetail(true); track("case_detail", TOOL, true); }} onTrack={(e) => track(e, { ...TOOL, topic: c.topic }, true)} />
      {message}
    </>
  );

  return (
    <div className="space-y-8 break-keep">
      <section aria-label="아는 것">
        <button type="button" className={bigSub} onClick={() => setDetail(false)}>← 할 일 통장으로</button>
        <p className="mt-3 flex items-center justify-between gap-3 text-sm text-foreground">
          <span className="min-w-0 break-words">{c.title} · {questions.length}가지 중 {known}가지 적음</span>
          <button type="button" className="min-h-11 shrink-0 font-semibold text-primary underline" onClick={() => setPicking(true)}>다른 일</button>
        </p>
        {view.missing.length > 0 && (
          <div className="mt-2">
            <p className="text-base font-semibold text-foreground">나중에 알게 되면 눌러서 적으세요</p>
            <ul>{view.missing.map((q) => <li key={q.key}><button type="button" className="min-h-11 text-left text-sm font-semibold text-primary underline" onClick={() => setBack(q.key)}>{q.ask}</button></li>)}</ul>
          </div>
        )}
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
              <button type="button" className={button} onClick={() => { const cases = box.cases.filter((x) => x.id !== c.id); writeMarks(c.id, { done: [], skipped: [] }); store({ active: cases[0]?.id ?? null, cases }, "사건을 이 기기에서 지웠어요."); }}>정말 지우기</button>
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
