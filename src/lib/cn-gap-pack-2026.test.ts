import assert from "node:assert/strict";
import test from "node:test";
import { cnAnnualSettlement, cnBonusCompare, cnBonusSeparateTax, cnEmployerCost } from "./cn-gap-pack-2026.ts";

test("year-end bonus: separate table and the 36,000 cliff", () => {
  assert.equal(cnBonusSeparateTax(36_000).tax, 1_080);
  assert.equal(cnBonusSeparateTax(36_001).tax, 3_390.1);
  assert.equal(cnBonusSeparateTax(144_000).tax, 14_190);
  const r = cnBonusCompare({ salary: 200_000, bonus: 36_000, deductions: 30_000 });
  // salary taxable 110,000 -> 8,480; merged taxable 146,000 -> 12,280
  assert.equal(r.separate, 8_480 + 1_080);
  assert.equal(r.merged, 12_280);
  assert.equal(r.better, "separate");
  const low = cnBonusCompare({ salary: 40_000, bonus: 30_000 });
  assert.equal(low.merged, 300);
  assert.equal(low.better, "merged");
});

test("annual settlement: refund, exempt top-up, required top-up", () => {
  const refund = cnAnnualSettlement({ income: 150_000, special: 20_000, additional: 24_000, prepaid: 3_000 });
  assert.equal(refund.due, 2_080);
  assert.equal(refund.status, "refund");
  assert.equal(refund.diff, -920);
  const small = cnAnnualSettlement({ income: 100_000, prepaid: 0 });
  assert.equal(small.due, 1_480);
  assert.equal(small.exempt, true);
  const owe = cnAnnualSettlement({ income: 300_000, prepaid: 20_000 });
  assert.equal(owe.due, 31_080);
  assert.equal(owe.exempt, false);
  assert.equal(owe.status, "owe");
});

test("employer cost multiplies typed-in rates only", () => {
  const r = cnEmployerCost({ wage: 10_000, pension: 16, medical: 9, unemployment: 0.5, injury: 0.2, housing: 7 });
  assert.equal(r.total, 3_270);
  assert.equal(r.cost, 13_270);
  assert.match(r.items[0].text, /没有内置/);
});
