// 사건 파일 (2026-12-23, 세무 서비스 연동 계획 3번). 사실·날짜·계산·근거·남은 질문을 파일 하나에 담아
// 웹 도구와 AI가 같이 읽어요. 저장은 사용자 기기에만 하고(tax-case-store.ts), 여기는 순수 함수만 둬요.
// 질문·기한·조문은 새로 만들지 않고 법령 길잡이(kr-expert-guide-2026.ts intake)를 그대로 써요.
// api-oiyo의 MCP 도구 build_kr_tax_case_file도 이 파일의 복사본을 써요(sync-tools-tax.mjs).
import { DISCLAIMER, TOPICS, intake, visibleQuestions, type Answers } from "./kr-expert-guide-2026.ts";
import { RECEIPT_FORMAT, receiptText, type Receipt } from "./tax-receipt.ts";

export const CASE_FORMAT = "oiyo-tax-case/1";
export const CASE_TOPIC_IDS = ["tax-home-sale", "tax-estate", "tax-fix", "tax-dispute", "acc-books"];
export const CASE_MAX_RECEIPTS = 40;
export const CASE_MAX_CHARS = 300_000;

export interface TaxCase {
  format: typeof CASE_FORMAT;
  id: string;
  title: string;
  topic: string;
  answers: Answers;
  receipts: Receipt[];
  memo: string;
  createdOn: string;
  updatedOn: string;
}

export const caseTopics = () => CASE_TOPIC_IDS.map((id) => TOPICS.find((t) => t.id === id)!).map(({ id, label, plain }) => ({ id, label, plain }));
const topicOf = (id: string) => {
  const t = CASE_TOPIC_IDS.includes(id) ? TOPICS.find((x) => x.id === id) : undefined;
  if (!t) throw new Error("사건 종류를 알 수 없어요.");
  return t;
};
const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(v).toISOString().slice(0, 10) === v;
const safeDate = (v: unknown): v is string => {
  try { return isDate(v); } catch { return false; }
};

/** 질문에 있는 답만, 질문에 맞는 모양일 때만 남겨요. 버린 칸 이름을 같이 돌려줘요. */
export function cleanAnswers(topicId: string, answers: Record<string, unknown>): { answers: Answers; dropped: string[] } {
  const topic = topicOf(topicId);
  const kept: Answers = {};
  const dropped: string[] = [];
  for (const [key, value] of Object.entries(answers ?? {})) {
    if (value === "" || value === null || value === undefined) continue;
    const q = topic.questions.find((x) => x.key === key);
    const ok = q && (q.kind === "date" ? safeDate(value)
      : q.kind === "number" ? typeof value === "number" && Number.isFinite(value) && value >= 0
      : q.kind === "yesno" ? value === "yes" || value === "no" || typeof value === "boolean"
      : q.options?.some((o) => o.value === value));
    if (!ok) { dropped.push(key); continue; }
    kept[key] = q!.kind === "yesno" && typeof value === "boolean" ? (value ? "yes" : "no") : (value as string | number);
  }
  return { answers: kept, dropped };
}

