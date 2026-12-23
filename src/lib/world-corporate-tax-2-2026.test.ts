import { test } from "node:test";
import assert from "node:assert/strict";
import { auCompanyTax, caCorporateTax, sgCorporateTax, twProfitSeekingTax } from "./world-corporate-tax-2-2026.ts";

test("CA: 9% up to $500,000, 15% above, grinds take the greater", () => {
  const a = caCorporateTax({ taxableIncome: 600_000 });
  assert.equal(a.smallBase, 500_000);
  assert.equal(a.tax, 45_000 + 15_000);
  const b = caCorporateTax({ taxableIncome: 600_000, taxableCapital: 15_000_000, aaii: 60_000 });
  // capital grind 500000×0.00225×5M/90000 = 62,500; passive 5×10,000 = 50,000
  assert.equal(b.smallBusinessLimit, 437_500);
  assert.equal(caCorporateTax({ taxableIncome: 100_000, aaii: 150_000 }).smallBusinessLimit, 0);
  assert.equal(caCorporateTax({ taxableIncome: 100_000, ccpc: false }).tax, 15_000);
});

test("AU: 25% base rate entity, 30% otherwise", () => {
  assert.equal(auCompanyTax({ taxableIncome: 100_000, turnover: 2_000_000 }).tax, 25_000);
  assert.equal(auCompanyTax({ taxableIncome: 100_000, turnover: 60_000_000 }).rate, 30);
  assert.equal(auCompanyTax({ taxableIncome: 100_000, turnover: 1_000_000, passivePct: 90 }).rate, 30);
});

test("SG YA 2026: partial and start-up exemption, 50% rebate capped $40,000", () => {
  const a = sgCorporateTax({ chargeableIncome: 300_000 });
  assert.equal(a.exempt, 7_500 + 95_000);
  assert.equal(a.gross, Math.round(197_500 * 0.17 * 100) / 100);
  assert.equal(a.rebate, Math.round(a.gross * 0.5 * 100) / 100);
  const b = sgCorporateTax({ chargeableIncome: 200_000, startUp: true });
  assert.equal(b.exempt, 125_000);
  assert.equal(sgCorporateTax({ chargeableIncome: 10_000_000 }).rebate, 40_000);
  assert.equal(sgCorporateTax({ chargeableIncome: 5_000, localEmployee: true }).rebate, 2_000);
});

test("TW: 12萬以下免徵，半數上限", () => {
  assert.equal(twProfitSeekingTax({ taxableIncome: 120_000 }).tax, 0);
  assert.equal(twProfitSeekingTax({ taxableIncome: 160_000 }).tax, 20_000);
  assert.equal(twProfitSeekingTax({ taxableIncome: 1_000_000 }).tax, 200_000);
});
