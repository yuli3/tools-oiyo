import test from "node:test";
import assert from "node:assert/strict";
import { onRentRules, sgAnnualLeave, sgLeaveForYear } from "./world-work-tenancy-2026.ts";

test("SG leave by year of service", () => {
  assert.equal(sgLeaveForYear(1), 7);
  assert.equal(sgLeaveForYear(3), 9);
  assert.equal(sgLeaveForYear(8), 14);
  assert.equal(sgLeaveForYear(20), 14);
});
test("SG eligibility and pro-rating", () => {
  assert.equal(sgAnnualLeave({ monthsOfService: 2 }).days, 0);
  assert.equal(sgAnnualLeave({ monthsOfService: 30 }).days, 9);
  // MOM example: 4 completed months at 10 days = 3.33 → 3
  assert.equal(sgAnnualLeave({ monthsOfService: 40, monthsInThisYear: 4 }).days, 3);
  // 6/12 × 9 = 4.5 → 5
  assert.equal(sgAnnualLeave({ monthsOfService: 30, monthsInThisYear: 6 }).days, 5);
});
test("Ontario deposit, interest and guideline", () => {
  const r = onRentRules({ monthlyRent: 2000, deposit: 2500, year: 2026 });
  assert.equal(r.maxDeposit, 2000);
  assert.equal(r.overDeposit, 500);
  assert.equal(r.yearlyInterest, 42);
  assert.equal(r.maxMonthlyIncrease, 42);
  assert.equal(onRentRules({ monthlyRent: 2000, year: 2027 }).maxMonthlyIncrease, 38);
  assert.equal(onRentRules({ monthlyRent: 2000, firstOccupiedAfter2018: true }).maxMonthlyIncrease, null);
});
