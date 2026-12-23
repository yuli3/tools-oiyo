import { test } from "node:test";
import assert from "node:assert/strict";
import { auDebtRelief, caDebtRelief, cnLoanInterestCap, frGarnishment, jpGarnishment, sgDebtRelief, ukDebtReliefOrder, usGarnishment } from "./world-debt-relief-2-2026.ts";

test("JP 3/4 protected, capped at 33万", () => {
  assert.equal(jpGarnishment({ net: 240_000, period: "monthly" }).seizable, 60_000);
  assert.equal(jpGarnishment({ net: 600_000, period: "monthly" }).seizable, 270_000);
  assert.equal(jpGarnishment({ net: 240_000, period: "monthly", support: true }).seizable, 120_000);
  assert.equal(jpGarnishment({ net: 10_000_000, period: "retirement" }).seizable, 2_500_000);
});
test("US CCPA limits", () => {
  assert.equal(usGarnishment({ disposable: 1_000, period: "weekly" }).maxGarnish, 250);
  assert.equal(usGarnishment({ disposable: 250, period: "weekly" }).maxGarnish, 32.5);
  assert.equal(usGarnishment({ disposable: 200, period: "weekly" }).maxGarnish, 0);
  assert.equal(usGarnishment({ disposable: 1_000, period: "weekly", support: "no_family", arrears12w: true }).maxGarnish, 650);
});
test("FR barème cumulative values", () => {
  assert.equal(frGarnishment({ monthlyNet: 727.5 }).seizable, 54.08);
  assert.equal(frGarnishment({ monthlyNet: 2150.83 }).seizable, 572.26);
  assert.equal(frGarnishment({ monthlyNet: 2500 }).seizable, 921.43);
  assert.equal(frGarnishment({ monthlyNet: 2000, alimony: true }).seizable, 1348.31);
});
test("UK, SG, CA, AU eligibility", () => {
  assert.equal(ukDebtReliefOrder({ debts: 20_000, spareIncome: 50, assets: 1_000, vehicle: 0, livedEW3y: true }).eligible, true);
  assert.equal(ukDebtReliefOrder({ debts: 60_000, spareIncome: 50, assets: 1_000, vehicle: 0, livedEW3y: true }).eligible, false);
  assert.equal(sgDebtRelief({ liabilities: 100_000, employed: true, bankruptOrDrsIn5y: false, courtArrangementIn5y: false, soleProprietorOrPartner: false }).eligible, true);
  assert.equal(caDebtRelief({ debtsExcludingHomeMortgage: 260_000 }).eligible, false);
  assert.equal(auDebtRelief({ unsecuredDebts: 150_000, divisibleProperty: 0, afterTaxIncome: 60_000, insolvent: true, previousIn10y: false }).eligible, true);
});
test("CN 4x LPR cap", () => {
  const r = cnLoanInterestCap({ principal: 100_000, agreedRatePct: 24, lprPct: 3 });
  assert.equal(r.capRatePct, 12);
  assert.equal(r.over, true);
  assert.equal(r.interestProtected, 12_000);
});
