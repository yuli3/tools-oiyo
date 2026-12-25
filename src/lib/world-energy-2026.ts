// Household energy prices (2026-12-25): Great Britain Ofgem cap; Ontario OEB RPP (batch 2); Singapore SP tariff and Australia AER DMO (batch 3, below).
// Values: Ofgem news "Changes to energy price cap between 1 October and 31 December 2026" (26 Aug 2026)
// and "... between 1 January and 31 March 2027" (25 Nov 2026). Direct Debit, average across England, Scotland and Wales.
export const ENERGY_AS_OF = "2026-12-25";
type Tone = "good" | "warn" | "info";
export type EItem = { tone: Tone; text: string; cite: string };
const z = (v: unknown) => Math.max(0, Number(v) || 0);
const r2 = (v: number) => Math.round(v * 100) / 100;
const UK_CITE = "Ofgem, Changes to energy price cap (26 Aug 2026 and 25 Nov 2026)";

export const UK_CAP = {
  "2026q4": { label: "1 Oct – 31 Dec 2026", days: 92, elecUnit: 26.32, elecStanding: 54.83, gasUnit: 7.97, gasStanding: 29.68 },
  "2027q1": { label: "1 Jan – 31 Mar 2027", days: 90, elecUnit: 32.69, elecStanding: 54.77, gasUnit: 10.96, gasStanding: 29.65 },
} as const;
export type UkCapPeriod = keyof typeof UK_CAP;
const gbp = (v: number) => `£${v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function cost(p: (typeof UK_CAP)[UkCapPeriod], elecKwh: number, gasKwh: number, hasGas: boolean) {
  const elec = (elecKwh * p.elecUnit + 365 * p.elecStanding) / 100;
  const gas = hasGas ? (gasKwh * p.gasUnit + 365 * p.gasStanding) / 100 : 0;
  return { elec: r2(elec), gas: r2(gas), year: r2(elec + gas), period: r2(((elec + gas) * p.days) / 365) };
}

/** Annual kWh from your bill; the cap limits unit rates and standing charges, not the total bill. */
export function ukEnergyPriceCap(x: { elecKwh: number; gasKwh: number; hasGas?: boolean; period?: UkCapPeriod }) {
  const period: UkCapPeriod = x.period === "2026q4" ? "2026q4" : "2027q1";
  const hasGas = x.hasGas !== false;
  const e = z(x.elecKwh), g = z(x.gasKwh);
  const now = cost(UK_CAP[period], e, g, hasGas);
  const prev = cost(UK_CAP["2026q4"], e, g, hasGas);
  const next = cost(UK_CAP["2027q1"], e, g, hasGas);
  const change = r2(next.year - prev.year);
  const p = UK_CAP[period];
  const items: EItem[] = [
    { tone: "info", text: `${p.label}: electricity ${p.elecUnit} p/kWh + ${p.elecStanding} p/day${hasGas ? `, gas ${p.gasUnit} p/kWh + ${p.gasStanding} p/day` : ""} (Direct Debit, average across Great Britain).`, cite: UK_CITE },
    { tone: "info", text: `At these rates a year of your use costs about ${gbp(now.year)} (electricity ${gbp(now.elec)}${hasGas ? `, gas ${gbp(now.gas)}` : ""}); this period alone about ${gbp(now.period)}.`, cite: UK_CITE },
    { tone: change > 0 ? "warn" : "good", text: `From October–December 2026 to January–March 2027 the same use goes from ${gbp(prev.year)} to ${gbp(next.year)} a year (${change >= 0 ? "+" : ""}${gbp(change)}).`, cite: UK_CITE },
    { tone: "warn", text: "Electricity rates exclude VAT from 1 October 2026 to 31 March 2027 (VAT removed by the government); gas includes 5 % VAT. Rates vary by region and payment method; fixed tariffs are not affected.", cite: UK_CITE },
  ];
  return { asOf: ENERGY_AS_OF, period, rates: p, cost: now, prevYear: prev.year, nextYear: next.year, change, items };
}

// Batch 2 (2026-12-25): Ontario Regulated Price Plan (RPP) electricity prices set by the OEB for 1 November 2026.
// Values: Ontario Energy Board, "Electricity prices" (oeb.ca, prices for November 1, 2026). Commodity only.
const ON_CITE = "Ontario Energy Board, Regulated Price Plan prices for 1 November 2026";
export const ON_RPP = {
  tou: { off: 9.1, mid: 14.6, on: 18.9 },
  ulo: { overnight: 3.7, weekendOff: 9.1, mid: 14.6, on: 37.7 },
  tiered: { tier1: 11.2, tier2: 13.2, winter: 1000, summer: 600, smallBusiness: 750 },
} as const;
const cad = (v: number) => `$${v.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (v: unknown) => Math.min(100, z(v));

/** Monthly kWh and your own split of use by price period; returns the electricity (commodity) cost of a month on each RPP plan. */
export function ontarioRpp(x: { monthlyKwh: number; season?: "winter" | "summer"; smallBusiness?: boolean; touOffPct?: number; touMidPct?: number; uloOvernightPct?: number; uloWeekendPct?: number; uloOnPct?: number }) {
  const kwh = z(x.monthlyKwh);
  const season = x.season === "summer" ? "summer" : "winter";
  const small = x.smallBusiness === true;
  const off = pct(x.touOffPct ?? 65), mid = Math.min(100 - off, pct(x.touMidPct ?? 17)), on = 100 - off - mid;
  const tou = r2((kwh * (off * ON_RPP.tou.off + mid * ON_RPP.tou.mid + on * ON_RPP.tou.on)) / 10000);
  const uo = pct(x.uloOvernightPct ?? 30), uw = Math.min(100 - uo, pct(x.uloWeekendPct ?? 20)), un = Math.min(100 - uo - uw, pct(x.uloOnPct ?? 15)), um = 100 - uo - uw - un;
  const ulo = r2((kwh * (uo * ON_RPP.ulo.overnight + uw * ON_RPP.ulo.weekendOff + um * ON_RPP.ulo.mid + un * ON_RPP.ulo.on)) / 10000);
  const threshold = small ? ON_RPP.tiered.smallBusiness : ON_RPP.tiered[season];
  const tiered = r2((Math.min(kwh, threshold) * ON_RPP.tiered.tier1 + Math.max(0, kwh - threshold) * ON_RPP.tiered.tier2) / 100);
  const plans = [{ id: "tou", label: "Time-of-Use", cost: tou }, { id: "ulo", label: "Ultra-Low Overnight", cost: ulo }, { id: "tiered", label: "Tiered", cost: tiered }];
  const best = [...plans].sort((a, b) => a.cost - b.cost)[0];
  const items: EItem[] = [
    { tone: "info", text: `Time-of-Use: off-peak ${ON_RPP.tou.off}¢, mid-peak ${ON_RPP.tou.mid}¢, on-peak ${ON_RPP.tou.on}¢ per kWh; your split ${off}/${mid}/${on} % gives ${cad(tou)} a month.`, cite: ON_CITE },
    { tone: "info", text: `Ultra-Low Overnight: ${ON_RPP.ulo.overnight}¢ from 11 p.m. to 7 a.m., ${ON_RPP.ulo.on}¢ on weekdays 4 to 9 p.m.; your split gives ${cad(ulo)} a month.`, cite: ON_CITE },
    { tone: "info", text: `Tiered: ${ON_RPP.tiered.tier1}¢ up to ${threshold.toLocaleString("en-CA")} kWh a month${small ? " (small business)" : season === "winter" ? " (winter, 1 Nov to 30 Apr)" : " (summer, 1 May to 31 Oct)"}, then ${ON_RPP.tiered.tier2}¢: ${cad(tiered)} a month.`, cite: ON_CITE },
    { tone: "good", text: `With this use and split, ${best.label} is the cheapest plan (${cad(best.cost)} a month for electricity). You can switch plans through your utility.`, cite: ON_CITE },
    { tone: "warn", text: "These are the electricity (commodity) charges only. Delivery, regulatory charges, HST and the Ontario Electricity Rebate on your bill are not included, and retailer contracts are not covered.", cite: ON_CITE },
  ];
  return { asOf: ENERGY_AS_OF, season, threshold, split: { tou: { off, mid, on }, ulo: { overnight: uo, weekendOff: uw, mid: um, on: un } }, plans, best: best.id, items };
}

// Batch 3 (2026-12-25): Singapore SP Group regulated tariff (1 Oct - 31 Dec 2026) and Australia AER Default Market Offer 2026-27.
// Values: SP Group "Tariff information" (electricity 31.16 ¢/kWh incl. GST, 28.59 w/o GST; gas 23.38 / 21.45); AER "Information Kit - Default Market Offer 2026-27" (flat rate residential, from 1 July 2026).
const SG_CITE = "SP Group, Tariff information (1 Oct - 31 Dec 2026)";
export const SG_TARIFF = { label: "1 Oct – 31 Dec 2026", elec: 31.16, elecNoGst: 28.59, gas: 23.38, gasNoGst: 21.45 } as const;
const sgd2 = (v: number) => `S$${v.toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Monthly kWh from the SP bill. Energy charges at the regulated tariff, including GST. */
export function sgElectricityTariff(x: { elecKwh: number; gasKwh?: number }) {
  const e = z(x.elecKwh), g = z(x.gasKwh);
  const elec = r2(e * SG_TARIFF.elec / 100), gas = r2(g * SG_TARIFF.gas / 100);
  const items: EItem[] = [
    { tone: "info", text: `Regulated electricity tariff ${SG_TARIFF.label}: ${SG_TARIFF.elec} ¢/kWh with GST (${SG_TARIFF.elecNoGst} ¢ without): ${e.toLocaleString("en-SG")} kWh costs ${sgd2(elec)} a month.`, cite: SG_CITE },
    ...(g > 0 ? [{ tone: "info" as const, text: `Town gas ${SG_TARIFF.gas} ¢/kWh with GST: ${g.toLocaleString("en-SG")} kWh costs ${sgd2(gas)}.`, cite: SG_CITE }] : []),
    { tone: "warn", text: "Water, refuse removal and any U-Save rebate on the SP bill are not included. The tariff is revised every quarter; retailer plans in the Open Electricity Market have their own prices.", cite: SG_CITE },
  ];
  return { asOf: ENERGY_AS_OF, period: SG_TARIFF.label, elec, gas, total: r2(elec + gas), items };
}

const AU_CITE = "AER, Default Market Offer 2026-27 information kit (flat rate residential, from 1 July 2026)";
export const AU_DMO_2026 = {
  ausgrid: { label: "Ausgrid (NSW)", price: 1899, usage: 3900, prev: 1965 },
  endeavour: { label: "Endeavour (NSW)", price: 2328, usage: 4900, prev: 2411 },
  essential: { label: "Essential Energy (NSW)", price: 2604, usage: 4600, prev: 2741 },
  energex: { label: "Energex (south-east Queensland)", price: 1988, usage: 4600, prev: 2143 },
  sapn: { label: "SA Power Networks (SA)", price: 2334, usage: 4000, prev: 2301 },
} as const;
export type AuDmoZone = keyof typeof AU_DMO_2026;
const aud = (v: number) => `$${Math.round(v).toLocaleString("en-AU")}`;

/** Compare a plan with the DMO reference price: give the plan's yearly cost at the reference usage, or its % above/below the reference price as shown in the offer. */
export function auDefaultMarketOffer(x: { zone: AuDmoZone; planYearly?: number; planVsRefPct?: number }) {
  const zone: AuDmoZone = x.zone in AU_DMO_2026 ? x.zone : "ausgrid";
  const d = AU_DMO_2026[zone];
  const hasPct = x.planVsRefPct !== undefined && x.planVsRefPct !== null && Number.isFinite(Number(x.planVsRefPct));
  const plan = hasPct ? r2(d.price * (1 + Number(x.planVsRefPct) / 100)) : z(x.planYearly) || null;
  const diff = plan === null ? null : r2(plan - d.price);
  const items: EItem[] = [
    { tone: "info", text: `${d.label}: the 2026-27 reference price is ${aud(d.price)} a year at ${d.usage.toLocaleString("en-AU")} kWh (${aud(d.prev)} in 2025-26). Standing offers cannot cost more than this at that usage.`, cite: AU_CITE },
    plan === null
      ? { tone: "info", text: "Enter your plan's yearly cost at the reference usage, or the % above or below the reference price shown in the offer, to compare.", cite: AU_CITE }
      : { tone: diff! > 0 ? "warn" : "good", text: diff! > 0 ? `Your plan costs about ${aud(diff!)} a year more than the reference price at the same usage; compare offers on Energy Made Easy.` : `Your plan is about ${aud(-diff!)} a year below the reference price at the same usage.`, cite: AU_CITE },
    { tone: "warn", text: "Flat-rate residential prices without controlled load. Victoria (Victorian Default Offer), WA, Tasmania, the NT and the ACT are not covered by the DMO.", cite: AU_CITE },
  ];
  return { asOf: ENERGY_AS_OF, zone, reference: d.price, usage: d.usage, plan, diff, items };
}
