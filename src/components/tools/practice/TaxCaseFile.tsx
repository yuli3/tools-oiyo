// 사건 파일 (2026-12-23). 사실을 한 번만 적고 계산기·AI·세무 대리인에게 같은 것을 넘겨요.
// 정리 규칙: lib/tax-case.ts(질문·기한은 법령 길잡이와 같은 코드). 저장: lib/tax-case-store.ts(이 기기에만).
import { useEffect, useMemo, useRef, useState } from "react";
import { CASE_MAX_CHARS, caseMarkdown, caseTopics, caseView, cleanAnswers, exportCase, newCase, parseCase, type TaxCase } from "../../../lib/tax-case";
import { MAX_CASES, activeCase, localToday, newId, putCase, readBox, writeBox, type CaseBox } from "../../../lib/tax-case-store";
import { receiptText } from "../../../lib/tax-receipt";
import type { Question } from "../../../lib/kr-expert-guide-2026";
import { TOPICS, visibleQuestions } from "../../../lib/kr-expert-guide-2026";
import DeadlineChart from "../viz/DeadlineChart";
import MoneyField from "../viz/MoneyField";
import { track } from "../viz/track";
import { copyText, saveBlob } from "./copyText";

const TOOL = { tool_id: "tax-case-file" };
const button = "min-h-11 rounded-md border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-50";
const primary = "min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50";
const field = "mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground";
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
  const file = useRef<HTMLInputElement>(null);
  const today = localToday();
  useEffect(() => {
    setBox(readBox());
    setReady(true);
  }, []);
  const c = activeCase(box);
  const view = useMemo(() => (c ? caseView(c, today) : null), [c, today]);

  const store = (next: CaseBox, message = "") => {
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

  if (!ready) return <p className="text-sm text-muted-foreground">사건을 읽고 있어요.</p>;
  return (
    <div className="space-y-6">
      <section aria-labelledby="tc-pick" className="space-y-3">
        <h3 id="tc-pick" className="text-base font-semibold text-foreground">{c ? "1. 사건 고르기" : "어떤 일인가요?"}</h3>
        {box.cases.length > 1 && (
          <label className="block text-sm text-foreground">
            열어 둔 사건
            <select value={box.active ?? ""} onChange={(e) => store({ ...box, active: e.target.value })} className={field}>
              {box.cases.map((x) => <option key={x.id} value={x.id}>{x.title} ({x.updatedOn})</option>)}
            </select>
          </label>
        )}
        {(() => {
          const starters = (
            <ul className="space-y-2">
              {caseTopics().map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => { put(newCase(t.id, today, newId())); track("case_new", { ...TOOL, topic: t.id }, true); }} className="min-h-11 w-full rounded-md border border-border bg-background px-4 py-2 text-left text-sm font-semibold text-foreground hover:bg-muted">{t.label}</button>
                </li>
              ))}
            </ul>
          );
          return c ? <details><summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-foreground">새 사건 만들기</summary>{starters}</details> : starters;
        })()}
        <details>
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-foreground">저장한 파일이나 AI가 준 사건 불러오기</summary>
          <div className="space-y-2">
            <label className={`inline-flex cursor-pointer items-center ${button}`}>사건 파일 고르기<input ref={file} type="file" accept=".json,application/json" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} /></label>
            <label className="block text-xs text-muted-foreground">또는 JSON 붙여 넣기<textarea value={paste} onChange={(e) => setPaste(e.target.value)} spellCheck={false} className="mt-1 h-24 w-full rounded-md border border-border bg-background p-3 font-mono text-base text-foreground" /></label>
            <button type="button" className={button} disabled={!paste.trim()} onClick={() => load(paste)}>불러오기</button>
          </div>
        </details>
        <p className="text-xs leading-5 text-muted-foreground">사건은 이 브라우저에만 저장하고 서버로 보내지 않아요. 여럿이 쓰는 컴퓨터라면 파일로 내려받은 뒤 지워 주세요. 이름·주민등록번호·계좌번호는 적지 않아도 돼요.</p>
        <p className="text-sm text-foreground" aria-live="polite">{note}</p>
      </section>

      {c && view && topic && (
        <>
          <section aria-labelledby="tc-facts" className="space-y-4">
            <h3 id="tc-facts" className="text-base font-semibold text-foreground">2. 아는 것만 적기</h3>
            <label className="block text-sm font-semibold text-foreground">사건 이름<input value={c.title} maxLength={80} onChange={(e) => patch({ title: e.target.value })} className={field} /></label>
            {visibleQuestions(topic, c.answers).map((q) => <Answer key={`${c.id}-${q.key}`} q={q} value={c.answers[q.key]} onChange={(v) => answer(q.key, v)} />)}
            <label className="block text-sm font-semibold text-foreground">메모<textarea value={c.memo} maxLength={4000} onChange={(e) => patch({ memo: e.target.value })} className="mt-1 h-24 w-full rounded-md border border-border bg-background p-3 text-base font-normal text-foreground" /></label>
          </section>

          <section aria-labelledby="tc-view" className="space-y-4">
            <h3 id="tc-view" className="text-base font-semibold text-foreground">3. 지금까지 정리</h3>
            <p className="text-sm text-foreground">{view.missing.length ? `아직 모르는 것이 ${view.missing.length}가지예요. 먼저 확인할 것: ${view.missing[0].ask}` : "물어볼 것은 다 채웠어요."}</p>
            {view.deadlines.length > 0 && <DeadlineChart title="기한" rows={view.deadlines} />}
            {view.flags.length > 0 && <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-foreground">{view.flags.map((f) => <li key={f.text}>{f.text}{f.cite && <span className="text-xs text-muted-foreground"> ({f.cite})</span>}</li>)}</ul>}
            <div>
              <p className="text-sm font-semibold text-foreground">이어서 계산하기</p>
              <p className="mt-2 flex flex-wrap gap-2">{view.tools.map((t) => <a key={t.href} href={t.href} className="inline-flex min-h-11 items-center rounded-full border border-border px-3 text-sm text-foreground hover:bg-muted">{t.label}</a>)}</p>
              <p className="mt-1 text-xs text-muted-foreground">양도세·상속세·증여세 계산기에서는 「사건 파일 값 불러오기」로 여기 적은 값을 넣을 수 있어요.</p>
            </div>
          </section>

          <section aria-labelledby="tc-receipts" className="space-y-3">
            <h3 id="tc-receipts" className="text-base font-semibold text-foreground">4. 계산과 근거 {c.receipts.length}건</h3>
            {c.receipts.length === 0 && <p className="text-sm text-muted-foreground">계산기 결과 아래 「사건 파일에 담기」를 누르면 여기에 쌓여요.</p>}
            <ul className="space-y-2">
              {c.receipts.map((r, i) => (
                <li key={`${r.tool}-${i}`} className="rounded-md border border-border bg-background p-3 text-sm">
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
          </section>

          <section aria-labelledby="tc-take" className="space-y-3">
            <h3 id="tc-take" className="text-base font-semibold text-foreground">5. 넘기기</h3>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={primary} onClick={() => { saveBlob(new Blob([JSON.stringify(exportCase(c, today), null, 2)], { type: "application/json" }), `사건파일-${today}.json`); track("case_export", TOOL, true); }}>사건 파일 내려받기</button>
              <button type="button" className={button} onClick={() => void copy(caseMarkdown(c, today), "정리한 글을 복사했어요. AI나 세무 대리인에게 붙여 넣으세요.")}>정리한 글 복사</button>
              {askDelete ? (
                <button type="button" className={button} onClick={() => { const cases = box.cases.filter((x) => x.id !== c.id); store({ active: cases[0]?.id ?? null, cases }, "사건을 이 기기에서 지웠어요."); }}>정말 지우기</button>
              ) : (
                <button type="button" className={button} onClick={() => setAskDelete(true)}>이 사건 지우기</button>
              )}
            </div>
            <p className="text-xs leading-5 text-muted-foreground">내려받은 파일을 Claude 같은 AI에 올리면 빠진 질문부터 이어서 물어봐요. AI가 돌려준 사건도 위에서 다시 불러올 수 있어요.</p>
          </section>
        </>
      )}
    </div>
  );
}
