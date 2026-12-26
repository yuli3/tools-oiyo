import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCandidates, parseDeadline, parseSurveys } from "./sync-family-candidates.mjs";

test("마감 형식 세 가지", () => {
  assert.equal(parseDeadline("2027-01-01 (금)", "2026"), "2027-01-01");
  assert.equal(parseDeadline("12/24 (목)", "2026"), "2026-12-24");
  assert.equal(parseDeadline("12/26 (토) 무렵(미국 12/25 마감)", "2026"), "2026-12-26");
  assert.equal(parseDeadline("미정", "2026"), null);
  assert.equal(parseDeadline("1/5 (화)", "2026", 12), "2027-01-05");
  assert.equal(parseDeadline("12/30 (수)", "2026", 12), "2026-12-30");
});

test("경품 설문: 가장 최근 실행 절만", () => {
  const md = [
    "# 경품 설문 후보 (자동 수집)", "", "## 2026-12-28 실행", "", "설명", "",
    "| 순위 | 마감 | 설문 | 경품 | 걸리는 시간 | 비고 | 링크 |", "|---|---|---|---|---|---|---|",
    "| 1 | 1/3 (일) D-6 | 만족도 조사 (한국전력기술) | 1만 원 · 당첨 30명 | 5분 | 공공기관 | [위비티](https://example.com/s1) |",
    "| 2 | 12/31 (목) D-3 | 커피 설문 | 미확인 | 미확인 |  | [서울](https://example.com/s2) |",
    "", "## 2026-12-24 실행", "",
    "| 1 | 12/25 (금) D-1 | 옛 설문 | 1천 원 | 3분 |  | [위비티](https://example.com/old) |",
  ].join("\n");
  const d = parseSurveys(md);
  assert.equal(d.updated, "2026-12-28");
  assert.deepEqual(d.items.map((i) => [i.deadline, i.deadlineNote, i.title, i.minutes]), [["2027-01-03", "1/3 (일)", "만족도 조사 (한국전력기술)", "5분"], ["2026-12-31", "12/31 (목)", "커피 설문", "미확인"]]);
});

test("표를 읽고 같은 링크는 한 번만", () => {
  const md = [
    "# 공모전 후보", "", "## 2026-12-14 실행", "",
    "| 마감 (KST) | 공모전 | 상금 | 분야 | 링크 | 한 줄 판정 |", "|---|---|---|---|---|---|",
    "| 2027-01-01 (금) | 가 | 100만 | AI | [링커리어](https://example.com/a) | 통과 |",
    "", "## 2026-12-10 실행", "",
    "| 12/24 (목) | 나 | 미확인 | 영상 | [위비티](https://example.com/b) | 확인 필요 |",
    "| 2027-01-01 (금) | 가 | 100만 | AI | [링커리어](https://example.com/a) | 통과 |",
  ].join("\n");
  const d = parseCandidates(md);
  assert.equal(d.updated, "2026-12-14");
  assert.deepEqual(d.items.map((i) => [i.deadline, i.name, i.site]), [["2026-12-24", "나", "위비티"], ["2027-01-01", "가", "링커리어"]]);
});

test("저장된 후보 파일에는 사람 정보 칸이 없다", () => {
  const d = JSON.parse(readFileSync(new URL("../src/data/family-prize-candidates.json", import.meta.url), "utf8"));
  assert.ok(d.items.length > 0);
  for (const i of d.surveys?.items ?? []) assert.deepEqual(Object.keys(i).sort(), ["deadline", "deadlineNote", "minutes", "note", "prize", "site", "title", "url"]);
  for (const i of d.items) assert.deepEqual(Object.keys(i).sort(), ["deadline", "deadlineNote", "field", "found", "name", "note", "prize", "site", "url"]);
});
