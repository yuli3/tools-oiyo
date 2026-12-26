import test from "node:test";
import assert from "node:assert/strict";
import { validateEntry, validateResult, summarize, findDuplicate } from "./family-ledger.mjs";

test("냈어요 한 줄: 필요한 것만 받고 다듬는다", () => {
  const r = validateEntry({ member: " 엄마 ", kind: "survey", title: "서울시\n설문", url: "https://example.com/a", deadline: "2026-12-30", minutes: "5", phone: "010" });
  assert.deepEqual(r.value, { member: "엄마", kind: "survey", title: "서울시 설문", url: "https://example.com/a", deadline: "2026-12-30", announce: null, minutes: 5, note: null });
  assert.equal("phone" in r.value, false);
});

test("틀린 값은 막는다", () => {
  assert.ok(validateEntry({ title: "가" }).error);
  assert.ok(validateEntry({ member: "아빠" }).error);
  assert.ok(validateEntry({ member: "아빠", title: "가", url: "javascript:alert(1)" }).error);
  assert.ok(validateEntry({ member: "아빠", title: "가", deadline: "12/30" }).error);
  assert.ok(validateEntry({ member: "아빠", title: "가", minutes: -3 }).error);
  assert.equal(validateEntry({ member: "아빠", title: "가", kind: "lotto" }).value.kind, "other");
});

test("결과: 당첨일 때만 금액", () => {
  assert.deepEqual(validateResult({ id: 3, result: "won", prize_won: "30000" }).value, { id: 3, result: "won", prize_won: 30000 });
  assert.deepEqual(validateResult({ id: 3, result: "lost", prize_won: 5 }).value, { id: 3, result: "lost", prize_won: null });
  assert.ok(validateResult({ id: 3, result: "maybe" }).error);
  assert.ok(validateResult({ result: "won" }).error);
});

test("결산과 중복", () => {
  const rows = [
    { member: "엄마", url: "u1", result: "won", prize_won: 10000, minutes: 5, created_at: "2027-01-03 01:00:00" },
    { member: "엄마", url: "u2", result: "waiting", prize_won: null, minutes: 30, created_at: "2027-01-09 01:00:00" },
    { member: "동생", url: "u1", result: "lost", prize_won: null, minutes: null, created_at: "2026-12-30 01:00:00" },
  ];
  assert.deepEqual(summarize(rows, "2027-01"), [{ member: "엄마", entries: 2, won: 1, prize: 10000, minutes: 35 }]);
  assert.equal(summarize(rows).length, 2);
  assert.equal(findDuplicate(rows, { member: "동생", url: "u1" }).member, "동생");
  assert.equal(findDuplicate(rows, { member: "동생", url: "u2" }), null);
});
