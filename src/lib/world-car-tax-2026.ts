// Vehicle tax (2026-12-25): batch 1 UK Vehicle Excise Duty for cars first registered on or after 1 April 2017; batch 2 Germany Kfz-Steuer (below).
// Values: GOV.UK "Vehicle tax rates: cars registered on or after 1 April 2017" and DVLA V149 (rates from 1 April 2026).
export const CAR_TAX_AS_OF = "2026-12-25";
type Tone = "good" | "warn" | "info";
export type CItem = { tone: Tone; text: string; cite: string };
const z = (v: unknown) => Math.max(0, Number(v) || 0);
const UK_CITE = "GOV.UK vehicle tax rates (cars from 1 April 2017); DVLA V149 April 2026";

// [upper g/km, standard (petrol, RDE2 diesel, alternative fuel, zero emission), other diesel]
const FIRST_YEAR: readonly [number, number, number][] = [
  [0, 10, 10], [50, 115, 135], [75, 135, 280], [90, 280, 365], [100, 365, 405], [110, 405, 455], [130, 455, 560],
  [150, 560, 1410], [170, 1410, 2270], [190, 2270, 3420], [225, 3420, 4850], [255, 4850, 5690], [Infinity, 5690, 5690],
];
export const UK_VED_2026 = { standard: 200, standardDdMonthly: 210, supplement: 440, supplementYears: 5, priceLine: 40_000, priceLineEv: 50_000, evSupplementFrom: "2025-04-01" } as const;
export type UkFuel = "petrol" | "dieselRde2" | "dieselOther" | "alternative" | "electric";
const gbp = (v: number) => `£${v.toLocaleString("en-GB")}`;

export function ukVehicleTax(x: { co2: number; fuel: UkFuel; listPrice: number; registered: string }) {
  const P = UK_VED_2026;
  const electric = x.fuel === "electric";
  const co2 = electric ? 0 : z(x.co2);
  const band = FIRST_YEAR.find((b) => co2 <= b[0])!;
  const firstYear = x.fuel === "dieselOther" ? band[2] : band[1];
  const reg = /^\d{4}-\d{2}-\d{2}$/.test(x.registered) ? x.registered : "2026-04-01";
  const line = electric ? P.priceLineEv : P.priceLine;
  const supplementApplies = z(x.listPrice) > line && !(electric && reg < P.evSupplementFrom);
  const yearly = P.standard + (supplementApplies ? P.supplement : 0);
  const sixYears = firstYear + P.supplementYears * yearly;
  const items: CItem[] = [
    { tone: "info", text: `First tax payment (included in the price at registration): ${gbp(firstYear)} for ${electric ? "a zero-emission car" : `${co2} g/km${x.fuel === "dieselOther" ? " on a diesel that does not meet RDE2" : ""}`}.`, cite: UK_CITE },
    { tone: "info", text: `From the second payment: ${gbp(P.standard)} a year (${gbp(P.standardDdMonthly)} in 12 monthly Direct Debits).`, cite: UK_CITE },
    { tone: supplementApplies ? "warn" : "good", text: supplementApplies ? `List price over ${gbp(line)}: expensive car supplement ${gbp(P.supplement)} a year for 5 years from the second payment, so ${gbp(yearly)} a year.` : `No expensive car supplement (list price ${gbp(line)} or less${electric && reg < P.evSupplementFrom ? ", or zero-emission car registered before 1 April 2025" : ""}).`, cite: UK_CITE },
    { tone: "warn", text: "Cars first registered before 1 April 2017 use the older CO2 bands, which are not computed here. Rates from 1 April 2026; they usually rise each April.", cite: UK_CITE },
  ];
  return { asOf: CAR_TAX_AS_OF, firstYear, yearly, supplementApplies, sixYears, items };
}

// Batch 2 (2026-12-25): Germany Kfz-Steuer for passenger cars first registered from 1 July 2009.
// Values: KraftStG § 9 Abs. 1 Nr. 2 Buchst. b and c, § 3d (electric exemption), § 11 Abs. 5 (round down to full euros) — gesetze-im-internet.de.
const DE_CITE = "KraftStG § 9 Abs. 1 Nr. 2, § 3d, § 11 Abs. 5";
// [upper g/km, euro per gram in this band] for first registration from 1 Jan 2021 (§ 9 Abs. 1 Nr. 2 Buchst. c)
const DE_CO2_2021: readonly [number, number][] = [[115, 2.0], [135, 2.2], [155, 2.5], [175, 2.9], [195, 3.4], [Infinity, 4.0]];
export type DeFuel = "petrol" | "diesel" | "electric";
const eur = (v: number) => `${v.toLocaleString("de-DE")} €`;

