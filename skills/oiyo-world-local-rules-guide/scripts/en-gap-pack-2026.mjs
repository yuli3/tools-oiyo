// GENERATED from tools-oiyo src/lib/en-gap-pack-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// UK and US gap pack (2026-12-02, country gap scan batch 1): Making Tax Digital for Income Tax check, US sales tax economic nexus by state.
// UK facts read on 2026-12-02 from gov.uk (use-making-tax-digital-for-income-tax, updated 18 Nov 2026; qualifying income, 11 Sep 2026;
// exemptions, 12 Nov 2026; penalties, 19 Nov 2026).
// US thresholds come from ONE non-official chart (TaxCloud, updated 22 Sep 2026); Pennsylvania alone is from the PA Department of Revenue "Online Retailers" page (read 2026-12-02). State revenue departments were not read: every result says so.
                                                    
                                                    
export const EN_GAP_AS_OF = "2026-12-02";
const pos = (n         ) => Math.max(0, Number(n) || 0);
const gbp = (n        ) => `£${Math.round(n).toLocaleString("en-GB")}`;
const usd = (n        ) => `$${Math.round(n).toLocaleString("en-US")}`;

/** [threshold, start date, return used for the test] */
export const UK_MTD_STEPS                             = [[50_000, "2026-04-06", "2024 to 2025"], [30_000, "2027-04-06", "2025 to 2026"], [20_000, "2028-04-06", "2026 to 2027"]];
export const UK_MTD_QUARTERLY = ["7 August", "7 November", "7 February", "7 May"]         ;
                                                                            
export function ukMtdCheck(x                                                                                               ) {
  const income = pos(x.selfEmployment) + pos(x.property);
  const step = UK_MTD_STEPS.find(([t]) => income > t) ?? null;
  const status              = x.partnershipOnly ? "partnership" : x.exemptType ? "exempt" : step ? "required" : "not-yet";
  const items           = [
    { tone: "info", text: `Qualifying income is self-employment and property income before expenses (turnover): ${gbp(income)}. Employment (PAYE), dividends, pensions and your share of partnership profit do not count.`, cite: "gov.uk, Work out your qualifying income (11 Sep 2026)" },
  ];
  if (status === "required" && step) {
    items.push({ tone: "warn", text: `Over ${gbp(step[0])}: you must use Making Tax Digital for Income Tax from ${step[1] === "2026-04-06" ? "6 April 2026" : step[1] === "2027-04-06" ? "6 April 2027" : "6 April 2028"}, if this is the figure on your ${step[2]} Self Assessment return.`, cite: "gov.uk, Use Making Tax Digital for Income Tax (18 Nov 2026)" });
    items.push({ tone: "info", text: `Keep digital records in compatible software and send quarterly updates by ${UK_MTD_QUARTERLY.join(", ")}. The tax return and payment are still due by 31 January after the tax year.`, cite: "gov.uk, Use Making Tax Digital for Income Tax" });
    items.push({ tone: "info", text: "Late quarterly updates get no penalty points in your first tax year. After that, 4 points bring a £200 penalty. A late tax return still earns a point.", cite: "gov.uk, Penalties for Making Tax Digital for Income Tax (19 Nov 2026)" });
  }
  if (status === "not-yet") items.push({ tone: "good", text: `£20,000 or less: you are not required to use it under the thresholds announced so far (over £50,000 from April 2026, over £30,000 from April 2027, over £20,000 from April 2028).`, cite: "gov.uk, Use Making Tax Digital for Income Tax" });
  if (status === "partnership") items.push({ tone: "good", text: "Partnerships do not currently need to use Making Tax Digital for Income Tax, and your share of partnership profit is not qualifying income.", cite: "gov.uk, Find out if you can get an exemption (12 Nov 2026)" });
  if (status === "exempt") items.push({ tone: "info", text: "Trusts, personal representatives, people without a National Insurance number and some others are exempt automatically. You can also apply if you are digitally excluded, for example because of age, disability or no internet where you live. Not being used to software, or its cost, is not accepted.", cite: "gov.uk, Find out if you can get an exemption (12 Nov 2026)" });
  items.push({ tone: "warn", text: "HMRC tests the figure on a past return, not this year's income, and annualises part-year trading. The April 2028 step rests on regulations this page has not checked.", cite: "gov.uk policy paper (24 Mar 2026); regulations not checked" });
  return { income, status, threshold: step?.[0] ?? null, start: step?.[1] ?? null, basisReturn: step?.[2] ?? null, items };
}

/** [code, name, sales threshold (null = no statewide sales tax), transactions (null = none), "or" | "and" | null, measurement period] */
                                                                                                     
