// GENERATED from tools-oiyo src/lib/sg-gap-pack-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Singapore gap pack (2026-12-02, country gap scan batch 2): BSD and ABSD, IRAS due dates, TDSR and MSR. GST registration reuses world-small-business-vat-2026.
// Read on 2026-12-02 in a browser (IRAS pages need JavaScript): IRAS Buyer's Stamp Duty (BSD), IRAS Additional Buyer's Stamp Duty (ABSD),
// IRAS Due Dates (2026 list, 16 entries). MAS "MSR and TDSR rules" (15 Dec 2021) and "Calculating TDSR" (29 Sep 2022).
// Not verified and therefore not computed: ABSD remissions (for example married couples), loan tenure and loan-to-value limits,
// IRAS due dates for 2027 (not published on the page), seller's stamp duty.
export const SG_GAP_AS_OF = "2026-12-02";
export const SG_GAP_NOTE = "General information and estimates from IRAS and MAS pages. This is not tax, legal or financial advice and nothing is filed for you. IRAS and your bank decide the actual figures.";
                                                                                    
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;
const sgd = (n        ) => `S$${Math.round(n).toLocaleString("en-SG")}`;

// ── 1. Buyer's Stamp Duty and Additional Buyer's Stamp Duty ──
/** [slice size, rate] on or after 15 Feb 2023. Residential adds 6% on the remaining amount; non-residential stays at 5%. */
const SG_BSD_TIERS                     = [[180_000, 0.01], [180_000, 0.02], [640_000, 0.03], [500_000, 0.04], [1_500_000, 0.05]];
export function sgBsd(value        , residential = true) {
  let left = pos(value), duty = 0;
  for (const [size, rate] of SG_BSD_TIERS) { const part = Math.min(left, size); duty += part * rate; left -= part; }
  duty += left * (residential ? 0.06 : 0.05);
  return pos(value) > 0 ? Math.max(1, Math.floor(duty)) : 0;
}
                                                            
/** ABSD rates on or after 27 Apr 2023: [first, second, third and subsequent]. */
export const SG_ABSD                                            = { sc: [0, 0.2, 0.3], spr: [0.05, 0.3, 0.35], foreigner: [0.6, 0.6, 0.6], entity: [0.65, 0.65, 0.65] };
export function sgStampDuty(x                                                                                   ) {
  const v = pos(x.value), res = x.residential !== false, buyer          = x.buyer ?? "sc";
  const nth = Math.min(3, Math.max(1, Math.floor(pos(x.propertyCount) || 1)));
  const bsd = sgBsd(v, res);
  const absdRate = res ? SG_ABSD[buyer][nth - 1] : 0;
  const absd = Math.floor(v * absdRate);
  const items           = [
    { tone: "info", text: `BSD on or after 15 Feb 2023: 1% on the first S$180,000, 2% on the next S$180,000, 3% on the next S$640,000, 4% on the next S$500,000, 5% on the next S$1,500,000${res ? ", 6% on the rest" : " and on the rest (non-residential)"}. Rounded down to the dollar.`, cite: "IRAS, Buyer's Stamp Duty (BSD), Rates and computation" },
    res
      ? { tone: absdRate ? "warn" : "good", text: absdRate ? `ABSD on or after 27 Apr 2023 for this buyer: ${r2(absdRate * 100)}% of the higher of price or market value.` : "No ABSD for a Singapore Citizen buying a first residential property.", cite: "IRAS, Additional Buyer's Stamp Duty (ABSD), Rates and computation" }
      : { tone: "info", text: "ABSD applies to residential property only.", cite: "IRAS, ABSD" },
    { tone: "info", text: "Both duties use the purchase price or market value, whichever is higher. With more than one buyer, the profile with the highest ABSD rate applies. ABSD is payable within 14 days of the purchase.", cite: "IRAS BSD page; IRAS ABSD declaration form (27 Mar 2024)" },
    { tone: "warn", text: "Remissions (for example for married couples with a Singapore Citizen spouse), housing developers, trustees and seller's stamp duty are not modelled.", cite: "Not verified: remissions" },
  ];
  return { value: v, bsd, absdRate, absd, total: bsd + absd, pct: v ? r2(((bsd + absd) / v) * 100) : 0, items };
}

// ── 2. IRAS due dates 2026 ──
                                                                                          
