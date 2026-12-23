import { test } from "node:test";
import assert from "node:assert/strict";
import { auEmployerCost, caEmployerCost, sgEmployerCost, sgSdl } from "./world-employer-cost-2-2026.ts";

test("CA employer matches CPP/CPP2 and pays 1.4x EI", () => {
  const r = caEmployerCost({ salary: 100_000, year: 2026 });
  assert.equal(r.extra, 4_230.45 + 416 + 1_572.3);
  assert.equal(r.total, r2(100_000 + r.extra));
});
test("AU super 12% capped at the 2026-27 base", () => {
  assert.equal(auEmployerCost({ salary: 80_000 }).extra, 9_600);
  assert.equal(auEmployerCost({ salary: 300_000 }).extra, 32_499.6);
  assert.equal(auEmployerCost({ salary: 112_000, packageIncludesSuper: true }).salary, 100_000);
});
test("SG SDL bounds and employer CPF", () => {
  assert.deepEqual([sgSdl(500), sgSdl(2_000), sgSdl(10_000)], [2, 5, 11.25]);
  const r = sgEmployerCost({ monthlyWage: 5_000, age: 30 });
  assert.equal(r.employerCpf, 850);
  assert.equal(r.total, 5_861.25);
  assert.equal(sgEmployerCost({ monthlyWage: 5_000, age: 30, cpfMember: false }).extra, 11.25);
});
function r2(n: number) { return Math.round(n * 100) / 100; }
