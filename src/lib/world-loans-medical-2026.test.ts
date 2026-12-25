import { test } from "node:test";
import assert from "node:assert/strict";
import { deBafoegRepayment, deBelastungsgrenze, jpJassoIncomeLinked, jpKogakuLimit, usAcaOutOfPocket, usRapPayment } from "./world-loans-medical-2026.ts";

test("US RAP: % of AGI by $10,000 band ÷ 12, minus $50 per dependent, at least $10", () => {
  assert.equal(usRapPayment({ agi: 8_000 }).monthly, 10);
  assert.equal(usRapPayment({ agi: 15_000 }).pct, 1);
  assert.equal(usRapPayment({ agi: 60_000 }).monthly, 250); // 5% × 60,000 ÷ 12
  assert.equal(usRapPayment({ agi: 60_000, dependents: 2 }).monthly, 150);
  assert.equal(usRapPayment({ agi: 150_000 }).monthly, 1250); // 10%
  assert.equal(usRapPayment({ agi: 25_000, dependents: 3 }).monthly, 10);
});

test("JASSO income-linked: (income − 33万 × children) × 9% ÷ 12, floor, minimum 2,000円", () => {
  assert.equal(jpJassoIncomeLinked({ taxableIncome: 2_000_000 }).monthly, 15000);
  assert.equal(jpJassoIncomeLinked({ taxableIncome: 2_000_000, children: 1 }).monthly, Math.floor(1_670_000 * 0.09 / 12));
  assert.equal(jpJassoIncomeLinked({ taxableIncome: 100_000 }).monthly, 2000);
});

test("BAföG: at most 10,010 € back, 130 € a month, start 5 years after the maximum funding period", () => {
  const r = deBafoegRepayment({ loanPart: 15_000, endYear: 2026 });
  assert.equal(r.due, 10010);
  assert.equal(r.months, 77);
  assert.equal(r.startYear, 2031);
  assert.equal(deBafoegRepayment({ loanPart: 5_200 }).months, 40);
});

test("ACA out-of-pocket maximum 2026 / 2027", () => {
  assert.equal(usAcaOutOfPocket({ year: 2026, expectedCostShare: 30_000 }).pay, 10600);
  assert.equal(usAcaOutOfPocket({ year: 2027, family: true, expectedCostShare: 30_000 }).pay, 24000);
  assert.equal(usAcaOutOfPocket({ year: 2026, expectedCostShare: 4_000 }).pay, 4000);
});

test("高額療養費 from 2026-08 (under 70)", () => {
  const u = jpKogakuLimit({ band: "u", totalMedicalCost: 1_000_000 });
  assert.equal(u.limit, 85_800 + 7_140);
  assert.equal(u.copay, 300_000);
  assert.equal(u.refund, 300_000 - 92_940);
  assert.equal(jpKogakuLimit({ band: "a", totalMedicalCost: 1_000_000 }).limit, 270_300 + 990);
  assert.equal(jpKogakuLimit({ band: "e", totalMedicalCost: 1_000_000 }).limit, 61_500);
  assert.equal(jpKogakuLimit({ band: "o", totalMedicalCost: 1_000_000, manyTimes: true }).limit, 24_600);
});

test("Belastungsgrenze: 2 % / 1 % of household gross income minus allowances", () => {
  assert.equal(deBelastungsgrenze({ grossIncome: 40_000 }).limit, 800);
  assert.equal(deBelastungsgrenze({ grossIncome: 40_000, allowances: 10_000, chronic: true }).limit, 300);
  assert.equal(deBelastungsgrenze({ grossIncome: 40_000, paidSoFar: 900 }).remaining, 0);
});
