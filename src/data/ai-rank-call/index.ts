import raw from "./week.json"

export interface Place {
  trade: string; tradeName: string; region: string; regionName: string; group: string
  slug: string; question: string; weeks: string[]; board: (string | null)[][]
  facts: { answered: number; distinct: number; topName: string | null; topCount: number; kept: number; compared: number; named: number; shared: number }
  cited: [string, number][]
}
export interface Week {
  week: string | null
  models: { id: string; name: string }[]
  summary: { places: number; allSame: number; allDifferent: number; kept: number; compared: number } | null
  places: Place[]
}
const CITY: Record<string, string> = { seoul: "서울", gg: "경기", busan: "부산", daegu: "대구", daejeon: "대전", gwangju: "광주", incheon: "인천", ulsan: "울산", sejong: "세종", jeju: "제주" }
const ASKED = / (카페|맛집|미용실|치과|한의원) .*$/

/** GenRank의 행정구역 이름만 쓰면 대전 둔산과 광주 상무가 둘 다 「서구」가 된다. AI에게 실제로 물어본 동네 이름을 쓴다. */
export function placeName(region: string, question: string, fallback: string) {
  const asked = ASKED.test(question) ? question.replace(ASKED, "") : fallback
  const city = CITY[region.split("-")[0]]
  return { group: city ?? "그 밖의 도시", regionName: !city || asked.startsWith(city) ? asked : `${city} ${asked}` }
}

const week = raw as unknown as Week
export const data: Week = { ...week, places: week.places.map((p) => ({ ...p, ...placeName(p.region, p.question, p.regionName) })) }
