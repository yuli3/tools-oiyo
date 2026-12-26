import raw from "./week.json"

export interface Place {
  trade: string; tradeName: string; region: string; regionName: string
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
export const data = raw as unknown as Week
