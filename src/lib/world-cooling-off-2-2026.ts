// Cooling-off (cancellation) deadlines: Korea, Canada (Ontario), Australia, Singapore (2026-12-23, country × domain fill batch 4;
// CHOSEUN card 「전부 승인 (원문 읽은 값만)」). Sources:
//  KR  전자상거래법 제17조 (7일; 표시·광고와 다르면 받은 날부터 3개월, 안 날부터 30일), 제18조 (3영업일 환급), 방문판매법 제8조
//      (14일), 할부거래법 제8조 (7일) — the statute notes already in lib/kr-law-packs-2026.ts; days counted with dueDate()
//      (초일 불산입, 말일이 공휴일이면 다음 날).
//  CA  ontario.ca "Your rights when signing or cancelling a contract": a contract signed in your home can be cancelled for any
//      reason within 10 days of receiving a written copy; most refunds within 15 days. Other provinces are not covered.
//  AU  ACCC telemarketing and door-to-door sales (modified 2026-11-02): unsolicited consumer agreements, 10 business days
//      starting the first business day after signing or receiving the agreement document; 3 months or 6 months if the seller
//      broke the rules; no supply or payment during the period (except electricity, gas, emergency repairs).
//  SG  Consumer Protection (Fair Trading) (Cancellation of Contracts) Regulations 2009 reg. 4(1) (SSO, current version):
//      5 days, excluding Saturdays, Sundays and public holidays, after the day the regulated contract (direct sales, time share,
//      long-term holiday product) is entered into, or the later day the consumer information notice is given.
// Public holidays are stored only for Korea; for the other countries only weekends are skipped and the result says so.
import { dueDate } from "./kr-expert-guide-2026.ts";

