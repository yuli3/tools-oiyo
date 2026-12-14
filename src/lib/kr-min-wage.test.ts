import { test } from "node:test";
import assert from "node:assert/strict";
import { krMinWage } from "./kr-min-wage.ts";
import { KR_RATES_2026 } from "./kr-rates-2026.mjs";
import { KR_RATES_2027 } from "./kr-rates-2027.mjs";
import { fixedOvertimeCheck, ordinaryWage, probationMinWage } from "./kr-welfare-2026.ts";
import { weeklyHolidayPay } from "./kr-payroll-2026.ts";

test("12월 31일까지 10,320원, 1월 1일부터 10,700원", () => {
  assert.deepEqual(krMinWage("2026-12-31"), { year: 2026, hourly: 10_320, day8: 82_560, month209: 2_156_880 });
  assert.deepEqual(krMinWage("2027-01-01"), { year: 2027, hourly: 10_700, day8: 85_600, month209: 2_236_300 });
  assert.equal(krMinWage("2028-03-01").year, 2027);
});

test("요율 원장과 같은 값이에요", () => {
  assert.equal(krMinWage("2026-06-01").hourly, KR_RATES_2026.minimumWage);
  assert.equal(krMinWage("2027-06-01").hourly, KR_RATES_2027.minimumWage.value);
});

test("시급 10,500원은 2026년엔 괜찮고 2027년엔 최저임금 미달", () => {
  const w = { hourlyWage: 10_500, daysPerWeek: 5, hoursPerDay: 8 };
  assert.equal(weeklyHolidayPay({ ...w, today: "2026-12-31" }).belowMinimumWage, false);
  assert.equal(weeklyHolidayPay({ ...w, today: "2027-01-01" }).belowMinimumWage, true);
  const f = { basePay: 10_500 * 209, fixedOtPay: 0, overtime: 0, night: 0, holiday: 0 };
  assert.equal(fixedOvertimeCheck(f, "2026-12-31").belowMinWage, false);
  assert.equal(fixedOvertimeCheck(f, "2027-01-01").minWageGap, 200 * 209);
});

test("수습 90%와 통상임금 점검도 해를 따라가요", () => {
  const p = { hourlyWage: 9_500, contractMonths: 0, monthsIntoProbation: 1, simpleLabor: false };
  assert.equal(probationMinWage(p, "2026-12-31").minimum, 9_288);
  assert.equal(probationMinWage(p, "2027-01-01").minimum, 9_630);
  assert.equal(probationMinWage(p, "2027-01-01").ok, false);
  const o = { basePay: 10_500 * 209, fixedAllowances: 0, bonusAnnual: 0, bonusConditional: false, overtime: 0, night: 0, holiday: 0 };
  assert.equal(ordinaryWage(o, "2026-12-31").belowMinWage, false);
  assert.equal(ordinaryWage(o, "2027-01-01").belowMinWage, true);
});
