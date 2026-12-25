// 토스 미니앱 3호(실업급여·퇴사정산 계산기). 계산식은 새로 적지 않고 tools.oiyo.net 원본을 그대로 불러요.
// 원본: src/lib/kr-rates-2026.mjs (고용보험법 제46조·별표1), src/lib/new-calc-5-2026.ts (krQuitPlan)
import { KR_RATES_2026, unemploymentDailyBenefit2026, unemploymentDays2026 } from "../../../src/lib/kr-rates-2026.mjs";
import { krQuitPlan } from "../../../src/lib/new-calc-5-2026.ts";

export const BASIS = `2026년 고용보험법 기준 · 1일 하한 ${KR_RATES_2026.unemployment.dailyFloor8h.toLocaleString("ko-KR")}원 · 상한 ${KR_RATES_2026.unemployment.dailyCap.toLocaleString("ko-KR")}원`;

export type InsuredPeriod = "p1" | "p2" | "p3" | "p4" | "p5";

export const PERIODS: { id: InsuredPeriod; label: string }[] = [
  { id: "p1", label: "1년 미만" },
  { id: "p2", label: "1~3년" },
  { id: "p3", label: "3~5년" },
  { id: "p4", label: "5~10년" },
  { id: "p5", label: "10년 이상" },
];

/** 가입 기간 구간별 소정급여일수 (그림용, 원본 표를 그대로 읽는다). */
export function daysTable(age50OrDisabled: boolean) {
  return PERIODS.map((p) => ({ ...p, days: unemploymentDays2026(age50OrDisabled ? "over" : "under", p.id) as number }));
}

export interface UnemploymentForm {
  monthlyWage: number;
  hoursPerDay: number;
  age50OrDisabled: boolean;
  period: InsuredPeriod;
}

export function unemploymentSummary(f: UnemploymentForm) {
  const monthlyWage = Math.max(0, Math.floor(f.monthlyWage || 0));
  const hoursPerDay = Math.max(1, Math.min(8, Math.floor(f.hoursPerDay || 8)));
  const ub = unemploymentDailyBenefit2026({ monthlyWage, hoursPerDay });
  const days = unemploymentDays2026(f.age50OrDisabled ? "over" : "under", f.period);
  return {
    daily: ub.dailyBenefit,
    floor: ub.minDailyFloor,
    cap: ub.maxDailyCap,
    days,
    monthly30: ub.dailyBenefit * 30,
    total: ub.dailyBenefit * days,
  };
}

export interface QuitPlanForm {
  monthlyWage: number;
  years: number;
  insuredYears: number;
  age50OrDisabled: boolean;
  involuntary: boolean;
}

export function quitSummary(f: QuitPlanForm) {
  if (!(f.monthlyWage > 0)) return null;
  const r = krQuitPlan({
    monthlyWage: Math.floor(f.monthlyWage),
    years: Math.max(0, Math.min(60, f.years || 0)),
    insuredYears: Math.max(0, Math.min(60, f.insuredYears || 0)),
    age50OrDisabled: Boolean(f.age50OrDisabled),
    involuntary: Boolean(f.involuntary),
  });
  return {
    severanceGross: r.severanceGross,
    severanceTax: r.severanceTax,
    severanceNet: r.severanceNet,
    unemploymentDays: r.unemploymentDays,
    unemploymentDaily: r.unemploymentDaily,
    unemploymentTotal: r.unemploymentTotal,
    combinedTotal: r.total,
  };
}
