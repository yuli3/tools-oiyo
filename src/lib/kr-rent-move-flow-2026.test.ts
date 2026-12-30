import test from "node:test";
import assert from "node:assert/strict";
import { rentMoveFlow } from "./kr-rent-move-flow-2026.ts";
import { brokerageFee, leaseBase } from "./kr-brokerage-fee.ts";
import { monthlyRentCredit } from "./kr-welfare-2026.ts";

const base = { deposit: 10_000_000, monthlyRent: 500_000, salary: 18_000_000, age: 27, rentCreditEligible: true, livesApart: true, youthAssets: 5_000_000, parentIncome: 4_000_000, parentAssets: 200_000_000 };

test("one input feeds all three engines with the same values", () => {
  const r = rentMoveFlow(base);
  assert.equal(r.base, leaseBase(10_000_000, 500_000));
  const b = brokerageFee("lease", r.base);
  assert.equal(r.oneTime, b.fee + b.vat);
  // 청년월세 지원 20만 원을 뺀 30만 원으로 공제를 계산해요(보수적)
  assert.equal(r.rentCredit.rentBase, 300_000);
  assert.equal(r.rentCredit.potential, monthlyRentCredit({ income: 18_000_000, incomeType: "wage", monthlyRent: 300_000, months: 12 }).total);
  assert.equal(r.rentCredit.rate, 0.17);
  assert.equal(r.youth.state, "ok");
  assert.equal(r.youth.monthly, 200_000);
  assert.equal(r.monthlyNet, 500_000 - 200_000 - Math.round(r.rentCredit.yearly / 12));
  assert.equal(r.firstYearNet, r.oneTime + r.monthlyNet * 12);
  assert.equal(r.report.required, true);
});

test("unconfirmed rent-credit eligibility is never assumed", () => {
  const r = rentMoveFlow({ ...base, rentCreditEligible: false });
  assert.equal(r.rentCredit.yearly, 0);
  assert.equal(r.rentCredit.state, "check");
});

test("high salary gets no rent credit; over-34 gets no youth support", () => {
  const r = rentMoveFlow({ ...base, salary: 90_000_000, age: 36 });
  assert.equal(r.rentCredit.state, "no");
  assert.equal(r.youth.state, "no");
  assert.equal(r.youth.monthly, 0);
});

test("missing parent data for under-30 is 'check', not a pass or fail", () => {
  const r = rentMoveFlow({ ...base, parentIncome: undefined, parentAssets: undefined });
  assert.equal(r.youth.state, "check");
  assert.equal(r.monthlyNet, 500_000 - Math.round(r.rentCredit.yearly / 12));
});

test("small lease is below the rental report thresholds", () => {
  const r = rentMoveFlow({ ...base, deposit: 5_000_000, monthlyRent: 300_000 });
  assert.equal(r.report.required, false);
  assert.match(r.deadlines[0].what, /확정일자/);
  assert.doesNotMatch(r.deadlines[0].when, /30일/); // 확정일자에는 법정 기한이 없어요
});

test("rent credit is capped by the tax actually paid (low salaries)", () => {
  // 독립 채점 1회차: 1,800만·2,500만 원은 낸 세금이 적어 계산식 전액(112만 원)을 받지 못해요.
  const low = rentMoveFlow({ ...base, age: 40 });
  assert.equal(low.rentCredit.potential, 1_122_000);
  assert.ok(low.rentCredit.actual < 100_000, `1,800만 원 실제 이득 ${low.rentCredit.actual}`);
  assert.equal(low.rentCredit.limitedByTax, true);
  assert.ok(low.rentCredit.actual <= low.rentCredit.taxBefore);
  const mid = rentMoveFlow({ ...base, salary: 25_000_000, age: 40 });
  assert.ok(mid.rentCredit.actual > 200_000 && mid.rentCredit.actual < 300_000, `2,500만 원 실제 이득 ${mid.rentCredit.actual}`);
  assert.equal(mid.monthlyNet, 500_000 - Math.round(mid.rentCredit.actual / 12));
});

test("a high-enough salary gets the full formula amount", () => {
  const r = rentMoveFlow({ ...base, salary: 45_000_000, age: 40 });
  assert.equal(r.rentCredit.actual, 1_122_000);
  assert.equal(r.rentCredit.limitedByTax, false);
});

test("rent paid in 2027 uses the 14M won limit, 2026 keeps 10M", () => {
  const x = { ...base, livesApart: false, monthlyRent: 1_200_000, salary: 50_000_000 };
  assert.equal(rentMoveFlow(x).rentCredit.potential, monthlyRentCredit({ income: 50_000_000, incomeType: "wage", monthlyRent: 1_200_000, months: 12 }).total);
  assert.equal(rentMoveFlow({ ...x, year: 2027 }).rentCredit.potential, Math.floor(14_000_000 * 0.17 * 1.1));
});
