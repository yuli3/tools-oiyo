import { test } from "node:test";
import assert from "node:assert/strict";
import { PARTNER_SAMPLE, PARTNER_SAMPLE_STATUS, checkPartners, judge, readPartners, type PartnerRow, type VendorStatus } from "./partner-check.ts";
import { PARTNER_GUIDES, groupLines } from "./partner-guide.ts";
import { CASE_TOPIC_IDS } from "./tax-case.ts";
import { CASE_FACES, caseGuide, reliefSteps } from "./tax-case-guide.ts";
import { lawLinks, type AskOption, type Ready } from "./tax-brief-guide.ts";

const row = (over: Partial<PartnerRow> = {}): PartnerRow => ({ line: 2, raw: "000-00-00107", digits: "0000000107", name: "가", date: "2026-11-10", supply: 100, vat: 10, ...over });
const st = (over: Partial<VendorStatus> = {}): VendorStatus => ({ businessNumber: "000-00-00107", registered: true, statusCode: "01", taxTypeCode: "01", ...over });
const sound = (name: string, ask: { q: string; options: AskOption[] } | null, ready: Ready[]) => {
  if (ask) {
    assert.ok(ask.q.endsWith("?"), `${name}: ${ask.q}`);
    assert.ok(ask.options.length >= 2, name);
    // 어느 것을 골라도 말이 같으면 물을 필요가 없는 질문이에요.
    assert.equal(new Set(ask.options.map((o) => o.then)).size, ask.options.length, name);
  }
  for (const r of ready) assert.ok(lawLinks(r.basis).length, `${name}: ${r.basis}`);
};

test("거래처 점검: 확인·참고 판정마다 쉬운 제목, 질문, 근거가 있어요", () => {
  const closed = { statusCode: "03", closedDate: "2026-11-01" };
  const cases = [
    judge(row({ digits: null }), undefined), judge(row(), st({ registered: false })), judge(row(), st(closed)), judge(row({ date: "2026-10-01" }), st(closed)),
    judge(row({ date: null }), st(closed)), judge(row(), st({ statusCode: "02" })), judge(row(), st({ taxTypeChangedDate: "2026-12-01" })), judge(row(), st({ taxTypeCode: "02" })),
    judge(row({ vat: 0 }), st({ taxTypeCode: "02" })), judge(row(), st({ taxTypeCode: "07", invoiceApplyDate: "2027-01-01" })), judge(row(), st({ taxTypeCode: "04" })), judge(row(), st({ taxTypeCode: "05" })),
  ];
  const tags = new Set(cases.map((v) => v.tag));
  assert.deepEqual([...tags].sort(), Object.keys(PARTNER_GUIDES).sort());
  for (const [tag, g] of Object.entries(PARTNER_GUIDES)) {
    sound(tag, g.ask, g.ready);
    assert.ok(lawLinks(g.basis).length, tag);
  }
});

test("거래처 점검: 같은 이유끼리 묶고 세액이 큰 묶음을 먼저 보여요", () => {
  const map = new Map(PARTNER_SAMPLE_STATUS.map((s) => [s.businessNumber.replace(/\D/g, ""), s]));
  const groups = groupLines(checkPartners(readPartners(PARTNER_SAMPLE).rows, map));
  assert.deepEqual(groups.map((g) => [g.tag, g.level]), [["휴업", "check"], ["폐업 뒤 거래", "check"], ["간이과세자", "check"], ["거래 뒤 폐업", "note"]]);
});

test("사건 파일: 다섯 가지 일마다 그림 단추, 질문, 준비한 답이 있어요", () => {
  assert.deepEqual(Object.keys(CASE_FACES).sort(), [...CASE_TOPIC_IDS].sort());
  const answers = [{}, { kind: "inherit" }, { kind: "gift" }, { direction: "over" }, { direction: "under" }, { direction: "none" }, { stage: "pre" }, { stage: "notice" }, { taxType: "local" }, { entity: "corp" }];
  for (const id of CASE_TOPIC_IDS) for (const a of answers) {
    const g = caseGuide(id, a);
    sound(`${id} ${JSON.stringify(a)}`, g.ask, g.ready);
    if (id !== "tax-estate" || "kind" in a) assert.ok(g.ask, id);
  }
  // 지방세 불복에는 국세기본법 답을 보여 주지 않아요.
  assert.equal(caseGuide("tax-dispute", { taxType: "local", stage: "notice" }).ready.length, 0);
});

test("사건 파일: 남는 가산세 비율은 국세기본법 제48조② 표와 같아요", () => {
  assert.deepEqual(reliefSteps("under").map((x) => x.value), [10, 25, 50, 70, 80, 90, 100]);
  assert.deepEqual(reliefSteps("none").map((x) => x.value), [50, 70, 80, 100]);
  assert.deepEqual(reliefSteps("over"), []);
  assert.deepEqual(reliefSteps("under", 2).filter((x) => x.current).map((x) => x.label), ["3개월 안"]);
  assert.equal(reliefSteps("under").some((x) => x.current), false);
});
