// GENERATED from tools-oiyo src/lib/world-abroad-money-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Money when you live abroad (2026-12-03): Australia and Canada tax residency, US foreign earned income exclusion, Japan foreign tax credit limit,
// UK State Pension abroad, Canada Old Age Security abroad, and a leaving-the-country tax checklist (UK, Japan, Australia, Canada).
// General information only: not tax or pension advice; tax treaties can change the result.
// Facts read on 2026-12-03 from: ATO "Your tax residency" + "Australian resident for tax purposes" (updated 3 June 2026), ATO "How changing residency affects CGT" (22 June 2026),
// CRA "Determining your residency status" + "Deemed residents of Canada" (modified 2026-01-20), IRS "Figuring the foreign earned income exclusion" (reviewed 14 Mar 2026),
// IRS Pub 514 (2025), 国税庁 タックスアンサー No.1240 and No.1926 (令和8年4月1日現在法令等), GOV.UK State Pension if you retire abroad + countries list + new State Pension living and working overseas,
// GOV.UK "Tax if you leave the UK to live abroad", Canada.ca OAS "How much you could receive" (modified 2026-10-13) and "Lived or living outside Canada: Taxes" (2026-10-08).
// Not computed because not verified: US foreign tax credit limit and Form 1116 thresholds, US bona fide residence test, UK State Pension weekly rate, UK split-year cases,
// Canada emigrant deemed disposition (T1161/T1243), Canada non-resident tax rates for countries outside the rows read, Australian working holiday maker and temporary resident tax rules.

export const ABROAD_AS_OF = "2026-12-03";
export const ABROAD_NOTE = "General information worked out from official guidance. This is not tax or pension advice, and a tax treaty between two countries can change the result. For your own case, ask the tax office or pension service named in the sources.";
                                                                                        

const pos = (n         ) => Math.max(0, Number(n) || 0);
const int = (n         ) => Math.floor(pos(n));
const days = (n         ) => Math.min(366, int(n));
const usd = (n        ) => `$${Math.round(n).toLocaleString("en-US")}`;
const yen = (n        ) => `¥${Math.round(n).toLocaleString("en-US")}`;

// ── Australia: residency tests ─────────────────────────────────────
                                                                    
export function auTaxResidency(x   
                                                                                                                            
                                                                     
 ) {
  const d = days(x.daysInAustralia);
  const cite = "ATO, Your tax residency";
  const residesTest = x.resides === "yes";
  const domicileTest = !!x.domicileInAustralia && !x.permanentAbodeAbroad;
  // "More than half the income year": 183 days or more in a 365-day year.
  const moreThanHalf = d * 2 > 365;
  const dayTest = moreThanHalf && !x.usualAbodeAbroadNoIntention;
  const superTest = !!x.commonwealthSuper;
  const met = [residesTest && "resides test", domicileTest && "domicile test", dayTest && "183-day test", superTest && "Commonwealth superannuation test"].filter(Boolean)            ;
  const verdict            = met.length ? "resident" : x.resides === "unsure" ? "depends" : "foreign_resident";
  const items               = [];
  if (met.length) items.push({ tone: "good", text: `You meet the ${met.join(" and the ")}. Meeting one test is enough to be an Australian resident for tax purposes.`, cite });
  else if (verdict === "depends") items.push({ tone: "warn", text: "None of the three statutory tests is met, but you were not sure whether you reside in Australia. The resides test looks at physical presence, intention and purpose, family, business or employment ties, where your assets are, and your social and living arrangements.", cite });
  else items.push({ tone: "info", text: "You do not reside in Australia and none of the three statutory tests is met, so you are a foreign resident for tax purposes on these answers.", cite });
  if (x.domicileInAustralia) items.push({ tone: "info", text: x.permanentAbodeAbroad ? "Domicile test: your domicile is in Australia, but you said your permanent place of abode is outside Australia, so this test is not met. The ATO must be satisfied of that." : "Domicile test: your domicile is in Australia and your permanent place of abode is not outside Australia.", cite });
  if (moreThanHalf) items.push({ tone: "info", text: x.usualAbodeAbroadNoIntention ? `183-day test: you were in Australia ${d} days, more than half the income year, but your usual place of abode is outside Australia and you do not intend to take up residence, so this test is not met.` : `183-day test: you were in Australia ${d} days, more than half the income year (1 July to 30 June), whether continuously or with breaks.`, cite });
  else items.push({ tone: "info", text: `183-day test: ${d} days is not more than half the income year (1 July to 30 June).`, cite });
  items.push({ tone: "warn", text: "If you are also a resident of another country, a tax treaty tie-breaker usually decides which country may tax. Working holiday makers and temporary residents follow separate rules that are not checked here.", cite });
  return { asOf: ABROAD_AS_OF, verdict, met, days: d, items };
}