export function newCase(topic: string, today: string, id: string, title = ""): TaxCase {
  const t = topicOf(topic);
  return { format: CASE_FORMAT, id, title: title.trim() || t.label, topic, answers: {}, receipts: [], memo: "", createdOn: today, updatedOn: today };
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);
const httpUrl = (v: unknown) => (typeof v === "string" && /^https:\/\//.test(v) ? v.slice(0, 500) : null);

/** 파일·AI에서 온 영수증. 아는 칸만 옮기고, 모르는 칸은 버려요. */
export function cleanReceipt(raw: unknown): Receipt | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (r.format !== RECEIPT_FORMAT || typeof r.kind !== "string" || typeof r.tool !== "string" || !safeDate(r.madeOn)) return null;
  const list = (v: unknown) => (Array.isArray(v) ? v : []);
  const out: Receipt = { format: RECEIPT_FORMAT, kind: r.kind.slice(0, 40), tool: r.tool.slice(0, 80), madeOn: r.madeOn };
  const title = str(r.title, 120), answer = str(r.answer, 500);
  if (title) out.title = title;
  if (answer) out.answer = answer;
  const facts = list(r.facts).slice(0, 40).flatMap((f) => (f && typeof f.label === "string" && typeof f.value === "string" ? [{ label: f.label.slice(0, 80), value: f.value.slice(0, 200) }] : []));
  if (facts.length) out.facts = facts;
  if (r.inputs && typeof r.inputs === "object" && !Array.isArray(r.inputs) && JSON.stringify(r.inputs).length <= 8000) out.inputs = r.inputs as Record<string, unknown>;
  const basis = list(r.basis).filter((b): b is string => typeof b === "string").slice(0, 20).map((b) => b.slice(0, 300));
  if (basis.length) out.basis = basis;
  if (safeDate(r.baseDate)) out.baseDate = r.baseDate;
  const page = httpUrl(r.page);
  if (page) out.page = page;
  if (r.ruling && typeof r.ruling === "object") {
    const g = r.ruling as Record<string, unknown>;
    out.ruling = { docNo: str(g.docNo, 100) ?? null, date: str(g.date, 20) ?? null, title: str(g.title, 300) ?? null, url: httpUrl(g.url) };
  }
  if (r.kind === "ruling") out.changed = r.changed === true ? true : null;
  if (r.hasExample === true) out.hasExample = true;
  return out;
}

const sameReceipt = (a: Receipt, b: Receipt) => a.tool === b.tool && JSON.stringify([a.inputs, a.ruling?.docNo]) === JSON.stringify([b.inputs, b.ruling?.docNo]);
/** 같은 도구에 같은 값을 넣은 영수증은 새것으로 바꿔요. 오래된 것부터 버려요. */
export function addReceipt(c: TaxCase, r: Receipt, today: string): TaxCase {
  return { ...c, receipts: [...c.receipts.filter((x) => !sameReceipt(x, r)), r].slice(-CASE_MAX_RECEIPTS), updatedOn: today };
}

/** 이미 답한 칸은 그대로 두고 빈 칸만 채워요. */
export function fillAnswers(c: TaxCase, answers: Answers, today: string): TaxCase {
  const { answers: next } = cleanAnswers(c.topic, answers);
  // 상속 사건에 증여 계산 값을 섞지 않아요.
  if (c.answers.kind && next.kind && c.answers.kind !== next.kind) return c;
  return { ...c, answers: { ...next, ...c.answers }, updatedOn: today };
}

const showAnswer = (q: { kind: string; unit?: string; options?: { value: string; label: string }[] }, v: unknown) => {
  if (q.kind === "yesno") return v === "yes" || v === true ? "예" : "아니요";
  if (q.kind === "number") {
    const unit: Record<string, string> = { won: "원", months: "개월", days: "일", people: "명", count: "", years: "년", sqm: "㎡" };
    return `${Number(v).toLocaleString("ko-KR")}${unit[q.unit ?? "count"] ?? ""}`;
  }
  return q.options?.find((o) => o.value === v)?.label ?? String(v);
};

/** 화면과 파일이 같이 쓰는 정리본: 아는 사실, 남은 질문, 기한, 확인할 것, 근거 */
export function caseView(c: TaxCase, today: string) {
  const topic = topicOf(c.topic);
  const r = intake(c.topic, c.answers, today, 99);
  const facts = visibleQuestions(topic, c.answers).filter((q) => c.answers[q.key] !== undefined).map((q) => ({ key: q.key, ask: q.ask, answer: showAnswer(q, c.answers[q.key]) }));
  return {
    title: c.title, topic: r.topic.label, asOf: today, facts,
    missing: r.nextQuestions, readiness: r.readiness,
    deadlines: r.deadlines, flags: r.flags, handOff: r.handOff, documents: r.documents, tools: r.tools,
    statutes: r.statutes.map(({ law, article, title, url }) => ({ cite: `${law} ${article}`, title, url })),
    changedRulings: c.receipts.filter((x) => x.kind === "ruling" && x.changed).map((x) => x.ruling?.docNo ?? ""),
  };
}

