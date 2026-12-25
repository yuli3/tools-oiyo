import assert from "node:assert/strict";
import { test } from "node:test";
import { ANIMALS, AXES, SIGNS, buddies, daysIn, drawCards, groupFortune, nextStreak, personalFortune, ranking, signIndex, validBirth, year2027, zodiacYear } from "./fortune.ts";

const D = new Date(2027, 0, 1, 9);

test("띠는 입춘 전에 태어났으면 앞 해로 본다", () => {
  assert.equal(zodiacYear({ y: 1990, m: 1, d: 15 }), 1989);
  assert.equal(zodiacYear({ y: 1990, m: 2, d: 3 }), 1989);
  assert.equal(zodiacYear({ y: 1990, m: 2, d: 4 }), 1990);
});

test("생일 확인: 없는 날짜와 덜 고른 값은 받지 않는다", () => {
  assert.equal(validBirth({ y: 2001, m: 9, d: 1 }), true);
  assert.equal(validBirth({ y: 2001, m: 9 }), false);
  assert.equal(validBirth({ y: 2001, m: 2, d: 30 }), false);
  assert.equal(daysIn(2000, 2), 29);
  assert.equal(daysIn(2001, 2), 28);
});

test("별자리 경계", () => {
  assert.equal(SIGNS[signIndex({ y: 2001, m: 9, d: 1 })], "처녀자리");
  assert.equal(SIGNS[signIndex({ y: 2001, m: 3, d: 20 })], "물고기자리");
  assert.equal(SIGNS[signIndex({ y: 2001, m: 3, d: 21 })], "양자리");
  assert.equal(SIGNS[signIndex({ y: 2001, m: 12, d: 25 })], "염소자리");
  assert.equal(SIGNS[signIndex({ y: 2001, m: 1, d: 5 })], "염소자리");
});

test("생일 운세는 띠와 별자리를 반반 섞고, 같은 날이면 같은 값", () => {
  const a = personalFortune({ y: 1990, m: 5, d: 12 }, D);
  assert.deepEqual(a, personalFortune({ y: 1990, m: 5, d: 12 }, new Date(2027, 0, 1, 23)));
  assert.equal(ANIMALS[a.animal], "말");
  assert.equal(SIGNS[a.sign], "황소자리");
  assert.equal(a.title, "말띠 × 황소자리");
  const [p, q] = a.parts!;
  for (const k of AXES) assert.ok(a.scores[k] >= 5 && a.scores[k] <= 99);
  const lo = Math.min(p.score, q.score), hi = Math.max(p.score, q.score);
  assert.ok(a.scores.overall >= lo && a.scores.overall <= hi);
  for (const k of ["opening", "focus", "advice", "caution", "keyword"] as const) assert.ok(a.reading[k].length > 0);
});

test("생일 없이 고른 띠·별자리 운세는 순위표 점수와 같다", () => {
  for (const kind of ["animal", "sign"] as const) {
    const rows = ranking(kind, D);
    assert.equal(rows.length, 12);
    assert.equal(new Set(rows.map((x) => x.idx)).size, 12);
    assert.equal(rows[0].rank, 1);
    for (const r of rows) assert.equal(groupFortune(kind, r.idx, D).scores.overall, r.score);
  }
});

test("날이 바뀌면 값이 바뀐다 (30일 중 총운이 15가지 이상)", () => {
  const seen = new Set<number>();
  for (let i = 0; i < 30; i++) seen.add(personalFortune({ y: 1984, m: 7, d: 1 }, new Date(2027, 0, 1 + i)).scores.overall);
  assert.ok(seen.size >= 15, `distinct=${seen.size}`);
});

test("내일 예고는 실제 내일 점수와 맞는다", () => {
  const b = { y: 2001, m: 9, d: 1 };
  const t = personalFortune(b, D), n = personalFortune(b, new Date(2027, 0, 2, 9));
  assert.equal(t.tomorrow, n.scores.overall - t.scores.overall);
  assert.equal(n.delta, t.tomorrow);
});

test("짝꿍 띠는 삼합·육합에서, 물러설 띠는 충에서 고른다", () => {
  const b = buddies(6, D); // 말
  assert.ok([7, 2, 10].includes(b.best)); // 양(육합), 호랑이·개(삼합)
  assert.equal(b.careful, 0); // 쥐
});

test("카드 세 장은 종류가 다 다르고 하루 동안 그대로", () => {
  const f = personalFortune({ y: 1990, m: 5, d: 12 }, D);
  const c = drawCards(f, D);
  assert.equal(new Set(c.map((x) => x.kind)).size, 3);
  assert.deepEqual(c, drawCards(personalFortune({ y: 1990, m: 5, d: 12 }, D), new Date(2027, 0, 1, 22)));
  for (const x of c) assert.ok(x.text.length > 3);
});

test("풀이 문장에 소제목과 겹치는 머리말이 없다", () => {
  for (let i = 0; i < 60; i++) {
    const r = personalFortune({ y: 1960 + i, m: (i % 12) + 1, d: 10 }, new Date(2027, 0, 1 + i)).reading;
    for (const t of [r.focus, r.advice, r.caution]) assert.doesNotMatch(t, /^(조언|주의)\s*:/);
  }
});

test("연속 방문 도장", () => {
  assert.deepEqual(nextStreak(undefined, "2027-01-01"), { last: "2027-01-01", count: 1 });
  assert.deepEqual(nextStreak({ last: "2027-01-01", count: 3 }, "2027-01-02"), { last: "2027-01-02", count: 4 });
  assert.deepEqual(nextStreak({ last: "2027-01-01", count: 3 }, "2027-01-01"), { last: "2027-01-01", count: 3 });
  assert.deepEqual(nextStreak({ last: "2027-01-01", count: 3 }, "2027-01-04"), { last: "2027-01-04", count: 1 });
  assert.deepEqual(nextStreak({ last: "2026-12-31", count: 9 }, "2027-01-01"), { last: "2027-01-01", count: 10 });
});

test("2027 원고는 12띠 모두 있다", () => {
  for (let i = 0; i < 12; i++) assert.ok(year2027(i).hook && year2027(i).tip);
  assert.match(year2027(7).years, /1991/);
});