const CP = "current or previous calendar year", P = "previous calendar year", M12 = "12-month period";
export const US_NEXUS               = [
  ["AL", "Alabama", 250_000, null, null, P], ["AK", "Alaska", 100_000, null, null, CP], ["AZ", "Arizona", 100_000, null, null, CP], ["AR", "Arkansas", 100_000, 200, "or", CP],
  ["CA", "California", 500_000, null, null, CP], ["CO", "Colorado", 100_000, null, null, CP], ["CT", "Connecticut", 100_000, 200, "and", "12-month period ending 30 September"], ["DE", "Delaware", null, null, null, ""],
  ["DC", "District of Columbia", 100_000, 200, "or", CP], ["FL", "Florida", 100_000, null, null, P], ["GA", "Georgia", 100_000, 200, "or", CP], ["HI", "Hawaii", 100_000, 200, "or", CP],
  ["ID", "Idaho", 100_000, null, null, CP], ["IL", "Illinois", 100_000, null, null, M12], ["IN", "Indiana", 100_000, null, null, CP], ["IA", "Iowa", 100_000, null, null, CP],
  ["KS", "Kansas", 100_000, null, null, CP], ["KY", "Kentucky", 100_000, 200, "or", CP], ["LA", "Louisiana", 100_000, null, null, CP], ["ME", "Maine", 100_000, null, null, CP],
  ["MD", "Maryland", 100_000, 200, "or", CP], ["MA", "Massachusetts", 100_000, null, null, CP], ["MI", "Michigan", 100_000, 200, "or", P], ["MN", "Minnesota", 100_000, 200, "or", M12],
  ["MS", "Mississippi", 250_000, null, null, M12], ["MO", "Missouri", 100_000, null, null, M12], ["MT", "Montana", null, null, null, ""], ["NE", "Nebraska", 100_000, 200, "or", CP],
  ["NV", "Nevada", 100_000, 200, "or", CP], ["NH", "New Hampshire", null, null, null, ""], ["NJ", "New Jersey", 100_000, 200, "or", CP], ["NM", "New Mexico", 100_000, null, null, P],
  ["NY", "New York", 500_000, 100, "and", "previous four sales tax quarters"], ["NC", "North Carolina", 100_000, null, null, CP], ["ND", "North Dakota", 100_000, null, null, CP], ["OH", "Ohio", 100_000, 200, "or", CP],
  ["OK", "Oklahoma", 100_000, null, null, CP], ["OR", "Oregon", null, null, null, ""], ["PA", "Pennsylvania", 100_000, null, null, P], ["PR", "Puerto Rico", 100_000, 200, "or", "seller's accounting year"], ["RI", "Rhode Island", 100_000, 200, "or", P],
  ["SC", "South Carolina", 100_000, null, null, CP], ["SD", "South Dakota", 100_000, null, null, CP], ["TN", "Tennessee", 100_000, null, null, M12], ["TX", "Texas", 500_000, null, null, M12],
  ["UT", "Utah", 100_000, null, null, CP], ["VT", "Vermont", 100_000, 200, "or", M12], ["VA", "Virginia", 100_000, 200, "or", CP], ["WA", "Washington", 100_000, null, null, CP],
  ["WV", "West Virginia", 100_000, 200, "or", CP], ["WI", "Wisconsin", 100_000, null, null, CP], ["WY", "Wyoming", 100_000, null, null, CP],
];
export const US_NEXUS_SOURCE = "TaxCloud state chart, updated 22 Sep 2026 (not an official source)";
                                                                       
export function usNexusCheck(x                                                         ) {
  const row = US_NEXUS.find(([c]) => c === x.state) ?? US_NEXUS[0];
  const [, name, limit, tx, join, period] = row;
  const sales = pos(x.sales), n = pos(x.transactions);
  const SRC = row[0] === "PA" ? "Pennsylvania Department of Revenue, Online Retailers (read 2 Dec 2026)" : US_NEXUS_SOURCE;
  let status                = "under";
  if (limit === null) status = "no-sales-tax";
  else {
    const overSales = sales > limit, overTx = tx !== null && n >= tx;
    const over = join === "and" ? overSales && overTx : join === "or" ? overSales || overTx : overSales;
    status = over ? "over" : sales >= limit * 0.8 || (tx !== null && join === "or" && n >= tx * 0.8) ? "near" : "under";
  }
  const items           = [];
  if (limit === null) items.push({ tone: "good", text: `${name} has no statewide sales tax, so there is no state economic nexus threshold. Local taxes may still exist; they are not covered here.`, cite: SRC });
  else {
    items.push({ tone: "info", text: `${name}: ${usd(limit)} in sales${tx !== null ? ` ${join} ${tx} separate transactions` : ", with no transaction count test"}, measured over the ${period}.`, cite: SRC });
    items.push(status === "over"
      ? { tone: "warn", text: "Your figures are over the threshold in this chart. Remote sellers over the threshold generally have to register and collect the state's sales tax. Confirm with the state before registering.", cite: SRC }
      : status === "near"
        ? { tone: "warn", text: "You are within 20% of the threshold. Track sales into this state monthly so you notice the month you cross it.", cite: "Own calculation" }
        : { tone: "good", text: "Your figures are under the threshold in this chart.", cite: SRC });
  }
  items.push({ tone: "warn", text: "Except Pennsylvania, these thresholds come from one non-official chart and were not checked against each state's revenue department. Which sales count (gross, retail or taxable, with or without marketplace sales) differs by state and is not modelled. A physical presence such as staff, stock or an office creates nexus at any sales level.", cite: "Not verified: state law" });
  return { state: row[0], name, limit, transactions: tx, join, period, status, items };
}
/** All states at once for the same figures. */
export const usNexusAll = (sales        , transactions = 0) => US_NEXUS.map(([c]) => usNexusCheck({ state: c, sales, transactions })).filter((r) => r.status === "over").map((r) => r.state);
