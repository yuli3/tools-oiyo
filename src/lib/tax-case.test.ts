import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { CASE_TOPIC_IDS, addReceipt, caseMarkdown, caseTopics, caseView, cleanAnswers, exportCase, fillAnswers, newCase, parseCase } from "./tax-case.ts";
import { RECEIPT_TOOLS, makeReceipt, receiptText } from "./tax-receipt.ts";
import { TOPICS } from "./kr-expert-guide-2026.ts";

const T = "2026-12-23";
const gains = { kind: "house", sale: 1_500_000_000, purchase: 900_000_000, expenses: 0, holdYears: 8, liveYears: 3, houses: 1, exemptEligible: true, regulated: false };
const receipt = (sale = gains.sale) => makeReceipt("capital-gains-tax-calculator", { ...gains, sale }, [{ key: "sale", label: "파는 값", value: "15억원" }], "세금 1원", T);

test("영수증을 붙이는 계산기 목록이 화면 코드와 같다", () => {
  const code = readFileSync(new URL("../components/tools/viz/ScenarioTool.tsx", import.meta.url), "utf8");
  const ids = JSON.parse(/RECEIPT_TOOL_IDS = (\[[^\]]+\])/.exec(code)![1]) as string[];
  assert.deepEqual([...ids].sort(), Object.keys(RECEIPT_TOOLS).sort());
  for (const id of ids) assert.ok(["ko", "[locale]"].some((d) => existsSync(new URL(`../pages/${d}/${id}.astro`, import.meta.url))), id);
});

test("영수증에 넣은 값과 근거 조문이 보인다", () => {
  const text = receiptText(receipt());
  assert.match(text, /파는 값: 15억원/);
  assert.match(text, /1세대 1주택 비과세 요건: 예/);
  assert.doesNotMatch(text, /조정대상지역/); // 1채면 화면에서도 묻지 않아요
  assert.match(text, /소득세법 제95조/);
});

test("계산기 입력과 사건 답이 서로 모양에 맞게 옮겨진다", () => {
  for (const [id, tool] of Object.entries(RECEIPT_TOOLS)) {
    if (!tool.toAnswers) continue;
    const input = { ...gains, estate: 1e9, amount: 1e8, relation: "child_adult" };
    const { answers, dropped } = cleanAnswers(tool.topic!, tool.toAnswers(input));
    assert.deepEqual(dropped, [], id);
    assert.ok(Object.keys(tool.fromAnswers!(answers)).length > 0, id);
  }
  // 상속으로 적은 값은 증여 계산기에 들어가지 않아요.
  assert.deepEqual(RECEIPT_TOOLS["gift-tax-calculator"].fromAnswers!({ kind: "inherit", value: 5 }), {});
});

test("이미 적은 답은 계산기 값이 덮어쓰지 않는다", () => {
  const c = { ...newCase("tax-home-sale", T, "a"), answers: { price: 7 } };
  const f = fillAnswers(c, { price: 9, holdYears: 3 }, T);
  assert.deepEqual(f.answers, { price: 7, holdYears: 3 });
  const inherit = { ...newCase("tax-estate", T, "b"), answers: { kind: "inherit" } };
  assert.equal(fillAnswers(inherit, { kind: "gift", value: 1 }, T), inherit);
});

test("같은 값의 영수증은 하나만, 다른 값은 따로 남긴다", () => {
  let c = newCase("tax-home-sale", T, "a");
  c = addReceipt(addReceipt(addReceipt(c, receipt(), T), receipt(), T), receipt(2e9), T);
  assert.equal(c.receipts.length, 2);
});

test("상속 사건 정리에 신고 기한과 조문이 나온다", () => {
  const c = { ...newCase("tax-estate", T, "a"), answers: { kind: "inherit", eventDate: "2026-10-05" } };
  const v = caseView(c, T);
  assert.ok(v.deadlines.some((d) => d.due === "2027-04-30"), JSON.stringify(v.deadlines));
  assert.ok(v.missing.length > 0 && v.statutes.length > 0);
  assert.match(caseMarkdown(c, T), /2027-04-30/);
});

test("모든 주제가 비어 있어도 정리된다", () => {
  assert.equal(caseTopics().length, CASE_TOPIC_IDS.length);
  for (const id of CASE_TOPIC_IDS) {
    assert.ok(TOPICS.some((t) => t.id === id));
    assert.ok(caseMarkdown(newCase(id, T, "x"), T).length > 100);
  }
});

test("내보낸 파일을 다시 읽으면 같다", () => {
  const c = addReceipt({ ...newCase("tax-home-sale", T, "a", "집 팔기"), answers: { price: 7 }, memo: "메모" }, receipt(), T);
  const back = parseCase(JSON.stringify(exportCase(c, T)), T);
  assert.deepEqual(back, { case: c, dropped: [] });
});

test("이상한 파일은 거절하거나 틀린 칸만 버린다", () => {
  assert.throws(() => parseCase("{", T), /읽지 못했어요/);
  assert.throws(() => parseCase("null", T), /아니에요/);
  assert.throws(() => parseCase({ format: "oiyo-tax-case/1", topic: "labor-wages" }, T), /사건 종류/);
  assert.throws(() => parseCase(" ".repeat(300_001), T), /너무 커요/);
  const r = parseCase({ format: "oiyo-tax-case/1", topic: "tax-home-sale", answers: { price: "많이", saleDate: "2026-02-31", homes: 2, evil: 1 }, receipts: [{ format: "x" }, { ...receipt(), page: "javascript:alert(1)", extra: 1 }] }, T);
  assert.deepEqual(r.case.answers, { homes: 2 });
  assert.deepEqual(r.dropped, ["price", "saleDate", "evil", "receipts 1"]);
  assert.equal(r.case.receipts[0].page, undefined);
  assert.equal("extra" in r.case.receipts[0], false);
});
