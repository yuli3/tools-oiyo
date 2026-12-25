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