export const SG_DUE_2026                                                    = [
  { date: "2026-01-31", type: "employer", what: "Submit donation records (Auto-Inclusion / e-Submission)" },
  { date: "2026-01-31", type: "gst", what: "File GST return (period ending in Dec)" },
  { date: "2026-03-01", type: "employer", what: "Submit self-employment income records" },
  { date: "2026-03-01", type: "employer", what: "Submit employment income records" },
  { date: "2026-03-31", type: "corporate", what: "File Estimated Chargeable Income (ECI) (Dec financial year-end)" },
  { date: "2026-03-31", type: "international", what: "Apply for Common Reporting Standard (CRS) registration" },
  { date: "2026-04-18", type: "individual", what: "File Individual and Partnership Income Tax Return" },
  { date: "2026-04-30", type: "gst", what: "File GST return (period ending in Mar)" },
  { date: "2026-05-31", type: "international", what: "Submit Common Reporting Standard (CRS) return" },
  { date: "2026-05-31", type: "international", what: "Submit FATCA return" },
  { date: "2026-06-30", type: "corporate", what: "File ECI (Mar financial year-end)" },
  { date: "2026-07-31", type: "gst", what: "File GST return (period ending in Jun)" },
  { date: "2026-09-30", type: "corporate", what: "File ECI (Jun financial year-end)" },
  { date: "2026-10-31", type: "gst", what: "File GST return (period ending in Sep)" },
  { date: "2026-11-30", type: "corporate", what: "File Corporate Income Tax Return (Form C-S / Form C-S (Lite) / Form C)" },
  { date: "2026-12-31", type: "corporate", what: "File ECI (Sep financial year-end)" },
];
export function sgDueDates(x                                              ) {
  const today = x.today && /^\d{4}-\d{2}-\d{2}$/.test(x.today) ? x.today : SG_GAP_AS_OF;
  const rows = SG_DUE_2026.filter((r) => !x.type || x.type === "all" || r.type === x.type).map((r) => ({ ...r, passed: r.date < today }));
  const next = rows.find((r) => !r.passed) ?? null;
  const days = next ? Math.round((Date.parse(next.date) - Date.parse(today)) / 86_400_000) : null;
  const items           = [
    { tone: "info", text: "These are the 16 dates IRAS lists for 2026. ECI is due within three months of the financial year-end, which is why it appears four times.", cite: "IRAS, Due Dates (2026), read 2 Dec 2026" },
    { tone: "warn", text: "IRAS had not published the 2027 list when this page was checked. The same pattern usually repeats, but 2027 dates are not verified here. Property tax, withholding tax and stamp duty deadlines are not on the IRAS list and are not shown.", cite: "Not verified: 2027" },
  ];
  return { today, rows, next, days, items };
}

// ── 3. TDSR and MSR ──
export const SG_TDSR = { limit: 0.55, msr: 0.3, floorResidential: 0.04, floorNonResidential: 0.05, haircut: 0.3 }         ;
export function sgTdsr(x                                                                                                                                                                                                                        ) {
  const res = x.residential !== false;
  const income = pos(x.fixedIncome) + (pos(x.variableIncome) + pos(x.rentalIncome)) * (1 - SG_TDSR.haircut);
  const floor = res ? SG_TDSR.floorResidential : SG_TDSR.floorNonResidential;
  const rate = Math.max(floor, pos(x.ratePct) / 100), i = rate / 12, n = Math.max(1, Math.round(pos(x.years) * 12));
  const factor = (i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
  const debts = pos(x.otherDebts) + pos(x.otherPropertyLoans);
  const roomTdsr = Math.max(0, income * SG_TDSR.limit - debts);
  const roomMsr = x.msrApplies ? Math.max(0, income * SG_TDSR.msr - pos(x.otherPropertyLoans)) : Infinity;
  const room = Math.min(roomTdsr, roomMsr);
  const maxLoan = Math.floor(room / factor);
  const instalment = r2(pos(x.loan) * factor);
  const tdsr = income ? r2(((instalment + debts) / income) * 100) : 0;
  const msr = income ? r2(((instalment + pos(x.otherPropertyLoans)) / income) * 100) : 0;
  const pass = pos(x.loan) > 0 ? tdsr <= 55 && (!x.msrApplies || msr <= 30) : null;
  const items           = [
    { tone: "info", text: `Income counted: ${sgd(income)} a month. Variable income (commission, bonus, allowance) and rental income take a 30% haircut.`, cite: "MAS, Calculating TDSR (29 Sep 2022)" },
    { tone: "info", text: `The new loan is tested at ${r2(rate * 100)}%: the higher of the ${r2(floor * 100)}% floor for ${res ? "residential" : "non-residential"} property and the rate you typed. Total monthly debt must be 55% of income or less.`, cite: "MAS, Calculating TDSR; MSR and TDSR rules" },
  ];
  if (x.msrApplies) items.push({ tone: "info", text: "MSR: property loan instalments are capped at 30% of gross monthly income for an HDB flat, or an executive condominium whose minimum occupation period has not expired.", cite: "MAS, MSR and TDSR rules (15 Dec 2021)" });
  if (pass !== null) items.push(pass ? { tone: "good"         , text: `Your loan gives a TDSR of ${tdsr}%${x.msrApplies ? ` and an MSR of ${msr}%` : ""}, within the limits.`, cite: "Own arithmetic" } : { tone: "warn", text: `Your loan gives a TDSR of ${tdsr}%${x.msrApplies ? ` and an MSR of ${msr}%` : ""}, over the limit. The largest loan that fits is about ${sgd(maxLoan)}.`, cite: "Own arithmetic" });
  items.push({ tone: "warn", text: "Loan tenure and loan-to-value limits, pledged financial assets, guarantor loans and HDB's own loan rules are not modelled. Use the tenure your bank offers.", cite: "Not verified: tenure and LTV limits" });
  return { income: r2(income), rate, room: r2(room), maxLoan, instalment, tdsr, msr, pass, items };
}
