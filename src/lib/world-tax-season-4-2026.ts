// Other-country depth, batch 1 (2026-12-29, 나라별 도구 깊이 ③): Singapore property tax, Australian Medicare levy
// surcharge, Canadian EI regular benefit amount. General information and estimates only: not tax advice.
// Sources read 2026-12-29:
// - SG: IRAS "Property tax rates" (owner-occupier rates from 1 Jan 2025: 0/4/6/10/14/20/26/32 %; all other
//   properties 10 % of annual value); gov.sg "Property tax on residential property" (non-owner-occupied 12/20/28/36 %).
//   2026 one-off rebate: IRAS media release 28 Nov 2025 (owner-occupied HDB flats 15 %, owner-occupied private
//   10 % capped at $500). The 2027 rebate wording on IRAS is not clear enough to compute, so it is not applied.
// - AU: ATO "Medicare levy surcharge income, thresholds and rates" (2025-26 and 2026-27 tables; family threshold
//   + $1,500 for each MLS dependent child after the first).
// - CA: canada.ca "EI regular benefits: How much you could receive" (55 %, best weeks 14-22 by regional unemployment
//   rate); "Important notice about maximum insurable earnings for 2027" ($68,900 in 2026, $70,800 in 2027).
//   Number of weeks payable (EI Act Schedule I) is not computed: we could not read the table reliably here.
import { pickWorldYear, type WorldYear } from "./world-year.ts";

export const TAX_SEASON_4_AS_OF = "2026-12-29";
export type Tone = "warn" | "info" | "good";
export type S4Item = { tone: Tone; text: string; cite: string };
const pos = (n: unknown) => Math.max(0, Number(n) || 0);
const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** Progressive tax over [upper bound, rate] bands. */
function bands(value: number, table: ReadonlyArray<readonly [number, number]>) {
  let tax = 0, prev = 0;
  for (const [upper, rate] of table) {
    if (value <= prev) break;
    tax += (Math.min(value, upper) - prev) * rate;
    prev = upper;
  }
  return tax;
}

// ── SG: property tax on annual value ──
export const SG_PT_OWNER_2025 = [[12_000, 0], [40_000, 0.04], [50_000, 0.06], [75_000, 0.10], [85_000, 0.14], [100_000, 0.20], [140_000, 0.26], [Infinity, 0.32]] as const;
export const SG_PT_NON_OWNER_2025 = [[30_000, 0.12], [45_000, 0.20], [60_000, 0.28], [Infinity, 0.36]] as const;
const SG_PT_CITE = "IRAS Property tax rates (from 1 Jan 2025)";

export type SgPropertyUse = "owner" | "residential" | "other";
export function sgPropertyTax(x: { annualValue: number; use: SgPropertyUse; hdb?: boolean; year?: number }) {
  const av = pos(x.annualValue);
  const year = pickWorldYear(x.year);
  const items: S4Item[] = [];
  let tax: number;
  if (x.use === "owner") tax = bands(av, SG_PT_OWNER_2025);
  else if (x.use === "residential") tax = bands(av, SG_PT_NON_OWNER_2025);
  else tax = av * 0.10;
  tax = Math.round(tax * 100) / 100;
  const label = x.use === "owner" ? "owner-occupier residential rates" : x.use === "residential" ? "non-owner-occupied residential rates" : "10 % of annual value (non-residential)";
  items.push({ tone: "info", text: `Annual value ${money(av)} taxed at ${label}: ${money(tax)} a year before any rebate.`, cite: SG_PT_CITE });
  let rebate = 0;
  if (x.use === "owner" && year === 2026) {
    rebate = x.hdb ? tax * 0.15 : Math.min(500, tax * 0.10);
    rebate = Math.round(rebate * 100) / 100;
    items.push({ tone: "good", text: `2026 one-off rebate for owner-occupied homes: ${x.hdb ? "15 % for HDB flats" : "10 %, capped at $500, for private homes"} = ${money(rebate)}.`, cite: "IRAS media release, 28 Nov 2025" });
  } else if (x.use === "owner" && year === 2027) {
    items.push({ tone: "info", text: "IRAS says there is a one-off rebate on 2027 bills for owner-occupied homes, but its wording is not clear enough to compute. No rebate is taken off here; check your 2027 bill (due 31 Jan 2027).", cite: "IRAS 2027 property tax bill" });
  }
  if (x.use === "owner") items.push({ tone: "info", text: "Owner-occupier rates apply only to the one home you live in, with the concession approved by IRAS.", cite: "IRAS owner-occupier tax rates" });
  items.push({ tone: "info", text: "Annual value is the estimated yearly rent IRAS sets for the property, not the price or your actual rent. It is on your property tax bill.", cite: "IRAS annual value" });
  return { year, annualValue: av, tax, rebate, payable: Math.round((tax - rebate) * 100) / 100, items };
}

// ── AU: Medicare levy surcharge ──
export type AuMlsYear = "2025-26" | "2026-27";
export const AU_MLS = {
  "2025-26": { single: [101_000, 118_000, 158_000], family: [202_000, 236_000, 316_000] },
  "2026-27": { single: [105_000, 123_000, 164_000], family: [210_000, 246_000, 328_000] },
} as const;
const MLS_RATES = [0, 0.01, 0.0125, 0.015] as const;
const MLS_CITE = "ATO Medicare levy surcharge income, thresholds and rates";

