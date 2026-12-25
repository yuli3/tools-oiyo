import { minimumWageForYear } from './kr-rates-registry.mjs';
import { KR_RATES_2027 } from './kr-rates-2027.mjs';
function bounded(value: number, max: number, name: string) {
  if (!Number.isFinite(value) || value < 0 || value > max) throw new Error(`${name} 범위를 확인해 주세요.`);
}
export function minimumPayComparison(paidHours: number) {
  bounded(paidHours, 744, '월 유급시간');
  const before = Math.round(minimumWageForYear(2026).hourly * paidHours);
  const after = Math.round(minimumWageForYear(2027).hourly * paidHours);
  return { before, after, difference: after - before };
}
export function withholdingComparison2027(monthlyGross: number) {
  bounded(monthlyGross, 1_000_000_000, '월 지급액');
  // 소득세법 제129조①3호(법률 제22151호 부칙 제16조): 2027-01-01 이후 지급분 2% + 지방소득세 = 2.2%.
  // 먼저 떼는 돈(현금흐름)만 비교해요. 다음 해 5월 종합소득세 최종 세액은 바뀌지 않아요.
  const before = Math.round(monthlyGross * KR_RATES_2027.freelancerWithholding.previous);
  const after = Math.round(monthlyGross * KR_RATES_2027.freelancerWithholding.value);
  return { before, after, currentCash: monthlyGross - before, proposedCash: monthlyGross - after, difference: before - after };
}
