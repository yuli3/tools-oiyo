import test from "node:test";
import assert from "node:assert/strict";
import { rentCreditActualWage } from "./kr-rent-credit-actual-2026.ts";
import { monthlyRentCredit } from "./kr-welfare-2026.ts";

test("low salaries save at most the tax they pay, not the formula amount", () => {
  const formula = monthlyRentCredit({ income: 18_000_000, incomeType: "wage", monthlyRent: 500_000, months: 12 }).total;
  assert.equal(formula, 1_122_000);
  const low = rentCreditActualWage(18_000_000, 500_000);
  assert.equal(low.actual, 85_541);
  assert.ok(low.actual <= low.taxBefore);
  assert.equal(rentCreditActualWage(25_000_000, 500_000).actual, 252_387);
});

test("a high-enough salary gets the full formula amount", () => {
  assert.equal(rentCreditActualWage(45_000_000, 500_000).actual, 1_122_000);
});

test("no rent, no saving", () => {
  assert.equal(rentCreditActualWage(30_000_000, 0).actual, 0);
});

test("2027년 지급분은 한도 1,400만, 2026년 기본값은 그대로", () => {
  const a26 = rentCreditActualWage(60_000_000, 1_500_000, 12);
  const a26b = rentCreditActualWage(60_000_000, 1_500_000, 12, 2026);
  assert.deepEqual(a26, a26b);
  const a27 = rentCreditActualWage(60_000_000, 1_500_000, 12, 2027);
  assert.ok(a27.actual > a26.actual, `${a27.actual} > ${a26.actual}`);
});
