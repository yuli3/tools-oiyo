// Medical cost caps, batch 2 (2026-12-25). AU Medicare Safety Nets, calendar year 2026.
// Source: MBS Online news "1 January 2026" (Department of Health, updated 28 Nov 2025).
export const MEDICAL2_AS_OF = "2026-12-25";
type Tone = "info" | "good" | "warn";
export type MItem = { tone: Tone; text: string; cite: string };
const AU_CITE = "MBS Online, Medicare Safety Net thresholds from 1 January 2026";
export const AU_MSN_2026 = { original: 594.4, extendedGeneral: 2699.1, extendedConcession: 861.2 } as const;
const z = (v: unknown) => Math.max(0, Number(v) || 0);
const r2 = (v: number) => Math.round(v * 100) / 100;
const aud = (v: number) => `A$${v.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** gapSoFar = schedule-fee gap counted for the Original safety net; outOfPocketSoFar = out-of-pocket counted for the Extended one. */
export function auMedicareSafetyNet(x: { gapSoFar: number; outOfPocketSoFar: number; concession?: boolean; nextOutOfPocket?: number }) {
  const gap = z(x.gapSoFar);
  const oop = z(x.outOfPocketSoFar);
  const emsn = x.concession ? AU_MSN_2026.extendedConcession : AU_MSN_2026.extendedGeneral;
  const omsnReached = gap >= AU_MSN_2026.original;
  const emsnReached = oop >= emsn;
  const next = z(x.nextOutOfPocket);
  // Above the EMSN threshold Medicare pays back 80 % of further out-of-pocket costs, up to item benefit caps (not computed).
  const above = Math.max(0, oop + next - Math.max(oop, emsn));
  const extraBack = r2(above * 0.8);
  const items: MItem[] = [
    { tone: omsnReached ? "good" : "info", text: omsnReached ? `Original safety net reached (${aud(AU_MSN_2026.original)} of gap amounts): out-of-hospital services are paid at 100 % of the schedule fee for the rest of 2026.` : `Original safety net: ${aud(r2(AU_MSN_2026.original - gap))} of gap amounts to go (threshold ${aud(AU_MSN_2026.original)}, everyone in Medicare).`, cite: AU_CITE },
    { tone: emsnReached ? "good" : "info", text: emsnReached ? `Extended safety net reached (${aud(emsn)} of out-of-pocket costs): you get 80 % of further out-of-hospital out-of-pocket costs back, or the item's benefit cap.` : `Extended safety net: ${aud(r2(emsn - oop))} of out-of-pocket costs to go (threshold ${aud(emsn)}${x.concession ? ", concession card or Family Tax Benefit Part A" : ", general"}).`, cite: AU_CITE },
    ...(next > 0 ? [{ tone: "info" as const, text: `Of a further ${aud(next)} out of pocket, about ${aud(extraBack)} would come back through the extended safety net (before item caps).`, cite: AU_CITE }] : []),
    { tone: "warn", text: "Thresholds are per calendar year and reset on 1 January. Families and couples register to combine their costs. In-hospital care, item benefit caps and the PBS safety net are not computed. 2027 thresholds were not yet published when checked.", cite: AU_CITE },
  ];
  return { asOf: MEDICAL2_AS_OF, year: 2026, thresholds: { original: AU_MSN_2026.original, extended: emsn }, omsnReached, emsnReached, originalRemaining: r2(Math.max(0, AU_MSN_2026.original - gap)), extendedRemaining: r2(Math.max(0, emsn - oop)), extraBack, items };
}

// ── England: NHS prescription charge and Prescription Prepayment Certificates (2026/27, frozen) ──
const UK_CITE = "NHSBSA Prescription Prepayment Certificates; GOV.UK press release 21 Nov 2025 (charges frozen for 2026/27)";
export const UK_RX_2026 = { item: 9.9, ppc3: 32.05, ppc12: 114.5, hrt12: 19.8 } as const;
const gbp = (v: number) => `£${v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** itemsPerMonth = prescribed items you pay for each month (England). */
export function ukPrescriptionCost(x: { itemsPerMonth: number; exempt?: boolean }) {
  const perMonth = z(x.itemsPerMonth);
  const payYear = r2(perMonth * 12 * UK_RX_2026.item);
  const ppc3Year = r2(UK_RX_2026.ppc3 * 4);
  const best = x.exempt ? "exempt" : payYear <= Math.min(UK_RX_2026.ppc12, ppc3Year) ? "pay" : "ppc12";
  const saving = best === "ppc12" ? r2(payYear - UK_RX_2026.ppc12) : 0;
  const items: MItem[] = x.exempt
    ? [{ tone: "good", text: "You said you are exempt (for example under 16, 60 or over, pregnant, or on certain benefits): NHS prescriptions in England are free for you.", cite: UK_CITE }]
    : [
        { tone: "info", text: `Paying per item: ${perMonth} a month × ${gbp(UK_RX_2026.item)} = ${gbp(payYear)} a year.`, cite: UK_CITE },
        { tone: best === "ppc12" ? "good" : "info", text: best === "ppc12" ? `A 12-month PPC costs ${gbp(UK_RX_2026.ppc12)} and covers every item: about ${gbp(saving)} saved this year.` : `A 12-month PPC (${gbp(UK_RX_2026.ppc12)}) only pays off with more than 11 items in 12 months; a 3-month PPC (${gbp(UK_RX_2026.ppc3)}) with more than 3 items in 3 months.`, cite: UK_CITE },
        { tone: "info", text: `HRT PPC: ${gbp(UK_RX_2026.hrt12)} for 12 months, the price of 2 items, for certain HRT medicines only.`, cite: UK_CITE },
        { tone: "warn", text: "England only: prescriptions are free in Scotland, Wales and Northern Ireland. Exemptions are not checked here.", cite: UK_CITE },
      ];
  return { asOf: MEDICAL2_AS_OF, prices: UK_RX_2026, payYear, ppc3Year, best, saving, items };
}
