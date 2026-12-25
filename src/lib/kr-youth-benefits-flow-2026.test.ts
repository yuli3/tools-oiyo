import { test } from "node:test";
import assert from "node:assert/strict";
import { youthBenefitsFlow } from "./kr-youth-benefits-flow-2026.ts";

const base = { age: 27, salary: 30_000_000, monthlyRent: 500_000, deposit: 10_000_000, rentEligible: true, livesApart: true, youthAssets: 5_000_000, savingsMonthly: 500_000 };

test("중소기업 감면이 세금을 먼저 줄이면 월세 세액공제는 남은 세금 안에서만 줄어요", () => {
  const both = youthBenefitsFlow({ ...base, smeYouth: true });
  const rentOnly = youthBenefitsFlow({ ...base, smeYouth: false });
  assert.equal(rentOnly.rentCredit.actual, 530_337); // 연봉 3천: 월세 공제만이면 세금 전부
  assert.equal(both.sme.saving, 530_337);
  assert.equal(both.rentCredit.actual, 0); // 감면 뒤 남은 세금이 없어 공제 0원
  assert.equal(both.rentCredit.lostToSme, 530_337);
  // 두 계산기를 따로 더하면 1,060,674원이지만 실제로는 낸 세금 530,337원을 넘지 못해요
  assert.equal(both.yearly.sme + both.yearly.rentCredit, both.taxBefore);
});

test("한 번의 연말정산과 같은 값: 감면 + 공제 합은 settleYearEnd 차이와 같아요", () => {
  const r = youthBenefitsFlow({ ...base, age: 32, salary: 45_000_000, smeYouth: true, monthlyRent: 700_000, deposit: 30_000_000, youthAssets: 30_000_000, savingsMonthly: 300_000 });
  assert.equal(r.sme.saving, 1_683_105);
  assert.equal(r.rentCredit.actual, 680_892);
  assert.equal(r.taxBefore, 2_363_997);
  assert.ok(r.sme.saving + r.rentCredit.actual <= r.taxBefore);
});

test("청년월세 지원: 소득 기준 안이면 받고, 지원금 몫은 공제 대상 월세에서 빼요", () => {
  const r = youthBenefitsFlow({ ...base, salary: 18_000_000, smeYouth: false, parentIncome: 4_000_000, parentAssets: 200_000_000 });
  assert.equal(r.rentSupport.state, "ok");
  assert.equal(r.rentSupport.monthly, 200_000);
  assert.equal(r.rentCredit.rentBase, 300_000);
  assert.equal(r.yearly.rentSupport, 2_400_000);
  assert.equal(r.whole.rentSupport, 4_800_000);
});

test("만 30세 미만이고 부모 소득을 모르면 '확인 필요'로 두고 합계에 넣지 않아요", () => {
  const r = youthBenefitsFlow({ ...base, salary: 18_000_000, smeYouth: false });
  assert.equal(r.rentSupport.state, "check");
  assert.equal(r.yearly.rentSupport, 0);
});

test("청년미래적금: 일반형 6%, 35세면 가입 안 돼요", () => {
  const r = youthBenefitsFlow({ ...base, smeYouth: false });
  assert.equal(r.savings.kind, "general");
  assert.equal(r.savings.monthlyContribution, 30_000);
  assert.equal(r.yearly.savings, 360_000);
  const old = youthBenefitsFlow({ ...base, age: 35, smeYouth: false });
  assert.equal(old.savings.state, "no");
  assert.equal(old.rentSupport.state, "no");
});

test("월세 요건을 확인하지 않으면 공제는 '확인 필요'로 합계에서 빼요", () => {
  const r = youthBenefitsFlow({ ...base, smeYouth: false, rentEligible: false });
  assert.equal(r.rentCredit.state, "check");
  assert.equal(r.yearly.rentCredit, 0);
});

test("중소기업 감면 대상이면 적금 직장 기본값도 중소기업 재직, 공제 0원이면 신청 단계 숨김", () => {
  const r = youthBenefitsFlow({ ...base, salary: 30_000_000, smeYouth: true });
  assert.equal(r.savings.kind, "preferred"); // 중소기업 재직 + 총급여 3,600만 이하 + 가구 150% 이하
  assert.equal(r.steps.some((s) => s.id === "rent-credit"), false);
});
