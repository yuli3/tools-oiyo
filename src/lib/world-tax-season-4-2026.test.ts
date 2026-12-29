import test from "node:test";
import assert from "node:assert/strict";
import { sgPropertyTax, auMedicareLevySurcharge, caEiRegular, caEiBestWeeks } from "./world-tax-season-4-2026.ts";

test("SG property tax: owner-occupier and non-owner-occupied bands, 2026 rebate", () => {
  const hdb = sgPropertyTax({ annualValue: 30_000, use: "owner", hdb: true, year: 2026 });
  assert.equal(hdb.tax, 720);
  assert.equal(hdb.rebate, 108);
  assert.equal(hdb.payable, 612);
  const condo = sgPropertyTax({ annualValue: 150_000, use: "owner", hdb: false, year: 2026 });
  assert.equal(condo.tax, 22_220);
  assert.equal(condo.rebate, 500);
  assert.equal(sgPropertyTax({ annualValue: 150_000, use: "owner", year: 2027 }).rebate, 0);
  assert.equal(sgPropertyTax({ annualValue: 50_000, use: "residential", year: 2026 }).tax, 8_000);
  assert.equal(sgPropertyTax({ annualValue: 50_000, use: "other", year: 2026 }).tax, 5_000);
  assert.equal(sgPropertyTax({ annualValue: 12_000, use: "owner", year: 2026 }).tax, 0);
});

test("AU Medicare levy surcharge: tiers and family child increase", () => {
  const s = auMedicareLevySurcharge({ year: "2026-27", family: false, mlsIncome: 130_000 });
  assert.equal(s.tier, 2);
  assert.equal(s.surcharge, 1_625);
  assert.equal(auMedicareLevySurcharge({ year: "2025-26", family: false, mlsIncome: 105_000 }).tier, 1);
  assert.equal(auMedicareLevySurcharge({ year: "2026-27", family: false, mlsIncome: 105_000 }).tier, 0);
  const fam = auMedicareLevySurcharge({ year: "2026-27", family: true, mlsIncome: 110_000, partnerMlsIncome: 102_000, dependentChildren: 3 });
  assert.equal(fam.thresholds[0], 213_000);
  assert.equal(fam.tier, 0);
  const half = auMedicareLevySurcharge({ year: "2026-27", family: false, mlsIncome: 200_000, daysWithoutCover: 73 });
  assert.equal(half.surcharge, 600);
});

test("CA EI regular: best weeks and maximum insurable earnings by year", () => {
  assert.equal(caEiBestWeeks(5), 22);
  assert.equal(caEiBestWeeks(6.5), 21);
  assert.equal(caEiBestWeeks(13.2), 14);
  assert.equal(caEiRegular({ regionalRate: 5, annualEarnings: 200_000, year: 2026 }).weekly, 729);
  assert.equal(caEiRegular({ regionalRate: 5, annualEarnings: 200_000, year: 2027 }).weekly, 749);
  assert.equal(caEiRegular({ regionalRate: 5, annualEarnings: 40_000, year: 2027 }).weekly, 423);
  assert.equal(caEiRegular({ regionalRate: 9.5, bestWeeksEarnings: 18_000, year: 2027 }).weekly, 550);
});
