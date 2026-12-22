// GENERATED from tools-oiyo src/lib/world-parental-pay-2-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Parental pay, second set (2026-12-23, country × domain fill batch 2; CHOSEUN card 「전부 승인 (원문 읽은 값만)」).
// The first set (UK, JP, DE) is world-parental-pay-2026.ts. Read on 2026-12-23, official pages only:
//  FR  code.travail.gouv.fr (06/01/2026): IJ = 3 last gross salaries (each capped at the PMSS 4 005 €) ÷ 91,25 − 21 %, between
//      11,12 € and 104,02 € a day in 2026; service-public.gouv.fr F2265 (vérifié 01/12/2026): 16 / 26 / 34 / 46 weeks.
//  ES  La Moncloa (25/11/2026): 20 weeks per parent from births on 26 Nov 2026 (19 before), 34 for single-parent families
//      (32 before), 100 % of the base reguladora, IRPF-exempt.
//  TW  勞動部 (2025-12-15): 育嬰留職停薪津貼 60 % of the average monthly insured salary of the 6 months before + 20 % government
//      top-up, up to 6 months per child per parent, part months pro rata from 2026; 勞動部 (2025-09-18): 生育給付 2 months
//      plus 生育補助 so each birth reaches NT$100,000 from 2026.
//  CA  canada.ca EI maternity and parental benefit amount (modified 2026-12-16): 55 % up to $729 a week (maternity 15 weeks,
//      standard parental 35 weeks, 40 shared); extended 33 % up to $437 a week (61 weeks, 69 shared).
//  AU  Services Australia (1 Jul 2026): Parental Leave Pay $200.94 a day ($1,004.70 a 5-day week); 130 days for children born
//      or adopted from 1 July 2026, 20 of them reserved for the partner; taxable.
//  SG  MSF profamilyleave: 16 weeks GPML; employer pays weeks 1-8, Government weeks 9-16 (all 16 from the 3rd child), cap
//      $10,000 per 4 weeks ($20,000 / $40,000 per child); MSF (25 Mar 2026): Shared Parental Leave 10 weeks from 1 Apr 2026.
// Not read, therefore not computed: eligibility tests in full, the Spanish daily base formula beyond "base of the month before",
// the Taiwanese insured salary ceiling, EI waiting week and family supplement amount, PLP income test, SPL pay cap.
export const PARENTAL2_AS_OF = "2026-12-23";
                                                                                    
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;

// ── France: congé maternité, indemnités journalières (salariée) ──
export const FR_PMSS_2026 = 4005;
const FR_WEEKS                                   = { "1": [6, 10], "3": [8, 18], twins: [12, 22], triplets: [24, 22] };
export function frMaternity(x                                                                        ) {
  const sit = x.situation && FR_WEEKS[x.situation] ? x.situation : "1";
  const [pre, post] = FR_WEEKS[sit], weeks = pre + post;
  const base = 3 * Math.min(pos(x.monthlyGross), FR_PMSS_2026);
  const daily = r2(Math.min(104.02, Math.max(11.12, (base / 91.25) * 0.79)));
  const total = r2(daily * weeks * 7);
  const items           = [
    { tone: "info", text: `Durée : ${pre} semaines avant et ${post} après l'accouchement, soit ${weeks} semaines. Il faut cesser de travailler au moins 8 semaines, dont 6 après la naissance.`, cite: "service-public.gouv.fr F2265 (vérifié le 01/12/2026)" },
    { tone: "info", text: `Indemnité journalière : 3 derniers salaires bruts (plafonnés à ${FR_PMSS_2026.toLocaleString("fr-FR")} € par mois) ÷ 91,25, moins 21 % = ${daily.toFixed(2).replace(".", ",")} € par jour (entre 11,12 € et 104,02 € en 2026).`, cite: "code.travail.gouv.fr (mis à jour le 06/01/2026)" },
    { tone: "info", text: `Sur ${weeks * 7} jours, environ ${total.toLocaleString("fr-FR")} € versés par la CPAM.`, cite: "Calcul" },
    { tone: "warn", text: "Conditions d'ouverture des droits, maintien de salaire par l'employeur ou la convention collective, et CSG/CRDS non vérifiés ici.", cite: "Non vérifié" },
  ];
  return { country: "FR"         , weeks, prenatal: pre, postnatal: post, daily, total, items };
}

