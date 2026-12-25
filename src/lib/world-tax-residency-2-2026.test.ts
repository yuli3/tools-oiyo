import test from "node:test";
import assert from "node:assert/strict";
import { cnResidency, deResidency, sgResidency } from "./world-tax-residency-2-2026.ts";

test("DE: Wohnsitz or more than 6 months", () => {
  assert.equal(deResidency({ wohnsitz: true }).verdict, "resident");
  assert.equal(deResidency({ stayMonths: 7 }).verdict, "resident");
  assert.equal(deResidency({ wohnsitz: false, stayMonths: 6 }).verdict, "nonresident");
  assert.equal(deResidency({ stayMonths: 6 }).verdict, "depends");
});
test("DE: private stay up to 1 year is not habitual residence", () => {
  assert.equal(deResidency({ stayMonths: 10, privateStayOnly: true }).verdict, "nonresident");
  assert.equal(deResidency({ stayMonths: 13, privateStayOnly: true }).verdict, "resident");
});
test("CN: domicile or 183 days", () => {
  assert.equal(cnResidency({ domicile: true, days: 0 }).verdict, "resident");
  assert.equal(cnResidency({ days: 183 }).verdict, "resident");
  assert.equal(cnResidency({ days: 182 }).verdict, "nonresident");
});
test("SG: 183 days and concessions", () => {
  assert.equal(sgResidency({ days: 183 }).verdict, "resident");
  assert.equal(sgResidency({ days: 120 }).verdict, "nonresident");
  assert.equal(sgResidency({ days: 100, threeConsecutiveYears: true }).verdict, "resident");
  assert.equal(sgResidency({ days: 100, twoYearContinuous183: true }).verdict, "resident");
  assert.equal(sgResidency({ days: 100, twoYearContinuous183: true, role: "director" }).verdict, "nonresident");
});
