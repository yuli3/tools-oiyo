#!/usr/bin/env node
// GenRank API에서 이번 주 자료를 받아 src/data/ai-rank-call/week.json을 만든다. 매주 월요일 GitHub Actions가 실행한다.
//   GENRANK_API_KEY=… node scripts/sync-ai-rank-call.mjs [--limit 3]
// 오늘 남은 한도가 모자라면 그 안에서 받을 수 있는 동네까지만 받는다.
// 받은 곳이 받으려던 수나 앞 주 파일의 80%보다 적으면 앞 주 파일을 그대로 두고 실패로 끝낸다.
import { readFileSync, writeFileSync } from "node:fs"
import { boardFacts, citedDomains, firstBoard, lastWeeks, mentionFacts, summarize } from "../src/lib/ai-rank-call/facts.mjs"

const BASE = "https://www.genrank.com/api/v2"
const KEY = process.env.GENRANK_API_KEY
const GAP_MS = Number(process.env.GENRANK_GAP_MS ?? 2100) // 참가자 한도 분당 30건
const TRADES = {
  "services-beauty-hair": "미용실",
  "places-cafes": "카페",
  "places-dining": "음식점",
  "services-health-dental": "치과",
  "services-health-oriental": "한의원",
}
const OUT = new URL("../src/data/ai-rank-call/week.json", import.meta.url)

if (!KEY) {
  console.error("GENRANK_API_KEY가 없어요.")
  process.exit(1)
}
const limitAt = process.argv.indexOf("--limit")
const limit = limitAt > 0 ? Number(process.argv[limitAt + 1]) : Infinity
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let calls = 0
let quota = { limit: null, left: Infinity }

async function get(path, params = {}) {
  const url = `${BASE}${path}?${new URLSearchParams({ language: "ko", ...params })}`
  for (let tryNo = 1; ; tryNo += 1) {
    await sleep(calls++ ? GAP_MS : 0)
    const res = await fetch(url, { headers: { Authorization: `Bearer ${KEY}` }, signal: AbortSignal.timeout(30_000) }).catch((e) => ({ ok: false, status: 0, error: e }))
    const left = res.headers?.get("x-quota-remaining")
    if (left != null) quota = { limit: res.headers.get("x-quota-limit"), left: Number(left) }
    if (res.ok) return res.json()
    if (res.status === 404) return null
    if (res.status === 401 || res.status === 403 || tryNo === 4) throw new Error(`${path} ${res.status || res.error?.message}`)
    const waitFor = Number(res.headers?.get("retry-after")) || 10 * tryNo
    // 하루 한도를 다 쓰면 GenRank는 자정까지 기다리라고 답한다. 일요일(KST)은 하루 100건이라 전체를 받을 수 없다.
    if (waitFor > 120) throw new Error(`한도를 다 썼어요. 남은 하루 ${res.headers.get("x-quota-remaining")}건, ${Math.ceil(waitFor / 60)}분 뒤 다시`)
    await sleep(waitFor * 1000)
  }
}

const { regions } = await get("/regions")
const { models: rawModels } = await get("/models", { scope: "regional" })
const models = rawModels.map((m) => ({ id: m.model_id, name: m.name }))
const all = regions
  .map((r) => ({ region: r, trades: r.leaves.filter((l) => TRADES[l.key] && l.published).map((l) => l.key) }))
  .filter((r) => r.trades.length)
  .slice(0, limit)
const count = (list) => list.reduce((a, r) => a + r.trades.length, 0)
// 동네·업종 하나에 두 건(이번 주 답, 4주 기록)이 든다. 여러 동네를 한 번에 물어도 동네마다 한 건으로 센다.
const wanted = []
for (const r of all) if ((count(wanted) + r.trades.length) * 2 <= quota.left) wanted.push(r)
const expected = count(wanted)
console.log(`하루 한도 ${quota.limit ?? "모름"}건, 남은 ${quota.left}건, 받을 곳 ${expected}/${count(all)}, 예상 사용량 ${expected * 2}건`)
const before = JSON.parse(readFileSync(OUT, "utf8")).places.length
const places = []
const failed = []

for (const { region, trades } of wanted) {
  const slugs = trades.map((t) => `${t}--${region.slug}`)
  const batch = await get("/questions/results", { slugs: slugs.join(","), region_id: region.slug }).catch((e) => (failed.push(`${region.slug}: ${e.message}`), null))
  if (failed.at(-1)?.includes("한도를 다 썼어요")) break
  for (const result of batch?.results ?? []) {
    const slug = result.question.slug
    const trade = trades[slugs.indexOf(slug)]
    if (!trade) continue
    try {
      const history = await get(`/questions/${slug}/history`, { region_id: region.slug, weeks: 4 })
      if (!history) continue
      const weeks = lastWeeks(history.points)
      const board = firstBoard(history, models, weeks)
      const ok = result.responses.filter((r) => r.status === "ok")
      places.push({
        trade, tradeName: TRADES[trade], region: region.slug, regionName: region.name_ko,
        slug, question: result.question.text, weeks, board,
        facts: { ...boardFacts(board), ...mentionFacts(ok) },
        cited: citedDomains(ok),
      })
    } catch (e) {
      failed.push(`${slug}: ${e.message}`)
    }
  }
}

console.log(`부른 횟수 ${calls}, 받은 곳 ${places.length}/${expected}, 실패 ${failed.length}`)
if (failed.length) console.log(failed.slice(0, 10).join("\n"))
if (!places.length || places.length < Math.max(expected, before) * 0.8) {
  console.error("너무 적게 받아서 앞 주 파일을 그대로 둬요.")
  process.exit(1)
}
const week = places.map((p) => p.weeks.at(-1)).sort().at(-1)
writeFileSync(OUT, `${JSON.stringify({ week, models, summary: summarize(places), places }, null, 0)}\n`)