// ── Spain: prestación por nacimiento y cuidado de menor ──
// La Moncloa (25/11/2026): births from 26 Nov 2026 get 20 weeks per parent (17 first year + 3 until age 8), 34 for
// single-parent families (28 + 6); before that 19 (17 + 2) and 32 (28 + 4). 100 % of the base reguladora, exempt from IRPF.
export function esBirthLeave(x                                                                     ) {
  const single = x.singleParent === true, isNew = !x.birthDate || x.birthDate >= "2026-11-26";
  const firstYear = single ? 28 : 17, until8 = (single ? 2 : 1) * (isNew ? 3 : 2), weeks = firstYear + until8;
  const base = pos(x.monthlyBase);
  const weekly = r2((base / 30) * 7);
  const total = r2(weekly * weeks);
  const items           = [
    { tone: "info", text: `${weeks} semanas ${single ? "(familia monoparental)" : "por progenitor"}: ${firstYear} hasta que el bebé cumple un año (las 6 primeras, obligatorias tras el parto) y ${until8} más hasta que cumple 8.${isNew ? " Las semanas adicionales se pueden pedir desde el 1 de marzo de 2027." : ""}`, cite: isNew ? "La Moncloa (25/11/2026): nacimientos desde el 26/11/2026" : "La Moncloa: régimen anterior al 26/11/2026" },
    { tone: "info", text: "La Seguridad Social paga el 100 % de la base reguladora (la base de cotización del mes anterior) y la prestación está exenta de IRPF.", cite: "La Moncloa (25/11/2026)" },
    { tone: "info", text: `Con una base de ${base.toLocaleString("es-ES")} €/mes son unos ${weekly.toLocaleString("es-ES")} € por semana y unos ${total.toLocaleString("es-ES")} € en total (aproximado: base ÷ 30 × 7 días).`, cite: "Cálculo aproximado" },
    { tone: "warn", text: "Requisitos de cotización y reparto de las semanas flexibles con la empresa no se comprueban aquí.", cite: "No verificado" },
  ];
  return { country: "ES"         , weeks, firstYearWeeks: firstYear, until8Weeks: until8, weekly, total, items };
}

// ── Taiwan: 育嬰留職停薪津貼 + 生育給付/補助 ──
export function twParental(x                                                              ) {
  const insured = pos(x.insuredMonthly), months = Math.min(6, pos(x.months ?? 6));
  const monthly = Math.round(insured * 0.8);
  const leaveTotal = Math.round(insured * 0.8 * months);
  const birthBenefit = x.birth ? Math.round(insured * 2) : 0;
  const birthTotal = x.birth ? Math.max(100_000, birthBenefit) : 0;
  const items           = [
    { tone: "info", text: `育嬰留職停薪：平均月投保薪資 ${insured.toLocaleString("zh-TW")} 元 × 60%，加政府加發 20%，每月約 ${monthly.toLocaleString("zh-TW")} 元；每一子女每人最長 6 個月，未滿 1 個月按比例。${months} 個月約 ${leaveTotal.toLocaleString("zh-TW")} 元。`, cite: "勞動部 育嬰留職停薪津貼（更新 2025-12-15）" },
    ...(x.birth ? [{ tone: "info"         , text: `生育：勞保生育給付 2 個月，政府生育補助補足到每胎 10 萬元，合計約 ${birthTotal.toLocaleString("zh-TW")} 元（雙生以上按比例增給）。`, cite: "勞動部（2025-09-18）、勞動部（2026-08-28）" }] : []),
    { tone: "warn", text: "就業保險年資滿 1 年、子女滿 3 歲前等條件，以及投保薪資上限，這裡不判斷。", cite: "未核實" },
  ];
  return { country: "TW"         , monthly, months, leaveTotal, birthTotal, items };
}

