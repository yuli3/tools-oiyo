import { test } from "node:test";
import assert from "node:assert/strict";
import { fitBudget, sebaeTotal, splitNotes } from "./sebae-money.ts";

test("한 사람 몫을 큰 지폐부터 나눠요", () => {
  assert.deepEqual(splitNotes(65_000), { notes: { 50000: 1, 10000: 1, 5000: 1, 1000: 0 }, rest: 0 });
  assert.deepEqual(splitNotes(30_500).rest, 500);
});

test("묶음별 합계와 지폐 장수", () => {
  const r = sebaeTotal([
    { label: "초등", count: 3, amount: 30_000 },
    { label: "대학", count: 2, amount: 100_000 },
  ]);
  assert.equal(r.total, 290_000);
  assert.equal(r.people, 5);
  assert.deepEqual(r.notes, { 50000: 4, 10000: 9, 5000: 0, 1000: 0 });
});

test("예산에 맞춰 같은 비율로 줄여요", () => {
  const g = fitBudget([{ label: "a", count: 2, amount: 50_000 }, { label: "b", count: 1, amount: 100_000 }], 100_000);
  assert.ok(sebaeTotal(g).total <= 100_000);
  assert.deepEqual(g.map((x) => x.amount), [25_000, 50_000]);
});

import { overBokLimit } from "./sebae-money.ts";
test("1천 원권 20만 원을 넘으면 한국은행 서울 본부 하루 한도를 넘어요", () => {
  assert.deepEqual(overBokLimit({ 50000: 2, 10000: 0, 5000: 0, 1000: 201 }), [1000]);
});
