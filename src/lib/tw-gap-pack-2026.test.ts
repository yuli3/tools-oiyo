import assert from "node:assert/strict";
import test from "node:test";
import { twEmployerCost, twEmployerSupplement, twHouseLandRate, twHouseLandTax, twSupplementPremium } from "./tw-gap-pack-2026.ts";

test("supplementary premium: thresholds and bonus over 4x insured amount", () => {
  assert.equal(twSupplementPremium({ kind: "dividend", amount: 19_999 }).premium, 0);
  assert.equal(twSupplementPremium({ kind: "dividend", amount: 20_000 }).premium, 422);
  assert.equal(twSupplementPremium({ kind: "partTime", amount: 29_499 }).premium, 0);
  assert.equal(twSupplementPremium({ kind: "partTime", amount: 29_500 }).premium, 622);
  assert.equal(twSupplementPremium({ kind: "rent", amount: 20_000_000 }).premium, 211_000);
  const b = twSupplementPremium({ kind: "bonus", amount: 100_000, insured: 40_100, bonusBefore: 100_000 });
  assert.equal(b.base, 39_600);
  assert.equal(b.premium, 836);
  assert.equal(twEmployerSupplement({ totalSalary: 1_200_000, totalInsured: 1_000_000 }).premium, 4_220);
});

test("employer cost matches the NHI table end rows", () => {
  assert.equal(twEmployerCost({ wage: 313_000 }).parts.health, 15_146);
  const r = twEmployerCost({ wage: 45_800 });
  assert.equal(r.parts.labor, 4_008);
  assert.equal(r.parts.pension, 2_748);
  assert.equal(r.parts.health, Math.round(45_800 * 0.0517 * 0.6 * 1.56));
  assert.equal(twEmployerCost({ wage: 100_000 }).parts.labor, 4_008);
});

test("house and land tax 2.0 rates and self-use exemption", () => {
  assert.deepEqual([1, 2, 3, 5, 6, 10, 11].map((y) => twHouseLandRate(y, true)), [0.45, 0.45, 0.35, 0.35, 0.2, 0.2, 0.15]);
  assert.equal(twHouseLandRate(3, false), 0.35);
  const r = twHouseLandTax({ price: 20_000_000, cost: 15_000_000, landIncrease: 500_000, years: 3 });
  assert.equal(r.income, 4_200_000);
  assert.equal(r.tax, 1_470_000);
  const s = twHouseLandTax({ price: 20_000_000, cost: 15_000_000, expenses: 200_000, landIncrease: 300_000, years: 7, selfUse: true });
  assert.equal(s.tax, 50_000);
  assert.equal(twHouseLandTax({ price: 10_000_000, cost: 12_000_000, years: 1 }).tax, 0);
});
