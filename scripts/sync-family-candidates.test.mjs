import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCandidates, parseDeadline } from "./sync-family-candidates.mjs";

test("마감 형식 세 가지", () => {
  assert.equal(parseDeadline("2027-01-01 (금)", "2026"), "2027-01-01");
  assert.equal(parseDeadline("12/24 (목)", "2026"), "2026-12-24");
  assert.equal(parseDeadline("12/26 (토) 무렵(미국 12/25 마감)", "2026"), "2026-12-26");
  assert.equal(parseDeadline("미정", "2026"), null);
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
  for (const i of d.items) assert.deepEqual(Object.keys(i).sort(), ["deadline", "deadlineNote", "field", "found", "name", "note", "prize", "site", "url"]);
});
