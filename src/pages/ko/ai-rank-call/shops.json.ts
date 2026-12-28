import { data } from "../../../data/ai-rank-call"
import { aiName, dateKo, genrankPage, slugOf } from "../../../lib/ai-rank-call/content"
import { shopIndex } from "../../../lib/ai-rank-call/facts.mjs"

/** 「성공 사례 가게」 대조에 쓰는 기록. 4주 동안 어느 AI의 답에서든 가장 먼저 나온 가게만 담는다. */
export const GET = () => new Response(JSON.stringify({
  models: data.models.map((m) => aiName(m.name)),
  places: data.places.map((p) => ({ name: `${p.regionName} ${p.tradeName}`, page: `/ko/ai-rank-call/${slugOf(p)}/`, source: genrankPage(p), weeks: p.weeks.map(dateKo) })),
  shops: shopIndex(data.places),
}), { headers: { "content-type": "application/json; charset=utf-8" } })
