// 비영업용 승용자동차 자동차세 (2026·2027). Checked 2026-12-29 on law.go.kr against 지방세법 제127조(세율·차령 경감),
// 제128조 제3항·시행령 제125조(연납 공제 5%), 시행령 제122조 제2항(차령), 제151조(지방교육세 30%).
// 지방세법 2027-01-01 시행본(법률 제21308호)의 세 조문은 2026년 시행본과 글자까지 같아요.
// Seoul 2025 연납 example: 3,342cc 신차 668,400원 → 공제 30,580원.

import { krTaxDeadlineUTC } from "./kr-business-day.ts";

export type FuelKind = "engine" | "electric";
export type Half = "first" | "second";

export const AUTO_TAX_AS_OF = "2026-12-29";
export const ANNUAL_PAYMENT_RATE = 0.05;
export const EDUCATION_TAX_RATE = 0.3;
export const ELECTRIC_ANNUAL = 100_000;

/** cc당 세액 (비영업용 승용) */
export function perCc(cc: number): number {
  if (cc <= 1000) return 80;
  if (cc <= 1600) return 140;
  return 200;
}

/** 차령: 기산일이 상반기면 두 기분 모두 연도차+1, 하반기면 1기분만 연도차 */
export function carAge(taxYear: number, regYear: number, regHalf: Half, period: 1 | 2): number {
  const diff = taxYear - regYear;
  return regHalf === "second" && period === 1 ? diff : diff + 1;
}

/** 차령 3년 이상이면 (차령-2)×5%, 최대 50% (제127조 제1항 제2호) */
export function ageReliefRate(age: number): number {
  return age < 3 ? 0 : Math.min(0.5, (age - 2) * 0.05);
}

const floor10 = (n: number) => Math.floor(n / 10) * 10;

export interface AutoTaxInput { fuel: FuelKind; cc: number; taxYear: number; regYear: number; regHalf: Half }

export function autoTax({ fuel, cc, taxYear, regYear, regHalf }: AutoTaxInput) {
  const full = fuel === "electric" ? ELECTRIC_ANNUAL : Math.max(0, cc) * perCc(cc);
  const periods = ([1, 2] as const).map((period) => {
    const age = carAge(taxYear, regYear, regHalf, period);
    const relief = fuel === "electric" ? 0 : ageReliefRate(age);
    // 하반기에 처음 등록한 해의 1기분은 과세 대상이 아니에요(등록 전 기간).
    return { period, age, relief, tax: age <= 0 ? 0 : floor10((full / 2) * (1 - relief)) };
  });
  const carTax = periods[0].tax + periods[1].tax;
  const educationTax = floor10(carTax * EDUCATION_TAX_RATE);
  return { full, periods, carTax, educationTax, total: carTax + educationTax };
}

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

export const PREPAY_MONTHS = [1, 3, 6, 9] as const;
export type PrepayMonth = (typeof PREPAY_MONTHS)[number];

/** 연납 공제 대상 일수: 신고납부 달의 다음 달 1일 ~ 12월 31일 */
export function annualPaymentDays(year: number, month: PrepayMonth): number {
  const start = Date.UTC(year, month, 1);
  const end = Date.UTC(year, 11, 31);
  return Math.round((end - start) / 86_400_000) + 1;
}

/**
 * 연납 공제액 (자동차세 본세 기준, 10원 미만 절사). 제128조 제3항 계산식:
 * 1월·3월 = 연세액 × 남은 날수/365(윤년 366) × 5%, 6월 = 2기분 세액 × 5%, 9월 = 2기분 세액 × 남은 날수/184 × 5%.
 * WHY 2026-12-29: 예전에는 6월·9월도 연세액을 365일로 나눠서, 6월은 184/365(약 2.52%)로 조금 크게 나왔어요.
 */
export function annualPaymentCredit(tax: { carTax: number; secondHalf: number }, year: number, month: PrepayMonth): number {
  const days = annualPaymentDays(year, month);
  if (month === 6) return floor10(tax.secondHalf * ANNUAL_PAYMENT_RATE);
  if (month === 9) return floor10((tax.secondHalf * days * ANNUAL_PAYMENT_RATE) / 184);
  return floor10((tax.carTax * days * ANNUAL_PAYMENT_RATE) / (isLeap(year) ? 366 : 365));
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** 연세액이 이 금액 이하면 6월에 1년 치가 한꺼번에 고지되고 2기분 공제가 저절로 붙어요(제128조 제4항). */
export const ONE_BILL_LIMIT = 100_000;

/** 달마다 신청 기간, 공제액, 지방교육세까지 줄어든 총액. 마감이 쉬는 날이면 다음 평일까지예요(지방세기본법 제24조). */
export function prepayPlan(input: AutoTaxInput) {
  const base = autoTax(input);
  // 연세액 10만 원 이하: 6월 고지에 전액이 나와서 6월은 신청이 필요 없고, 9월에는 남은 세금이 없어요.
  const oneBill = base.carTax > 0 && base.carTax <= ONE_BILL_LIMIT;
  const options = PREPAY_MONTHS.filter((month) => !(oneBill && month === 9)).map((month) => {
    const credit = annualPaymentCredit({ carTax: base.carTax, secondHalf: base.periods[1].tax }, input.taxYear, month);
    const carTax = base.carTax - credit;
    const total = carTax + floor10(carTax * EDUCATION_TAX_RATE);
    return {
      month,
      /** true면 신청하지 않아도 6월 고지서에서 저절로 깎여요. */
      automatic: oneBill && month === 6,
      opens: iso(new Date(Date.UTC(input.taxYear, month - 1, 16))),
      closes: iso(krTaxDeadlineUTC(new Date(Date.UTC(input.taxYear, month, 0)))),
      credit,
      total,
      saving: base.total - total,
    };
  });
  return { base, options, oneBill };
}

/** 화면에서 먼저 보여 줄 과세연도: 9월 연납이 끝난 10월부터는 다음 해예요. */
export function defaultTaxYear(isoToday: string): number {
  const [y, m] = isoToday.split("-").map(Number);
  return m >= 10 ? y + 1 : y;
}

/** 오늘 이후 아직 신청할 수 있는 첫 달. 없으면 1월. */
export function nextPrepayMonth(isoToday: string, options: { month: PrepayMonth; closes: string }[]): PrepayMonth {
  return options.find((o) => o.closes >= isoToday)?.month ?? 1;
}
