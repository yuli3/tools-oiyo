import { test } from "node:test";
import assert from "node:assert/strict";
import { auFtbA, caChildBenefit, deKindergeld, frAllocationsFamiliales, usChildTaxCredit, esCapi, cnChildcareSubsidy, twChildAllowance, sgChildSupport } from "./world-child-benefit-2026.ts";

test("US 2026: $2,200 per child, $50 per $1,000 over the threshold, refundable up to $1,700 and 15% over $2,500", () => {
  const a = usChildTaxCredit({ children: 2, magi: 120_000, earnedIncome: 120_000, joint: true, year: 2026 });
  assert.equal(a.credit, 4400);
  assert.equal(a.refundableMax, 3400);
  const b = usChildTaxCredit({ children: 1, magi: 210_500, earnedIncome: 210_500, joint: false, year: 2026 });
  assert.equal(b.reduction, 550); // 10,500 over → 11 steps
  assert.equal(b.credit, 1650);
  const c = usChildTaxCredit({ children: 2, magi: 12_500, earnedIncome: 12_500, joint: false, year: 2026, taxBeforeCredits: 0 });
  assert.equal(c.refundable, 1500); // 15% × 10,000
  assert.equal(usChildTaxCredit({ children: 0, otherDependents: 1, magi: 50_000, earnedIncome: 50_000, joint: true, year: 2026 }).refundableMax, 0);
});

test("Germany 2026: 259 € per child and month", () => {
  assert.equal(deKindergeld({ children: 3 }).month, 777);
  assert.equal(deKindergeld({ children: 1 }).year, 3108);
});

test("Canada July 2026–June 2027: maximum and the two reduction bands", () => {
  assert.equal(caChildBenefit({ under6: 1, age6to17: 1, afni: 30_000 }).year, 15040);
  assert.equal(caChildBenefit({ under6: 1, age6to17: 0, afni: 48_237 }).year, 8157 - 700);
  assert.equal(caChildBenefit({ under6: 0, age6to17: 2, afni: 92_847 }).reduction, 6022 + 570);
  assert.equal(caChildBenefit({ under6: 0, age6to17: 1, afni: 400_000 }).year, 0);
});

test("Australia from 1 July 2026: maximum and base rates, income zone only", () => {
  const r = auFtbA({ under13: 1, age13to19: 1, familyIncome: 60_000 });
  assert.equal(r.maxFortnight, 541.94);
  assert.equal(r.baseFortnight, 151.2);
  assert.equal(r.zone, "max");
  assert.equal(auFtbA({ under13: 1, age13to19: 0, familyIncome: 90_000 }).zone, "taper");
  assert.equal(auFtbA({ under13: 1, age13to19: 0, familyIncome: 130_000 }).zone, "base-or-less");
});

test("France au 1er avril 2026 : barème et plafonds", () => {
  assert.equal(frAllocationsFamiliales({ children: 1, resources: 30_000 }).month, 0);
  assert.equal(frAllocationsFamiliales({ children: 2, resources: 79_980 }).month, 152.25);
  assert.equal(frAllocationsFamiliales({ children: 2, resources: 90_000 }).month, 76.13);
  const four = frAllocationsFamiliales({ children: 4, resources: 100_000 });
  assert.deepEqual(four.ceilings, [93_308, 119_932]);
  assert.equal(four.month, 271.19);
  assert.equal(frAllocationsFamiliales({ children: 5, resources: 0 }).month, 737.45);
});

test("Bundle D: ES CAPI, CN 育儿补贴, TW 育兒津貼, SG Child Support Package", () => {
  const es = esCapi({ under3: 1, age3to6: 1, age6to18: 0, adults: 2, monthlyIncome: 2500 });
  assert.equal(es.month, 195.5);
  assert.equal(es.limit, 4181.52);
  assert.equal(esCapi({ under3: 1, age3to6: 0, age6to18: 0, adults: 2, monthlyIncome: 4000 }).month, 0);
  assert.equal(cnChildcareSubsidy({ birth: "2025-03-15" }).months, 36);
  assert.equal(cnChildcareSubsidy({ birth: "2023-07-01" }).months, 18);
  assert.equal(cnChildcareSubsidy({ birth: "2023-07-01" }).total, 5400);
  assert.equal(twChildAllowance({ orders: [1, 2, 3] }).month, 18000);
  const sg = sgChildSupport({ birth: "2027-05-01" });
  assert.equal(sg.babyGift, 10000);
  assert.equal(sg.credits, 32000);
  assert.equal(sgChildSupport({ birth: "2020-06-01" }).credits, 2000 * (2036 - 2027 + 1));
});
test("US 2027: $2,300 per child, refundable up to $1,800 (Rev. Proc. 2026-35); default stays tax year 2026", () => {
  const a = usChildTaxCredit({ children: 2, magi: 120_000, earnedIncome: 120_000, joint: true, year: 2027 });
  assert.equal(a.credit, 4600); assert.equal(a.refundableMax, 3600); assert.equal(a.year, 2027);
  assert.equal(usChildTaxCredit({ children: 1, magi: 50_000, earnedIncome: 50_000, joint: true }).year, 2026);
});
