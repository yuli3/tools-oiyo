import assert from "node:assert/strict";
import test from "node:test";
import { auGstRegistration, auHelpRepayment, auRedundancy, auRentalBond, auTransferDuty } from "./au-gap-pack-2026.ts";

test("HELP repayment matches the ATO worked examples", () => {
  assert.equal(auHelpRepayment({ taxableIncome: 86_380 }).repayment, 2_527.8);
  assert.equal(auHelpRepayment({ taxableIncome: 137_064 }).repayment, 10_276.99);
  assert.equal(auHelpRepayment({ taxableIncome: 254_780 }).repayment, 25_478);
  assert.equal(auHelpRepayment({ taxableIncome: 69_528 }).repayment, 0);
  assert.equal(auHelpRepayment({ year: "2025-26", taxableIncome: 125_000 }).repayment, 8_700);
  assert.equal(auHelpRepayment({ taxableIncome: 100_000, debt: 1_000 }).repayment, 1_000);
});

test("Transfer duty matches the Revenue NSW examples and the QRO table", () => {
  assert.equal(auTransferDuty({ state: "nsw", value: 1_350_000 }).duty, 55_537);
  assert.equal(auTransferDuty({ state: "nsw", value: 4_000_000 }).duty, 203_237);
  assert.equal(auTransferDuty({ state: "nsw", value: 1_000 }).duty, 20);
  assert.equal(auTransferDuty({ state: "qld", value: 5_000 }).duty, 0);
  assert.equal(auTransferDuty({ state: "qld", value: 540_000 }).duty, 17_325);
  assert.equal(auTransferDuty({ state: "qld", value: 600_050 }).duty, 20_029.5);
});

test("Redundancy pay and notice", () => {
  const r = auRedundancy({ years: 5.5, weeklyBasePay: 1_500, age: 50 });
  assert.deepEqual([r.weeks, r.noticeWeeks, r.redundancyPay], [10, 5, 15_000]);
  assert.equal(auRedundancy({ years: 9, weeklyBasePay: 1 }).weeks, 16);
  assert.equal(auRedundancy({ years: 12, weeklyBasePay: 1 }).weeks, 12);
  assert.equal(auRedundancy({ years: 0.5, weeklyBasePay: 1 }).weeks, 0);
  assert.equal(auRedundancy({ years: 4, weeklyBasePay: 1, smallBusiness: true }).weeks, 0);
  assert.equal(auRedundancy({ years: 4, weeklyBasePay: 1, smallBusiness: true }).noticeWeeks, 3);
});

test("GST registration and rental bond", () => {
  assert.equal(auGstRegistration({ last11Months: 50_000, thisMonth: 5_000, next11Months: 60_000 }).status, "optional");
  assert.equal(auGstRegistration({ last11Months: 50_000, thisMonth: 8_000, next11Months: 70_000 }).status, "must");
  assert.equal(auGstRegistration({ last11Months: 0, thisMonth: 0, next11Months: 0, taxiOrRideSourcing: true }).status, "taxi");
  assert.equal(auGstRegistration({ last11Months: 50_000, thisMonth: 8_000, next11Months: 70_000, nonProfit: true }).status, "optional");
  assert.equal(auRentalBond({ state: "qld", weeklyRent: 600, asked: 3_000 }).over, 600);
  assert.equal(auRentalBond({ state: "vic", weeklyRent: 600 }).max, 2_600);
  assert.equal(auRentalBond({ state: "vic", weeklyRent: 950 }).max, null);
});
