import test from "node:test";
import assert from "node:assert/strict";
import { clampWorldYear, pickWorldYear, worldYear } from "./world-year.ts";
import { US_YEAR, usIncomeTax, usSelfEmployment } from "./us-tax-pack-2026.ts";
import { usTakeHome } from "./world-take-home-2026.ts";
import { usEmployerCost, usFicaEmployer } from "./world-employer-cost-pack-2026.ts";
import { usEstateGift } from "./world-inheritance-pack-2026.ts";
import { rothIraLimit, us401kLimit, usIraLimit } from "./country-pension-4.ts";
import { caCppEi } from "./ca-gap-pack-2026.ts";
import { usForeignEarnedIncomeExclusion } from "./world-abroad-money-2026.ts";

test("the default year moves on 1 January 2027", () => {
  assert.equal(worldYear("2026-12-31"), 2026);
  assert.equal(worldYear("2027-01-01"), 2027);
  assert.equal(worldYear("2028-03-01"), 2027);
  assert.equal(pickWorldYear(2026, "2027-06-01"), 2026);
  assert.equal(pickWorldYear("2027", "2026-06-01"), 2027);
  assert.equal(pickWorldYear(undefined, "2027-01-01"), 2027);
  assert.equal(pickWorldYear(1999, "2026-12-03"), 2026);
  assert.equal(clampWorldYear(2025), 2026);
  assert.equal(clampWorldYear(2030), 2027);
});

test("US 2027: Rev. Proc. 2026-35 brackets and standard deduction", () => {
  assert.equal(US_YEAR[2027].standard.single, 16_600);
  assert.equal(US_YEAR[2027].standard.mfj, 33_200);
  assert.equal(usIncomeTax(12_800, "single", 2027), 1_280);
  assert.equal(usIncomeTax(52_025, "single", 2027), 5_987);
  assert.equal(usIncomeTax(109_125, "single", 2027), 18_549);
  assert.equal(usIncomeTax(661_375, "single", 2027), 199_238);
  assert.equal(usIncomeTax(104_050, "mfj", 2027), 11_974);
  assert.equal(usIncomeTax(793_650, "mfj", 2027), 213_291);
  assert.equal(usIncomeTax(12_400, "single", 2026), 1_240);
});

test("US 2027: wage base 192,300 in take-home, employer cost and SE tax", () => {
  const t = usTakeHome({ annual: 250_000, year: 2027 });
  assert.equal(t.year, 2027);
  assert.equal(t.socialSecurity, 11_922.6);
  assert.equal(usTakeHome({ annual: 250_000, year: 2026 }).socialSecurity, 11_439);
  assert.equal(usTakeHome({ annual: 60_000, year: 2027 }).federalTax, usIncomeTax(60_000 - 16_600, "single", 2027));
  assert.equal(usFicaEmployer(200_000, 2027), 11_922.6 + 2_900);
  assert.equal(usEmployerCost({ annual: 200_000, year: 2026 }).employer, 11_439 + 2_900);
  const w = usSelfEmployment({ net: 100_000, wages: 192_300, year: 2027 });
  assert.equal(w.seTax, Math.round(92_350 * 0.029));
  assert.equal(usSelfEmployment({ net: 1_500, otherIncome: 40_000, year: 2027 }).qbi, 415);
  assert.equal(usSelfEmployment({ net: 1_020, otherIncome: 40_000, year: 2027 }).qbi, Math.round((1_020 - 72) * 0.2));
});

test("US 2027: estate and gift exclusions follow the date of death and the gift year", () => {
  const a = usEstateGift({ estate: 15_200_000, death: "2027-03-01", giftToOnePerson: 19_500, giftYear: 2027 });
  assert.equal(a.exclusion, 15_480_000);
  assert.equal(a.overExclusion, 0);
  assert.equal(a.annualExclusion, 20_000);
  assert.equal(a.dates.some((d) => d.id === "709"), false);
  const b = usEstateGift({ estate: 15_200_000, death: "2026-03-01", giftToOnePerson: 19_500, giftYear: 2026 });
  assert.equal(b.overExclusion, 200_000);
  assert.equal(b.dates.find((d) => d.id === "709")?.date, "2027-04-15");
});

test("US 2027: 401(k) and IRA limits (IR-2026-136)", () => {
  assert.deepEqual(us401kLimit(45, 2027), { base: 25_500, catchUp: 0, total: 25_500 });
  assert.equal(us401kLimit(55, 2027).total, 34_000);
  assert.equal(us401kLimit(61, 2027).total, 37_250);
  assert.equal(usIraLimit(50, 2027).total, 8_600);
  assert.equal(rothIraLimit(40, 165_500, "single", 2027), 3_750);
  assert.equal(rothIraLimit(40, 173_000, "single", 2027), 0);
  assert.equal(rothIraLimit(40, 255_000, "joint", 2027), 3_750);
});

test("Canada 2027: EI 1.64% up to 70,800", () => {
  const e = caCppEi({ earnings: 100_000, year: 2027 });
  assert.deepEqual([e.cpp, e.cpp2, e.ei, e.employerEi], [4_209, 428, 1_161.12, 1_625.57]);
  assert.equal(caCppEi({ earnings: 50_000, year: 2027 }).ei, 820);
  assert.equal(caCppEi({ earnings: 100_000, year: 2027, worker: "self" }).ei, 0);
});

test("US foreign earned income exclusion 2027: 137,300", () => {
  const r = usForeignEarnedIncomeExclusion({ year: 2027, earnedIncome: 200_000 });
  assert.equal(r.exclusion, 137_300);
  assert.equal(r.housingLimit, 41_190);
  assert.equal(usForeignEarnedIncomeExclusion({ earnedIncome: 200_000 }).year, 2026);
});
