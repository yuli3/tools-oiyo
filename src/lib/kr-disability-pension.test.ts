import { test } from "node:test";
import assert from "node:assert/strict";
import { disabilityPension, recognizedIncome, wageAfterDeduct } from "./kr-disability-pension.ts";

const none = { wageSelf: 0, wageSpouse: 0, otherIncome: 0, generalAsset: 0, financialAsset: 0, debt: 0, city: "metro" as const };
const base = { ...none, age: 40, married: false, spouseAlsoGets: false, status: "livelihood" as const };

test("생계급여 단독 40세: 기초 349,700 + 부가 9만", () => {
  const r = disabilityPension(base);
  assert.equal(r.base, 349_700);
  assert.equal(r.extra, 90_000);
  assert.equal(r.total, 439_700);
});

test("부부 모두 받으면 기초급여 20% 감액(부가급여는 그대로)", () => {
  const r = disabilityPension({ ...base, married: true, spouseAlsoGets: true, status: "above" });
  assert.equal(r.base, 279_760);
  assert.equal(r.extra, 30_000);
});

test("소득인정액: 근로 150만 → (150-95)×0.7 = 385,000, 대도시 집 2억 → 6.5천만×4%/12", () => {
  assert.equal(wageAfterDeduct(1_500_000), 385_000);
  const r = recognizedIncome({ ...none, wageSelf: 1_500_000, generalAsset: 200_000_000 });
  assert.equal(r.asset, 216_666);
  assert.equal(r.total, 601_666);
});

test("선정기준액 초과면 못 받고, 가까우면 초과분 감액", () => {
  assert.equal(disabilityPension({ ...base, otherIncome: 1_500_000 }).eligible, false);
  const cut = disabilityPension({ ...base, otherIncome: 1_200_000, status: "above" });
  assert.equal(cut.overCut, true);
  assert.equal(cut.base, 200_000);
});

test("65세 이상은 기초급여 없이 부가급여만", () => {
  const r = disabilityPension({ ...base, age: 66 });
  assert.equal(r.base, 0);
  assert.equal(r.extra, 439_700);
  assert.equal(disabilityPension({ ...base, age: 17 }).eligible, false);
});