// ── Canada: EI maternity and parental benefits ──
export function caEiParental(x                                                                                                         ) {
  const ext = x.plan === "extended", rate = ext ? 0.33 : 0.55, cap = ext ? 437 : 729, maxWeeks = ext ? 61 : 35;
  const earn = pos(x.weeklyEarnings);
  const matWeekly = x.maternity ? Math.min(729, Math.round(earn * 0.55)) : 0;
  const parWeekly = Math.min(cap, Math.round(earn * rate));
  const weeks = Math.min(maxWeeks, x.parentalWeeks === undefined ? maxWeeks : pos(x.parentalWeeks));
  const total = matWeekly * (x.maternity ? 15 : 0) + parWeekly * weeks;
  const items           = [
    ...(x.maternity ? [{ tone: "info"         , text: `Maternity: 55% of your weekly earnings, up to $729, for 15 weeks (not shareable): $${matWeekly} a week.`, cite: "canada.ca, EI maternity and parental benefits: how much (2026-12-16)" }] : []),
    { tone: "info", text: ext ? `Extended parental: 33%, up to $437 a week, up to 61 weeks for one parent (69 shared): $${parWeekly} a week for ${weeks} weeks.` : `Standard parental: 55%, up to $729 a week, up to 35 weeks for one parent (40 shared): $${parWeekly} a week for ${weeks} weeks.`, cite: "canada.ca (2026-12-16)" },
    { tone: "info", text: `Total before tax: about $${total.toLocaleString("en-CA")}.`, cite: "Own arithmetic" },
    { tone: "warn", text: "Eligibility, any waiting period, the family supplement amount and Quebec's QPIP are not checked here.", cite: "Not verified" },
  ];
  return { country: "CA"         , maternityWeekly: matWeekly, parentalWeekly: parWeekly, weeks, total, items };
}

// ── Australia: Parental Leave Pay ──
export function auParentalLeavePay(x                                       ) {
  const known = !x.birthDate || x.birthDate >= "2026-07-01";
  const days = Math.min(130, pos(x.days ?? 130));
  const total = known ? r2(days * 200.94) : null;
  const items           = known
    ? [
        { tone: "info", text: "For a child born or adopted from 1 July 2026: up to 130 days (26 weeks of 5 days), 20 of them reserved for the partner.", cite: "Services Australia, How much you can get" },
        { tone: "info", text: `Rate from 1 July 2026: $200.94 a day ($1,004.70 a 5-day week). ${days} days come to $${total .toLocaleString("en-AU")} before tax.`, cite: "Services Australia, rate changes (1 Jul 2026)" },
        { tone: "warn", text: "It is taxable. The work test and income test are not checked here.", cite: "Not verified: eligibility" },
      ]
    : [{ tone: "warn", text: "Children born before 1 July 2026 have other day counts that were not verified here.", cite: "Not verified" }];
  return { country: "AU"         , days, total, items };
}

// ── Singapore: Government-Paid Maternity Leave ──
export function sgMaternity(x                                                                       ) {
  const third = pos(x.childOrder) >= 3, gross = pos(x.monthlyGross);
  const fourWeeks = r2((gross * 12 / 52) * 4);
  const govBlocks = third ? 4 : 2;
  const govPaid = r2(Math.min(fourWeeks, 10_000) * govBlocks);
  const employerPaid = third || x.selfEmployed ? 0 : r2(fourWeeks * 2);
  const items           = [
    { tone: "info", text: "16 weeks of Government-Paid Maternity Leave, taken within 12 months of the birth.", cite: "MSF profamilyleave, Maternity leave" },
    { tone: "info", text: third ? "3rd and later child: the Government reimburses all 16 weeks, capped at $10,000 per 4 weeks ($40,000 per child)." : x.selfEmployed ? "Self-employed, 1st or 2nd child: the first 8 weeks are not reimbursed; the Government pays weeks 9 to 16, capped at $10,000 per 4 weeks ($20,000)." : "1st or 2nd child: your employer pays weeks 1 to 8 at your gross rate; the Government reimburses weeks 9 to 16, capped at $10,000 per 4 weeks ($20,000).", cite: "MSF profamilyleave, Maternity leave" },
    { tone: "info", text: `About $${fourWeeks.toLocaleString("en-SG")} per 4 weeks at your pay. Government-paid part: $${govPaid.toLocaleString("en-SG")}${employerPaid ? `; employer-paid part: $${employerPaid.toLocaleString("en-SG")}` : ""}.`, cite: "Own arithmetic (monthly × 12 ÷ 52)" },
    { tone: "info", text: "Shared Parental Leave is 10 weeks for Singapore Citizen children born on or after 1 April 2026, split equally by default.", cite: "MSF (25 Mar 2026)" },
    { tone: "warn", text: "Eligibility (Singapore Citizen child, 3 months' service) is not checked. The cap rises to $12,000 per 4 weeks from 1 January 2028.", cite: "MSF profamilyleave" },
  ];
  return { country: "SG"         , weeks: 16, perFourWeeks: fourWeeks, governmentPaid: govPaid, employerPaid, items };
}
