import assert from "node:assert/strict";
import test from "node:test";
import { quitSummary, unemploymentSummary } from "./calc.ts";

test("unemploymentSummary reuses 2026 statutory floor/cap and benefit days", () => {
  const high = unemploymentSummary({
    monthlyWage: 4_500_000,
    hoursPerDay: 8,
    age50OrDisabled: false,
    period: "p3",
  });
  assert.equal(high.daily, 68_100);
  assert.equal(high.days, 180);
  assert.equal(high.total, 68_100 * 180);

  const floorCase = unemploymentSummary({
    monthlyWage: 2_100_000,
    hoursPerDay: 8,
    age50OrDisabled: true,
    period: "p5",
  });
  assert.equal(floorCase.daily, 66_048);
  assert.equal(floorCase.days, 270);
  assert.equal(floorCase.total, 66_048 * 270);
});

test("quitSummary combines net severance and unemployment benefits via krQuitPlan", () => {
  const res = quitSummary({
    monthlyWage: 3_500_000,
    years: 5,
    insuredYears: 5,
    age50OrDisabled: false,
    involuntary: true,
  });
  assert.ok(res);
  assert.ok(res.severanceNet > 0);
  assert.equal(res.unemploymentDays, 210);
  assert.equal(res.combinedTotal, res.severanceNet + res.unemploymentTotal);

  const voluntary = quitSummary({
    monthlyWage: 3_500_000,
    years: 5,
    insuredYears: 5,
    age50OrDisabled: false,
    involuntary: false,
  });
  assert.ok(voluntary);
  assert.equal(voluntary.unemploymentTotal, 0);
});
