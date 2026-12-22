// 사건 파일 저장소 (2026-12-23). 이 브라우저의 localStorage에만 두고 서버로 보내지 않아요.
// 막힌 브라우저(비공개 창 등)에서는 저장이 안 되니 결과를 참/거짓으로 돌려줘 화면이 알리게 해요.
import type { TaxCase } from "./tax-case.ts";

const KEY = "oiyo-tax-case/1";
export const MAX_CASES = 20;
export interface CaseBox {
  active: string | null;
  cases: TaxCase[];
}
const EMPTY: CaseBox = { active: null, cases: [] };

export function readBox(): CaseBox {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as CaseBox | null;
    if (!raw || !Array.isArray(raw.cases)) return EMPTY;
    const cases = raw.cases.filter((c) => c && c.format === "oiyo-tax-case/1" && c.id && c.answers && Array.isArray(c.receipts));
    return { active: cases.some((c) => c.id === raw.active) ? raw.active : (cases[0]?.id ?? null), cases };
  } catch {
    return EMPTY;
  }
}

export function writeBox(box: CaseBox): boolean {
  try {
    if (box.cases.length) localStorage.setItem(KEY, JSON.stringify(box));
    else localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}

/** 새 사건은 맨 앞에. 20건이 넘으면 저장하지 않고 null을 돌려줘요(몰래 지우지 않아요). */
export function putCase(box: CaseBox, c: TaxCase): CaseBox | null {
  const exists = box.cases.some((x) => x.id === c.id);
  if (!exists && box.cases.length >= MAX_CASES) return null;
  return { active: c.id, cases: exists ? box.cases.map((x) => (x.id === c.id ? c : x)) : [c, ...box.cases] };
}
export const activeCase = (box: CaseBox) => box.cases.find((c) => c.id === box.active);
export const newId = () => `case-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
export const localToday = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
