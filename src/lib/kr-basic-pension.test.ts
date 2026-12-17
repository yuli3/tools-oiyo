import { test } from "node:test";
import assert from "node:assert/strict";
import { basicPension, recognizedIncome } from "./kr-basic-pension.ts";

const none = { wageSelf: 0, wageSpouse: 0, otherIncome: 0, generalAsset: 0, financialAsset: 0, debt: 0, city: "metro" as const };
const base = { ...none, age: 70, married: false, spouseAlsoGets: false, nps: "none" as const, npsMonthly: 0, aBenefit: 0, livelihoodOrDisability: false, occupational: false };

test("무연금 단독: 349,700원, 부부 둘 다 받으면 각 279,760원", () => {
  assert.equal(basicPension(base).amount, 349_700);
  const c = basicPension({ ...base, married: true, spouseAlsoGets: true });
  assert.equal(c.amount, 279_760);
  assert.equal(c.coupleCut, 69_940);
});

test("국민연금 52만 원이면 전액, 80만 원이면 A급여 산식·250% 산식 중 큰 금액", () => {
  assert.equal(basicPension({ ...base, nps: "oldAge", npsMonthly: 520_000, otherIncome: 520_000 }).amount, 349_700);
  const r = basicPension({ ...base, nps: "oldAge", npsMonthly: 800_000, otherIncome: 800_000, aBenefit: 300_000 });
  // A: 349,700 − 200,000 + 174,850 = 324,550 / 250%: 874,250 − 800,000 = 74,250
  assert.equal(r.amount, 324_550);
});

test("소득인정액: 근로 200만 → (200−116)×0.7 = 588,000, 대도시 집 3억 → 1.65억×4%/12 = 550,000", () => {
  const r = recognizedIncome({ ...none, wageSelf: 2_000_000, generalAsset: 300_000_000 });
  assert.equal(r.income, 588_000);
  assert.equal(r.asset, 550_000);
});

test("선정기준액 넘으면 못 받고, 가까우면 소득역전방지 감액", () => {
  assert.equal(basicPension({ ...base, otherIncome: 2_500_000 }).eligible, false);
  const cut = basicPension({ ...base, otherIncome: 2_300_000 });
  assert.equal(cut.amount, 170_000);
  assert.equal(basicPension({ ...base, age: 64 }).eligible, false);
  assert.equal(basicPension({ ...base, occupational: true }).eligible, false);
});