export const COOL2_AS_OF = "2026-12-23";
export type Cool2Item = { tone: "good" | "info" | "warn"; text: string; cite: string };
const iso = (d: Date) => d.toISOString().slice(0, 10);
const okDate = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null);
const addDays = (s: string, n: number) => { const d = new Date(`${s}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const weekend = (s: string) => { const g = new Date(`${s}T00:00:00Z`).getUTCDay(); return g === 0 || g === 6; };
/** n business days counted from the day after `from` (weekends skipped, holidays not known). */
const addBusinessDays = (from: string, n: number) => { let d = from, k = 0; while (k < n) { d = addDays(d, 1); if (!weekend(d)) k++; } return d; };
const addMonths = (s: string, n: number) => { const [y, m, d] = s.split("-").map(Number); const end = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate(); return iso(new Date(Date.UTC(y, m - 1 + n, Math.min(d, end)))); };
const status = (last: string | null, today?: string) => (last && today ? (today <= last ? { open: true, daysLeft: Math.round((Date.parse(last) - Date.parse(today)) / 86_400_000) } : { open: false, daysLeft: 0 }) : { open: null, daysLeft: null });

export type KrSale = "online" | "door" | "installment";
export function krWithdrawal(x: { kind?: KrSale; received: string; notAsAdvertised?: boolean; learned?: string; today?: string }) {
  const from = okDate(x.received);
  const kind: KrSale = x.kind ?? "online";
  const items: Cool2Item[] = [];
  if (!from) return { country: "KR" as const, last: null, open: null, daysLeft: null, items: [{ tone: "warn" as const, text: "계약서를 받은 날(물건이 늦게 왔으면 받은 날)을 넣어 주세요.", cite: "입력 필요" }] };
  const days = kind === "door" ? 14 : 7;
  const r = dueDate({ days }, from);
  let last = r?.due ?? null;
  const law = kind === "online" ? "전자상거래법 제17조 제1항" : kind === "door" ? "방문판매법 제8조" : "할부거래법 제8조";
  items.push({ tone: "info", text: `${kind === "online" ? "온라인·통신판매" : kind === "door" ? "방문·전화권유판매" : "할부 계약"}: 받은 날부터 ${days}일 안에 청약을 철회할 수 있어요. 마지막 날 ${last}${r?.shifted ? `(원래 ${r.nominal}이 공휴일이라 미뤄짐)` : ""}.`, cite: law });
  if (kind === "online" && x.notAsAdvertised) {
    const m3 = addMonths(from, 3);
    const learned = okDate(x.learned);
    const d30 = learned ? dueDate({ days: 30 }, learned)?.due ?? null : null;
    const alt = d30 && d30 < m3 ? d30 : m3;
    if (alt > (last ?? "")) last = alt;
    items.push({ tone: "info", text: `표시·광고나 계약 내용과 다르면 받은 날부터 3개월(${m3})${d30 ? `, 그 사실을 안 날부터 30일(${d30})` : ""} 중 먼저 오는 날까지 할 수 있어요.`, cite: "전자상거래법 제17조 제3항" });
  }
  if (kind === "online") items.push({ tone: "info", text: "판매자는 물건을 돌려받은 날부터 3영업일 안에 환급해야 해요. 단순변심 반품 비용은 소비자가 내요.", cite: "전자상거래법 제18조" });
  items.push({ tone: "warn", text: "소비자 잘못으로 훼손됐거나, 써서 가치가 크게 줄었거나, 복제 가능한 물건의 포장을 뜯은 경우 등은 철회가 안 될 수 있어요. 다툼은 1372 소비자상담센터로.", cite: "전자상거래법 제17조 제2항" });
  return { country: "KR" as const, last, ...status(last, x.today), items };
}

export function caOntarioCoolingOff(x: { copyReceived: string; today?: string }) {
  const from = okDate(x.copyReceived);
  const last = from ? addDays(from, 10) : null;
  const items: Cool2Item[] = [
    { tone: "info", text: `Contract signed in your home: cancel for any reason within 10 days of receiving a written copy${last ? `, so by ${last}` : ""}. Send the cancellation by email or registered mail to keep a record.`, cite: "ontario.ca, Your rights when signing or cancelling a contract" },
    { tone: "info", text: "For most contracts the company has 15 days to return your money.", cite: "ontario.ca" },
    { tone: "warn", text: "Ontario only. Internet, remote and time-share agreements and other provinces are not covered here.", cite: "Not covered" },
  ];
  return { country: "CA" as const, last, ...status(last, x.today), items };
}

export function auUnsolicitedCoolingOff(x: { signed: string; brokeRules?: "none" | "hours" | "supplied"; today?: string }) {
  const from = okDate(x.signed);
  const ext = x.brokeRules === "hours" ? 3 : x.brokeRules === "supplied" ? 6 : 0;
  const last = from ? (ext ? addMonths(from, ext) : addBusinessDays(from, 10)) : null;
  const items: Cool2Item[] = [
    ext
      ? { tone: "info", text: `The seller broke the rules, so the cooling-off period becomes ${ext} months${last ? ` (about ${last})` : ""}.`, cite: "ACCC, telemarketing and door-to-door sales" }
      : { tone: "info", text: `Unsolicited agreement (door-to-door, phone, approach in public): 10 business days starting the first business day after you signed or received the agreement${last ? `, so by ${last}` : ""}.`, cite: "ACCC, telemarketing and door-to-door sales" },
    { tone: "info", text: "During the cooling-off period the seller can't supply services or take payment, except electricity, gas or emergency repairs.", cite: "ACCC" },
    { tone: "warn", text: "Public holidays are not skipped here; if one falls in the period, you get an extra day.", cite: "Weekends only" },
  ];
  return { country: "AU" as const, last, ...status(last, x.today), items };
}

export function sgCancellationPeriod(x: { entered: string; noticeGiven?: string; today?: string }) {
  const a = okDate(x.entered), b = okDate(x.noticeGiven);
  const from = a && b && b > a ? b : a;
  const last = from ? addBusinessDays(from, 5) : null;
  const items: Cool2Item[] = [
    { tone: "info", text: `Direct sales, time share and long-term holiday product contracts: 5 days, excluding Saturdays, Sundays and public holidays, after the day the contract was entered into${b && b > (a ?? "") ? " (here, the later day the consumer information notice was given)" : ""}${last ? `: by ${last}` : ""}.`, cite: "CPFTA (Cancellation of Contracts) Regulations 2009, reg. 4(1)" },
    { tone: "warn", text: "Public holidays are not skipped here; if one falls in the period, you get an extra day.", cite: "Weekends only" },
  ];
  return { country: "SG" as const, last, ...status(last, x.today), items };
}
