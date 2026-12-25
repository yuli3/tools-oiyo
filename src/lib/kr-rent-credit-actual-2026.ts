// 월세 세액공제 실제 이득 어림 (2026-12-25).
// WHY: 월세 세액공제 계산기는 산출세액을 비워 두면 계산식 전액(월세 × 12 × 17%·15%)을 보여 줬어요.
// 공제는 낸 세금을 넘지 못하고, 받으면 표준세액공제 13만 원이 빠지니 저소득일수록 크게 부풀려졌어요
// (연봉 1,800만 원·월세 50만 원: 1,122,000원 → 실제 약 85,541원). 실제 이득 = 연말정산 세금(월세 없이) − 연말정산 세금(월세 포함).
// 1인 가구, 4대보험만 넣은 어림이에요. 다른 공제가 있으면 달라져요.
import { settleYearEnd } from "./kr-year-end-2026.ts";
import { employeeInsurance2026 } from "./kr-rates-2026.mjs";

const clamp = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

/** 근로소득만 있는 1인 가구가 월세 세액공제로 실제 덜 내는 세금(국세 + 지방세)과 공제 전 1년 세금. */
export function rentCreditActualWage(salary: number, monthlyRent: number, months = 12, year = 2026, youth = false) {
  const s = clamp(salary);
  const m = employeeInsurance2026(s / 12, {});
  const ye = { salary: s, persons: 1, nationalPension: m.nationalPension * 12, healthEmployment: (m.healthInsurance + m.longTermCare + m.employmentInsurance) * 12 };
  const without = settleYearEnd(ye);
  const withRent = settleYearEnd({ ...ye, rent: clamp(monthlyRent) * Math.max(0, Math.min(12, Math.floor(months))), rentEligible: true, rentYear: year, rentYouth: youth });
  return { actual: Math.max(0, without.totalTax - withRent.totalTax), taxBefore: without.totalTax };
}
