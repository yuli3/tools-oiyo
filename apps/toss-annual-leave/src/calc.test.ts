import assert from "node:assert/strict";
import test from "node:test";
import { leavePay, leaveSummary } from "./calc.ts";

test("leaveSummary reuses kr-annual-leave.ts for <1yr and >=1yr", () => {
  const under1 = leaveSummary({ startDate: "2026-03-02", asOfDate: "2026-08-15", usedDays: 2 });
  assert.ok(under1);
  assert.equal(under1.currentKind, "monthly");
  assert.equal(under1.current, 5);
  assert.equal(under1.remaining, 3);

  const threeYrs = leaveSummary({ startDate: "2023-01-01", asOfDate: "2026-06-01", usedDays: 4 });
  assert.ok(threeYrs);
  assert.equal(threeYrs.currentKind, "yearly");
  assert.equal(threeYrs.current, 16);
  assert.equal(threeYrs.remaining, 12);
});

test("leavePay computes unused leave allowance from monthly ordinary wage", () => {
  const r = leavePay({ unusedDays: 5, monthlyOrdinary: 3_135_000, dailyHours: 8 });
  assert.equal(r.hourlyWage, 15_000);
  assert.equal(r.dailyWage, 120_000);
  assert.equal(r.pay, 600_000);
});
