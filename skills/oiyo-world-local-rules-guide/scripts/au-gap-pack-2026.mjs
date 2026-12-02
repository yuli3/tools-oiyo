// GENERATED from tools-oiyo src/lib/au-gap-pack-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Australia gap pack (2026-12-02, country gap scan batch 2): study loan repayment, transfer duty, redundancy pay, GST registration, rental bond.
// Read on 2026-12-02: ATO study and training loan repayment thresholds (updated 30 Jun 2026), ATO Registering for GST (14 Sep 2026),
// Fair Work Ombudsman notice of termination and redundancy pay fact sheet, Revenue NSW calculate transfer duty (6 Oct 2026),
// Queensland Revenue Office transfer duty rates (25 Jun 2026), RTA Queensland rental bond, Consumer Affairs Victoria bond amounts (28 Sep 2026).
// Not verified and therefore not computed: Victoria's duty table (the SRO page did not return it), other states' duty,
// NSW bond rules (the NSW pages refused automated reading), first home buyer and home concessions, foreign purchaser surcharges.
export const AU_GAP_AS_OF = "2026-12-02";
export const AU_GAP_NOTE = "General information and estimates from the ATO, the Fair Work Ombudsman and state revenue and tenancy offices. This is not tax, legal or financial advice and nothing is lodged for you. For your own situation, contact the agency named in the sources.";
                                                                                    
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;
const aud = (n        ) => `$${Math.round(n).toLocaleString("en-AU")}`;

// ── 1. Study and training loan (HELP) compulsory repayment ──
                                               
export const AU_HELP                                                                                 = {
  "2025-26": { min: 67_000, mid: 125_000, midBase: 8_700, top: 179_285 },
  "2026-27": { min: 69_528, mid: 129_717, midBase: 9_028, top: 186_050 },
};
export function auHelpRepayment(x                                                                                                                                                                    ) {
  const year             = x.year === "2025-26" ? "2025-26" : "2026-27", t = AU_HELP[year];
  const income = pos(x.taxableIncome) + pos(x.fringeBenefits) + pos(x.investmentLoss) + pos(x.superContributions) + pos(x.foreignIncome);
  const raw = income <= t.min ? 0 : income <= t.mid ? (income - t.min) * 0.15 : income <= t.top ? t.midBase + (income - t.mid) * 0.17 : income * 0.1;
  const hasDebt = x.debt !== undefined && x.debt !== null && pos(x.debt) > 0;
  const repayment = r2(hasDebt ? Math.min(raw, pos(x.debt)) : raw);
  const items           = [
    { tone: "info", text: `Repayment income ${aud(income)} = taxable income plus reportable fringe benefits, net investment losses, reportable super contributions and exempt foreign employment income.`, cite: "ATO, study and training loan repayment thresholds and rates (30 Jun 2026)" },
    { tone: "info", text: `${year}: nil up to ${aud(t.min)}; 15c for each $1 over ${aud(t.min)}; from ${aud(t.mid + 1)}, ${aud(t.midBase)} plus 17c for each $1 over ${aud(t.mid)}; from ${aud(t.top + 1)}, 10% of all repayment income.`, cite: "ATO, Table for " + year },
    income <= t.min
      ? { tone: "good", text: `You are ${aud(t.min - income)} under the threshold, so no compulsory repayment.`, cite: "Own arithmetic" }
      : { tone: "info", text: `That is ${r2((repayment / income) * 100)}% of your repayment income, about ${aud(repayment / 12)} a month.${hasDebt && raw > pos(x.debt) ? " It is capped at the debt you typed." : ""}`, cite: "Own arithmetic" },
    { tone: "warn", text: "Indexation of the debt, voluntary repayments and employer withholding during the year are not modelled.", cite: "Not modelled" },
  ];
  return { year, income, repayment, monthly: r2(repayment / 12), items };
}

// ── 2. Transfer (stamp) duty: NSW and Queensland general rates ──
                                        
