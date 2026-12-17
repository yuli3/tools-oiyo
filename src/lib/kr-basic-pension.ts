// 기초연금 받을 금액 계산 (2026-12-17).
// 원문: 기초연금 누리집(보건복지부) 「소득인정액 산정방식」 https://basicpension.mohw.go.kr/menu.es?mid=a10102020000 ,
// 「기초연금액 산정」 https://basicpension.mohw.go.kr/menu.es?mid=a10103010000 ,
// 기초연금법 제5조·제6조·제7조·제8조·제24조(law.go.kr), 정책브리핑 2026-01-12 카드(선정기준액) 를 직접 읽음.

export const BP_AS_OF = "2026-12-17";
export const BP_INCOME_URL = "https://basicpension.mohw.go.kr/menu.es?mid=a10102020000";
export const BP_AMOUNT_URL = "https://basicpension.mohw.go.kr/menu.es?mid=a10103010000";
export const BP_LAW_URL = "https://www.law.go.kr/법령/기초연금법/제5조";
export const BP_BRIEF_URL = "https://www.korea.kr/news/policyNewsView.do?newsId=148957828";

/** 2026년 기준연금액(월). */
export const BASE_2026 = 349_700;
/** 2026년 선정기준액(월): 단독 247만, 부부 395.2만. */
export const THRESHOLD_2026 = { single: 2_470_000, couple: 3_952_000 };
export const WAGE_DEDUCT_2026 = 1_160_000;
export const WAGE_EXTRA_RATE = 0.3;
export const FIN_DEDUCT = 20_000_000;
export const ASSET_RATE = 0.04;
export type City = "metro" | "city" | "rural";
export const CITY_NAME: Record<City, string> = { metro: "대도시(특별·광역시 구, 특례시)", city: "중소도시(도의 시, 세종)", rural: "농어촌(도의 군)" };
export const BASIC_ASSET: Record<City, number> = { metro: 135_000_000, city: 85_000_000, rural: 72_500_000 };

const floor10 = (n: number) => Math.floor(n / 10) * 10;

export type IncomeInput = {
  wageSelf: number;
  wageSpouse: number;
  /** 사업·임대·이자·연금(국민연금 포함) 등 그 밖 월소득, 부부 합계 */
  otherIncome: number;
  generalAsset: number;
  financialAsset: number;
  debt: number;
  city: City;
};

export function wageAfterDeduct(w: number): number {
  return Math.max(0, (Math.max(0, w) - WAGE_DEDUCT_2026) * (1 - WAGE_EXTRA_RATE));
}

/** 소득인정액 = 0.7 × (근로소득 − 116만) + 기타소득 + 재산의 월 소득환산액. 근로소득 공제는 본인·배우자 각각 적용. */
export function recognizedIncome(i: IncomeInput): { income: number; asset: number; total: number } {
  const income = Math.floor(wageAfterDeduct(i.wageSelf) + wageAfterDeduct(i.wageSpouse) + Math.max(0, i.otherIncome));
  const general = Math.max(0, i.generalAsset - BASIC_ASSET[i.city]);
  const fin = Math.max(0, i.financialAsset - FIN_DEDUCT);
  const net = Math.max(0, general + fin - Math.max(0, i.debt));
  const asset = Math.floor((net * ASSET_RATE) / 12);
  return { income, asset, total: income + asset };
}

export type NpsKind = "none" | "oldAge" | "survivorOrDisability";
export type BasicPensionInput = IncomeInput & {
  age: number;
  married: boolean;
  /** 배우자도 기초연금을 받는지 */
  spouseAlsoGets: boolean;
  nps: NpsKind;
  /** 국민연금 월 급여액(부양가족연금 제외) */
  npsMonthly: number;
  /** 국민연금 A급여(소득재분배급여) 월액. 모르면 0 */
  aBenefit: number;
  /** 기초생활수급·장애인연금 수급 */
  livelihoodOrDisability: boolean;
  /** 공무원·사학·군인·별정우체국연금 수급권자(또는 배우자) */
  occupational: boolean;
};

export type BasicPensionResult = {
  eligible: boolean;
  threshold: number;
  recognized: number;
  /** 감액 전 기초연금액 */
  beforeCut: number;
  coupleCut: number;
  overCut: number;
  amount: number;
  rule: string;
  notes: string[];
};

export function basicPension(p: BasicPensionInput): BasicPensionResult {
  const threshold = p.married ? THRESHOLD_2026.couple : THRESHOLD_2026.single;
  const r = recognizedIncome(p);
  const empty = { threshold, recognized: r.total, beforeCut: 0, coupleCut: 0, overCut: 0, amount: 0 };
  if (p.age < 65) return { ...empty, eligible: false, rule: "", notes: ["만 65세(생일이 지난 달)부터 받아요. 생일이 속한 달의 한 달 전부터 신청할 수 있어요."] };
  if (p.occupational) return { ...empty, eligible: false, rule: "", notes: ["공무원·사학·군인·별정우체국연금 수급권자와 그 배우자는 원칙적으로 받지 못해요(기초연금법 제3조③, 일부 예외)."] };
  if (r.total > threshold) return { ...empty, eligible: false, rule: "", notes: ["소득인정액이 선정기준액을 넘어요."] };

  const half = BASE_2026 / 2;
  let amount: number;
  let rule: string;
  if (p.nps !== "oldAge" || p.livelihoodOrDisability) {
    amount = BASE_2026;
    rule = p.livelihoodOrDisability ? "기초생활수급·장애인연금 수급자는 기준연금액" : p.nps === "none" ? "국민연금을 받지 않으면 기준연금액" : "유족·장애연금만 받으면 기준연금액";
  } else if (p.npsMonthly <= BASE_2026 * 1.5) {
    amount = BASE_2026;
    rule = `국민연금이 ${(BASE_2026 * 1.5).toLocaleString("ko-KR")}원(기준연금액 150%) 이하라 기준연금액`;
  } else {
    const byA = Math.max(0, BASE_2026 - (2 / 3) * Math.max(0, p.aBenefit)) + half;
    const byNps = BASE_2026 * 2.5 - p.npsMonthly;
    amount = Math.min(BASE_2026, Math.max(byA, byNps, half));
    rule = p.aBenefit > 0 ? "(기준연금액 − ⅔ × A급여) + 부가연금액과 (기준연금액 250% − 국민연금) 중 큰 금액" : "A급여를 몰라 (기준연금액 250% − 국민연금)과 부가연금액 중 큰 금액으로 어림";
  }
  amount = floor10(amount);
  const beforeCut = amount;
  const coupleCut = p.married && p.spouseAlsoGets ? floor10(amount * 0.2) : 0;
  amount -= coupleCut;
  let overCut = 0;
  const notes: string[] = [];
  if (r.total + amount >= threshold) {
    // 제8조②: 선정기준액을 넘는 범위에서 감액(세부 기준은 시행령). 넘는 만큼 줄인 어림값.
    const capped = floor10(Math.max(0, threshold - r.total));
    overCut = amount - capped;
    amount = capped;
    notes.push("소득인정액과 기초연금을 더한 금액이 선정기준액을 넘어 소득역전방지 감액이 돼요. 금액은 어림값이에요.");
  }
  return { eligible: true, threshold, recognized: r.total, beforeCut, coupleCut, overCut, amount, rule, notes };
}
