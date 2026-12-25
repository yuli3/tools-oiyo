import test from "node:test";
import assert from "node:assert/strict";
import { annuity, caStudentLoan, cnStudentAidLoan, frStudentLoan, sgTuitionFeeLoan, twStudentLoan } from "./world-student-loan-2-2026.ts";

test("annuity basics", () => {
  assert.equal(Math.round(annuity(1200, 0, 12)), 100);
  assert.ok(Math.abs(annuity(100_000, 0.06, 120) - 1110.21) < 0.01);
});
test("CN: cap, LPR minus 70bp, term = study + 15 capped", () => {
  const r = cnStudentAidLoan({ perYear: 25_000, studyYears: 4, lpr5y: 3.5 });
  assert.equal(r.principal, 80_000);
  assert.equal(r.ratePct.toFixed(2), "2.80");
  assert.equal(r.termYears, 19);
  assert.equal(r.graceYears, 5);
  assert.equal(r.amortYears, 10);
  assert.equal(r.yearlyInterestInGrace, 2_240);
  assert.equal(cnStudentAidLoan({ perYear: 25_000, studyYears: 8, lpr5y: 3.5, graduate: true }).termYears, 22);
});
test("TW: semesters x 12 months, deferral threshold", () => {
  const r = twStudentLoan({ total: 400_000, semesters: 8, monthlyIncome: 55_000, children: 1 });
  assert.equal(r.months, 96);
  assert.equal(r.deferThreshold, 60_000);
  assert.equal(r.canDefer, true);
  assert.equal(twStudentLoan({ total: 96_000, semesters: 8, rate: 0 }).monthly, 1_000);
});
test("CA: interest-free, RAP 40k and 10%", () => {
  assert.equal(caStudentLoan({ federalBalance: 24_000, householdIncome: 30_000 }).payment, 0);
  const r = caStudentLoan({ federalBalance: 24_000, householdIncome: 60_000 });
  assert.equal(r.standard, 200);
  assert.equal(r.rapCap, 500);
  assert.equal(r.payment, 200);
});
test("FR: cap 20,000, deferral options", () => {
  const r = frStudentLoan({ amount: 25_000, ratePct: 0, years: 5 });
  assert.equal(r.amount, 20_000);
  assert.equal(r.monthly, 333);
  const p = frStudentLoan({ amount: 12_000, ratePct: 3, years: 5, deferral: "interest", deferralMonths: 24 });
  assert.equal(p.interestDuringStudies, 30);
  const t = frStudentLoan({ amount: 12_000, ratePct: 3, years: 5, deferral: "total", deferralMonths: 24 });
  assert.ok(t.principalAtStart > 12_700 && t.principalAtStart < 12_800);
});
test("SG: 90% of fees, SORA + 1.5, max 10 years", () => {
  const r = sgTuitionFeeLoan({ yearlySubsidisedFee: 10_000, studyYears: 4, sora3mPct: 0, years: 20 });
  assert.equal(r.principal, 36_000);
  assert.equal(r.ratePct, 1.5);
  assert.equal(r.years, 10);
  assert.ok(r.monthly >= 320 && r.monthly <= 326);
});
