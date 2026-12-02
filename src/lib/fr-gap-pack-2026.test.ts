import assert from "node:assert/strict";
import test from "node:test";
import { frAre, frEmoluments, frEmployerCost, frNotaryFees } from "./fr-gap-pack-2026.ts";

test("notary fees: scale, duties, CSI", () => {
  // 6500*3.87% + 10500*1.596% + 43000*1.064% + 140000*0.799% = 251.55 + 167.58 + 457.52 + 1118.60
  assert.equal(frEmoluments(200_000), 1_995.25);
  const r = frNotaryFees({ price: 200_000, departmentRate: 0.05 });
  assert.equal(r.duties, 12_637);
  assert.equal(r.csi, 200);
  assert.equal(r.total, r2(12_637 + 1_995.25 + 399.05 + 200));
  assert.equal(frNotaryFees({ price: 200_000, departmentRate: 0.05, primoAccedant: true }).duties, 11_613.3);
  assert.equal(frNotaryFees({ price: 10_000, kind: "neuf" }).csi, 15);
});
const r2 = (n: number) => Math.round(n * 100) / 100;

test("ARE: higher formula, cap, minimum, degressivity", () => {
  const a = frAre({ sjr: 60 });
  assert.equal(a.daily, 37.42);
  assert.equal(a.monthly, 1_122.6);
  const b = frAre({ sjr: 100 });
  assert.equal(b.daily, 57);
  const low = frAre({ sjr: 30 });
  assert.equal(low.daily, 22.5);
  const high = frAre({ sjr: 200, age: 40 });
  assert.equal(high.daily, 114);
  assert.equal(high.dailyFrom7, 92.57);
  assert.equal(frAre({ sjr: 200, age: 56 }).degressive, false);
});

test("employer cost at the ceiling", () => {
  const r = frEmployerCost({ monthlyGross: 4_005 });
  assert.equal(r.parts.maladie, 280.35);
  assert.equal(r.parts.vieillesse, r2(342.43 + 84.51));
  assert.equal(r.parts.retraite, r2(4_005 * 6.01 / 100));
  assert.equal(frEmployerCost({ monthlyGross: 3_000, reducedRates: false }).parts.maladie, 390);
});
