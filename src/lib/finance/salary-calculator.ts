// 월급 실수령액: 4대 보험 근로자 부담분 + 근로소득세(국세청 간이세액표).
// 2026-12-23 세운 결정 「간이세액표에 맞춰 하나로 통일」: 보험료는 kr-rates-2026(employeeInsurance2026),
// 소득세는 소득세법 시행령 별표2 간이세액표(kr-payroll-month-2026 simplifiedWithholding, 100%, 자녀 차감 없음).
// api.oiyo.net calculate_net_salary와 같은 netSalary2026을 불러서 화면·토스·REST·MCP가 같은 답을 낸다.
// 예전에는 연간 환산 추정(표준세액공제 없음)이라 api와 월 약 1.2만 원 달랐다(불변식 검사로 발견).

import { EMPLOYER_EMPLOYMENT_STABILITY, RATES, floor10 } from "../kr-payroll-2026.ts";
import { employeeInsurance2026, netSalary2026 } from "../kr-rates-2026.mjs";
import { simplifiedWithholding } from "../kr-payroll-month-2026.ts";

export interface SalaryBreakdown {
  gross: number;
  taxablePay: number;
  pension: number;
  health: number;
  ltc: number;
  employment: number;
  /** 근로소득세(간이세액표 100%, 8~20세 자녀 차감 없음) */
  incomeTax: number;
  localTax: number;
  totalDed: number;
  net: number;
  effectiveRate: string;
  /** 간이세액표에서 찾은 칸(설명용). 월급여 구간은 천 원, 1천만 원 초과면 bracket이 null */
  withholding: { bracket: { from: number; to: number } | null; family: number; belowTable: boolean };
}

export interface MonthlyInsurance {
  pension: number;
  health: number;
  ltc: number;
  employment: number;
}

/** 국민연금 근로자 부담분. 기준소득월액은 1천 원 미만을 버린 뒤 상·하한을 적용한다(보수 0이면 0). */
export function computePensionContribution(monthlyIncome: number, onDate?: string): number {
  return computeMonthlyInsurance(monthlyIncome, onDate).pension;
}

/** 월 과세 보수(비과세 제외)에 대한 근로자 부담 4대 보험료. kr-rates-2026 정본을 그대로 쓴다. */
export function computeMonthlyInsurance(monthlyTaxable: number, onDate?: string): MonthlyInsurance {
  const payMonth = onDate && /^\d{4}-\d{2}/.test(onDate) ? onDate.slice(0, 7) : undefined;
  const ins = employeeInsurance2026(Math.max(0, monthlyTaxable), { payMonth });
  return { pension: ins.nationalPension, health: ins.healthInsurance, ltc: ins.longTermCare, employment: ins.employmentInsurance };
}

/** grossManwon/nonTaxableManwon are in units of 10,000 KRW (만원), matching the UI sliders. */
export function computeSalaryBreakdown(grossManwon: number, dependents: number, nonTaxableManwon: number, payMonth?: string): SalaryBreakdown {
  return computeSalaryBreakdownWon(Math.max(0, grossManwon) * 10000, dependents, Math.max(0, nonTaxableManwon) * 10000, payMonth);
}

/** 원 단위 월 급여 버전. 연봉 입력 화면은 Math.round(연봉 ÷ 12)를 넘긴다. dependents는 공제대상가족 수(본인 포함). */
/** payMonth "YYYY-MM"를 주면 그 달의 국민연금 요율·상하한(2027-01부터 5.0%)을 써요. 안 주면 2026-07 구간. */
export function computeSalaryBreakdownWon(grossWon: number, dependents: number, nonTaxableWon = 0, payMonth?: string): SalaryBreakdown {
  const family = Math.max(1, Math.floor(dependents || 1));
  let found: ReturnType<typeof simplifiedWithholding> | null = null;
  const r = netSalary2026({
    salary: Math.max(0, Math.round(grossWon)),
    nonTaxable: Math.max(0, Math.round(nonTaxableWon)),
    dependents: family,
    payMonth,
    withholding: (i: { pay: number; family: number }) => (found = simplifiedWithholding(i)),
  });
  const w = found as ReturnType<typeof simplifiedWithholding> | null;
  const ins = r.insurances;
  return {
    gross: r.grossMonthly,
    taxablePay: r.taxable,
    pension: ins.nationalPension,
    health: ins.healthInsurance,
    ltc: ins.longTermCare,
    employment: ins.employmentInsurance,
    incomeTax: r.taxes.incomeTax,
    localTax: r.taxes.localTax,
    totalDed: r.totalDeductions,
    net: r.netPayMonthly,
    effectiveRate: r.grossMonthly > 0 ? ((r.totalDeductions / r.grossMonthly) * 100).toFixed(1) : "0.0",
    withholding: { bracket: w?.bracket ?? null, family, belowTable: w?.belowTable ?? true },
  };
}

export interface EmployerInsurance {
  pension: number;
  health: number;
  ltc: number;
  /** 실업급여 0.9% + 고용안정·직업능력개발 */
  employment: number;
  workComp: number;
  total: number;
}

/**
 * 사업주 부담 4대 보험료(월). 연금·건강·장기요양은 근로자분과 같은 금액이다.
 * workCompRate(산재)는 업종마다 달라 화면에서 가정값으로 받는다.
 */
export function computeEmployerInsurance(
  monthlyTaxable: number,
  opts: { stabilityRate?: number; workCompRate?: number; onDate?: string } = {},
): EmployerInsurance {
  const pay = Math.max(0, monthlyTaxable);
  const ins = computeMonthlyInsurance(pay, opts.onDate);
  const stability = opts.stabilityRate ?? EMPLOYER_EMPLOYMENT_STABILITY.under150;
  const employment = floor10(pay * (RATES.employmentEmployee + stability));
  const workComp = floor10(pay * (opts.workCompRate ?? 0));
  return {
    pension: ins.pension,
    health: ins.health,
    ltc: ins.ltc,
    employment,
    workComp,
    total: ins.pension + ins.health + ins.ltc + employment + workComp,
  };
}
