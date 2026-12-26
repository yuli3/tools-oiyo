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
