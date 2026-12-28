import assert from "node:assert/strict"
import test from "node:test"
import { boardFacts, citedDomains, claimReply, falls, findShops, firstBoard, lastWeeks, mentionFacts, monthFacts, nextWeek, shopIndex, summarize } from "./facts.mjs"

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

test("네 주를 합쳐 모두 같았던 주와 내내 그대로인 AI를 센다", () => {
  const board = [["가", "가", "가", "가"], ["가", "나", "나", "다"], ["가", "다", null, "다"], ["가", "라", "라", "라"]]
  assert.deepEqual(monthFacts([{ board, weeks: ["1", "2", "3", "4"] }]), { checks: 3, same: 1, rows: 3, stayed: 1 })
})

test("영업 전화가 댄 가게를 기록에서 찾아 횟수대로 되묻는다", () => {
  const shops = shopIndex([{ board: [["모모 커피", "모모 커피"], ["모모커피 영도", null]] }, { board: [["모모 커피", "가"]] }])
  const found = findShops(shops, "모모커피")
  assert.deepEqual(found.map((s) => [s.name, s.place, s.asked, s.hits.length]), [["모모 커피", 0, 3, 2], ["모모 커피", 1, 2, 1], ["모모커피 영도", 0, 3, 1]])
  assert.match(claimReply(found[0]), /3번 가운데 2번 먼저 나왔네요/)
  assert.match(claimReply(found[2]), /3번 가운데 1번만/)
  assert.deepEqual(findShops(shops, "모"), [])
  assert.match(claimReply(undefined), /화면을 지금 보내 주세요/)
})

test("새로 1위가 된 가게와 원래 1위이던 가게가 다음 주에도 남았는지 따로 센다", () => {
  const board = [["가", "나", "나", "다"], ["가", "가", "나", "나"], ["가", null, "나", "나"]]
  assert.deepEqual(nextWeek([{ board }]), { fresh: 2, freshKept: 2, seated: 2, seatedKept: 0 })
})

test("여러 AI가 같이 말했다가 줄어든 가게를 업종마다 하나씩 고른다", () => {
  const rows = (then, now) => [0, 1, 2, 3, 4].map((i) => [i < then ? "가" : `나${i}`, i < now ? "가" : `다${i}`])
  const place = (trade, then, now) => ({ trade, weeks: ["2026-12-20", "2026-12-27"], board: rows(then, now) })
  const found = falls([place("cafe", 3, 1), place("cafe", 5, 1), place("dental", 4, 2), place("hair", 2, 0)])
  assert.deepEqual(found.map((f) => [f.place.trade, f.name, f.then, f.now]), [["cafe", "가", 5, 1], ["dental", "가", 4, 2]])
})
