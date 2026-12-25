import test from "node:test";
import assert from "node:assert/strict";
import { auResidentTax, auSoleTrader, deGewerbesteuer, sgSelfEmployedMedisave, twPracticeIncome } from "./world-self-employed-2026.ts";

test("DE Gewerbesteuer: Freibetrag, 3.5 %, Hebesatz, § 35", () => {
  const r = deGewerbesteuer({ profit: 60_050, hebesatz: 400 });
  assert.equal(r.rounded, 60_000);
  assert.equal(r.messbetrag, 1_242.5); // (60000-24500)*3.5%
  assert.equal(r.gewerbesteuer, 4_970);
  assert.equal(r.anrechnung, 4_970); // 4 × 1242.5 = 4970
  assert.equal(r.netBurden, 0);
  assert.equal(deGewerbesteuer({ profit: 60_000, hebesatz: 100 }).hebesatz, 280);
  assert.equal(deGewerbesteuer({ profit: 20_000, hebesatz: 400 }).gewerbesteuer, 0);
  assert.equal(deGewerbesteuer({ profit: 100_000, hebesatz: 400, corporation: true }).messbetrag, 3_500);
});
test("TW 執行業務所得 by rate", () => {
  const r = twPracticeIncome({ profession: "lawyer", receipts: 1_000_000 });
  assert.equal(r.expenses, 300_000);
  assert.equal(r.income, 700_000);
  assert.equal(twPracticeIncome({ profession: "performer", receipts: 100_000 }).income, 55_000);
});
test("SG MediSave bands", () => {
  assert.equal(sgSelfEmployedMedisave({ nti: 6_000, age: 30 }).contribution, 0);
  assert.equal(sgSelfEmployedMedisave({ nti: 10_000, age: 30 }).contribution, 400);
  assert.equal(sgSelfEmployedMedisave({ nti: 15_000, age: 30 }).contribution, 960); // 480 + 0.16*3000
  assert.equal(sgSelfEmployedMedisave({ nti: 18_000, age: 30 }).contribution, 1_440); // continuous with 8%
  assert.equal(sgSelfEmployedMedisave({ nti: 200_000, age: 52 }).contribution, 10_080);
});
test("AU resident rates and SBITO", () => {
  assert.equal(auResidentTax(45_000), 4_020);
  assert.equal(auResidentTax(135_000), 31_020);
  assert.equal(auResidentTax(45_000, "2025-26"), 4_288);
  assert.equal(auResidentTax(10_000), 0);
  const r = auSoleTrader({ netBusinessIncome: 80_000 });
  assert.equal(r.tax, 14_520); // 4020 + 0.3*35000
  assert.equal(r.offset, 1_000);
  assert.equal(r.medicare, 1_600);
  assert.equal(auSoleTrader({ netBusinessIncome: 30_000 }).offset, 283.2); // 0.15*11800=1770 ×16%
});