// ── Canada: residency status ───────────────────────────────────────
                                                                                                       
export function caTaxResidency(x                                                                                                                    ) {
  const d = days(x.daysInCanada);
  const cite = "CRA, Determining your residency status";
  const cite2 = "CRA, Deemed residents of Canada";
  let status          ;
  const items               = [];
  if (x.significantTies) {
    if (x.treatyResidentElsewhere) {
      status = "deemed_non_resident";
      items.push({ tone: "info", text: "You have significant residential ties in Canada, but you are a resident of another country under its tax treaty with Canada. You may be a deemed non-resident, and the rules for non-residents apply.", cite });
    } else {
      status = "factual_resident";
      items.push({ tone: "good", text: "You have significant residential ties in Canada (a home, a spouse or common-law partner, or dependants in Canada), so you are a factual resident even while you work, study or travel abroad.", cite });
    }
  } else if (x.governmentAbroad) {
    status = "deemed_resident";
    items.push({ tone: "good", text: "You lived outside Canada without significant residential ties, but as a government employee, Canadian Forces member or a person on a Global Affairs Canada assistance program you are a deemed resident.", cite: cite2 });
  } else if (d >= 183 && !x.treatyResidentElsewhere) {
    status = "deemed_resident";
    items.push({ tone: "good", text: `You stayed in Canada ${d} days (183 or more) in the tax year, have no significant residential ties, and are not a resident of another country under a tax treaty. You are a deemed resident.`, cite: cite2 });
  } else {
    status = "non_resident";
    items.push({ tone: "info", text: d >= 183 ? `You stayed ${d} days, but you are a resident of another country under a tax treaty, so the 183-day rule does not make you a deemed resident.` : `You have no significant residential ties and stayed ${d} days, fewer than 183, in the tax year. You are a non-resident on these answers.`, cite });
  }
  if (status === "deemed_resident") items.push({ tone: "info", text: "A deemed resident reports world income for the whole year, pays a federal surtax instead of provincial tax, and files by April 30 of the next year (June 15 if you or your spouse or partner ran a business in Canada; tax owing is still due April 30).", cite: cite2 });
  items.push({ tone: "info", text: "Every day or part of a day in Canada counts, including study, work and holidays. Days commuting to work from the United States are not counted.", cite: cite2 });
  items.push({ tone: "warn", text: "Secondary ties can also matter: personal property, social ties, bank accounts or credit cards, a driver's licence, a passport and provincial health insurance. For an opinion from the CRA, send Form NR74 (entering Canada) or NR73 (leaving Canada).", cite });
  return { asOf: ABROAD_AS_OF, status, days: d, items };
}

// ── United States: foreign earned income exclusion ─────────────────
// 2027: $137,300 (IR-2026-133, Rev. Proc. 2026-35 §3.41, read 2026-12-03). Its housing limit is our own 30% arithmetic, as in the two earlier years.
export const US_FEIE                                                                    = { 2025: { max: 130_000, housingLimit: 39_000 }, 2026: { max: 132_900, housingLimit: 39_870 }, 2027: { max: 137_300, housingLimit: 41_190 } };
export function usForeignEarnedIncomeExclusion(x                                                                  ) {
  const year                     = x.year === 2025 ? 2025 : x.year === 2027 ? 2027 : 2026;
  const { max, housingLimit } = US_FEIE[year];
  const q = Math.min(365, x.qualifyingDays == null ? 365 : int(x.qualifyingDays));
  const income = pos(x.earnedIncome);
  const prorated = Math.round((max * q) / 365);
  const exclusion = Math.min(income, prorated);
  const stillTaxable = income - exclusion;
  const cite = year === 2027 ? "IRS IR-2026-133; Rev. Proc. 2026-35 §3.41" : "IRS, Figuring the foreign earned income exclusion";
  const items               = [
    { tone: "info", text: q < 365 ? `Maximum for ${year}: ${usd(max)} × ${q} qualifying days ÷ 365 = ${usd(prorated)}.` : `Maximum for ${year}: ${usd(max)} per qualifying person for a full year.`, cite },
    { tone: exclusion >= income ? "good" : "info", text: exclusion >= income ? `All ${usd(income)} of foreign earned income can be excluded.` : `${usd(exclusion)} can be excluded. ${usd(stillTaxable)} of foreign earned income stays taxable.`, cite },
    { tone: "info", text: "Physical presence test: 330 full days in a foreign country during any 12 consecutive months. The bona fide residence test is the other way to qualify and is not checked here.", cite },
    { tone: "info", text: `Housing: the limit on housing expenses is generally 30% of the maximum exclusion, ${usd(housingLimit)} for ${year}. The housing exclusion itself is not computed here.`, cite },
    { tone: "warn", text: "You cannot take a credit or a deduction for foreign taxes paid on income you exclude. If the foreign tax is high, compare with the foreign tax credit before you choose.", cite: "IRS Publication 514" },
  ];
  return { asOf: ABROAD_AS_OF, year, max, qualifyingDays: q, prorated, exclusion, stillTaxable, housingLimit, items };
}