/** [band top, base, rate per $100 over the previous top] */
const NSW_DUTY                             = [[18_000, 0, 1.25], [38_000, 225, 1.5], [103_000, 525, 1.75], [387_000, 1_662, 3.5], [1_290_000, 11_602, 4.5], [Infinity, 52_237, 5.5]];
const NSW_PREMIUM = { from: 3_870_000, base: 194_137, rate: 7 }         ;
const QLD_DUTY                             = [[5_000, 0, 0], [75_000, 0, 1.5], [540_000, 1_050, 3.5], [1_000_000, 17_325, 4.5], [Infinity, 38_025, 5.75]];
export function auTransferDuty(x                                                              ) {
  const v = pos(x.value), nsw = x.state !== "qld";
  let duty = 0, premium = false;
  if (nsw) {
    if (x.residential !== false && v > NSW_PREMIUM.from) { duty = NSW_PREMIUM.base + ((v - NSW_PREMIUM.from) / 100) * NSW_PREMIUM.rate; premium = true; }
    else { let prev = 0; for (const [top, base, rate] of NSW_DUTY) { if (v <= top) { duty = base + ((v - prev) / 100) * rate; break; } prev = top; } if (v > 0) duty = Math.max(20, duty); }
  } else { let prev = 0; for (const [top, base, rate] of QLD_DUTY) { if (v <= top) { duty = base + Math.ceil((v - prev) / 100) * rate; break; } prev = top; } }
  duty = r2(duty);
  const items           = [
    nsw
      ? { tone: "info", text: premium ? `NSW premium property duty: ${aud(NSW_PREMIUM.base)} plus $7.00 for every $100 over ${aud(NSW_PREMIUM.from)} (residential land).` : "NSW 2026/2027 general rates: $1.25 per $100 up to $18,000, rising in steps to $52,237 plus $5.50 per $100 over $1,290,000.", cite: "Revenue NSW, How to calculate transfer duty (6 Oct 2026)" }
      : { tone: "info", text: "Queensland general rates: nil up to $5,000; $1.50 per $100 to $75,000; $1,050 plus $3.50 per $100 to $540,000; $17,325 plus $4.50 per $100 to $1,000,000; then $38,025 plus $5.75 per $100. Part of $100 counts as $100.", cite: "Queensland Revenue Office, Transfer duty rates (25 Jun 2026)" },
    { tone: "info", text: `Duty is ${v ? r2((duty / v) * 100) : 0}% of the value you typed.`, cite: "Own arithmetic" },
    { tone: "warn", text: nsw ? "Not included: First Home Buyers Assistance Scheme exemptions and reductions, and the 9% surcharge for foreign purchasers. The rate year follows the contract date." : "Not included: the home concession and first home concessions, and the 8% additional duty for foreign persons.", cite: nsw ? "Revenue NSW" : "Queensland Revenue Office" },
    { tone: "warn", text: "Only New South Wales and Queensland are covered. Victoria and the other states were not verified and are not calculated.", cite: "Not verified: other states" },
  ];
  return { state: nsw ? "nsw"          : "qld"         , value: v, duty, premium, pct: v ? r2((duty / v) * 100) : 0, items };
}

// ── 3. Redundancy pay and notice (National Employment Standards) ──
const AU_REDUNDANCY_WEEKS = [0, 4, 6, 7, 8, 10, 11, 13, 14, 16, 12];
export function auRedundancy(x                                                                                                                           ) {
  const y = Math.floor(pos(x.years)), base = pos(x.weeklyBasePay), full = pos(x.weeklyFullPay) || base;
  const excluded = !!x.smallBusiness || !!x.casual;
  const weeks = excluded ? 0 : AU_REDUNDANCY_WEEKS[Math.min(10, y)];
  const service = pos(x.years);
  const noticeBase = x.casual ? 0 : service <= 1 ? 1 : service <= 3 ? 2 : service <= 5 ? 3 : 4;
  const noticeWeeks = x.casual ? 0 : noticeBase + (pos(x.age) > 45 && service >= 2 ? 1 : 0);
  const redundancyPay = r2(weeks * base), noticePay = r2(noticeWeeks * full);
  const items           = [
    excluded
      ? { tone: "warn", text: x.casual ? "Most casual employees get no redundancy pay and no notice under the National Employment Standards." : "Most employees of a small business (fewer than 15 employees when notice is given) get no redundancy pay. Notice still applies.", cite: "Fair Work Ombudsman, Notice of termination and redundancy pay" }
      : { tone: "info", text: y < 1 ? "Redundancy pay starts after 12 months of continuous service." : `${y >= 10 ? "At least 10" : y} year${y === 1 ? "" : "s"} of service: ${weeks} weeks of pay at your base rate for ordinary hours.${y >= 10 ? " The scale drops from 16 to 12 weeks at 10 years, in line with the 2004 Redundancy Case decision." : ""}`, cite: "Fair Work Ombudsman, redundancy pay table" },
  ];
  if (!x.casual) items.push({ tone: "info", text: `Notice: ${noticeBase} week${noticeBase === 1 ? "" : "s"}${noticeWeeks > noticeBase ? " plus 1 week because you are over 45 with at least 2 years of service" : ""}. Notice paid out is at your full pay rate, including loadings and allowances.`, cite: "Fair Work Ombudsman, notice table" });
  items.push({ tone: "warn", text: "An award, enterprise agreement or contract may give more. The Fair Work Commission can reduce redundancy pay if the employer finds you other acceptable work or cannot pay. Apprentices, trainees and fixed-term or seasonal employees are excluded.", cite: "Fair Work Ombudsman" });
  return { years: y, weeks, redundancyPay, noticeWeeks, noticePay, total: r2(redundancyPay + noticePay), items };
}

