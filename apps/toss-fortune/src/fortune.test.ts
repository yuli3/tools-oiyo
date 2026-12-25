import assert from "node:assert/strict";
import { test } from "node:test";
import { ANIMALS, AXES, ranking, today, year2027, zodiacYear } from "./fortune.ts";

test("띠는 입춘 전에 태어났으면 앞 해로 본다", () => {
  assert.equal(zodiacYear("1990-01-15"), 1989);
  assert.equal(zodiacYear("1990-02-03"), 1989);
  assert.equal(zodiacYear("1990-02-04"), 1990);
  assert.equal(zodiacYear("1990-13-01"), null);
  assert.equal(zodiacYear(""), null);
});

test("같은 날 같은 띠는 같은 값, 점수는 5~99", () => {
  const d = new Date(2027, 0, 1, 9);
  const a = today(1990, d);
  assert.deepEqual(a, today(1990, new Date(2027, 0, 1, 23)));
  assert.equal(ANIMALS[a.animal], "말");
  for (const k of AXES) assert.ok(a.scores[k] >= 5 && a.scores[k] <= 99);
  for (const k of ["opening", "focus", "advice", "caution", "keyword"] as const) assert.ok(a.reading[k].length > 0);
});

test("날이 바뀌면 값이 바뀐다 (30일 중 총운이 20가지 이상)", () => {
  const seen = new Set<number>();
  for (let i = 0; i < 30; i++) seen.add(today(1984, new Date(2027, 0, 1 + i)).scores.overall);
  assert.ok(seen.size >= 20, `distinct=${seen.size}`);
});

test("순위는 12띠가 한 번씩, 1등부터", () => {
  const r = ranking(new Date(2027, 0, 1));
  assert.equal(r.length, 12);
  assert.equal(new Set(r.map((x) => x.animal)).size, 12);
  assert.equal(r[0].rank, 1);
  for (let i = 1; i < r.length; i++) assert.ok(r[i - 1].score >= r[i].score);
});

test("2027 원고는 12띠 모두 있고 띠 순서가 맞다", () => {
  for (let i = 0; i < 12; i++) {
    const y = year2027(i);
    assert.ok(y.hook && y.tip && y.body.length > 0);
  }
  assert.match(year2027(7).years, /1991/);
});

test("풀이 문장에 소제목과 겹치는 머리말이 없다", () => {
  for (let i = 0; i < 60; i++) {
    const r = today(1960 + i, new Date(2027, 0, 1 + i)).reading;
    for (const t of [r.focus, r.advice, r.caution]) assert.doesNotMatch(t, /^(조언|주의)\s*:/);
  }
});
