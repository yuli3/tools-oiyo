// 병 봉급·장병내일준비적금 계산 (2026-12-17).
// 봉급: 공무원보수규정 [별표 13] 군인의 봉급표 비고 6(개정 2026. 1. 2.) — law.go.kr에서 직접 읽음.
// 적금 한도·매칭: 병무청 「장병내일준비적금 납입한도 상향」(정책브리핑 2025-01-21) — 개인별 월 55만 원,
// 은행별 월 30만 원, '24년부터 적금 입금액의 100%를 만기해지(복무만료) 후 재정지원.

export const SOLDIER_AS_OF = "2026-12-17";
export const PAY_TABLE_URL = "https://www.law.go.kr/법령/공무원보수규정";
export const SAVINGS_RULE_URL = "https://www.korea.kr/news/customizedNewsView.do?newsId=148938864";

export type Rank = "이병" | "일병" | "상병" | "병장";
/** 2026년 병 월 봉급(별표 13 비고 6). */
export const RANK_PAY_2026: Record<Rank, number> = { 이병: 750_000, 일병: 900_000, 상병: 1_200_000, 병장: 1_500_000 };

export type Branch = "army" | "marine" | "navy" | "airforce";
/** 병역법 제18조 현역 복무기간(개월). 기존 전역일 계산기와 같은 값. */
export const SERVICE_MONTHS: Record<Branch, number> = { army: 18, marine: 18, navy: 20, airforce: 21 };
export const BRANCH_NAME: Record<Branch, string> = { army: "육군", marine: "해병대", navy: "해군", airforce: "공군" };

export const SAVINGS_MAX_PER_PERSON = 550_000;
export const SAVINGS_MAX_PER_BANK = 300_000;
export const SAVINGS_MAX_MONTHS = 24;
export const MATCHING_RATE = 1; // 원금의 100%

/** 복무 n번째 달(0부터)의 계급. 진급 누락 없이 이병 2개월·일병 6개월·상병 6개월 뒤 병장(전역일 계산기와 같은 기준). */
export function rankAt(monthIndex: number): Rank {
  if (monthIndex < 2) return "이병";
  if (monthIndex < 8) return "일병";
  if (monthIndex < 14) return "상병";
  return "병장";
}

export type SoldierInput = {
  branch: Branch;
  /** 매달 적금에 넣을 돈(개인별 합계) */
  monthlyDeposit: number;
  /** 은행 기본금리 연 %(은행·우대 조건마다 달라서 입력) */
  bankRatePct: number;
};

export type SoldierResult = {
  months: number;
  ranks: { rank: Rank; months: number; pay: number; subtotal: number }[];
  totalPay: number;
  deposit: number;
  savingsMonths: number;
  principal: number;
  interest: number;
  matching: number;
  atDischarge: number;
  /** 한도·봉급을 넘어 줄인 경우 그 이유 */
  capped: string[];
};

export function soldierSavings(input: SoldierInput): SoldierResult {
  const months = SERVICE_MONTHS[input.branch];
  const counts: Record<Rank, number> = { 이병: 0, 일병: 0, 상병: 0, 병장: 0 };
  for (let i = 0; i < months; i++) counts[rankAt(i)]++;
  const ranks = (Object.keys(counts) as Rank[]).map((rank) => ({ rank, months: counts[rank], pay: RANK_PAY_2026[rank], subtotal: counts[rank] * RANK_PAY_2026[rank] }));
  const totalPay = ranks.reduce((a, r) => a + r.subtotal, 0);

  const capped: string[] = [];
  let deposit = Math.max(0, Math.floor(input.monthlyDeposit / 10_000) * 10_000);
  if (deposit > SAVINGS_MAX_PER_PERSON) {
    deposit = SAVINGS_MAX_PER_PERSON;
    capped.push("개인별 한도 월 55만 원에 맞췄어요.");
  }
  if (deposit > RANK_PAY_2026.이병) {
    deposit = RANK_PAY_2026.이병;
    capped.push("이병 봉급보다 많이 넣을 수 없어 75만 원에 맞췄어요.");
  }
  const savingsMonths = Math.min(months, SAVINGS_MAX_MONTHS);
  const principal = deposit * savingsMonths;
  const rate = Math.max(0, input.bankRatePct) / 100;
  // 정기적금 단리: 매달 넣은 돈이 남은 달 수만큼 이자를 받아요.
  const interest = Math.round((deposit * rate * (savingsMonths * (savingsMonths + 1)) / 2) / 12);
  const matching = Math.round(principal * MATCHING_RATE);
  return { months, ranks, totalPay, deposit, savingsMonths, principal, interest, matching, atDischarge: principal + interest + matching, capped };
}

/** 한 은행 한도(30만)를 넘으면 계좌가 몇 개 필요한지. */
export function banksNeeded(deposit: number): number {
  return deposit <= 0 ? 0 : Math.ceil(deposit / SAVINGS_MAX_PER_BANK);
}
