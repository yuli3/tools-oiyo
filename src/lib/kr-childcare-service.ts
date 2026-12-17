// 아이돌봄 서비스 본인부담 계산 (2026-12-17).
// 원문: 찾기쉬운 생활법령정보 「서비스 이용요금」(성평등가족부 『2026년 아이돌봄 지원사업 안내』 20~21쪽,
// 고시 「2026년도 아이돌봄서비스 비용 및 지원가구 소득기준」 인용). 근거 법령: 아이돌봄 지원법 제20조, 시행규칙 제14조.

export const CHILDCARE_AS_OF = "2026-12-17";
export const CHILDCARE_SOURCE_URL = "https://www.easylaw.go.kr/CSA/template/hwp/csm/2986/2-2-1-1/parsed/content.view.html";

export type ServiceKind = "infant" | "hourlyBasic" | "hourlyComprehensive" | "sick";
export const SERVICE_NAME: Record<ServiceKind, string> = {
  infant: "영아종일제",
  hourlyBasic: "시간제 기본형",
  hourlyComprehensive: "시간제 종합형",
  sick: "질병감염아동",
};
export type IncomeType = "ga" | "na" | "da" | "ra" | "ma";
export const INCOME_NAME: Record<IncomeType, string> = {
  ga: "가형(중위소득 75% 이하)",
  na: "나형(75% 초과 120% 이하)",
  da: "다형(120% 초과 150% 이하)",
  ra: "라형(150% 초과 250% 이하)",
  ma: "마형(250% 초과)",
};
const ORDER: IncomeType[] = ["ga", "na", "da", "ra", "ma"];

/** 시간당 서비스 비용. 기관연계는 19,530원이지만 지원 표가 없어 계산에서 뺐어요. */
export const HOURLY_FEE: Record<ServiceKind, number> = { infant: 12_790, hourlyBasic: 12_790, hourlyComprehensive: 16_620, sick: 15_340 };
export const INSTITUTION_LINKED_FEE = 19_530;

/** 시간당 정부 지원. A형 = 2019.1.1. 이후 출생, B형 = 2018.12.31. 이전 출생. 영아종일제는 A형 값만 있음. */
const SUPPORT: Record<ServiceKind, { A: number[]; B: number[] }> = {
  infant: { A: [10_872, 7_674, 3_838, 1_920, 0], B: [10_872, 7_674, 3_838, 1_920, 0] },
  hourlyBasic: { A: [10_872, 7_674, 3_838, 1_920, 0], B: [10_232, 6_396, 3_198, 1_280, 0] },
  hourlyComprehensive: { A: [10_872, 7_674, 3_838, 1_920, 0], B: [10_232, 6_396, 3_198, 1_280, 0] },
  sick: { A: [13_040, 9_204, 7_670, 7_670, 7_670], B: [12_272, 7_670, 7_670, 7_670, 7_670] },
};

/** 기준 중위소득 대비 % → 소득유형. */
export function incomeTypeFor(medianPct: number): IncomeType {
  if (medianPct <= 75) return "ga";
  if (medianPct <= 120) return "na";
  if (medianPct <= 150) return "da";
  if (medianPct <= 250) return "ra";
  return "ma";
}

/** 2019-01-01 이후 출생이면 A형. */
export function childGroupFor(birthYear: number): "A" | "B" {
  return birthYear >= 2019 ? "A" : "B";
}

export type ChildcareInput = { kind: ServiceKind; incomeType: IncomeType; group: "A" | "B"; hoursPerMonth: number };
export type ChildcareResult = { fee: number; support: number; copay: number; hours: number; monthlyFee: number; monthlySupport: number; monthlyCopay: number; supportShare: number };

export function childcareCost(input: ChildcareInput): ChildcareResult {
  const fee = HOURLY_FEE[input.kind];
  const group = input.kind === "infant" ? "A" : input.group;
  const support = SUPPORT[input.kind][group][ORDER.indexOf(input.incomeType)];
  const copay = fee - support;
  const hours = Math.max(0, input.hoursPerMonth);
  return {
    fee,
    support,
    copay,
    hours,
    monthlyFee: Math.round(fee * hours),
    monthlySupport: Math.round(support * hours),
    monthlyCopay: Math.round(copay * hours),
    supportShare: fee === 0 ? 0 : support / fee,
  };
}

/** 모든 소득유형의 시간당 본인부담(비교 막대용). */
export function copayByIncome(kind: ServiceKind, group: "A" | "B"): { type: IncomeType; copay: number }[] {
  return ORDER.map((type) => ({ type, copay: childcareCost({ kind, incomeType: type, group, hoursPerMonth: 1 }).copay }));
}