// ── 4. GST registration ──
                                                       
export function auGstRegistration(x                                                                                                                      ) {
  const limit = x.nonProfit ? 150_000 : 75_000;
  const current = pos(x.last11Months) + pos(x.thisMonth), projected = pos(x.thisMonth) + pos(x.next11Months);
  const status              = x.taxiOrRideSourcing ? "taxi" : projected >= limit ? "must" : "optional";
  const items           = [
    { tone: "info", text: `Current GST turnover (this month and the previous 11): ${aud(current)}. Projected GST turnover (this month and the next 11): ${aud(projected)}. Threshold: ${aud(limit)}.`, cite: "ATO, Registering for GST (14 Sep 2026)" },
  ];
  if (status === "taxi") items.push({ tone: "warn", text: "Taxi, limousine and ride-sourcing drivers must register whatever their turnover.", cite: "ATO, Registering for GST" });
  if (status === "must") items.push({ tone: "warn", text: "You need to register within 21 days of your GST turnover exceeding the threshold. If you register late you may have to pay GST on sales made since the date you were required to register, even if your prices did not include it.", cite: "ATO, Registering for GST" });
  if (status === "optional") items.push(current >= limit
    ? { tone: "info", text: "Your current turnover is at the threshold but your projected turnover is under it. You need not register if the ATO is satisfied the projected figure will stay below the threshold.", cite: "ATO, Registering for GST" }
    : { tone: "good", text: `Registering is optional. If you do register, you generally must stay registered for at least 12 months. Room left: ${aud(limit - Math.max(current, projected))}.`, cite: "ATO, Registering for GST" });
  items.push({ tone: "info", text: "GST turnover is total business income, not profit, without the GST in your prices. Leave out input-taxed sales, sales not connected with Australia and, for the projected figure, the sale of a business asset.", cite: "ATO, Registering for GST" });
  return { limit, current, projected, status, items };
}

// ── 5. Rental bond maximum: Queensland and Victoria ──
                                        
export function auRentalBond(x                                                            ) {
  const rent = pos(x.weeklyRent), vic = x.state === "vic";
  const noCap = vic && rent > 900;
  const max = noCap ? null : r2(vic ? (rent * 52) / 12 : rent * 4);
  const asked = pos(x.asked);
  const over = max !== null && asked > max ? r2(asked - max) : 0;
  const items           = [
    vic
      ? { tone: "info", text: noCap ? "Victoria: there is no rule about the maximum bond when the weekly rent is more than $900." : "Victoria: in most cases a bond cannot be more than one month's rent. A higher bond is allowed only if the weekly rent is more than $900 or VCAT has set one.", cite: "Consumer Affairs Victoria, Bond amounts and payments (28 Sep 2026)" }
      : { tone: "info", text: "Queensland: at most 4 weeks' rent for general tenancies and rooming accommodation. The limit covers all bonds together, whatever they are called, including a pet bond.", cite: "RTA Queensland, Rental bond" },
    { tone: "info", text: vic ? "A rental provider who receives the bond must lodge it with the RTBA within 14 days, not counting public holidays." : "The property manager or owner must give a receipt and lodge the bond with the RTA within 10 days.", cite: vic ? "Consumer Affairs Victoria" : "RTA Queensland" },
  ];
  if (vic && !noCap) items.push({ tone: "warn", text: "One month's rent is worked out here as weekly rent × 52 ÷ 12. If your agreement states the rent per calendar month, use that figure.", cite: "Own arithmetic" });
  if (asked > 0 && max !== null) items.push(over > 0 ? { tone: "warn", text: `The bond asked is ${aud(over)} over the maximum.`, cite: "Own arithmetic" } : { tone: "good", text: "The bond asked is within the maximum.", cite: "Own arithmetic" });
  items.push({ tone: "warn", text: "New South Wales and the other states were not verified and are not covered. Moveable dwellings, caravan parks and rooming houses have their own limits.", cite: "Not verified: other states" });
  return { state: x.state, max, over, noCap, items };
}