export function caseMarkdown(c: TaxCase, today: string): string {
  const v = caseView(c, today);
  const out = [`# ${v.title}`, `종류: ${v.topic} · 정리한 날: ${today}`, "", "## 아는 사실", ...(v.facts.length ? v.facts.map((f) => `- ${f.ask} ${f.answer}`) : ["- 아직 없음"])];
  if (v.missing.length) out.push("", "## 아직 모르는 것", ...v.missing.map((q) => `- ${q.ask} (${q.why})`));
  if (v.deadlines.length) out.push("", "## 기한", ...v.deadlines.map((d) => `- ${d.due} ${d.label} (${d.daysLeft >= 0 ? `${d.daysLeft}일 남음` : `${-d.daysLeft}일 지남`}, ${d.cite})${d.note ? ` ${d.note}` : ""}`));
  if (v.flags.length) out.push("", "## 확인할 것", ...v.flags.map((f) => `- ${f.text}${f.cite ? ` (${f.cite})` : ""}`));
  if (c.memo) out.push("", "## 메모", c.memo);
  if (c.receipts.length) out.push("", "## 계산과 근거", ...c.receipts.flatMap((r) => [receiptText(r), ""]));
  out.push("", "## 챙길 서류", ...v.documents.map((d) => `- ${d}`));
  if (v.handOff) out.push("", `세무 대리인에게: ${v.handOff}`);
  out.push("", DISCLAIMER);
  return out.join("\n");
}

const READ_ME = "OIYO 사건 파일이에요. case에 사실과 근거가 있고 summary는 그날 기준으로 정리한 것이에요. AI에게: missing에 있는 질문을 먼저 묻고, 세액·기한은 계산 도구로 다시 확인하고, 없는 근거를 지어내지 마세요. 이어서 정리하면 case의 모양을 그대로 지켜 돌려주세요.";

export function exportCase(c: TaxCase, today: string) {
  return { readMe: READ_ME, case: c, summary: caseView(c, today) };
}

/** 내보낸 파일이나 AI가 돌려준 글에서 사건을 읽어요. 모양이 틀린 칸은 버리고 무엇을 버렸는지 알려 줘요. */
export function parseCase(input: unknown, today: string): { case: TaxCase; dropped: string[] } {
  let raw = input;
  if (typeof raw === "string") {
    if (raw.length > CASE_MAX_CHARS) throw new Error("파일이 너무 커요. 사건 파일이 맞는지 확인해 주세요.");
    try { raw = JSON.parse(raw); } catch { throw new Error("사건 파일(JSON)로 읽지 못했어요. 이 화면에서 저장한 파일인지 확인해 주세요."); }
  }
  const outer = raw as Record<string, unknown> | null;
  const r = (outer && typeof outer === "object" && outer.case ? outer.case : outer) as Record<string, unknown> | null;
  if (!r || typeof r !== "object" || r.format !== CASE_FORMAT) throw new Error("사건 파일이 아니에요. 이 화면에서 저장한 파일인지 확인해 주세요.");
  const topic = String(r.topic);
  topicOf(topic);
  const { answers, dropped } = cleanAnswers(topic, (r.answers && typeof r.answers === "object" ? r.answers : {}) as Record<string, unknown>);
  const list = Array.isArray(r.receipts) ? r.receipts.slice(-CASE_MAX_RECEIPTS) : [];
  const receipts = list.map(cleanReceipt).filter((x): x is Receipt => x !== null);
  if (receipts.length < list.length) dropped.push(`receipts ${list.length - receipts.length}`);
  const base = newCase(topic, today, str(r.id, 60) || `case-${today}`, str(r.title, 80) ?? "");
  return {
    case: { ...base, answers, receipts, memo: str(r.memo, 4000) ?? "", createdOn: safeDate(r.createdOn) ? r.createdOn : today, updatedOn: safeDate(r.updatedOn) ? r.updatedOn : today },
    dropped,
  };
}
