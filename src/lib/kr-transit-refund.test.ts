import { test } from "node:test";
import assert from "node:assert/strict";
import { transitRefund } from "./kr-transit-refund.ts";

const base = { group: "general" as const, region: "capital" as const, monthlySpend: 90_000, spendOver3000: 0, peakSpend: 0, trips: 44 };

test("수도권 일반 9만 원: 일반형이 가장 커요", () => {
  const r = transitRefund(base);
  assert.equal(r.byMethod.basic, 18_000);
  assert.equal(r.byMethod.standard, 28_000);
  assert.equal(r.byMethod.plus, 0);
  assert.equal(r.best, "standard");
  assert.equal(r.refund, 28_000);
});

test("광역버스가 많으면 플러스형, 적게 타면 기본형", () => {
  const plus = transitRefund({ ...base, monthlySpend: 180_000, spendOver3000: 120_000 });
  assert.equal(plus.byMethod.standard, 0);
  assert.equal(plus.byMethod.plus, 80_000);
  assert.equal(plus.best, "plus");
  const small = transitRefund({ ...base, monthlySpend: 40_000, peakSpend: 20_000, trips: 20 });
  assert.equal(small.byMethod.basic, 14_000); // 2만×50% + 2만×20%
  assert.equal(small.best, "basic");
});

test("15회 미만이면 지급되지 않아요", () => {
  const r = transitRefund({ ...base, trips: 14 });
  assert.equal(r.qualified, false);
  assert.equal(r.refund, 0);
  const low = transitRefund({ ...base, group: "lowIncome", region: "special" });
  assert.equal(low.byMethod.standard, 60_000);
});
