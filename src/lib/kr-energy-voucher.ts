// 에너지바우처 자격·금액 확인 (2026-12-17).
// 원문: 에너지바우처 누리집(한국에너지공단) 「에너지바우처란?」 https://www.energyv.or.kr/info/support_info.do
// — 2026년도 지원금액·신청기간(2026-06-15~12-31)·사용기간(2026-07-01~2027-05-31)·대상 기준을 직접 읽음.

export const VOUCHER_AS_OF = "2026-12-17";
export const VOUCHER_SOURCE_URL = "https://www.energyv.or.kr/info/support_info.do";
export const VOUCHER_APPLY_END = "2026-12-31";
export const VOUCHER_USE_END = "2027-05-31";

/** 2026년도 세대당 총액(하·동절기 통합). 괄호 금액 = 연탄쿠폰·연탄전환·긴급복지 연료비를 받는 세대(하절기만). */
export const VOUCHER_TOTAL: Record<1 | 2 | 3 | 4, { total: number; summerOnly: number }> = {
  1: { total: 295_200, summerOnly: 40_700 },
  2: { total: 407_500, summerOnly: 58_800 },
  3: { total: 532_700, summerOnly: 75_800 },
  4: { total: 701_300, summerOnly: 102_000 },
};

export type Benefit = "livelihood" | "medical" | "housing" | "education" | "none";
export const BENEFIT_NAME: Record<Benefit, string> = {
  livelihood: "생계급여",
  medical: "의료급여",
  housing: "주거급여",
  education: "교육급여",
  none: "받지 않음",
};

export type Trait = "elderly" | "infant" | "disabled" | "pregnant" | "seriousIll" | "singleParent" | "childHead" | "multiChild";
export const TRAIT_NAME: Record<Trait, string> = {
  elderly: "노인(1961. 12. 31. 이전 출생)",
  infant: "영유아(2019. 1. 1. 이후 출생, 취학 전)",
  disabled: "등록 장애인",
  pregnant: "임산부(임신 중·분만 후 6개월 미만)",
  seriousIll: "중증·희귀·중증난치질환자",
  singleParent: "한부모가족",
  childHead: "소년소녀가정(가정위탁 포함)",
  multiChild: "다자녀(19세 미만 자녀 2명 이상)",
};

export type VoucherInput = {
  benefit: Benefit;
  traits: Trait[];
  householdSize: number;
  /** 연탄쿠폰·연탄전환 바우처·긴급복지 동절기 연료비를 받는지 */
  otherWinterAid: boolean;
  /** 지금까지 쓴 금액 */
  used: number;
  /** 오늘 날짜 YYYY-MM-DD */
  today: string;
};

export type VoucherResult = {
  eligible: boolean;
  why: string[];
  amount: number;
  sizeKey: 1 | 2 | 3 | 4;
  remaining: number;
  monthsLeft: number;
  perMonthLeft: number;
  applyDaysLeft: number;
};

function dayNumber(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

/** 오늘부터 사용 끝(2027-05-31)까지 남은 달 수(이번 달 포함). */
export function monthsUntilUseEnd(today: string): number {
  const [y, m] = today.split("-").map(Number);
  const months = (2027 - y) * 12 + (5 - m) + 1;
  return Math.max(0, months);
}

export function checkVoucher(input: VoucherInput): VoucherResult {
  const why: string[] = [];
  const hasBenefit = input.benefit !== "none";
  const hasTrait = input.traits.length > 0;
  if (!hasBenefit) why.push("기초생활보장 생계·의료·주거·교육급여 중 하나를 받아야 해요.");
  if (!hasTrait) why.push("본인이나 세대원 중 노인·영유아·장애인 등 특성 기준에 맞는 사람이 있어야 해요.");
  const eligible = hasBenefit && hasTrait;
  const sizeKey = Math.min(4, Math.max(1, Math.floor(input.householdSize))) as 1 | 2 | 3 | 4;
  const row = VOUCHER_TOTAL[sizeKey];
  const amount = eligible ? (input.otherWinterAid ? row.summerOnly : row.total) : 0;
  const remaining = Math.max(0, amount - Math.max(0, input.used));
  const monthsLeft = input.otherWinterAid ? 0 : monthsUntilUseEnd(input.today);
  const perMonthLeft = monthsLeft > 0 ? Math.floor(remaining / monthsLeft) : 0;
  const applyDaysLeft = Math.max(0, dayNumber(VOUCHER_APPLY_END) - dayNumber(input.today));
  return { eligible, why, amount, sizeKey, remaining, monthsLeft, perMonthLeft, applyDaysLeft };
}
