// Child support (2026-12-25): batch 1 UK Child Maintenance Service calculation (England, Wales, Scotland); batch 2 Australia basic formula (below).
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

// Batch 2 (2026-12-25): Australia basic child support formula (Formula 1, both parents only), child support periods starting in 2026.
// Values: Child Support (Assessment) (Annualised MTAWE Amount and Costs of the Children Table) Notice 2025 (annualised MTAWE $93,137);
// DSS Child Support Guide 2.3.1.20 (2026 Costs of the Children Table); Services Australia "Basic child support formula" (8 steps, care and cost table).
const AU_CITE = "Services Australia basic child support formula; DSS Child Support Guide 2.3.1.20 (2026 COTC table); Notice 2025 (MTAWE $93,137)";
const AU_LIMITS = [0, 46_569, 93_137, 139_706, 186_274, 232_843] as const;
type Cotc = { rates: readonly number[]; bases: readonly number[]; cap: number };
const AU_COTC: Record<"young" | "teen" | "mixed", Record<1 | 2 | 3, Cotc>> = {
  young: {
    1: { rates: [0.17, 0.15, 0.12, 0.10, 0.07], bases: [0, 7_917, 14_902, 20_490, 25_147], cap: 28_407 },
    2: { rates: [0.24, 0.23, 0.20, 0.18, 0.10], bases: [0, 11_177, 21_888, 31_202, 39_584], cap: 44_241 },
    3: { rates: [0.27, 0.26, 0.25, 0.24, 0.18], bases: [0, 12_574, 24_682, 36_324, 47_500], cap: 55_882 },
  },
  teen: {
    1: { rates: [0.23, 0.22, 0.12, 0.10, 0.09], bases: [0, 10_711, 20_956, 26_544, 31_201], cap: 35_392 },
    2: { rates: [0.29, 0.28, 0.25, 0.20, 0.13], bases: [0, 13_505, 26_544, 38_186, 47_500], cap: 53_554 },
    3: { rates: [0.32, 0.31, 0.30, 0.29, 0.20], bases: [0, 14_902, 29_338, 43_309, 56_814], cap: 66_128 },
  },
  mixed: {
    1: { rates: [0.17, 0.15, 0.12, 0.10, 0.07], bases: [0, 7_917, 14_902, 20_490, 25_147], cap: 28_407 },
    2: { rates: [0.265, 0.255, 0.225, 0.19, 0.115], bases: [0, 12_341, 24_216, 34_694, 43_542], cap: 48_897 },
    3: { rates: [0.295, 0.285, 0.275, 0.265, 0.19], bases: [0, 13_738, 27_010, 39_816, 52_157], cap: 61_005 },
  },
};
export type AuAges = "young" | "teen" | "mixed";

/** Yearly costs of the children from the 2026 table (combined child support income). */
export function auCostOfChildren(combined: number, children: number, ages: AuAges) {
  const n = Math.min(3, Math.max(1, Math.round(children))) as 1 | 2 | 3;
  const t = AU_COTC[n === 1 && ages === "mixed" ? "young" : ages][n];
  const c = z(combined);
  if (c > AU_LIMITS[5]) return t.cap;
  let i = 4;
  while (i > 0 && c <= AU_LIMITS[i]) i--;
  return Math.round(t.bases[i] + (c - AU_LIMITS[i]) * t.rates[i]);
}

/** Cost percentage from nights of care a year (Services Australia care and cost table). */
export function auCostPercent(nights: number) {
  const n = Math.min(365, z(nights));
  const care = (n / 365) * 100;
  if (n < 52) return 0;
  if (n < 128) return 24;
  if (n < 176) return r2(25 + 2 * (Math.min(47, Math.max(35, care)) - 35));
  if (n < 190) return 50;
  if (n < 238) return r2(51 + 2 * (Math.min(65, Math.max(53, care)) - 53));
  if (n < 314) return 76;
  return 100;
}

/** Parent A and parent B: child support income (adjusted taxable income minus the self-support amount, as on the assessment). nightsA = nights a year with parent A. */
export function auChildSupport(x: { incomeA: number; incomeB: number; nightsA: number; children: number; ages: AuAges }) {
  const a = z(x.incomeA), b = z(x.incomeB);
  const combined = a + b;
  const nightsA = Math.min(365, z(x.nightsA)), nightsB = 365 - nightsA;
  const incA = combined > 0 ? r2((a / combined) * 100) : 50;
  const costA = auCostPercent(nightsA), costB = auCostPercent(nightsB);
  const csA = r2(incA - costA), csB = r2(100 - incA - costB);
  const cost = auCostOfChildren(combined, x.children, x.ages);
  const careA = (nightsA / 365) * 100, careB = (nightsB / 365) * 100;
  const payer: "A" | "B" | null = csA > 0 ? "A" : csB > 0 ? "B" : null;
  const receiverCare = payer === "A" ? careB : payer === "B" ? careA : 0;
  const pct = payer === "A" ? csA : payer === "B" ? csB : 0;
  const yearly = payer && receiverCare >= 35 ? Math.round(cost * pct / 100) : 0;
  const aud = (v: number) => `$${Math.round(v).toLocaleString("en-AU")}`;
  const items: SItem[] = [
    { tone: "info", text: `Combined child support income ${aud(combined)}: income share A ${incA} %, B ${r2(100 - incA)} %. Cost share from care: A ${costA} %, B ${costB} %.`, cite: AU_CITE },
    { tone: "info", text: `Costs of the children from the 2026 table: ${aud(cost)} a year.`, cite: AU_CITE },
    payer && yearly > 0
      ? { tone: "info", text: `Parent ${payer} pays ${pct} % of the costs: about ${aud(yearly)} a year (${aud(yearly / 12)} a month).`, cite: AU_CITE }
      : payer
        ? { tone: "warn", text: `Parent ${payer} has a positive child support percentage, but the other parent has less than 35 % care, so the basic formula gives nil. A minimum or fixed annual rate can still apply.`, cite: AU_CITE }
        : { tone: "good", text: "Neither parent has a positive child support percentage, so no child support is payable under the basic formula.", cite: AU_CITE },
    { tone: "warn", text: "Basic formula only: both parents, one set of children with the same care, and child support income already reduced by the self-support amount. Minimum and fixed annual rates, multi-case, non-parent carers and changes of assessment are not covered. Services Australia makes the assessment.", cite: AU_CITE },
  ];
  return { asOf: CHILD_SUPPORT_AS_OF, combined, incomePctA: incA, costPctA: costA, costPctB: costB, csPctA: csA, csPctB: csB, costOfChildren: cost, payer: yearly > 0 ? payer : null, yearly, monthly: r2(yearly / 12), items };
}
