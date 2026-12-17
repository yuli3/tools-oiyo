import { test } from "node:test";
import assert from "node:assert/strict";
import { childGroupFor, childcareCost, copayByIncome, incomeTypeFor } from "./kr-childcare-service.ts";

test("원문 표의 본인부담과 같아요", () => {
  assert.equal(childcareCost({ kind: "infant", incomeType: "ga", group: "A", hoursPerMonth: 1 }).copay, 1_918);
  assert.equal(childcareCost({ kind: "hourlyBasic", incomeType: "na", group: "B", hoursPerMonth: 1 }).copay, 6_394);
  assert.equal(childcareCost({ kind: "hourlyComprehensive", incomeType: "ra", group: "B", hoursPerMonth: 1 }).copay, 15_340);
  assert.equal(childcareCost({ kind: "sick", incomeType: "ma", group: "A", hoursPerMonth: 1 }).copay, 7_670);
  assert.equal(childcareCost({ kind: "hourlyBasic", incomeType: "ma", group: "A", hoursPerMonth: 1 }).copay, 12_790);
});

test("한 달 시간으로 곱해요", () => {
  const r = childcareCost({ kind: "hourlyBasic", incomeType: "da", group: "A", hoursPerMonth: 60 });
  assert.equal(r.monthlyCopay, 8_952 * 60);
  assert.equal(r.monthlySupport, 3_838 * 60);
  assert.equal(r.monthlyFee, 12_790 * 60);
});

test("소득유형·아동 구분", () => {
  assert.deepEqual([75, 75.1, 120, 150, 250, 251].map(incomeTypeFor), ["ga", "na", "na", "da", "ra", "ma"]);
  assert.equal(childGroupFor(2019), "A");
  assert.equal(childGroupFor(2018), "B");
  const list = copayByIncome("hourlyBasic", "A").map((x) => x.copay);
  assert.deepEqual(list, [1_918, 5_116, 8_952, 10_870, 12_790]);
});
