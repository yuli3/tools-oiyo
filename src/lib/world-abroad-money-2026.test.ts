// Tests for the living-abroad money pack. Expected values are worked by hand from the official figures quoted in the lib header.
import test from "node:test";
import assert from "node:assert/strict";
import { auTaxResidency, caTaxResidency, usForeignEarnedIncomeExclusion, jpForeignTaxCredit, ukStatePensionAbroad, caOasAbroad, leavingCountryChecklist } from "./world-abroad-money-2026.ts";

test("Australia: one test is enough; 183-day exception; unsure gives depends", () => {
  assert.equal(auTaxResidency({ resides: "yes" }).verdict, "resident");
  assert.equal(auTaxResidency({ resides: "no", daysInAustralia: 183 }).verdict, "resident");
  assert.equal(auTaxResidency({ resides: "no", daysInAustralia: 182 }).verdict, "foreign_resident");
  assert.equal(auTaxResidency({ resides: "no", daysInAustralia: 200, usualAbodeAbroadNoIntention: true }).verdict, "foreign_resident");
  assert.equal(auTaxResidency({ resides: "no", domicileInAustralia: true }).verdict, "resident");
  assert.equal(auTaxResidency({ resides: "no", domicileInAustralia: true, permanentAbodeAbroad: true }).verdict, "foreign_resident");
  assert.equal(auTaxResidency({ resides: "unsure", daysInAustralia: 100 }).verdict, "depends");
  assert.deepEqual(auTaxResidency({ resides: "no", commonwealthSuper: true }).met, ["Commonwealth superannuation test"]);
});

test("Canada: ties, 183 days and treaty", () => {
  assert.equal(caTaxResidency({ significantTies: true }).status, "factual_resident");
  assert.equal(caTaxResidency({ significantTies: true, treatyResidentElsewhere: true }).status, "deemed_non_resident");
  assert.equal(caTaxResidency({ significantTies: false, daysInCanada: 183 }).status, "deemed_resident");
  assert.equal(caTaxResidency({ significantTies: false, daysInCanada: 182 }).status, "non_resident");
  assert.equal(caTaxResidency({ significantTies: false, daysInCanada: 200, treatyResidentElsewhere: true }).status, "non_resident");
  assert.equal(caTaxResidency({ significantTies: false, daysInCanada: 0, governmentAbroad: true }).status, "deemed_resident");
});

test("US FEIE: IRS example 140 days of 2025 = $49,863; 2026 full year $132,900", () => {
  const a = usForeignEarnedIncomeExclusion({ year: 2025, earnedIncome: 200_000, qualifyingDays: 140 });
  assert.equal(a.prorated, 49_863);
  assert.equal(a.exclusion, 49_863);
  assert.equal(a.stillTaxable, 150_137);
  const b = usForeignEarnedIncomeExclusion({ earnedIncome: 90_000 });
  assert.equal(b.year, 2026);
  assert.equal(b.max, 132_900);
  assert.equal(b.exclusion, 90_000);
  assert.equal(b.housingLimit, 39_870);
});

test("Japan foreign tax credit: income tax limit, then reconstruction tax, then 30% local", () => {
  // tax 1,000,000, foreign 2,000,000 of total 8,000,000 → ratio 0.25 → 250,000; reconstruction 21,000 × 0.25 = 5,250; local 75,000.
  const r = jpForeignTaxCredit({ incomeTax: 1_000_000, foreignSourceIncome: 2_000_000, totalIncome: 8_000_000, foreignTax: 400_000 });
  assert.equal(r.incomeTaxLimit, 250_000);
  assert.equal(r.reconstructionLimit, 5_250);
  assert.equal(r.localLimit, 75_000);
  assert.equal(r.credited, 330_250);
  assert.equal(r.excessTax, 69_750);
  const s = jpForeignTaxCredit({ incomeTax: 1_000_000, foreignSourceIncome: 2_000_000, totalIncome: 8_000_000, foreignTax: 100_000 });
  assert.equal(s.fromIncomeTax, 100_000);
  assert.equal(s.excessTax, 0);
  assert.equal(s.unusedLimit, 230_250);
  assert.equal(jpForeignTaxCredit({ incomeTax: 500_000, foreignSourceIncome: 9_000_000, totalIncome: 3_000_000, foreignTax: 0 }).incomeTaxLimit, 500_000);
});

test("UK State Pension abroad: increases list and the 10-year minimum", () => {
  assert.equal(ukStatePensionAbroad({ country: "Spain", ukQualifyingYears: 12 }).increases, true);
  assert.equal(ukStatePensionAbroad({ country: "USA", ukQualifyingYears: 12 }).increases, true);
  assert.equal(ukStatePensionAbroad({ country: "Canada", ukQualifyingYears: 12 }).increases, false);
  assert.equal(ukStatePensionAbroad({ country: "Canada", ukQualifyingYears: 12 }).group, "agreement_no_increase");
  assert.equal(ukStatePensionAbroad({ country: "Australia", ukQualifyingYears: 12 }).increases, false);
  // GOV.UK example: 7 UK years + 16 EEA years → eligible, amount on the 7 UK years.
  const r = ukStatePensionAbroad({ country: "France", ukQualifyingYears: 7, abroadYears: 16 });
  assert.equal(r.eligible, true);
  assert.equal(r.ukYears, 7);
  assert.equal(ukStatePensionAbroad({ country: "Thailand", ukQualifyingYears: 7, abroadYears: 16 }).eligible, false);
});

test("Canada OAS abroad: 20-year rule, years ÷ 40, non-resident tax", () => {
  assert.equal(caOasAbroad({ yearsInCanadaAfter18: 19 }).eligible, false);
  assert.equal(caOasAbroad({ yearsInCanadaAfter18: 19, livingOutsideCanada: false }).eligible, true);
  const r = caOasAbroad({ yearsInCanadaAfter18: 20, country: "Australia" });
  assert.equal(r.monthly, 381.25);
  assert.equal(r.nonResidentTaxRate, 15);
  assert.equal(r.nonResidentTax, 57.19);
  assert.equal(caOasAbroad({ yearsInCanadaAfter18: 45, age75OrOver: true, country: "United Kingdom" }).afterTax, 838.75);
  assert.equal(caOasAbroad({ yearsInCanadaAfter18: 30, country: "Korea" }).nonResidentTaxRate, null);
});

test("Leaving checklist: dates", () => {
  const jp = leavingCountryChecklist({ country: "JP", departure: "2026-12-20" });
  assert.deepEqual(jp.dates, [{ label: "Return for income up to departure (no tax agent)", date: "2026-12-20" }]);
  assert.equal(leavingCountryChecklist({ country: "JP", departure: "2026-12-20", taxAgent: true }).dates[1].date, "2027-03-15");
  assert.equal(leavingCountryChecklist({ country: "UK", departure: "2026-12-03", selfAssessment: true }).dates[0].date, "2027-10-31");
  assert.equal(leavingCountryChecklist({ country: "UK", departure: "2027-04-05", selfAssessment: true }).dates[0].date, "2027-10-31");
  assert.equal(leavingCountryChecklist({ country: "UK", departure: "2027-04-06", selfAssessment: true }).dates[0].date, "2028-10-31");
  assert.equal(leavingCountryChecklist({ country: "AU", departure: "2026-12-31", monthsResident: 6 }).partYearThreshold, 15_832);
  assert.equal(leavingCountryChecklist({ country: "AU", departure: "2026-12-31", monthsResident: 12 }).partYearThreshold, 18_200);
  assert.equal(leavingCountryChecklist({ country: "CA", departure: "bad" }).ok, false);
});
