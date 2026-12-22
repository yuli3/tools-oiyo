import assert from "node:assert/strict";
import { test } from "node:test";
import { DIAG, USE_CASES, buildKit, clarify, painsFromAnswers, promptFor, rankUseCases, recommendForm, type Input } from "./shop-ai-helper.ts";

const base: Input = { industry: "food", size: "solo", pains: ["review", "money"], channels: ["store", "delivery"], level: "none", budget: "free" };

test("16가지 활용법, id가 겹치지 않는다", () => {
  assert.equal(USE_CASES.length, 16);
  assert.equal(new Set(USE_CASES.map((u) => u.id)).size, USE_CASES.length);
});

test("고민이 없으면 진단 질문 네 개로 되묻는다", () => {
  const q = clarify({ ...base, pains: [] });
  assert.equal(q?.questions.length, 4);
  assert.deepEqual(painsFromAnswers({ "after-close": [1], "money-worry": [1] }), ["money", "price"]);
});

test("고민이 다섯 개 넘으면 두 개로 좁힌다", () => {
  const q = clarify({ ...base, pains: ["review", "money", "promo", "stock", "tax"] });
  assert.equal(q?.questions[0].id, "narrow");
  assert.deepEqual(painsFromAnswers({ narrow: [0, 3, 4] }, q!.questions), ["review", "stock"]);
  assert.equal(clarify(base), null);
});

test("고른 고민과 맞는 것만, 쉬운 것이 앞에", () => {
  const r = rankUseCases(base);
  assert.equal(r[0].useCase.id, "review-reply");
  assert.ok(r.every((s) => s.useCase.pains.some((p) => base.pains.includes(p))));
});

test("혼자면 직원용 제안을 빼고, 업종이 안 맞으면 뺀다", () => {
  const ids = rankUseCases({ ...base, industry: "office", pains: ["staff", "stock", "promo"] }).map((s) => s.useCase.id);
  assert.ok(!ids.includes("staff-schedule"));
  assert.ok(!ids.includes("stock-order"));
});

test("AI를 처음 쓰면 AI 비서, 숫자 고민이 많은 팀은 표", () => {
  assert.equal(recommendForm(base, rankUseCases(base)).form, "assistant");
  const team: Input = { ...base, size: "team", level: "some", pains: ["stock", "staff", "money"] };
  assert.equal(recommendForm(team, rankUseCases(team)).form, "sheet");
});

test("꾸러미: 지침·계획·표, 템플릿 자리표시가 다 채워진다", () => {
  const kit = buildKit({ ...base, shopName: "골목 국수집" });
  assert.ok(kit.files.some((f) => f.path === "AI-비서-지침.md"));
  assert.ok(kit.files.some((f) => f.path === "표/리뷰.csv"));
  assert.ok(kit.instructions.includes("골목 국수집"));
  for (const u of USE_CASES) assert.ok(!/\{[a-z]+\}/.test(promptFor(u, base)), u.id);
  assert.ok(kit.tiles.length >= 2 && kit.tiles.every((t) => t.note.includes("예시")));
  assert.equal(DIAG.length, 4);
});
