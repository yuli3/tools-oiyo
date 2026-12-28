// GenRank API 응답을 「그 1위, 어디서요?」 화면에 필요한 사실로 줄인다. 네트워크 없이 시험할 수 있는 순수 함수만 둔다.

/** 최근 n주, 오래된 주부터. */
export function lastWeeks(points, n = 4) {
  return [...new Set(points.map((p) => p.week_start))].sort().slice(-n)
}

/** AI(줄) × 주(칸) 표. 칸에는 그 주 그 AI가 가장 먼저 말한 가게 이름, 답에 가게가 없으면 null. */
export function firstBoard(history, models, weeks) {
  const nameOf = new Map(history.entities.map((e) => [e.id, e.name]))
  return models.map((m) =>
    weeks.map((w) => {
      const first = history.points
        .filter((p) => p.model_id === m.id && p.week_start === w && p.mentioned && p.rank != null)
        .sort((a, b) => a.rank - b.rank)[0]
      return first ? (nameOf.get(first.entity_id) ?? null) : null
    }),
  )
}

const mode = (names) => {
  const count = new Map()
  for (const n of names) if (n) count.set(n, (count.get(n) ?? 0) + 1)
  return [...count].sort((a, b) => b[1] - a[1])[0] ?? [null, 0]
}

/** 표에서 읽는 숫자. 마지막 칸이 이번 주다. */
export function boardFacts(board) {
  const last = board.map((row) => row.at(-1))
  const answered = last.filter(Boolean)
  const [topName, topCount] = mode(last)
  let kept = 0
  let compared = 0
  for (const row of board) {
    const [prev, now] = row.slice(-2)
    if (row.length > 1 && prev && now) {
      compared += 1
      if (prev === now) kept += 1
    }
  }
  return { answered: answered.length, distinct: new Set(answered).size, topName, topCount, kept, compared }
}

/** 이번 주 답에 나온 가게 수와, AI 두 곳 이상이 같이 말한 가게 수. */
export function mentionFacts(responses) {
  const by = new Map()
  for (const r of responses) for (const e of r.entities ?? []) by.set(e.id, (by.get(e.id) ?? new Set()).add(r.model_id))
  return { named: by.size, shared: [...by.values()].filter((s) => s.size >= 2).length }
}

/** 인용한 사이트를 답변 수로 센다. 한 답변이 같은 곳을 여러 번 대도 한 번. */
export function citedDomains(responses, limit = 6) {
  const count = new Map()
  for (const r of responses) for (const d of new Set((r.citations ?? []).map((c) => c.domain))) count.set(d, (count.get(d) ?? 0) + 1)
  return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit)
}

/** 모든 동네·업종을 합친 숫자. AI 4곳 이상이 답한 경우만 센다. */
export function summarize(places) {
  const used = places.filter((p) => p.facts.answered >= 4)
  const sum = (f) => used.reduce((a, p) => a + f(p), 0)
  return {
    places: used.length,
    allSame: used.filter((p) => p.facts.distinct === 1).length,
    allDifferent: used.filter((p) => p.facts.distinct === p.facts.answered).length,
    kept: sum((p) => p.facts.kept),
    compared: sum((p) => p.facts.compared),
  }
}

/** 네 주를 합친 숫자. same = AI 4곳 이상이 답한 주에 모두 같은 가게부터 말한 횟수, stayed = 한 AI가 네 주 내내 같은 가게부터 말한 횟수. */
export function monthFacts(places) {
  const month = { checks: 0, same: 0, rows: 0, stayed: 0 }
  for (const { board, weeks } of places) {
    weeks.forEach((_, w) => {
      const said = board.map((row) => row[w]).filter(Boolean)
      if (said.length < 4) return
      month.checks += 1
      if (new Set(said).size === 1) month.same += 1
    })
    for (const row of board) {
      if (row.length < 4 || row.some((name) => !name)) continue
      month.rows += 1
      if (new Set(row).size === 1) month.stayed += 1
    }
  }
  return month
}

/** 가게마다 어느 AI(줄)가 어느 주(칸)에 가장 먼저 말했는지. hits는 [줄, 칸] 목록, asked는 그 동네·업종에서 가게를 말한 답의 수. */
export function shopIndex(places) {
  return places.flatMap(({ board }, place) => {
    const shops = new Map()
    let asked = 0
    board.forEach((row, m) => row.forEach((name, w) => {
      if (!name) return
      asked += 1
      shops.set(name, [...(shops.get(name) ?? []), [m, w]])
    }))
    return [...shops].map(([name, hits]) => ({ name, place, asked, hits }))
  })
}

const plain = (text) => text.toLowerCase().replace(/[\s()·.,'"“”‘’&-]/g, "")

/** 띄어쓰기와 기호를 빼고 찾는다. 이름이 똑같은 가게를 먼저, 그다음 많이 나온 가게를 앞에 둔다. */
export function findShops(shops, query, limit = 5) {
  const q = plain(query)
  if (q.length < 2) return []
  return shops
    .filter((s) => plain(s.name).includes(q))
    .sort((a, b) => Number(plain(b.name) === q) - Number(plain(a.name) === q) || b.hits.length - a.hits.length)
    .slice(0, limit)
}

/** 대조한 결과로 되물을 문장. 기록에 있는 횟수만 말한다. */
export function claimReply(shop) {
  if (!shop) return "그 가게가 1위로 나온 화면을 지금 보내 주세요. 어느 AI, 며칠 답인지도요."
  const n = shop.hits.length
  if (n * 2 >= shop.asked) return `그 가게, 지난 4주 답 ${shop.asked}번 가운데 ${n}번 먼저 나왔네요. 광고 덕분이라는 근거도 보내 주세요.`
  return `그 가게, 지난 4주 답 ${shop.asked}번 가운데 ${n}번만 먼저 나왔던데요. 나머지는요?`
}

/** 1위의 다음 주. fresh = 앞 주에는 1위가 아니다가 새로 가장 먼저 나온 경우, seated = 앞 주에도 1위였던 경우. 세 주 모두 가게를 말한 AI만 센다. */
export function nextWeek(places) {
  const next = { fresh: 0, freshKept: 0, seated: 0, seatedKept: 0 }
  for (const { board } of places) for (const row of board) for (let w = 1; w < row.length - 1; w += 1) {
    const [before, now, after] = row.slice(w - 1, w + 2)
    if (!before || !now || !after) continue
    const kind = before === now ? "seated" : "fresh"
    next[kind] += 1
    if (now === after) next[`${kind}Kept`] += 1
  }
  return next
}

/** 여러 AI가 같이 가장 먼저 말했다가 이번 주에 크게 줄어든 가게. 업종이 겹치지 않게 고른다. */
export function falls(places, limit = 3) {
  const all = places.flatMap((place) => place.weeks.slice(0, -1).map((week, w) => {
    const [name, then] = mode(place.board.map((row) => row[w]))
    const now = place.board.filter((row) => row.at(-1) === name).length
    const answered = place.board.filter((row) => row.at(-1)).length
    return { place, week, name, then, now, answered }
  }))
  const picked = []
  for (const f of all.filter((f) => f.answered >= 5 && f.then >= 3).sort((a, b) => b.then - b.now - (a.then - a.now) || b.then - a.then || b.week.localeCompare(a.week))) {
    if (picked.length < limit && !picked.some((p) => p.place.trade === f.place.trade)) picked.push(f)
  }
  return picked
}