/** Hubraum in cm³, CO2 in g/km (WLTP, Fahrzeugschein), Erstzulassung YYYY-MM-DD. Annual tax for a Pkw. */
export function deKfzSteuer(x: { ccm: number; co2: number; fuel: DeFuel; registered: string; year?: number }) {
  const reg = /^\d{4}-\d{2}-\d{2}$/.test(x.registered) ? x.registered : "2026-01-01";
  const year = Number(x.year) || 2027;
  const electric = x.fuel === "electric";
  if (electric) {
    const regYear = Number(reg.slice(0, 4));
    const inWindow = reg >= "2011-05-18" && reg <= "2030-12-31";
    const endDate = `${Math.min(regYear + 10, 2035)}${regYear + 10 > 2035 ? "-12-31" : reg.slice(4)}`;
    const items: CItem[] = [
      { tone: inWindow ? "good" : "warn", text: inWindow ? `Elektroauto: steuerfrei für zehn Jahre ab Erstzulassung, längstens bis 31.12.2035 — hier bis ${endDate}.` : "Die Steuerbefreiung gilt nur für Elektroautos mit Erstzulassung vom 18.05.2011 bis 31.12.2030.", cite: DE_CITE },
      { tone: "warn", text: "Nach Ende der Befreiung richtet sich die Steuer nach dem zulässigen Gesamtgewicht (§ 9 Abs. 2); das wird hier nicht berechnet.", cite: DE_CITE },
    ];
    return { asOf: CAR_TAX_AS_OF, base: 0, co2Part: 0, yearly: 0, exemptUntil: inWindow ? endDate : null, covered: true, items };
  }
  const covered = reg >= "2009-07-01";
  const ccm = z(x.ccm), co2 = Math.floor(z(x.co2));
  const base = Math.ceil(ccm / 100) * (x.fuel === "diesel" ? 9.5 : 2);
  const free = reg >= "2014-01-01" ? 95 : reg >= "2012-01-01" ? 110 : 120;
  let co2Part = 0;
  if (reg >= "2021-01-01") {
    let lower = 95;
    for (const [upper, rate] of DE_CO2_2021) { if (co2 > lower) co2Part += (Math.min(co2, upper) - lower) * rate; lower = upper; }
  } else co2Part = Math.max(0, co2 - free) * 2;
  const yearly = Math.floor(base + co2Part + 1e-9);
  const items: CItem[] = [
    { tone: "info", text: `Sockelbetrag: ${Math.ceil(ccm / 100)} × ${x.fuel === "diesel" ? "9,50" : "2"} € je angefangene 100 cm³ = ${eur(Math.round(base * 100) / 100)}.`, cite: DE_CITE },
    { tone: "info", text: reg >= "2021-01-01" ? `CO2-Anteil (Erstzulassung ab 2021, gestaffelt 2,00 bis 4,00 € je g über 95 g/km): ${eur(Math.round(co2Part * 100) / 100)}.` : `CO2-Anteil: 2 € je g über ${free} g/km = ${eur(Math.round(co2Part * 100) / 100)}.`, cite: DE_CITE },
    { tone: "good", text: `Jahressteuer ${year}: ${eur(yearly)} (auf volle Euro abgerundet). Ab 500 € halbjährlich, ab 1.000 € vierteljährlich zahlbar, dann mit 3 % bzw. 6 % Aufschlag.`, cite: DE_CITE },
  ];
  if (!covered) items.push({ tone: "warn", text: "Für Erstzulassungen bis 30.06.2009 gelten Sätze nach Schadstoffklasse; das wird hier nicht berechnet.", cite: DE_CITE });
  return { asOf: CAR_TAX_AS_OF, base: Math.round(base * 100) / 100, co2Part: Math.round(co2Part * 100) / 100, yearly: covered ? yearly : null, exemptUntil: null, covered, items };
}