// ── Japan: foreign tax credit limit (外国税額控除) ────────────────────
export function jpForeignTaxCredit(x                                                                                             ) {
  const tax = pos(x.incomeTax), total = pos(x.totalIncome), foreign = Math.min(pos(x.foreignSourceIncome), total), paid = pos(x.foreignTax);
  const ratio = total > 0 ? foreign / total : 0;
  const incomeTaxLimit = Math.floor(tax * ratio);
  const reconstructionLimit = Math.floor(tax * 0.021 * ratio);
  const localLimit = Math.floor(incomeTaxLimit * 0.3);
  const fromIncomeTax = Math.min(paid, incomeTaxLimit);
  const fromReconstruction = Math.min(paid - fromIncomeTax, reconstructionLimit);
  const fromLocal = Math.min(paid - fromIncomeTax - fromReconstruction, localLimit);
  const credited = fromIncomeTax + fromReconstruction + fromLocal;
  const excessTax = paid - credited;
  const unusedLimit = incomeTaxLimit + reconstructionLimit + localLimit - credited;
  const cite = "国税庁 タックスアンサー No.1240";
  const items               = [
    { tone: "info", text: `Income tax limit: ${yen(tax)} × ${yen(foreign)} ÷ ${yen(total)} = ${yen(incomeTaxLimit)} (所得税の控除限度額 = その年分の所得税額 × 調整国外所得金額 ÷ 所得総額).`, cite },
    { tone: "info", text: `Foreign tax above that limit can come off the special reconstruction income tax up to ${yen(reconstructionLimit)} (reconstruction tax of 2.1% × the same ratio), and then off local inhabitant tax up to ${yen(localLimit)} (30% of the income tax limit).`, cite },
    excessTax > 0
      ? { tone: "warn", text: `${yen(excessTax)} of foreign tax is over this year's limits. If you had unused limit in the previous 3 years it can be used; otherwise the excess can be carried forward for 3 years.`, cite }
      : { tone: "good", text: unusedLimit > 0 ? `All ${yen(paid)} of foreign tax is within this year's limits. ${yen(unusedLimit)} of unused limit can be carried forward for 3 years.` : `All ${yen(paid)} of foreign tax is within this year's limits.`, cite },
    { tone: "warn", text: "Type the income tax before the credit and the adjusted foreign-source income from your own return. Which foreign taxes qualify, and the paperwork to attach, are not checked here.", cite },
  ];
  return { asOf: ABROAD_AS_OF, ratio, incomeTaxLimit, reconstructionLimit, localLimit, fromIncomeTax, fromReconstruction, fromLocal, credited, excessTax, unusedLimit, items };
}

