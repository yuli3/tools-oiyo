// Child support batch 1 (2026-12-25): UK Child Maintenance Service calculation (England, Wales, Scotland).
// Values: Child Support Act 1991 Schedule 1 (legislation.gov.uk, up to date to 17 Dec 2026), Child Support Maintenance
// Calculation Regulations 2012 reg. 43 (reduced rate table), GOV.UK "How child maintenance is worked out" (shared care, £3,000 cap).
export const CHILD_SUPPORT_AS_OF = "2026-12-25";
type Tone = "good" | "warn" | "info";
export type SItem = { tone: Tone; text: string; cite: string };
const z = (v: unknown) => Math.max(0, Number(v) || 0);
const r2 = (v: number) => Math.round(v * 100) / 100;
const CITE = "Child Support Act 1991 Sch. 1; SI 2012/2677 reg. 43; GOV.UK How child maintenance is worked out";

const BASIC = [0, 0.12, 0.16, 0.19]; // up to £800
const BASIC_PLUS = [0, 0.09, 0.12, 0.15]; // £800 to £3,000
const OTHER = [0, 0.11, 0.14, 0.16]; // relevant other children: income reduction
const REDUCED_T: readonly (readonly number[])[] = [[], [0.17, 0.141, 0.132, 0.124], [0.25, 0.212, 0.199, 0.189], [0.31, 0.264, 0.249, 0.238]];
export const UK_CMS = { flat: 7, nilBelow: 7, flatUpTo: 100, reducedUpTo: 200, basicBand: 800, cap: 3000 } as const;
const gbp = (v: number) => `£${v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Weekly amounts. children = qualifying children with the receiving parent; otherChildren = other children living with the paying parent. */
export function ukChildMaintenance(x: { grossWeekly: number; children: number; otherChildren?: number; nightsPerYear?: number; onBenefits?: boolean }) {
  const P = UK_CMS;
  const q = Math.min(3, Math.max(1, Math.round(z(x.children) || 1)));
  const qAll = Math.max(1, Math.round(z(x.children) || 1));
  const o = Math.min(3, Math.round(z(x.otherChildren)));
  const gross = z(x.grossWeekly);
  const nights = z(x.nightsPerYear);
  let rate: "nil" | "flat" | "reduced" | "basic";
  let weekly: number;
  if (x.onBenefits) { rate = "flat"; weekly = P.flat; }
  else if (gross < P.nilBelow) { rate = "nil"; weekly = 0; }
  else if (gross <= P.flatUpTo) { rate = "flat"; weekly = P.flat; }
  else if (gross < P.reducedUpTo) { rate = "reduced"; weekly = P.flat + (gross - P.flatUpTo) * REDUCED_T[q][o]; }
  else {
    rate = "basic";
    const income = Math.min(gross, P.cap) * (1 - OTHER[o]);
    weekly = Math.min(income, P.basicBand) * BASIC[q] + Math.max(0, income - P.basicBand) * BASIC_PLUS[q];
  }
  weekly = r2(weekly);
  const share = nights >= 175 ? 0.5 : nights >= 156 ? 3 / 7 : nights >= 104 ? 2 / 7 : nights >= 52 ? 1 / 7 : 0;
  let afterCare = weekly;
  if ((rate === "reduced" || rate === "basic") && share > 0) {
    afterCare = weekly * (1 - share) - (nights >= 175 ? P.flat * qAll : 0);
    afterCare = Math.max(P.flat, r2(afterCare));
  }
  const items: SItem[] = [
    { tone: "info", text: rate === "nil" ? "Gross weekly income below £7: nil rate, nothing to pay." : rate === "flat" ? `Flat rate ${gbp(P.flat)} a week (gross income £7 to £100 a week, or the paying parent gets certain benefits).` : rate === "reduced" ? `Reduced rate (income £100.01 to £199.99): £7 + ${(REDUCED_T[q][o] * 100).toFixed(1)} % of income above £100 = ${gbp(weekly)} a week.` : `Basic rate: ${(BASIC[q] * 100).toFixed(0)} % of gross weekly income up to £800 and ${(BASIC_PLUS[q] * 100).toFixed(0)} % above, up to £3,000${o ? `, after taking ${(OTHER[o] * 100).toFixed(0)} % off for other children living with you` : ""} = ${gbp(weekly)} a week.`, cite: CITE },
    { tone: share > 0 && afterCare < weekly ? "good" : "info", text: share > 0 && (rate === "reduced" || rate === "basic") ? `Shared care of ${nights} nights a year cuts it to ${gbp(afterCare)} a week (never below £7).` : "Shared care reduces the reduced and basic rates from 52 nights a year.", cite: CITE },
    { tone: "info", text: `About ${gbp(r2(afterCare * 52))} a year, or ${gbp(r2((afterCare * 52) / 12))} a month.`, cite: CITE },
    { tone: "warn", text: "The Child Maintenance Service uses HMRC income figures and may apply variations (special expenses, unearned income). Above £3,000 a week the receiving parent can ask a court for more. Northern Ireland has its own service.", cite: CITE },
  ];
  return { asOf: CHILD_SUPPORT_AS_OF, rate, weekly, afterCare, yearly: r2(afterCare * 52), items };
}
