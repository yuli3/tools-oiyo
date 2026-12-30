import assert from "node:assert/strict";
import { test } from "node:test";
import { computeSalaryBreakdownWon } from "../../../src/lib/finance/salary-calculator.ts";
import { severanceEstimate } from "../../../src/lib/kr-tax-scenarios.ts";
import { ordinaryWage, premiumPay } from "../../../src/lib/kr-welfare-2026.ts";
import { overtimePay, salary, severance, weekly } from "./calc.ts";

test("연봉 입력은 12로 나눈 월급과 같은 결과", () => {
  const a = salary({ amount: 42_000_000, isAnnual: true, nonTaxable: 200_000, dependents: 1 });
  const site = computeSalaryBreakdownWon(3_500_000, 1, 200_000);
  assert.equal(a.net, site.net);
  assert.equal(a.gross, 3_500_000);
  assert.equal(a.rows.reduce((s, r) => s + r.value, 0), a.totalDed);
  assert.ok(a.net > 0 && a.net < a.gross);
});

test("퇴직금은 사이트 계산과 같고 1년 미만이면 0", () => {
  const r = severance({ monthly: 3_200_000, years: 3, months: 2, bonus: 0 });
  const site = severanceEstimate({ monthly: 3_200_000, years: 3 + 2 / 12, bonus: 0, leavePay: 0 });
  assert.equal(r.gross, site.gross);
  assert.equal(r.net, site.net);
  assert.ok(r.gross > 10_000_000 && r.gross < 11_000_000);
  assert.equal(severance({ monthly: 3_000_000, years: 0, months: 11, bonus: 0 }).gross, 0);
});

test("주휴수당: 주 15시간 미만이면 0, 40시간이면 8시간분", () => {
  assert.equal(weekly({ hourly: 10_320, days: 2, hours: 7 }, "2026-12-15")?.holidayPay, 0);
  assert.equal(weekly({ hourly: 10_320, days: 5, hours: 8 }, "2026-12-15")?.holidayPay, 82_560);
  assert.equal(weekly({ hourly: 0, days: 5, hours: 8 }), null);
});

const OT = { wage: 10_000, isMonthly: false, overtime: 10, night: 5, holiday: 10, holidayOver8: 2, smallFirm: false };

test("야간·연장수당: 연장 1.5배, 야간 0.5배, 휴일 8시간까지 1.5배·넘으면 2배", () => {
  const r = overtimePay(OT);
  assert.deepEqual(r.rows.map((x) => x.pay), [150_000, 25_000, 160_000]);
  assert.deepEqual(r.rows.map((x) => x.extra), [50_000, 25_000, 60_000]);
  assert.equal(r.total, 335_000);
  assert.equal(r.total, premiumPay(10_000, OT).total);
});

test("야간·연장수당: 5인 미만은 가산 없이 일한 시간만큼", () => {
  const r = overtimePay({ ...OT, smallFirm: true });
  assert.equal(r.total, 200_000);
  assert.equal(r.extra, 0);
});

test("야간·연장수당: 월급은 209시간으로 나눈 시급과 같다", () => {
  const r = overtimePay({ ...OT, isMonthly: true, wage: 2_090_000 });
  assert.equal(r.hourly, 10_000);
  assert.equal(r.total, 335_000);
  const odd = { ...OT, isMonthly: true, wage: 2_876_543 };
  assert.equal(overtimePay(odd).total, ordinaryWage({ basePay: odd.wage, fixedAllowances: 0, bonusAnnual: 0, bonusConditional: false, ...odd }).premium.total);
});
