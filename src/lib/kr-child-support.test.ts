import { test } from "node:test";
import assert from "node:assert/strict";
import { TABLE, ageBand, childSupport, incomeBand } from "./kr-child-support.ts";

test("표 모양과 최고액 288만 3천 원", () => {
  assert.equal(TABLE.length, 6);
  for (const row of TABLE) assert.equal(row.length, 11);
  assert.equal(TABLE[5][10].avg, 2_883_000);
  for (const row of TABLE) for (let i = 1; i < row.length; i++) assert.equal(row[i].min, (row[i - 1].max as number) + 1000);
});

test("구간 찾기", () => {
  assert.equal(ageBand(0), 0);
  assert.equal(ageBand(9), 3);
  assert.equal(ageBand(18), 5);
  assert.equal(incomeBand(1_990_000), 0);
  assert.equal(incomeBand(5_000_000), 4);
  assert.equal(incomeBand(13_000_000), 10);
});

test("합산 500만 원(양육자 200, 비양육자 300), 자녀 7세 1명", () => {
  const r = childSupport({ childAges: [7], custodialIncome: 2_000_000, otherIncome: 3_000_000, adjustPct: 0 });
  assert.equal(r.standard, 1_292_000);
  assert.equal(r.share, 0.6);
  assert.equal(r.pay, 775_000);
});
