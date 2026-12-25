// Vehicle tax batch 1 (2026-12-25): UK Vehicle Excise Duty for cars first registered on or after 1 April 2017.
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
