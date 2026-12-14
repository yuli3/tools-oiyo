import { test } from "node:test";
import assert from "node:assert/strict";
import { DEPTHS, ENTRY_DESK_IDS, WORKS, daysLeft, mattersCsv, memoText, sortMatters, stageCounts, type Matter } from "./office-desk-2026.ts";
import { deskById, findDesks } from "./kr-desks-2026.ts";

const m = (o: Partial<Matter>): Matter => ({ id: "x", work: "yearend", name: "가", owner: "", heads: 0, stage: 0, due: "", memo: "", ...o });

test("깊이는 세 가지, 업무마다 단계는 여섯 칸", () => {
  assert.deepEqual(DEPTHS.map((d) => d.id), ["easy", "work", "pro"]);
  for (const w of WORKS) assert.equal(w.stages.length, 6, w.id);
});

test("단계별 수임처 수와 건수를 세요", () => {
  const list = [m({ id: "a", stage: 0, heads: 12 }), m({ id: "b", stage: 0, heads: 3 }), m({ id: "c", stage: 2, heads: 4 }), m({ id: "d", work: "vat", stage: 2, heads: 9 }), m({ id: "e", stage: 99, heads: -5 })];
  const c = stageCounts(list, "yearend");
  assert.deepEqual(c.map((x) => x.clients), [2, 0, 1, 0, 0, 1]);
  assert.deepEqual(c.map((x) => x.heads), [15, 0, 4, 0, 0, 0]);
  assert.equal(stageCounts(list, "vat")[2].clients, 1);
});

test("기한 정렬은 빈 기한을 맨 뒤로 보내요", () => {
  const list = [m({ id: "a", name: "가", due: "" }), m({ id: "b", name: "나", due: "2027-01-19" }), m({ id: "c", name: "다", due: "2027-01-14" })];
  assert.deepEqual(sortMatters(list, "due").map((x) => x.id), ["c", "b", "a"]);
  assert.deepEqual(sortMatters(list, "name", true).map((x) => x.id), ["c", "b", "a"]);
});

test("남은 날 계산", () => {
  assert.equal(daysLeft("2026-12-14", "2027-01-14"), 31);
  assert.equal(daysLeft("2026-12-14", "2026-12-13"), -1);
  assert.equal(daysLeft("2026-12-14", ""), null);
});

test("CSV는 쉼표·따옴표를 감싸고 수식처럼 보이는 칸을 막아요", () => {
  const csv = mattersCsv([m({ name: "=SUM(A1)", memo: 'a,"b"', owner: "김", heads: 3, stage: 1, due: "2027-01-14" })]);
  assert.ok(csv.startsWith("﻿업무,수임처,담당,건수,단계,다음 기한,메모\r\n"));
  assert.ok(csv.includes("연말정산,'=SUM(A1),김,3,명단 등록,2027-01-14,\"a,\"\"b\"\"\""));
});

test("자문 메모는 쓴 근거와 본 자료를 나눠 적어요", () => {
  const src = (law: string) => ({ law, article: "제1조", title: "제목", plain: "풀이", url: "https://www.law.go.kr/법령/x" });
  const t = memoText({ question: "질문", answer: "의견", cited: [src("가법")], seen: [src("나법")], today: "2026-12-14" });
  assert.ok(t.indexOf("답에 쓴 근거 1건") < t.indexOf("가법"));
  assert.ok(t.indexOf("가법") < t.indexOf("답에 쓰지 않았지만 본 자료 1건"));
  assert.ok(t.includes("신고 대리가 아니에요"));
  assert.ok(!memoText({ question: "", answer: "", cited: [], seen: [], today: "2026-12-14" }).includes("본 자료"));
});

test("입구 예시 창구는 모두 실제로 있고, 흔한 말로도 찾아져요", () => {
  for (const id of ENTRY_DESK_IDS) assert.ok(deskById(id), id);
  assert.ok(findDesks("퇴직금을 못 받았어요", undefined, 3).some((d) => d.id === "unpaid"));
});
