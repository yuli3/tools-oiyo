// 토스 미니앱 2호(연차·수당 계산기). 계산식은 새로 적지 않고 tools.oiyo.net 원본을 그대로 불러요.
// 원본: src/lib/kr-annual-leave.ts (근로기준법 제60조, 상시 5인 이상 사업장)
import { ANNUAL_LEAVE_AS_OF, annualLeaveStatus, unusedLeavePay } from "../../../src/lib/kr-annual-leave.ts";

export const BASIS = `근로기준법 제60조 · 기준일 ${ANNUAL_LEAVE_AS_OF}`;

export interface LeaveDaysForm {
  startDate: string;
  asOfDate: string;
  usedDays: number;
}

export function leaveSummary(f: LeaveDaysForm) {
  const status = annualLeaveStatus(f.startDate, f.asOfDate);
  if (!status) return null;
  const used = Math.max(0, Math.min(status.current, Math.floor(f.usedDays || 0)));
  return {
    ...status,
    used,
    remaining: Math.max(0, status.current - used),
  };
}

export interface LeavePayForm {
  unusedDays: number;
  monthlyOrdinary: number;
  dailyHours: number;
}

export function leavePay(f: LeavePayForm) {
  const monthly = Math.max(0, f.monthlyOrdinary || 0);
  const dailyHours = Math.max(1, Math.min(12, f.dailyHours || 8));
  // 주 40시간(월 소정근로시간 209시간) 기준 통상시급 추정
  const hourlyWage = Math.floor(monthly / 209);
  const dailyWage = hourlyWage * dailyHours;
  const pay = unusedLeavePay(f.unusedDays, hourlyWage, dailyHours);
  return { hourlyWage, dailyWage, pay };
}
