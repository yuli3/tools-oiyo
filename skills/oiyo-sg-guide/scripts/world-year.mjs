// GENERATED from tools-oiyo src/lib/world-year.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Calendar-year switch for the overseas tools (2026-12-03, "2027년 새해 값 전환").
// WHY: US and Canada payroll figures change on 1 January. Each tool keeps both years and uses the reader's calendar year
// unless a year is chosen, so the default moves to 2027 on 1 January 2027 without a deploy.
// Tools about a tax return (refund estimates, the foreign earned income exclusion) keep their own tax year instead.
                                    
export const WORLD_YEAR_AS_OF = "2026-12-03";
const localIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** 2026 until 31 December 2026, 2027 from 1 January 2027. `today` is YYYY-MM-DD. */
export function worldYear(today         )            {
  return Number((today ?? localIso()).slice(0, 4)) >= 2027 ? 2027 : 2026;
}
/** A chosen year (2026 or 2027) wins; anything else falls back to the calendar year. */
export function pickWorldYear(year          , today         )            {
  const n = Number(year);
  return n === 2026 || n === 2027 ? n : worldYear(today);
}
/** Nearest supported year for a date or year that lies outside 2026-2027. */
export function clampWorldYear(year         , today         )            {
  const n = Number(year);
  if (!Number.isFinite(n) || n <= 0) return worldYear(today);
  return n >= 2027 ? 2027 : 2026;
}
