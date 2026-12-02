import assert from "node:assert/strict";
import test from "node:test";
import { auSkilledPoints, caCrsScore, jpHspPoints, ukSkilledWorkerSalary } from "./world-immigration-points-2026.ts";

test("Canada CRS: single applicant, values from the IRCC table of 3 Nov 2026", () => {
  const r = caCrsScore({ age: 29, education: "master", firstClb: [9, 9, 9, 9], canadianWorkYears: 1, foreignWorkYears: 3 });
  // age 110 + education 135 + language 31×4 + Canadian work 40
  assert.equal(r.core, 110 + 135 + 124 + 40);
  // education: CLB9 50 + 1 yr Canadian 25 → capped 50; foreign 3 yr: CLB9 50 + 25 → capped 50
  assert.equal(r.transfer, 100);
  assert.equal(r.total, 509);
});

test("Canada CRS: spouse column, second language cap, French bonus, nomination", () => {
  const r = caCrsScore({ age: 35, education: "bachelor", firstLanguage: "french", firstClb: [10, 10, 10, 10], secondClb: [9, 9, 9, 9], canadianWorkYears: 0, spouse: { education: "bachelor", clb: [7, 7, 7, 7], canadianWorkYears: 2 }, sibling: true, canadianStudy: "three_plus" });
  assert.equal(r.parts.age, 70);
  assert.equal(r.parts.firstLanguage, 128);
  assert.equal(r.parts.secondLanguage, 22);
  assert.equal(r.spouse, 8 + 12 + 7);
  assert.equal(r.parts.french, 50);
  assert.equal(r.additional, 15 + 50 + 30);
  assert.equal(caCrsScore({ age: 45, education: "none", firstClb: [0, 0, 0, 0], nomination: true }).total, 600);
  // high-wage work counts only with Canadian work experience and stops at the section maximum
  assert.equal(caCrsScore({ age: 50, education: "none", firstClb: [0, 0, 0, 0], canadianWorkYears: 5, highWage: "x2" }).core, 150);
  assert.equal(caCrsScore({ age: 50, education: "none", firstClb: [0, 0, 0, 0], canadianWorkYears: 0, highWage: "x2" }).core, 0);
});

test("Australia points table", () => {
  const r = auSkilledPoints({ age: 28, english: "superior", overseasWorkYears: 8, australianWorkYears: 3, qualification: "bachelor", australianStudy: true, partner: "single_or_au_partner" });
  assert.deepEqual([r.parts.age, r.parts.english, r.parts.work, r.parts.qualification, r.parts.partner], [30, 20, 20, 15, 10]);
  assert.equal(r.total, 100);
  assert.equal(auSkilledPoints({ age: 45, english: "competent", qualification: "none", partner: "other" }).total, 0);
  assert.equal(auSkilledPoints({ age: 40, english: "proficient", overseasWorkYears: 4.9, qualification: "doctorate", partner: "english_partner" }).total, 15 + 10 + 5 + 20 + 5);
});

test("Japan HSP (b): salary rows by age, pass line and minimum salary", () => {
  const a = jpHspPoints({ age: 29, degree: "master", careerYears: 3, annualSalary: 4_500_000, japanese: "advanced", japaneseDegree: true });
  assert.deepEqual([a.parts.degree, a.parts.career, a.parts.salary, a.parts.age, a.parts.bonus], [20, 5, 10, 15, 25]);
  assert.equal(a.total, 75);
  assert.equal(a.pass, true);
  assert.equal(jpHspPoints({ age: 30, degree: "none", annualSalary: 4_500_000 }).parts.salary, 0);
  assert.equal(jpHspPoints({ age: 40, degree: "none", annualSalary: 7_900_000 }).parts.salary, 0);
  assert.equal(jpHspPoints({ age: 40, degree: "none", annualSalary: 8_000_000 }).parts.salary, 30);
  assert.equal(jpHspPoints({ age: 36, degree: "none", annualSalary: 9_999_999 }).parts.salary, 35);
  assert.equal(jpHspPoints({ age: 50, degree: "mba", multipleFields: true, annualSalary: 10_000_000 }).total, 30 + 40);
  // intermediate Japanese is not added on top of a Japanese degree
  assert.equal(jpHspPoints({ age: 50, degree: "none", annualSalary: 0, japanese: "intermediate", japaneseDegree: true }).parts.bonus, 10);
  const low = jpHspPoints({ age: 25, degree: "doctor", careerYears: 10, annualSalary: 2_900_000, research: true });
  assert.equal(low.total >= 70, true);
  assert.equal(low.pass, false);
});

test("UK Skilled Worker salary: higher of the floor and the share of the going rate", () => {
  assert.equal(ukSkilledWorkerSalary({ salary: 42_000, goingRate: 45_000 }).meets, false);
  assert.equal(ukSkilledWorkerSalary({ salary: 42_000, goingRate: 45_000 }).required, 45_000);
  assert.equal(ukSkilledWorkerSalary({ salary: 41_700, goingRate: 38_000 }).meets, true);
  assert.equal(ukSkilledWorkerSalary({ salary: 33_400, goingRate: 45_000, route: "new_entrant" }).required, 33_400);
  assert.equal(ukSkilledWorkerSalary({ salary: 36_000, goingRate: 50_000, route: "stem_phd" }).required, 40_000);
  assert.equal(ukSkilledWorkerSalary({ salary: 37_500, goingRate: 40_000, route: "non_stem_phd" }).meets, true);
  assert.equal(ukSkilledWorkerSalary({ salary: 50_000, goingRate: 0 }).meets, false);
});
