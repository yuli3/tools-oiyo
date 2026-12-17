import { test } from "node:test";
import assert from "node:assert/strict";
import { daysLeft, lifeStageExtra, nuriCheck } from "./kr-culture-nuri.ts";

test("생애주기 추가: 2008~2013년생, 1962~1966년생", () => {
  assert.equal(lifeStageExtra(2010), true);
  assert.equal(lifeStageExtra(1964), true);
  assert.equal(lifeStageExtra(2014), false);
  assert.equal(lifeStageExtra(1967), false);
});

test("3만 원 쓴 1990년생: 12만 남고 2027 자동재충전까지 2만 더", () => {
  const r = nuriCheck({ birthYear: 1990, used: 30_000, today: "2026-12-17" });
  assert.equal(r.granted, 150_000);
  assert.equal(r.remaining, 120_000);
  assert.equal(r.toAuto, 20_000);
  assert.equal(r.autoOk, false);
  assert.equal(r.days, 14);
});

test("청소년 16만, 5만 이상 쓰면 자동재충전 조건 충족", () => {
  const r = nuriCheck({ birthYear: 2010, used: 60_000, today: "2026-12-31" });
  assert.equal(r.granted, 160_000);
  assert.equal(r.autoOk, true);
  assert.equal(r.days, 0);
  assert.equal(daysLeft("2027-01-01"), -1);
  assert.equal(nuriCheck({ birthYear: 2021, used: 0, today: "2026-12-17" }).eligibleAge, false);
});
