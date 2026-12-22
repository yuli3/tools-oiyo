// GENERATED from tools-oiyo src/lib/ca-gap-pack-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Canada gap pack (2026-12-02, country gap scan batch 2): registered plan room, CPP/EI, self-employed, GST/HST registration, federal termination.
// Read on 2026-12-02 from canada.ca: CRA "MP, DB, RRSP, DPSP, ALDA, TFSA limits, YMPE and the YAMPE" (modified 2026-12-01),
// "Participating in your FHSAs" (2026-09-17), T4040 (2026-11-17), CPP and CPP2 rates and maximums (2026-11-09),
// 2026 EI premium rate summary (2025-09-22), RC4022 (2026-01-07), "Termination, layoff or dismissal" (2026-07-23).
// 2027 EI (read 2026-12-03): ESDC "Summary of the 2027 Actuarial Report on the EI Premium Rate" (2026-09-17) and the
// 14 Sep 2026 news release: $1.64 per $100, MIE $70,800, maximums $1,161.12 and $1,625.57, self-employed minimum $9,515.
// Not verified and therefore not computed: Quebec (QPP, QPIP), provincial employment standards,
// the deduction and credit for self-employed CPP on the return, FHSA maximum participation period.
import { CA_2026,                 } from "./world-tax-season-2027.mjs";
import { pickWorldYear } from "./world-year.mjs";
export const CA_GAP_AS_OF = "2026-12-03";
export const CA_GAP_NOTE = "General information and estimates from canada.ca pages. This is not tax or legal advice and nothing is filed for you. Your CRA notice of assessment and My Account show your actual limits. For your own situation, contact the CRA, the Labour Program or a free tax clinic.";
                                                                                    
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;
const cad = (n        ) => `$${Math.round(n).toLocaleString("en-CA")}`;
const cad2 = (n        ) => `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// ── 1. RRSP, TFSA and FHSA room ──
export const CA_RRSP_LIMIT                         = { 2024: 31_560, 2025: 32_490, 2026: 33_810, 2027: 35_390, 2028: 36_390 };
export const CA_TFSA_LIMIT                         = { 2009: 5_000, 2010: 5_000, 2011: 5_000, 2012: 5_000, 2013: 5_500, 2014: 5_500, 2015: 10_000, 2016: 5_500, 2017: 5_500, 2018: 5_500, 2019: 6_000, 2020: 6_000, 2021: 6_000, 2022: 6_000, 2023: 6_500, 2024: 7_000, 2025: 7_000, 2026: 7_000, 2027: 7_500 };
export const CA_FHSA = { annual: 8_000, lifetime: 40_000, carryMax: 8_000 }         ;
/** New RRSP room for `year` from the previous year's earned income. */
export function caRrspRoom(x                                                                                                  ) {
  const limit = CA_RRSP_LIMIT[x.year];
  const fromIncome = r2(pos(x.earnedIncomePrev) * 0.18);
  const created = Math.max(0, Math.min(fromIncome, limit) - pos(x.pensionAdjustment));
  const total = r2(created + pos(x.unusedRoom));
  const items           = [
    { tone: "info", text: `New room for ${x.year}: the lesser of 18% of your ${x.year - 1} earned income (${cad(fromIncome)}) and the ${x.year} RRSP limit (${cad(limit)}), minus your pension adjustment.`, cite: "CRA limits table (1 Dec 2026); T4040 Chart 3 (the 18% step was read from a summary of the guide)" },
    { tone: "info", text: "Unused room carries forward. Contributions over your limit by more than $2,000 may be taxed at 1% per month.", cite: "CRA T4040, RRSP excess contributions" },
    { tone: "warn", text: "Past service pension adjustments, reversals and amounts for connected persons are not modelled. Your notice of assessment shows the official figure.", cite: "CRA T4040, RRSP deduction limit" },
  ];
  return { limit, fromIncome, created: r2(created), total, items };
}
/** Cumulative TFSA room for someone resident in Canada and 18 or older in every counted year. */
export function caTfsaRoom(x                                                                                                  ) {
  const first = Math.max(2009, Math.floor(pos(x.birthYear)) + 18);
  let total = 0;
  for (let y = first; y <= x.year; y++) total += CA_TFSA_LIMIT[y] ?? 0;
  const room = Math.max(0, total - pos(x.contributed) + pos(x.withdrawnBeforeThisYear));
  const items           = [
    { tone: "info", text: first > x.year ? `You turn 18 in ${first}, so room has not started yet.` : `Annual limits added from ${first} to ${x.year}: ${cad(total)}. The ${x.year} limit is ${cad(CA_TFSA_LIMIT[x.year])}.`, cite: "CRA TFSA dollar limits table (1 Dec 2026)" },
    { tone: "warn", text: "This assumes you were a resident of Canada in every year counted. How withdrawals are added back was not re-read today; the figure you type for withdrawals is added as is. CRA My Account shows your official room.", cite: "Not verified: withdrawal and residency rules" },
  ];
  return { firstYear: first, total, room, items };
}
/** FHSA participation room. `prior` = contributions for each earlier year since the account was opened, oldest first. */
export function caFhsaRoom(x                     ) {
  let carry = 0, used = 0;
  for (const c of x.prior) {
    const room = Math.min(CA_FHSA.annual + carry, CA_FHSA.lifetime - used);
    const paid = Math.min(pos(c), Math.max(0, room));
    used += paid;
    carry = Math.min(CA_FHSA.carryMax, Math.max(0, room - paid));
  }
  const room = Math.max(0, Math.min(CA_FHSA.annual + carry, CA_FHSA.lifetime - used));
  const items           = [
    { tone: "info", text: `Room is $8,000 in the year you open your first FHSA. Each later year adds $8,000 plus up to $8,000 of unused room, within a $40,000 total.`, cite: "CRA, Participating in your FHSAs (17 Sep 2026)" },
    { tone: "info", text: `Contributed so far: ${cad(used)}. Left of the $40,000 total: ${cad(CA_FHSA.lifetime - used)}.`, cite: "Own arithmetic" },
    { tone: "warn", text: "Amounts over your room are taxed at 1% per month. Transfers from an RRSP also use room and are not separated here. The maximum participation period was not read today.", cite: "CRA, Participating in your FHSAs" },
  ];
  return { room, carry, used, lifetimeLeft: CA_FHSA.lifetime - used, items };
}

// ── 2. CPP, CPP2 and EI ──
export const CA_CPP                                                                                                                                  = {
  2026: { ympe: 74_600, exemption: 3_500, rate: 0.0595, max: 4_230.45, yampe: 85_000, rate2: 0.04, max2: 416 },
  2027: { ympe: 76_700, exemption: 3_500, rate: 0.0575, max: 4_209, yampe: 87_400, rate2: 0.04, max2: 428 },
};
export const CA_EI_2026 = { mie: 68_900, rate: 0.0163, max: 1_123.07, employerMultiple: 1.4, employerMax: 1_572.3, selfEmployedMinEarnings: 9_254 }         ;
export const CA_EI                                                                                                                                                  = {
  2026: CA_EI_2026,
  2027: { mie: 70_800, rate: 0.0164, max: 1_161.12, employerMultiple: 1.4, employerMax: 1_625.57, selfEmployedMinEarnings: 9_515 },
};
                                           
export function caCppEi(x                                                                                ) {
  const year = pickWorldYear(x.year), c = CA_CPP[year], E = CA_EI[year], e = pos(x.earnings), self = x.worker === "self";
  const cpp = r2(Math.min(c.max, Math.max(0, Math.min(e, c.ympe) - c.exemption) * c.rate));
  const cpp2 = r2(Math.min(c.max2, Math.max(0, Math.min(e, c.yampe) - c.ympe) * c.rate2));
  const eiApplies = !self || !!x.eiOptIn;
  const ei = eiApplies ? r2(Math.min(E.max, Math.min(e, E.mie) * E.rate)) : 0;
  const employerEi = !self ? r2(Math.min(E.employerMax, ei * E.employerMultiple)) : 0;
  const eiCite = `ESDC, ${year} EI premium rate summary`, eiPct = `${(E.rate * 100).toFixed(2)}%`;
  const worker = r2((self ? 2 : 1) * (cpp + cpp2) + ei);
  const employer = self ? 0 : r2(cpp + cpp2 + employerEi);
  const items           = [
    { tone: "info", text: `CPP ${year}: ${(c.rate * 100).toFixed(2)}% of earnings between ${cad(c.exemption)} and ${cad(c.ympe)}, at most ${cad2(c.max)}. CPP2: 4% between ${cad(c.ympe)} and ${cad(c.yampe)}, at most ${cad(c.max2)}.`, cite: "CRA CPP and CPP2 contribution rates and maximums (9 Nov 2026)" },
    self
      ? { tone: "info", text: `Self-employed people pay both halves: at most ${cad2(c.max * 2)} CPP and ${cad(c.max2 * 2)} CPP2.`, cite: "CRA CPP and CPP2 tables, self-employed maximum" }
      : { tone: "info", text: "Your employer pays the same CPP and CPP2 amounts again.", cite: "CRA CPP and CPP2 tables" },
  ];
  if (self) items.push({ tone: "info", text: x.eiOptIn ? `You opted in to EI special benefits: you pay the employee rate of ${eiPct} up to ${cad(E.mie)} and no employer part. You need self-employed earnings of at least ${cad(E.selfEmployedMinEarnings)} to qualify for benefits.` : "Self-employed people do not pay EI unless they opt in to special benefits.", cite: eiCite });
  else items.push({ tone: "info", text: `EI ${year}: ${eiPct} up to ${cad(E.mie)}, at most ${cad2(E.max)}. The employer pays 1.4 times your premium, at most ${cad2(E.employerMax)}.`, cite: eiCite });
  items.push({ tone: "warn", text: "Quebec (QPP, QPIP and the lower EI rate) is not modelled.", cite: "Not modelled" });
  return { year, cpp, cpp2, ei, employerEi, worker, employer, total: r2(worker + employer), items };
}

// ── 3. Self-employed: contributions and income tax before most credits ──
const bracketTax = (income        , b                                        ) => {
  let tax = 0, prev = 0;
  for (const [top, rate] of b) { if (income > prev) tax += (Math.min(income, top) - prev) * rate; prev = top; }
  return tax;
};
export function caSelfEmployed(x                                                                 ) {
  const pv             = x.province === "bc" || x.province === "ab" ? x.province : "on";
  const P = CA_2026.prov[pv], income = pos(x.netIncome);
  const c = caCppEi({ earnings: income, worker: "self", eiOptIn: x.eiOptIn });
  const b = CA_2026.bpa;
  const bpa = income <= b.from ? b.max : income >= b.to ? b.min : b.max - ((b.max - b.min) * (income - b.from)) / (b.to - b.from);
  const federal = r2(Math.max(0, bracketTax(income, CA_2026.fed) - CA_2026.lowest * bpa));
  const provincial = r2(Math.max(0, bracketTax(income, P.brackets) - P.lowest * P.bpa));
  const setAside = r2(c.worker + federal + provincial);
  const items           = [
    { tone: "info", text: `CPP and CPP2, both halves: ${cad2((c.cpp + c.cpp2) * 2)}${c.ei ? `, plus EI ${cad2(c.ei)}` : ""}. You pay these with your tax return.`, cite: "CRA CPP and CPP2 tables (9 Nov 2026)" },
    { tone: "info", text: `Income tax here uses the 2026 federal and ${P.name} brackets and only the basic personal amounts.`, cite: "CRA T4032 2026 (rates already used in the take-home tool)" },
    { tone: "warn", text: `This overstates the tax a little: the deduction for the employer half of CPP and the credit for the rest are not applied because they were not re-read today. ${pv === "on" ? "The Ontario surtax and health premium are also left out. " : ""}Instalment rules are not covered.`, cite: "Not verified: CPP deduction and credit on the return" },
    { tone: "info", text: income > 30_000 ? "Your revenue may also be over the $30,000 GST/HST small supplier threshold. Check it with the registration tool." : "GST/HST registration depends on revenue, not profit: the threshold is $30,000 over four quarters.", cite: "CRA RC4022" },
  ];
  return { province: pv, provinceName: P.name, cppBoth: r2((c.cpp + c.cpp2) * 2), ei: c.ei, federal, provincial, setAside, monthly: r2(setAside / 12), rate: income ? r2((setAside / income) * 100) : 0, items };
}

// ── 4. GST/HST registration (small supplier test) ──
                                                                   
/** `quarters` = taxable revenue of the last four calendar quarters, oldest first; the last entry is the current quarter. */
export function caGstRegistration(x                                                                                ) {
  const limit = x.publicServiceBody ? 50_000 : 30_000;
  const q = [0, 0, 0, 0, ...x.quarters.map(pos)].slice(-4);
  const sum = q.reduce((a, b) => a + b, 0), current = q[3];
  const status              = x.taxiOrRideShare ? "taxi" : current > limit ? "now" : sum > limit ? "after-month" : "small";
  const items           = [
    { tone: "info", text: `You are a small supplier while taxable revenue is ${cad(limit)} or less in any single calendar quarter and in the last four consecutive calendar quarters. Last four quarters: ${cad(sum)}. This quarter: ${cad(current)}.`, cite: "CRA RC4022, Small supplier (7 Jan 2026)" },
  ];
  if (status === "taxi") items.push({ tone: "warn", text: "Taxi and commercial ride-sharing businesses must register even as small suppliers.", cite: "CRA RC4022; GI-196" });
  if (status === "now") items.push({ tone: "warn", text: "You went over in a single quarter. Your registration takes effect on the day of the sale that put you over, you charge GST/HST on that sale, and you must register within 29 days of that day.", cite: "CRA RC4022, Example 1" });
  if (status === "after-month") items.push({ tone: "warn", text: "You went over across the four quarters. You stay a small supplier for those quarters and the month after. Registration takes effect on your first sale after that month, and you have 29 days from that sale to register.", cite: "CRA RC4022, Example 2" });
  if (status === "small") items.push({ tone: "good", text: `You do not have to register. You may register voluntarily; if you do, you must stay registered for at least one year. Room left over four quarters: ${cad(limit - sum)}.`, cite: "CRA RC4022, Voluntary registration" });
  items.push({ tone: "info", text: "Count worldwide taxable sales, including zero-rated ones, of all your businesses and your associates. Leave out financial services, sales of capital property and goodwill.", cite: "CRA RC4022" });
  return { limit, sum, current, status, left: Math.max(0, limit - sum), items };
}

// ── 5. Federal termination notice and severance (Canada Labour Code Part III) ──
export function caFederalTermination(x                                                                                                                       ) {
  const totalMonths = Math.floor(pos(x.years)) * 12 + Math.floor(pos(x.months));
  const fullYears = Math.floor(totalMonths / 12);
  const excluded = !!x.justCause || !!x.resigned;
  const noticeWeeks = excluded || totalMonths < 3 ? 0 : fullYears >= 3 ? Math.min(8, fullYears) : 2;
  const weekly = pos(x.weeklyWage), daily = weekly / Math.min(7, Math.max(1, pos(x.daysPerWeek) || 5));
  const severanceDays = excluded || totalMonths < 12 ? 0 : Math.max(5, 2 * fullYears);
  const payInLieu = r2(noticeWeeks * weekly), severance = r2(severanceDays * daily);
  const items           = [
    excluded
      ? { tone: "warn", text: "Notice and severance pay are not required when you resign or are dismissed for just cause.", cite: "Canada.ca, Termination, layoff or dismissal (23 Jul 2026)" }
      : { tone: "info", text: totalMonths < 3 ? "Notice is not required before 3 consecutive months of continuous employment." : `Notice: at least 2 weeks; from 3 years of service, 1 week per completed year up to 8 weeks. Yours: ${noticeWeeks} weeks, or regular wages instead, or a mix.`, cite: "Canada.ca, Termination, layoff or dismissal" },
  ];
  if (!excluded) items.push({ tone: "info", text: totalMonths < 12 ? "Severance pay starts after 12 consecutive months of continuous employment." : `Severance pay: the greater of 2 days' wages per full year (${2 * fullYears} days) and 5 days' wages. Yours: ${severanceDays} days.`, cite: "Canada.ca, Termination, layoff or dismissal" });
  items.push({ tone: "info", text: "Your employer must also give you a written statement of your wages, vacation pay, severance pay and other benefits. An unjust dismissal complaint must be filed within 90 days of the dismissal; it needs 12 months of service and is not open to managers or to employees under a collective agreement.", cite: "Canada.ca, federal labour standards" });
  items.push({ tone: "warn", text: "This covers federally regulated workplaces only, such as banks, airlines, telecoms and interprovincial transport. Most employees fall under provincial rules, which are not covered here. Your contract or common law may give more.", cite: "Scope" });
  return { fullYears, noticeWeeks, payInLieu, severanceDays, severance, total: r2(payInLieu + severance), items };
}
