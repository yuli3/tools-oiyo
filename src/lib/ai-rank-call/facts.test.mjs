import assert from "node:assert/strict"
import test from "node:test"
import { boardFacts, citedDomains, firstBoard, lastWeeks, mentionFacts, summarize } from "./facts.mjs"

const models = [{ id: "a" }, { id: "b" }]
const history = {
  entities: [{ id: "1", name: "가" }, { id: "2", name: "나" }],
  points: [
    { week_start: "2026-12-13", entity_id: "1", model_id: "a", mentioned: true, rank: 1 },
    { week_start: "2026-12-20", entity_id: "2", model_id: "a", mentioned: true, rank: 1 },
    { week_start: "2026-12-20", entity_id: "1", model_id: "a", mentioned: true, rank: 2 },
    { week_start: "2026-12-13", entity_id: "1", model_id: "b", mentioned: true, rank: 1 },
    { week_start: "2026-12-20", entity_id: "1", model_id: "b", mentioned: true, rank: 1 },
    { week_start: "2026-12-20", entity_id: "2", model_id: "b", mentioned: false, rank: null },
  ],
}

test("AI마다 주마다 처음 말한 가게를 표로 만든다", () => {
  const weeks = lastWeeks(history.points)
  assert.deepEqual(weeks, ["2026-12-13", "2026-12-20"])
  const board = firstBoard(history, models, weeks)
  assert.deepEqual(board, [["가", "나"], ["가", "가"]])
  assert.deepEqual(boardFacts(board), { answered: 2, distinct: 2, topName: "나", topCount: 1, kept: 1, compared: 2 })
})

test("답이 빈 주는 비교에서 뺀다", () => {
  const f = boardFacts([[null, "가"], ["가", null], ["가"]])
  assert.equal(f.compared, 0)
  assert.equal(f.answered, 2)
  assert.equal(f.distinct, 1)
})

test("나온 가게, 겹친 가게, 인용한 곳을 센다", () => {
  const r = [
    { model_id: "a", entities: [{ id: "1" }, { id: "2" }], citations: [{ domain: "x.com" }, { domain: "x.com" }] },
    { model_id: "b", entities: [{ id: "1" }], citations: [{ domain: "x.com" }, { domain: "y.com" }] },
  ]
  assert.deepEqual(mentionFacts(r), { named: 2, shared: 1 })
  assert.deepEqual(citedDomains(r), [["x.com", 2], ["y.com", 1]])
})

test("합계는 AI 4곳 이상이 답한 곳만 센다", () => {
  const p = (answered, distinct) => ({ facts: { answered, distinct, kept: 1, compared: 2 } })
  assert.deepEqual(summarize([p(6, 6), p(5, 1), p(3, 1)]), { places: 2, allSame: 1, allDifferent: 1, kept: 2, compared: 4 })
})