// ── UK: State Pension when you live abroad ─────────────────────────
export const UK_SP_EEA = ["Austria", "Belgium", "Bulgaria", "Croatia", "Cyprus", "Czech Republic", "Denmark", "Estonia", "Finland", "France", "Germany", "Greece", "Hungary", "Iceland", "Ireland", "Italy", "Latvia", "Liechtenstein", "Lithuania", "Luxembourg", "Malta", "Netherlands", "Norway", "Poland", "Portugal", "Romania", "Slovakia", "Slovenia", "Spain", "Sweden"]         ;
export const UK_SP_AGREEMENT = ["Barbados", "Bermuda", "Bosnia-Herzegovina", "Gibraltar", "Guernsey", "Isle of Man", "Israel", "Jamaica", "Jersey", "Kosovo", "Mauritius", "Montenegro", "North Macedonia", "Philippines", "Serbia", "Turkey", "USA"]         ;
export const UK_SP_NO_INCREASE_AGREEMENT = ["Canada", "New Zealand"]         ;
export const UK_SP_MIN_YEARS = 10;
export function ukStatePensionAbroad(x                                                                       ) {
  const c = String(x.country ?? "").trim();
  const is = (list                   ) => list.some((n) => n.toLowerCase() === c.toLowerCase());
  const group                                                                          = is(UK_SP_EEA) ? "eea" : c.toLowerCase() === "switzerland" ? "switzerland" : is(UK_SP_AGREEMENT) ? "agreement" : is(UK_SP_NO_INCREASE_AGREEMENT) ? "agreement_no_increase" : "other";
  const increases = group === "eea" || group === "switzerland" || group === "agreement";
  const uk = int(x.ukQualifyingYears), abroad = int(x.abroadYears);
  const abroadCounts = group !== "other";
  const totalForEligibility = uk + (abroadCounts ? abroad : 0);
  const eligible = totalForEligibility >= UK_SP_MIN_YEARS;
  const cite = "GOV.UK, State Pension if you retire abroad";
  const cite2 = "GOV.UK, The new State Pension: living and working overseas";
  const where = c || "that country";
  const items               = [
    increases
      ? { tone: "good", text: `${where} is on the list where the UK State Pension usually goes up every year (${group === "agreement" ? "social security agreement with the UK" : group === "eea" ? "EEA country" : "Switzerland"}).`, cite: "GOV.UK, Countries where we pay an annual increase in the State Pension" }
      : group === "agreement_no_increase"
        ? { tone: "warn", text: `The UK has a social security agreement with ${where}, but you cannot get a yearly increase in your UK State Pension if you live there. The amount stays at the rate when you first claim or move.`, cite: "GOV.UK, Countries where we pay an annual increase in the State Pension" }
        : { tone: "warn", text: `${where} is not on the list (the EEA, Gibraltar, Switzerland and countries with a social security agreement that allows it), so you will not get yearly increases while you live there.`, cite },
    { tone: "info", text: "If you return to live in the UK, your pension goes up to the current rate.", cite },
    eligible
      ? { tone: "good", text: abroadCounts && uk < UK_SP_MIN_YEARS ? `${uk} UK years + ${abroad} years abroad = ${totalForEligibility}, so the ${UK_SP_MIN_YEARS}-year minimum is met. The amount paid is based only on your ${uk} UK qualifying years.` : `You have ${uk} UK qualifying years, at or above the usual ${UK_SP_MIN_YEARS}-year minimum.`, cite: cite2 }
      : { tone: "warn", text: abroadCounts ? `${uk} UK years + ${abroad} years abroad = ${totalForEligibility}, under the usual ${UK_SP_MIN_YEARS}-year minimum.` : `You have ${uk} UK qualifying years, under the usual ${UK_SP_MIN_YEARS}-year minimum. Time in the EEA, Switzerland or a social security agreement country can be added to reach it; time in ${where} was not counted here.`, cite: cite2 },
    { tone: "info", text: "You must be within 4 months of State Pension age to claim, through the International Pension Centre. The pension is paid in one country only for the whole year. The weekly rate is not shown here.", cite },
  ];
  return { asOf: ABROAD_AS_OF, country: c, group, increases, ukYears: uk, totalForEligibility, eligible, items };
}

