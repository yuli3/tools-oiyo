import assert from "node:assert/strict";
import test from "node:test";
import { auNationalMinimumWage, caFederalMinimumWage, cnMinimumWage, esSmi, frSmic, twMinimumWage } from "./world-minimum-wage-2026.ts";

test("FR SMIC steps on 1 Jun and 1 Dec 2026 and scales with weekly hours", () => {
  assert.equal(frSmic({ date: "2026-05-31" }).minHourly, 12.02);
  assert.equal(frSmic({ date: "2026-06-01" }).minHourly, 12.31);
  assert.equal(frSmic({ date: "2026-11-30", mayotte: true }).minHourly, 9.56);
  assert.equal(frSmic({ date: "2026-06-01" }).minMonthly, 1867.02);
  const dec = frSmic({ date: "2026-12-15", hourly: 12.2 });
  assert.equal(dec.minHourly, 12.51);
  assert.equal(dec.below, true);
  assert.equal(dec.shortfall, 0.31);
  assert.equal(frSmic({ date: "2026-12-15" }).minMonthly, 1897.35);
  assert.equal(frSmic({ date: "2026-12-15", hoursPerWeek: 17.5 }).minMonthly, 948.68);
  assert.equal(frSmic({ date: "2026-12-15", mayotte: true }).minHourly, 9.71);
  assert.equal(frSmic({ date: "2025-06-01" }).minHourly, null);
});

test("ES SMI compares annual pay, pro rata for part-time", () => {
  const full = esSmi({ year: 2026, annualGross: 17_000 });
  assert.equal(full.minAnnual, 17_094);
  assert.equal(full.below, true);
  assert.equal(full.shortfall, 94);
  assert.equal(esSmi({ year: 2027, annualGross: 18_004 }).below, false);
  assert.equal(esSmi({ year: 2026, jornadaPct: 50 }).minAnnual, 8_547);
});

test("CN minimum wage excludes overtime and allowances; compensation 1-5x", () => {
  const r = cnMinimumWage({ localStandard: 2_540, wage: 3_000, overtimePay: 600, specialAllowances: 0, monthsOwed: 3 });
  assert.equal(r.counted, 2_400);
  assert.equal(r.below, true);
  assert.equal(r.backPay, 420);
  assert.equal(r.compensationMax, 2_100);
  assert.equal(cnMinimumWage({ localStandard: 0, wage: 3_000 }).below, null);
});

test("TW minimum wage 2026 and 2027", () => {
  assert.equal(twMinimumWage({ date: "2026-12-31", monthly: 29_500 }).below, false);
  const r = twMinimumWage({ date: "2027-01-01", monthly: 29_500 });
  assert.equal(r.min, 30_900);
  assert.equal(r.shortfall, 1_400);
  assert.equal(twMinimumWage({ date: "2027-02-01", hourly: 200 }).min, 205);
});

test("CA federal: higher of federal and provincial", () => {
  assert.equal(caFederalMinimumWage({ date: "2026-05-01" }).min, 18.15);
  assert.equal(caFederalMinimumWage({ date: "2026-05-01", provincialRate: 19 }).min, 19);
  assert.equal(caFederalMinimumWage({ date: "2026-05-01", hourly: 18 }).below, true);
  assert.equal(caFederalMinimumWage({ date: "2026-03-01" }).min, null);
});

test("AU NMW and casual rate from 1 July 2026", () => {
  assert.equal(auNationalMinimumWage({ date: "2026-08-01" }).min, 26.44);
  assert.equal(auNationalMinimumWage({ date: "2026-08-01", casual: true, hourly: 33 }).below, true);
  assert.equal(auNationalMinimumWage({ date: "2026-06-30" }).min, null);
});