export function auMedicareLevySurcharge(x: {
  year?: AuMlsYear; family: boolean; mlsIncome: number; partnerMlsIncome?: number; dependentChildren?: number;
  taxableIncome?: number; reportableFringeBenefits?: number; daysWithoutCover?: number;
}) {
  const year: AuMlsYear = x.year === "2025-26" ? "2025-26" : "2026-27";
  const T = AU_MLS[year];
  const kids = Math.max(0, Math.round(Number(x.dependentChildren) || 0));
  const extra = x.family ? Math.max(0, kids - 1) * 1_500 : 0;
  const limits = (x.family ? T.family : T.single).map((n) => n + extra);
  const income = pos(x.mlsIncome) + (x.family ? pos(x.partnerMlsIncome) : 0);
  const tier = income <= limits[0] ? 0 : income <= limits[1] ? 1 : income <= limits[2] ? 2 : 3;
  const rate = MLS_RATES[tier];
  const base = (x.taxableIncome == null ? pos(x.mlsIncome) : pos(x.taxableIncome)) + pos(x.reportableFringeBenefits);
  const days = x.daysWithoutCover == null ? 365 : Math.min(365, pos(x.daysWithoutCover));
  const surcharge = Math.round(base * rate * (days / 365));
  const items: S4Item[] = [];
  items.push({ tone: "info", text: `${year} ${x.family ? "family" : "single"} thresholds: base tier up to ${money(limits[0])}, tier 1 to ${money(limits[1])}, tier 2 to ${money(limits[2])}${extra ? ` (raised by ${money(extra)} for ${kids - 1} extra child${kids - 1 > 1 ? "ren" : ""})` : ""}.`, cite: MLS_CITE });
  items.push(tier === 0
    ? { tone: "good", text: `Income for MLS purposes ${money(income)} is in the base tier: no surcharge, with or without private hospital cover.`, cite: MLS_CITE }
    : { tone: "warn", text: `Income ${money(income)} is in tier ${tier}: ${(rate * 100).toFixed(2).replace(/\.?0+$/, "")} % of ${money(base)} (taxable income plus reportable fringe benefits)${days < 365 ? ` for ${days} of 365 days` : ""} = ${money(surcharge)}, unless you hold an appropriate private hospital cover.`, cite: MLS_CITE });
  if (tier > 0) items.push({ tone: "info", text: "It is charged only for days you (and your family) had no appropriate private patient hospital cover, and it is on top of the 2 % Medicare levy.", cite: "ATO Medicare levy surcharge" });
  items.push({ tone: "info", text: "Income for MLS purposes is taxable income plus reportable fringe benefits, total net investment losses and reportable super contributions, among other items; families use combined income.", cite: MLS_CITE });
  return { year, tier, rate, thresholds: limits, income, surcharge, items };
}

// ── CA: EI regular benefits, weekly amount ──
export const CA_EI_MIE = { 2026: 68_900, 2027: 70_800 } as const;
/** Best weeks (divisor) by regional unemployment rate: [up to rate %, weeks]. */
export const CA_EI_BEST_WEEKS = [[6, 22], [7, 21], [8, 20], [9, 19], [10, 18], [11, 17], [12, 16], [13, 15], [Infinity, 14]] as const;
const EI_CITE = "canada.ca EI regular benefits: How much you could receive";

export function caEiBestWeeks(regionalRate: number) {
  const r = pos(regionalRate);
  for (const [upper, weeks] of CA_EI_BEST_WEEKS) if (r <= upper) return weeks;
  return 14;
}

export function caEiRegular(x: { regionalRate: number; bestWeeksEarnings?: number; annualEarnings?: number; year?: number }) {
  const year: WorldYear = pickWorldYear(x.year);
  const weeks = caEiBestWeeks(x.regionalRate);
  const mie = CA_EI_MIE[year];
  const maxWeeklyInsurable = mie / 52;
  const total = x.bestWeeksEarnings != null ? pos(x.bestWeeksEarnings) : (pos(x.annualEarnings) / 52) * weeks;
  const average = total / weeks;
  const capped = Math.min(average, maxWeeklyInsurable);
  const weekly = Math.round(capped * 0.55);
  const maxWeekly = Math.round(maxWeeklyInsurable * 0.55);
  const items: S4Item[] = [
    { tone: "info", text: `Regional unemployment rate ${pos(x.regionalRate)} % → your ${weeks} best weeks of insurable earnings are averaged.`, cite: EI_CITE },
    { tone: "info", text: `Average ${money(average)} a week${average > maxWeeklyInsurable ? `, capped at ${money(maxWeeklyInsurable)} (maximum insurable earnings ${money(mie)} in ${year})` : ""} × 55 % = about ${money(weekly)} a week before tax.`, cite: `${EI_CITE}; maximum insurable earnings ${year}` },
  ];
  if (x.bestWeeksEarnings == null) items.push({ tone: "info", text: "Estimated from yearly earnings spread evenly. Enter the total of your best weeks from your Records of Employment for a closer figure.", cite: "—" });
  if (weekly >= maxWeekly) items.push({ tone: "info", text: `That is the ${year} maximum of about ${money(maxWeekly)} a week.`, cite: EI_CITE });
  items.push({ tone: "info", text: "Low-income families with children who get the Canada Child Benefit may get the Family Supplement (up to 80 %, net family income $25,921 or less). Not included here.", cite: EI_CITE });
  items.push({ tone: "warn", text: "How many weeks you are paid (14 to 45) depends on your insurable hours and regional rate; this tool does not work it out. Service Canada decides eligibility and the final amount.", cite: "Employment Insurance Act, Schedule I" });
  return { year, bestWeeks: weeks, averageWeekly: Math.round(average * 100) / 100, weekly, maxWeekly, items };
}