// ── Canada: Old Age Security when you live outside Canada ──────────
export const CA_OAS_MAX = { under75: 762.5, over75: 838.75 }         ;
/** Non-resident tax on OAS by country of residence, from the rows read on the Canada.ca table. Countries not listed: not read. */
export const CA_OAS_NR_TAX                         = { "United Kingdom": 0, "United States": 0, Australia: 15, "New Zealand": 15, Switzerland: 15, Germany: 15, Netherlands: 25, Italy: 25, Philippines: 25 };
export function caOasAbroad(x                                                                                                          ) {
  const years = int(x.yearsInCanadaAfter18);
  const outside = x.livingOutsideCanada !== false;
  const need = outside ? 20 : 10;
  const eligible = years >= need;
  const fraction = Math.min(40, years) / 40;
  const max = x.age75OrOver ? CA_OAS_MAX.over75 : CA_OAS_MAX.under75;
  const monthly = eligible ? Math.round(max * fraction * 100) / 100 : 0;
  const rate = outside && x.country && x.country in CA_OAS_NR_TAX ? CA_OAS_NR_TAX[x.country] : null;
  const tax = rate == null ? null : Math.round(monthly * rate) / 100;
  const cad = (n        ) => `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const cite = "Canada.ca, Old Age Security: How much you could receive";
  const cite2 = "Canada.ca, Lived or living outside Canada: Taxes";
  const items               = [
    eligible
      ? { tone: "good", text: `${years} years in Canada after age 18 meets the ${need}-year minimum ${outside ? "to be paid while living outside Canada" : "while living in Canada"}.`, cite }
      : { tone: "warn", text: `${years} years in Canada after age 18 is under the ${need}-year minimum ${outside ? "to be paid while living outside Canada" : "while living in Canada"}. Time lived and worked in a country with a social security agreement with Canada may count toward it; that is not computed here.`, cite },
    { tone: "info", text: years >= 40 ? `40 or more years gives the full pension: up to ${cad(max)} a month.` : `Partial pension: ${Math.min(40, years)} years ÷ 40 × ${cad(max)} = ${cad(Math.round(max * fraction * 100) / 100)} a month at most.`, cite },
    { tone: "info", text: "The maximum is the one shown on the page read on 2026-12-03. Amounts are reviewed each January, April, July and October, and the maximum is not guaranteed.", cite },
  ];
  if (outside) {
    items.push(rate == null
      ? { tone: "warn", text: "Non-resident tax is 25% unless a tax treaty with your country reduces or removes it. The rate for your country was not read; check the table on Canada.ca.", cite: cite2 }
      : { tone: "info", text: `Non-resident tax on OAS for residents of ${x.country}: ${rate}%${tax ? `, about ${cad(tax)} a month` : ""}. It is deducted from the payment automatically.`, cite: cite2 });
    items.push({ tone: "info", text: "In a country without a treaty you can ask for a lower rate with Form NR5 by October 31; it applies from January and lasts 5 years unless your income changes. High incomes can also face the OAS recovery tax.", cite: cite2 });
  }
  return { asOf: ABROAD_AS_OF, eligible, minimumYears: need, years, fraction, maximum: max, monthly, nonResidentTaxRate: rate, nonResidentTax: tax, afterTax: tax == null ? null : Math.round((monthly - tax) * 100) / 100, items };
}

// ── Leaving the country: what to file and when ─────────────────────
                                                     
export const AU_PART_YEAR_THRESHOLD = { base: 13_464, extra: 4_736, full: 18_200 }         ;
const iso = (y        , m        , d        ) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
export function leavingCountryChecklist(x                                                                                                                                                  ) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(x.departure ?? ""));
  if (!m) return { asOf: ABROAD_AS_OF, ok: false         , country: x.country, dates: []                                     , items: [{ tone: "warn"         , text: "Type the departure date as YYYY-MM-DD.", cite: "" }] };
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dep = iso(y, mo, d);
  const dates                                    = [];
  const items               = [];
  let partYearThreshold                = null;
  if (x.country === "UK") {
    const cite = "GOV.UK, Tax if you leave the UK to live abroad";
    const startYear = mo > 4 || (mo === 4 && d >= 6) ? y : y - 1;
    const label = `${startYear} to ${startYear + 1}`;
    items.push({ tone: "info", text: "Tell HMRC if you leave the UK permanently, go to work abroad full-time for at least one full tax year, or are a foreign national leaving the UK. Holidays and business trips need no report.", cite });
    if (x.selfAssessment) {
      dates.push({ label: `Paper Self Assessment return with SA109 for tax year ${label}`, date: iso(startYear + 1, 10, 31) });
      items.push({ tone: "info", text: `You usually file Self Assessment: tell HMRC through the return for tax year ${label} by completing the SA109 residence pages and posting it. HMRC's online service cannot be used to tell them you are leaving. Paper returns are due 31 October.`, cite });
    } else items.push({ tone: "info", text: "You do not usually file Self Assessment: fill in form P85, with Parts 2 and 3 of your P45 if you have one. The page gives no deadline for the P85.", cite });
    items.push({ tone: "info", text: "After you leave, non-residents pay UK tax only on UK income, such as rent from a UK property. You cannot claim back National Insurance already paid, but you may be able to keep paying it to protect your State Pension.", cite });
    items.push({ tone: "warn", text: "The year you leave may be split into a resident and a non-resident part. You will not get split-year treatment if you live abroad for less than a full tax year before returning. The split-year cases are not checked here.", cite: "GOV.UK, Tax on foreign income: UK residence" });
  } else if (x.country === "JP") {
    const cite = "国税庁 タックスアンサー No.1926";
    items.push({ tone: "info", text: "If you move abroad for work expected to last 1 year or more, you are generally treated as having no domicile in Japan and become a non-resident.", cite });
    if (x.taxAgent) {
      dates.push({ label: "Final return filed through your tax agent: from", date: iso(y + 1, 2, 16) }, { label: "Final return filed through your tax agent: until", date: iso(y + 1, 3, 15) });
      items.push({ tone: "good", text: `With a tax agent (納税管理人) appointed before you leave, the agent files the return and pays between 16 February and 15 March ${y + 1}. It covers all income from 1 January to departure and Japan-source income from then to 31 December.`, cite });
    } else {
      dates.push({ label: "Return for income up to departure (no tax agent)", date: dep });
      items.push({ tone: "warn", text: `Without a tax agent, you must file a return for your income as a resident and pay by the day you leave (${dep}). If you then have Japan-source income, you still need an agent to file between 16 February and 15 March ${y + 1}.`, cite });
    }
    items.push({ tone: "info", text: "To appoint an agent, file the 所得税・消費税の納税管理人の選任・解任届出書 with your tax office. The agent can be a person or a company.", cite });
    items.push({ tone: "info", text: "Employees: your employer does the year-end adjustment (年末調整) when you become a non-resident. Rent from Japanese real estate paid to a non-resident is in principle withheld at 20.42%.", cite: "国税庁 質疑応答事例 年の中途で海外支店等に転勤した場合 / No.1926" });
    items.push({ tone: "warn", text: "Local inhabitant tax and the exit tax on large financial assets are not checked here.", cite });
  } else if (x.country === "AU") {
    const cite = "ATO, How changing residency affects CGT";
    const months = Math.min(12, int(x.monthsResident));
    partYearThreshold = Math.round(AU_PART_YEAR_THRESHOLD.base + (AU_PART_YEAR_THRESHOLD.extra * months) / 12);
    items.push({ tone: "info", text: `Part-year tax-free threshold: $${AU_PART_YEAR_THRESHOLD.base.toLocaleString("en-AU")} + $${AU_PART_YEAR_THRESHOLD.extra.toLocaleString("en-AU")} × ${months} months ÷ 12 = $${partYearThreshold.toLocaleString("en-AU")} (a full-year resident gets $${AU_PART_YEAR_THRESHOLD.full.toLocaleString("en-AU")}).`, cite: "ATO, Your tax residency" });
    items.push({ tone: "info", text: "On your return for the income year you leave (1 July to 30 June), still answer yes to the question asking if you are an Australian resident.", cite: "ATO, Your tax residency" });
    if (x.temporaryResident) items.push({ tone: "good", text: "You said you are a temporary resident: when you stop being a resident you are not taken to have disposed of any assets.", cite });
    else {
      items.push({ tone: "warn", text: `On ${dep} you are taken to have sold your CGT assets at market value, except taxable Australian property such as Australian real estate. This is a deemed disposal and can create a capital gain with no sale.`, cite });
      items.push({ tone: "info", text: "You can choose to disregard all of those gains and losses. The assets are then treated as taxable Australian property until you sell them or become a resident again. The way you prepare your return is generally enough evidence of the choice.", cite });
    }
    items.push({ tone: "info", text: "The full 50% CGT discount is not available for assets acquired after 8 May 2012 and sold while you are a foreign resident; an apportioned discount may apply.", cite });
  } else {
    const cite = "CRA, Determining your residency status";
    dates.push({ label: "Earliest date you can become a non-resident (the day you leave)", date: dep });
    items.push({ tone: "info", text: `If you leave to settle in another country and cut your residential ties, you most likely become a non-resident on the day you leave (${dep}), or on the later day you cut your ties.`, cite });
    items.push({ tone: "info", text: "Significant ties are a home in Canada, a spouse or common-law partner in Canada, and dependants in Canada. If they stay, you may remain a factual resident.", cite });
    items.push({ tone: "info", text: "For an opinion on your status, send Form NR73, Determination of Residency Status (leaving Canada).", cite });
    items.push({ tone: "warn", text: "The emigrant rules (deemed disposition of property, the forms to list and report it, and the filing deadline for the year you leave) were not read, so they are not shown. See the CRA page for emigrants.", cite });
  }
  return { asOf: ABROAD_AS_OF, ok: true         , country: x.country, departure: dep, dates, partYearThreshold, items };
}
