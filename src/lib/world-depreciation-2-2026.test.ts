import { test } from "node:test";
import assert from "node:assert/strict";
import { auSmallBusinessDepreciation, caCca, sgCapitalAllowance } from "./world-depreciation-2-2026.ts";

test("CA CCA: half-year rule then declining balance", () => {
  const a = caCca({ cost: 10_000, classId: "8", years: 3 });
  assert.deepEqual(a.rows.map((r) => r.deduction), [1_000, 1_800, 1_440]);
  assert.equal(caCca({ cost: 2_000, classId: "12", years: 2 }).rows[0].deduction, 1_000);
  assert.equal(caCca({ cost: 2_000, classId: "12", years: 2 }).rows[1].deduction, 1_000);
});

test("AU: under $20,000 written off, pool 15% then 30%, balance under $20,000 written off", () => {
  assert.equal(auSmallBusinessDepreciation({ cost: 19_999, turnover: 1e6 }).rows[0].deduction, 19_999);
  const p = auSmallBusinessDepreciation({ cost: 50_000, turnover: 1e6, years: 5 });
  assert.equal(p.rows[0].deduction, 7_500);
  assert.equal(p.rows[1].deduction, 12_750);
  assert.equal(p.rows[2].deduction, 8_925);
  assert.equal(p.rows[3].deduction, 20_825); // 14,577.50 left would be under $20,000, so all written off
  assert.equal(p.rows.length, 4);
  assert.equal(auSmallBusinessDepreciation({ cost: 5_000, turnover: 20e6 }).rows.length, 0);
});

test("SG: 1-year for computers and low-value, 3-year otherwise", () => {
  assert.equal(sgCapitalAllowance({ cost: 2_000, kind: "computer" }).rows[0].deduction, 2_000);
  assert.equal(sgCapitalAllowance({ cost: 4_000, kind: "lowValue", lowValueClaimedThisYa: 27_000 }).rows.length, 3);
  const o = sgCapitalAllowance({ cost: 3_000 });
  assert.deepEqual(o.rows.map((r) => r.deduction), [1_000, 1_000, 1_000]);
});
