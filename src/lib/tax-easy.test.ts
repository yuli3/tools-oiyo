import assert from "node:assert/strict";
import test from "node:test";
import { afterDeathTimeline } from "./after-death-timeline-2026.ts";
import { TOPICS, type Answers } from "./kr-expert-guide-2026.ts";
import { CASE_TOPIC_IDS, caseView, newCase } from "./tax-case.ts";
import { easyMessage, easyQuestions, easySteps, easyWords, koFull, plainNote } from "./tax-easy.ts";

const T = "2026-12-27";
const make = (topic: string, answers: Answers) => { const c = { ...newCase(topic, T, "x"), answers }; return easySteps(c, caseView(c, T)); };

test("다섯 가지 일의 모든 질문과 고를 것에 쉬운 말이 있다", () => {
  for (const id of CASE_TOPIC_IDS) for (const q of TOPICS.find((t) => t.id === id)!.questions) {
    const w = easyWords(id, q.key, {});
    assert.ok(w?.why, `${id}.${q.key}`);
    if (q.options) assert.deepEqual(Object.keys(w!.options ?? {}).sort(), q.options.map((o) => o.value).sort(), `${id}.${q.key}`);
  }
  assert.equal(easyQuestions("tax-estate", { kind: "gift" }).some((q) => q.key === "abroad"), false);
});

test("상속: 12월 1일에 돌아가시면 세 날짜가 나오고 사망 후 할 일과 같다", () => {
  const steps = make("tax-estate", { kind: "inherit", eventDate: "2026-12-01", realEstate: "yes" });
  assert.deepEqual(steps.map((s) => [s.id, s.due]), [["report", "2027-01-04"], ["renounce", "2027-03-02"], ["acq-inherit", "2027-06-30"], ["inherit-tax", "2027-06-30"]]);
  for (const day of ["2026-01-31", "2026-05-15", "2026-08-31", "2026-11-30"]) {
    const other = afterDeathTimeline({ deathDate: day, realEstate: true }).tasks;
    const due = (id: string) => other.find((t) => t.id === id)?.due;
    const mine = make("tax-estate", { kind: "inherit", eventDate: day, realEstate: "yes" });
    assert.deepEqual(mine.map((s) => s.due), [due("death-report"), due("renounce"), due("realty"), due("inheritance-tax")], day);
  }
});

test("날짜를 모르면 어느 질문에 답하면 되는지 알려 준다", () => {
  for (const topic of CASE_TOPIC_IDS) for (const answers of [{}, { kind: "gift" }, { direction: "over" }, { stage: "pre" }, { taxType: "local" }] as Answers[]) {
    const steps = make(topic, answers);
    assert.ok(steps.length >= 2, topic);
    for (const s of steps) {
      assert.ok(s.due || s.soon, s.id);
      if (s.needs) assert.ok(TOPICS.find((t) => t.id === topic)!.questions.some((q) => q.key === s.needs), s.needs);
    }
  }
});

test("모든 기한이 통장에 옮겨진다", () => {
  const cases: [string, Answers][] = [
    ["tax-estate", { kind: "gift", eventDate: "2026-12-01", realEstate: "yes" }], ["tax-estate", { kind: "inherit", eventDate: "2026-12-01", realEstate: "yes", abroad: "yes" }],
    ["tax-home-sale", { saleDate: "2026-12-01" }], ["tax-fix", { direction: "over", dueDate: "2025-05-31" }],
    ["tax-dispute", { stage: "pre", noticeDate: "2026-12-01", taxType: "income" }], ["tax-dispute", { stage: "notice", noticeDate: "2026-12-01", taxType: "vat" }], ["tax-dispute", { stage: "pre", noticeDate: "2026-12-01", taxType: "local" }],
  ];
  for (const [topic, answers] of cases) {
    const c = { ...newCase(topic, T, "x"), answers };
    const view = caseView(c, T);
    const mine = new Set(easySteps(c, view).map((s) => s.due));
    assert.ok(view.deadlines.length > 0, topic);
    for (const d of view.deadlines) assert.ok(mine.has(d.due), `${topic} ${d.label}`);
  }
});

test("가족에게 보낼 글에는 남은 일만 적는다", () => {
  const text = easyMessage(make("tax-estate", { kind: "inherit", eventDate: "2026-12-01" }), ["report"], T);
  assert.doesNotMatch(text, /사망신고/);
  assert.match(text, /1\. 빚이 더 많으면 물려받지 않기: 2027년 3월 2일 \(화\)까지/);
  assert.equal(koFull("2026-12-31", T), "12월 31일 (목)");
});

test("날짜가 지난 일은 맨 위에 온다", () => {
  assert.equal(make("tax-dispute", { stage: "notice", noticeDate: "2026-09-01", taxType: "vat" })[0].id, "appeal");
  assert.equal(make("tax-dispute", { stage: "notice", noticeDate: "2026-12-20", taxType: "vat" })[0].id, "keep");
});

test("길잡이가 알려 주는 말은 모두 쉬운 말로 바뀐다", () => {
  const all: [string, Answers][] = [];
  for (const kind of ["gift", "inherit"]) for (const value of [10_000_000, 900_000_000]) all.push(["tax-estate", { kind, relation: "parent", value }]);
  for (const homes of [1, 2]) for (const holdYears of [1, 5]) for (const price of [5e8, 15e8]) all.push(["tax-home-sale", { homes, holdYears, price }]);
  for (const direction of ["under", "none"]) for (const dueDate of ["2026-12-10", "2023-05-31"]) all.push(["tax-fix", { direction, dueDate, fraud: "yes" }]);
  all.push(["tax-dispute", { stage: "notice", taxType: "vat", amount: 1e6, evidence: "no" }]);
  for (const revenue of [1e7, 1e8, 1e10]) all.push(["acc-books", { entity: "person", industry: "service", revenue, newBiz: "no" }]);
  all.push(["acc-books", { entity: "corp" }], ["acc-books", { entity: "person", newBiz: "yes" }]);
  for (const [topic, answers] of all) for (const f of caseView({ ...newCase(topic, T, "x"), answers }, T).flags) {
    const easy = plainNote(f.text);
    assert.notEqual(easy, f.text, f.text);
    assert.doesNotMatch(easy, /\$1/);
  }
  assert.match(plainNote("10년 합산 공제(5,000만 원) 안이면"), /5,000만 원까지는/);
});
