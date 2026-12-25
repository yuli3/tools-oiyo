import { test } from "node:test";
import assert from "node:assert/strict";
import { annuity, auMortgage, deMortgage, esMortgage, frMortgage, onLandTransferTax, twYouthLoan, ukMortgage, usHomeSaleExclusion } from "./world-home-2026.ts";

test("annuity: standard formula, zero rate and grace period", () => {
  assert.equal(annuity(120_000, 0, 10).monthly, 1000);
  assert.equal(annuity(200_000, 6, 30).monthly, 1199.1);
  const g = annuity(10_000_000, 1.775, 40, 5);
  assert.equal(g.graceMonths, 60);
  assert.equal(g.interestOnly, 14791.67);
});

test("UK high LTI at 4.5×; AU buffer +3 points and DTI 6", () => {
  assert.equal(ukMortgage({ loan: 270_000, income: 60_000, ratePct: 4.5, years: 25 }).lti, 4.5);
  const au = auMortgage({ loan: 600_000, ratePct: 6, years: 30, income: 100_000 });
  assert.equal(au.dti, 6);
  assert.equal(au.bufferMonthly, annuity(600_000, 9, 30).monthly);
});

test("FR 35 % and ES early repayment caps", () => {
  const fr = frMortgage({ loan: 200_000, ratePct: 0, years: 20, netIncome: 2_500 });
  assert.equal(fr.monthly, 833.33);
  assert.equal(fr.effort, 33.33);
  assert.equal(esMortgage({ loan: 150_000, ratePct: 3, years: 25, fixed: true, repayYear: 4, repayAmount: 30_000 }).fee, 600);
  assert.equal(esMortgage({ loan: 150_000, ratePct: 3, years: 25, fixed: true, repayYear: 12, repayAmount: 30_000 }).fee, 450);
  assert.equal(esMortgage({ loan: 150_000, ratePct: 3, years: 25, fixed: false, repayYear: 4, repayAmount: 30_000 }).fee, 45);
  assert.equal(esMortgage({ loan: 150_000, ratePct: 3, years: 25, fixed: false, repayYear: 4, repayAmount: 30_000, variableOption: "3" }).fee, 0);
  assert.equal(deMortgage({ loan: 300_000, ratePct: 3.5, years: 30, fixedYears: 15 }).items.length, 3);
});

test("TW youth loan 3.0: 80 % LTV, caps, age + term ≤ 80", () => {
  const r = twYouthLoan({ price: 20_000_000, age: 35, income: 1_200_000 });
  assert.equal(r.loan, 10_000_000);
  assert.equal(r.eligible, true);
  assert.equal(twYouthLoan({ price: 20_000_000, household: "minorChild", age: 35, income: 1_200_000 }).loan, 15_000_000);
  assert.equal(twYouthLoan({ price: 10_000_000, age: 45, income: 1_000_000 }).eligible, false); // 45 + 40 > 80
});

test("US §121 and Ontario LTT", () => {
  const u = usHomeSaleExclusion({ price: 900_000, sellingCosts: 50_000, basis: 300_000, joint: false, owned2of5: true, used2of5: true });
  assert.equal(u.gain, 550_000);
  assert.equal(u.taxable, 300_000);
  assert.equal(usHomeSaleExclusion({ price: 900_000, basis: 300_000, joint: true, owned2of5: true, used2of5: true }).taxable, 100_000);
  assert.equal(onLandTransferTax({ price: 500_000 }).tax, 6475); // 275 + 1950 + 2250 + 2000
  assert.equal(onLandTransferTax({ price: 500_000, firstTimeBuyer: true }).net, 2475);
  assert.equal(onLandTransferTax({ price: 2_500_000 }).tax, 275 + 1950 + 2250 + 32000 + 12500);
});
