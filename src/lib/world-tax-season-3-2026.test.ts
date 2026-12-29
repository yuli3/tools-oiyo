import test from "node:test";
import assert from "node:assert/strict";
import { usEitc, usNewDeductions, ukDividendCgt, jpFilingRequired, US_EITC_2026 } from "./world-tax-season-3-2026.ts";

test("US EITC 2026: rates reproduce Rev. Proc. 2025-32 maximums and completed phaseouts", () => {
  for (const p of US_EITC_2026) {
    assert.equal(Math.round(p.earned * p.rate), p.max);
    assert.ok(Math.abs(p.max - (p.end - p.start) * p.phase) < 1.5, String(p.max));
    assert.ok(Math.abs(p.max - (p.endJoint - p.startJoint) * p.phase) < 1.5, String(p.max));
  }
  assert.equal(usEitc({ children: 2, earnedIncome: 20_000, joint: false }).credit, 7316);
  assert.equal(usEitc({ children: 1, earnedIncome: 10_000, joint: false }).credit, 3400);
  // 1 child, $35,000 single: 4,427 − 15.98% × 11,110 = 2,652
  assert.equal(usEitc({ children: 1, earnedIncome: 35_000, joint: false }).credit, 2652);
  assert.equal(usEitc({ children: 1, earnedIncome: 35_000, joint: true }).credit, 3813);
  assert.equal(usEitc({ children: 0, earnedIncome: 30_000, joint: false }).credit, 0);
  assert.equal(usEitc({ children: 3, earnedIncome: 20_000, joint: false, investmentIncome: 13_000 }).credit, 0);
  assert.equal(usEitc({ children: 0, earnedIncome: 9_000, joint: false, age: 23 }).credit, 0);
  assert.equal(usEitc({ children: 5, earnedIncome: 20_000, joint: true }).maxCredit, 8231);
});

test("US tips, overtime, senior deductions (26 USC 224, 225, 151(d)(5)(C))", () => {
  const a = usNewDeductions({ magi: 80_000, joint: false, tips: 30_000, overtimePremium: 5_000 });
  assert.equal(a.tips, 25_000); assert.equal(a.overtime, 5_000);
  const b = usNewDeductions({ magi: 160_500, joint: false, tips: 10_000 });
  assert.equal(b.tips, 9_000); // 10 full $1,000 steps × $100
  assert.equal(usNewDeductions({ magi: 400_000, joint: true, overtimePremium: 30_000 }).overtime, 15_000);
  assert.equal(usNewDeductions({ magi: 100_000, joint: false, seniors: 1 }).senior, 4_500);
  assert.equal(usNewDeductions({ magi: 140_000, joint: true, seniors: 2 }).senior, 12_000);
  assert.equal(usNewDeductions({ magi: 50_000, joint: false, tips: 5_000, marriedSeparate: true }).total, 0);
  assert.equal(usNewDeductions({ magi: 50_000, joint: false, tips: 5_000, taxYear: 2029 }).total, 0);
});

test("UK dividend tax and CGT", () => {
  // £40,000 salary + £10,000 dividends, 2025-26: non-savings taxable 27,430; £500 at 0%; 9,500 dividends: 9,770 room in basic → all 8.75% = 831
  const a = ukDividendCgt({ otherIncome: 40_000, dividends: 10_000 });
  assert.equal(a.dividendTax, 831);
  // 2026-27 ordinary rate 10.75%
  assert.equal(ukDividendCgt({ year: "2026-27", otherIncome: 40_000, dividends: 10_000 }).dividendTax, 1021);
  // higher band: £60,000 salary + £5,000 dividends: (5,000 − 500) × 33.75% = 1,519
  assert.equal(ukDividendCgt({ otherIncome: 60_000, dividends: 5_000 }).dividendTax, 1519);
  // CGT: £30,000 salary, £20,000 gain: taxable 17,000; room 37,700 − 17,430 = 20,270 → all 18% = 3,060
  assert.equal(ukDividendCgt({ otherIncome: 30_000, gains: 20_000 }).cgt, 3060);
  // £45,000 salary, £13,000 gain: taxable 10,000; room 5,270 → 948.6 + 1,135.2 = 2,084
  assert.equal(ukDividendCgt({ otherIncome: 45_000, gains: 13_000 }).cgt, 2084);
  // allowance tapers over £100,000
  assert.equal(ukDividendCgt({ otherIncome: 110_000 }).personalAllowance, 7_570);
  assert.equal(ukDividendCgt({ otherIncome: 30_000, dividends: 3_000, lastYearTax: 2_400 }).paymentOnAccount, 1_200);
  assert.equal(ukDividendCgt({ otherIncome: 30_000, lastYearTax: 900 }).paymentOnAccount, 0);
});

test("JP 確定申告が必要か (No.1900, No.1600)", () => {
  assert.equal(jpFilingRequired({ salary: 5_000_000, otherIncome: 150_000 }).required, false);
  assert.equal(jpFilingRequired({ salary: 5_000_000, otherIncome: 250_000 }).required, true);
  assert.equal(jpFilingRequired({ salary: 21_000_000 }).required, true);
  assert.equal(jpFilingRequired({ salary: 4_000_000, employers: 2, unadjustedSalary: 600_000 }).required, true);
  assert.equal(jpFilingRequired({ salary: 1_400_000, employers: 2, unadjustedSalary: 300_000 }).required, false);
  assert.equal(jpFilingRequired({ pension: 3_000_000, otherIncome: 100_000 }).required, false);
  assert.equal(jpFilingRequired({ pension: 4_500_000 }).required, true);
  assert.equal(jpFilingRequired({ pension: 2_000_000, foreignPension: true }).required, true);
});
