import assert from "node:assert/strict";
import { test } from "node:test";
import { computeSalaryBreakdownWon } from "../../../src/lib/finance/salary-calculator.ts";
import { severanceEstimate } from "../../../src/lib/kr-tax-scenarios.ts";
import { salary, severance, weekly } from "./calc.ts";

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
