// Household energy prices batch 1 (2026-12-25): Great Britain Ofgem energy price cap.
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
