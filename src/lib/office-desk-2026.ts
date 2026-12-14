// 실무 오피스 새 화면 (2026-12-14, 세운 "이대로 진행"): 층·방 은유 대신 "무슨 일로 오셨어요?" 한 줄에서 시작하고,
// 같은 사실을 세 가지 깊이(처음 온 사람 · 일로 다루는 사람 · 전문가)로 보여요.
// 전문가 화면은 실무 프로그램 구조(왼쪽 업무 메뉴 · 가운데 신고리스트 · 오른쪽 근거 찾기)를 따라요.
// 새 계산·새 기한 값은 없어요. 여기는 화면이 쓰는 순수 함수만 있어요(단계 건수, CSV, 자문 메모 글).
// 수임처 목록은 브라우저(localStorage)에만 있고 서버로 가지 않아요. 전자신고·홈택스 연결·대리는 하지 않아요.

export const OFFICE_DESK_AS_OF = "2026-12-14";

export type Depth = "easy" | "work" | "pro";
export const DEPTHS: { id: Depth; label: string; sub: string }[] = [
  { id: "easy", label: "처음이에요", sub: "내 일을 쉬운 말로, 할 일과 기한부터" },
  { id: "work", label: "일로 다뤄요", sub: "경리·총무·사장님: 마감, 바뀌는 값, 대장" },
  { id: "pro", label: "전문가예요", sub: "수임처 신고리스트와 근거 찾기" },
];

export type WorkId = "yearend" | "vat" | "withholding" | "income" | "corp";
/** 업무별 단계 이름. 사무실에서 일이 흘러가는 순서일 뿐, 법정 절차 이름이 아니에요. */
export const WORKS: { id: WorkId; label: string; stages: string[] }[] = [
  { id: "yearend", label: "연말정산", stages: ["안내 보냄", "명단 등록", "동의 받는 중", "자료 받음", "계산 검토", "지급명세서"] },
  { id: "vat", label: "부가세", stages: ["자료 요청", "자료 받음", "작성", "검토", "신고", "납부 안내"] },
  { id: "withholding", label: "급여·원천세", stages: ["급여 자료 요청", "자료 받음", "급여대장", "검토", "신고", "납부 안내"] },
  { id: "income", label: "종소세", stages: ["자료 요청", "자료 받음", "작성", "검토", "신고", "납부 안내"] },
  { id: "corp", label: "법인세", stages: ["결산 자료 요청", "자료 받음", "결산", "세무조정", "신고", "납부 안내"] },
];
export const workById = (id: WorkId) => WORKS.find((w) => w.id === id) ?? WORKS[0];

export interface Matter {
  id: string;
  work: WorkId;
  /** 수임처 이름(브라우저에만 저장) */
  name: string;
  owner: string;
  /** 근로자 수 등 건수. 모르면 0 */
  heads: number;
  /** 0부터 시작하는 단계 번호 */
  stage: number;
  /** 다음 기한 YYYY-MM-DD, 없으면 "" */
  due: string;
  memo: string;
}

const clampStage = (m: Matter) => Math.max(0, Math.min(workById(m.work).stages.length - 1, Math.trunc(m.stage) || 0));

/** 한 업무의 단계별 수임처 수와 건수 합계 */
export function stageCounts(matters: Matter[], work: WorkId): { stage: string; clients: number; heads: number }[] {
  const w = workById(work);
  const out = w.stages.map((stage) => ({ stage, clients: 0, heads: 0 }));
  for (const m of matters) {
    if (m.work !== work) continue;
    const s = out[clampStage(m)];
    s.clients += 1;
    s.heads += Math.max(0, Math.trunc(m.heads) || 0);
  }
  return out;
}

export type SortKey = "name" | "owner" | "stage" | "due";
/** 표 정렬. 기한이 비어 있으면 맨 뒤로 가요. */
export function sortMatters(matters: Matter[], key: SortKey, desc = false): Matter[] {
  const val = (m: Matter) => (key === "stage" ? String(clampStage(m)).padStart(2, "0") : key === "due" ? m.due || "9999-99-99" : (m[key] || "").toLowerCase());
  const out = [...matters].sort((a, b) => (val(a) < val(b) ? -1 : val(a) > val(b) ? 1 : a.name < b.name ? -1 : 1));
  return desc ? out.reverse() : out;
}

/** 오늘부터 기한까지 남은 날. 기한이 없으면 null */
export function daysLeft(today: string, due: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return null;
  return Math.round((Date.parse(`${due}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
}

const csvCell = (v: string | number) => {
  let s = String(v ?? "");
  // 스프레드시트가 수식으로 읽지 않게 막아요.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** 신고리스트를 CSV로. 맨 앞에 BOM을 붙여 엑셀에서 한글이 깨지지 않게 해요. */
export function mattersCsv(matters: Matter[]): string {
  const rows = [["업무", "수임처", "담당", "건수", "단계", "다음 기한", "메모"].join(",")];
  for (const m of matters) {
    const w = workById(m.work);
    rows.push([w.label, m.name, m.owner, Math.max(0, Math.trunc(m.heads) || 0), w.stages[clampStage(m)], m.due, m.memo].map(csvCell).join(","));
  }
  return `﻿${rows.join("\r\n")}\r\n`;
}

export interface MemoSource {
  law: string;
  article: string;
  title: string;
  plain: string;
  url: string;
}

export const MEMO_FOOTER = "일반 정보예요. 풀이는 쉬운 말 요약이고 원문이 아니에요. 조문 원문과 시행일은 국가법령정보센터에서 확인하세요. 세무·법률 자문이나 신고 대리가 아니에요.";

/** 자문 메모 글. 답에 쓴 근거와 쓰지 않았지만 본 자료를 나눠 적어요. */
export function memoText(o: { question: string; answer: string; cited: MemoSource[]; seen: MemoSource[]; today: string }): string {
  const line = (s: MemoSource, i: number) => `${i + 1}. ${s.law} ${s.article} (${s.title})\n   ${s.plain}\n   ${s.url}`;
  const out = [`자문 메모 · ${o.today}`, "", "■ 질문", o.question.trim() || "(적지 않음)", "", "■ 검토 의견", o.answer.trim() || "(적지 않음)", "", `■ 답에 쓴 근거 ${o.cited.length}건`];
  out.push(o.cited.length ? o.cited.map(line).join("\n") : "(고르지 않음)");
  if (o.seen.length) out.push("", `■ 답에 쓰지 않았지만 본 자료 ${o.seen.length}건`, o.seen.map(line).join("\n"));
  out.push("", MEMO_FOOTER);
  return out.join("\n");
}

/** 입구에서 바로 누르는 예시 창구 (kr-desks-2026의 id) */
export const ENTRY_DESK_IDS = ["unpaid", "deposit", "startbiz", "death", "misreport", "taxnotice", "quit", "dismissal"];
