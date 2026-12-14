import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FIELD_GROUPS,
  JOB_FIELDS,
  cycleField,
  fieldsOf,
  matchesFields,
  parseFieldFilter,
} from "./job-fields.ts";

test("꼬리표 id는 겹치지 않고 묶음 id와도 다르다", () => {
  const ids = JOB_FIELDS.map((f) => f.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of FIELD_GROUPS) assert.ok(!ids.includes(g.id));
  assert.ok(!ids.includes("none"));
  for (const f of JOB_FIELDS)
    assert.ok(FIELD_GROUPS.some((g) => g.id === f.group));
});

test("제목에서 직무를 고른다", () => {
  const has = (t: string, id: string) =>
    assert.ok(fieldsOf(t).includes(id), `${t} → ${id} (${fieldsOf(t)})`);
  has("2027년 연수구보건소 모자건강실 기간제근로자(간호사) 채용 공고", "nurse");
  has("계약직 전문의 채용 공고(순환기내과)", "doctor");
  has("2027년 1차 기간제(회계_제한경쟁, 사무보조) 근로자 채용공고", "account");
  has("2027년 1차 기간제(회계_제한경쟁, 사무보조) 근로자 채용공고", "admin");
  has("대전둔산경찰서 공무직근로자(환경미화) 채용 공고", "clean");
  has("2027학년도 광문고 기간제교사 채용 공고 (국어 외 3과목)", "teach");
  has("계약직 간호조무사-휴직대체(간호부-중앙공급실) 채용 공고", "aide");
});

test("비슷한 낱말에 속지 않는다", () => {
  const no = (t: string, id: string) =>
    assert.ok(!fieldsOf(t).includes(id), `${t} ↛ ${id}`);
  no("계약직 간호조무사-휴직대체(간호부-중앙공급실) 채용 공고", "nurse");
  no("2026년 김포경찰서 무기계약직(청사방호) 채용 공고", "elec");
  no("2026년 식품의약품안전처 마약안전기획관 심사원(다급) 채용 재공고", "elec");
  no("소아청소년과 전문의(평일주간전담) 모집", "clean");
  no("동수원세무서 공무직 근로자(환경미화) 채용 공고", "account");
  no("[창원출입국·외국인사무소] 공무직 근로자(미화원) 채용 공고", "admin");
  no("영상의학과 전문의 상시 모집 공고", "culture");
  no("수의사 채용 공고", "doctor");
  assert.deepEqual(fieldsOf("2027년 갈마2동 기간제근로자 채용공고"), []);
});

test("보기·빼기 거르기", () => {
  assert.ok(matchesFields(["nurse"], {}));
  assert.ok(matchesFields([], {}));
  // 보기: 고른 것 중 하나에 들어야 한다
  assert.ok(matchesFields(["nurse", "admin"], { nurse: "in" }));
  assert.ok(!matchesFields(["admin"], { nurse: "in" }));
  assert.ok(!matchesFields([], { nurse: "in" }));
  assert.ok(matchesFields([], { nurse: "in", none: "in" }));
  // 빼기: 뺀 일만 있는 공고만 숨긴다
  assert.ok(!matchesFields(["clean"], { clean: "out" }));
  assert.ok(matchesFields(["clean", "admin"], { clean: "out" }));
  assert.ok(matchesFields([], { clean: "out" }));
  assert.ok(!matchesFields([], { none: "out" }));
  // 묶음
  assert.ok(matchesFields(["doctor"], { health: "in" }));
  assert.ok(!matchesFields(["doctor", "nurse"], { health: "out" }));
  // 묶음 보기 + 세부 빼기, 묶음 빼기 + 세부 보기
  assert.ok(!matchesFields(["doctor"], { health: "in", doctor: "out" }));
  assert.ok(matchesFields(["nurse"], { health: "in", doctor: "out" }));
  assert.ok(matchesFields(["nurse"], { health: "out", nurse: "in" }));
  assert.ok(!matchesFields(["pharm"], { health: "out", nurse: "in" }));
});

test("누를 때마다 보기 → 빼기 → 풀기, 모르는 값은 버린다", () => {
  let f = cycleField({}, "nurse");
  assert.deepEqual(f, { nurse: "in" });
  f = cycleField(f, "nurse");
  assert.deepEqual(f, { nurse: "out" });
  assert.deepEqual(cycleField(f, "nurse"), {});
  assert.deepEqual(
    parseFieldFilter({
      nurse: "in",
      bogus: "in",
      office: "out",
      none: "x",
      "": "in",
    }),
    { nurse: "in", office: "out" },
  );
  assert.deepEqual(parseFieldFilter(null), {});
});
