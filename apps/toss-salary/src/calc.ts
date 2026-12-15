// 토스 미니앱 계산 묶음. 숫자는 새로 적지 않고 tools.oiyo.net과 같은 함수를 그대로 불러요.
// 월급: src/lib/finance/salary-calculator.ts (2026 요율, 소득세는 연간 추정 ÷ 12)
// 퇴직금: src/lib/kr-tax-scenarios.ts severanceEstimate (근로자퇴직급여 보장법 제8조 + 퇴직소득세)
// 주휴수당: src/lib/kr-payroll-2026.ts weeklyHolidayPay (근로기준법 제55조)
import { computeSalaryBreakdownWon } from "../../../src/lib/finance/salary-calculator.ts";
import { severanceEstimate } from "../../../src/lib/kr-tax-scenarios.ts";
import { weeklyHolidayPay } from "../../../src/lib/kr-payroll-2026.ts";

export const BASIS = "2026년 요율 기준";

export interface SalaryForm {
  amount: number;
  isAnnual: boolean;
  nonTaxable: number;
  dependents: number;
}

export function salary(f: SalaryForm) {
  const monthly = f.isAnnual ? Math.floor(Math.max(0, f.amount) / 12) : Math.max(0, f.amount);
  const r = computeSalaryBreakdownWon(monthly, Math.max(1, Math.floor(f.dependents || 1)), f.nonTaxable);
  return {
    gross: r.gross,
    net: r.net,
    netYear: r.net * 12,
    rows: [
      { label: "국민연금", value: r.pension },
      { label: "건강보험", value: r.health },
      { label: "장기요양보험", value: r.ltc },
      { label: "고용보험", value: r.employment },
      { label: "소득세(추정)", value: r.incomeTax },
      { label: "지방소득세", value: r.localTax },
    ],
    totalDed: r.totalDed,
    effectiveRate: r.effectiveRate,
  };
}

export interface SeveranceForm {
  monthly: number;
  years: number;
  months: number;
  bonus: number;
}

export function severance(f: SeveranceForm) {
  const years = Math.max(0, f.years) + Math.max(0, Math.min(11, f.months)) / 12;
  const r = severanceEstimate({ monthly: f.monthly, years, bonus: f.bonus, leavePay: 0 });
  return { years, eligible: years >= 1, daily: Math.floor(r.daily), gross: r.gross, tax: r.tax, net: r.net };
}

export interface WeeklyForm {
  hourly: number;
  days: number;
  hours: number;
}

export function weekly(f: WeeklyForm, today?: string) {
  if (!(f.hourly > 0 && f.days > 0 && f.days <= 7 && f.hours > 0 && f.hours <= 24)) return null;
  return weeklyHolidayPay({ hourlyWage: f.hourly, daysPerWeek: f.days, hoursPerDay: f.hours, today });
}
