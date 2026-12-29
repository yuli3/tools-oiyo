// Child and family benefits, 5 countries (2026-12-25, 세운 승인 「바로 되는 것 + 직구·아동수당」).
// General information only: eligibility (residence, custody, SSN, study rules) is assumed, not checked.
// Sources read 2026-12-25:
// - US: Rev. Proc. 2025-32 §4.05 (2026: credit $2,200 per qualifying child, refundable up to $1,700);
//   Rev. Proc. 2026-35 (2027: $2,300, refundable up to $1,800; IRS 2027 inflation adjustments, read 2026-12-29);
//   26 U.S.C. §24 (b) $50 per $1,000 or fraction of MAGI over $400,000 joint / $200,000 other (h)(3);
//   (d)(1)(B)(i) refundable part limited to 15% of earned income over $2,500 (h)(6); (h)(4) $500 per other dependent.
// - DE: BMBFSFJ „Kindergeld“ (Stand 01.01.2026): 259 € pro Kind und Monat; bis 18, in Ausbildung bis 25, arbeitslos bis 21.
// - CA: CRA "How much you can get" (July 2026 to June 2027, 2025 AFNI): $8,157 under 6, $6,883 aged 6–17;
//   reductions above $38,237 (7/13.5/19/23%) and above $82,847 ($3,123/$6,022/$8,476/$10,260 + 3.2/5.7/8/9.5%).
// - AU: DSS "Rates list 1 July 2026": FTB Part A max $235.48 a fortnight under 13, $306.46 13–19 (secondary student
//   from 16), base $75.60, end-of-year supplement $970.90 per child; income free areas $69,131 and $123,078.
//   Tapers between the free areas were not readable on the official pages, so the amount is shown as a range.
// - FR: CAF « Barème allocations familiales » au 1er avril 2026: 2 enfants 152,25 / 76,13 / 38,06 €; 3 enfants 347,32 /
//   173,66 / 86,83 €; 4 enfants 542,38 / 271,19 / 135,60 €; 5 enfants 737,45 / 368,72 / 184,37 €; +195,07 / 97,53 / 48,77 € par enfant en plus; plafonds 79 980 / 106 604 € (2 enfants), +6 664 € par enfant.

import type { WorldYear } from "./world-year.ts";
export const CHILD_BENEFIT_AS_OF = "2026-12-25";
export type Tone = "warn" | "info" | "good";
export type CItem = { tone: Tone; text: string; cite: string };

const r2 = (n: number) => Math.round(n * 100) / 100;

// ── United States: Child Tax Credit, tax year 2026 ──
export const US_CTC_2026 = { perChild: 2200, refundablePerChild: 1700, otherDependent: 500, earnedThreshold: 2500, refundRate: 0.15, phaseJoint: 400_000, phaseOther: 200_000, phaseStep: 1000, phasePerStep: 50 } as const;
/** Tax year 2027: Rev. Proc. 2026-35 (IRS 2027 inflation adjustments): $2,300 per child, refundable up to $1,800. Other figures are fixed in §24. */
export const US_CTC_2027 = { ...US_CTC_2026, perChild: 2300, refundablePerChild: 1800 } as const;
const US_CTC: Record<WorldYear, { perChild: number; refundablePerChild: number; otherDependent: number; earnedThreshold: number; refundRate: number; phaseJoint: number; phaseOther: number; phaseStep: number; phasePerStep: number }> = { 2026: US_CTC_2026, 2027: US_CTC_2027 };
const US_CITES: Record<WorldYear, string> = { 2026: "Rev. Proc. 2025-32 §4.05; 26 U.S.C. §24", 2027: "Rev. Proc. 2026-35; 26 U.S.C. §24" };
const usd0 = (n: number) => `$${n.toLocaleString("en-US")}`;

export function usChildTaxCredit(x: { children: number; otherDependents?: number; magi: number; earnedIncome: number; joint: boolean; taxBeforeCredits?: number; year?: number }) {
  // A return-year tool: 2026 unless 2027 is chosen (people filing in early 2027 file for 2026).
  const year: WorldYear = Number(x.year) === 2027 ? 2027 : 2026;
  const P = US_CTC[year];
  const US_CITE = US_CITES[year];
  const kids = Math.max(0, Math.round(x.children || 0));
  const others = Math.max(0, Math.round(x.otherDependents || 0));
  const gross = kids * P.perChild + others * P.otherDependent;
  const threshold = x.joint ? P.phaseJoint : P.phaseOther;
  const over = Math.max(0, (x.magi || 0) - threshold);
  const reduction = Math.ceil(over / P.phaseStep) * P.phasePerStep;
  const credit = Math.max(0, gross - reduction);
  const childPart = Math.max(0, Math.min(credit, kids * P.perChild));
  const refundCap = Math.min(kids * P.refundablePerChild, Math.max(0, ((x.earnedIncome || 0) - P.earnedThreshold) * P.refundRate));
  const tax = x.taxBeforeCredits;
  // Non-refundable part first uses tax; the refundable (ACTC) part covers what is left, up to the cap.
  const usedAgainstTax = tax == null ? null : Math.min(credit, Math.max(0, tax));
  const refundable = tax == null ? Math.min(childPart, refundCap) : Math.min(Math.max(0, childPart - Math.min(childPart, Math.max(0, tax))), refundCap);
  const items: CItem[] = [
    { tone: "info", text: `${kids} qualifying child${kids === 1 ? "" : "ren"} × ${usd0(P.perChild)}${others ? ` + ${others} other dependent${others === 1 ? "" : "s"} × $500` : ""} = $${gross.toLocaleString("en-US")} before the income limit.`, cite: US_CITE },
    reduction > 0
      ? { tone: "warn", text: `Modified AGI is $${over.toLocaleString("en-US")} over $${threshold.toLocaleString("en-US")}: the credit drops by $50 for each $1,000 (or part of $1,000), so by $${reduction.toLocaleString("en-US")}.`, cite: US_CITE }
      : { tone: "good", text: `Modified AGI is not over $${threshold.toLocaleString("en-US")} (${x.joint ? "married filing jointly" : "other filers"}): no phase-out.`, cite: US_CITE },
    { tone: "info", text: `Refundable part (Additional Child Tax Credit): up to ${usd0(P.refundablePerChild)} per child and no more than 15% of earned income over $2,500, here $${refundCap.toLocaleString("en-US", { maximumFractionDigits: 0 })}.`, cite: US_CITE },
    { tone: "info", text: `The child must be under 17 at the end of ${year} and both you and the child need a valid Social Security number. The $500 credit for other dependents is not refundable.`, cite: year === 2027 ? "26 U.S.C. §24" : "IRS Tax Tip 2026-17; 26 U.S.C. §24" },
  ];
  if (tax != null) items.push({ tone: "info", text: `With $${Math.round(tax).toLocaleString("en-US")} of tax before credits, $${(usedAgainstTax ?? 0).toLocaleString("en-US")} of the credit reduces tax and about $${Math.round(refundable).toLocaleString("en-US")} can come back as a refund.`, cite: US_CITE });
  return { asOf: CHILD_BENEFIT_AS_OF, year, gross, reduction, credit, refundableMax: Math.round(Math.min(childPart, refundCap)), refundable: Math.round(refundable), items };
}

// ── Germany: Kindergeld 2026 ──
export const DE_KINDERGELD_2026 = 259;
const DE_CITE = "BMBFSFJ Kindergeld (Stand 01.01.2026), § 62 ff. EStG";
export function deKindergeld(x: { children: number }) {
  const kids = Math.max(0, Math.round(x.children || 0));
  const month = kids * DE_KINDERGELD_2026;
  const items: CItem[] = [
    { tone: "good", text: `${kids} Kind${kids === 1 ? "" : "er"} × 259 € = ${month.toLocaleString("de-DE")} € im Monat, ${(month * 12).toLocaleString("de-DE")} € im Jahr. Seit 2023 ist der Betrag für jedes Kind gleich.`, cite: DE_CITE },
    { tone: "info", text: "Anspruch für alle Kinder bis 18, in Ausbildung oder Studium bis 25, arbeitslos bis 21. Nach der ersten Ausbildung zählt ein Kind nur, wenn es höchstens 20 Stunden pro Woche arbeitet.", cite: DE_CITE },
    { tone: "info", text: "Das Finanzamt prüft bei der Steuererklärung, ob der Kinderfreibetrag günstiger ist (Günstigerprüfung). Das wird hier nicht berechnet.", cite: DE_CITE },
  ];
  return { asOf: CHILD_BENEFIT_AS_OF, month, year: month * 12, items };
}

// ── Canada: Canada child benefit, July 2026 to June 2027 ──
export const CA_CCB_2026_27 = {
  under6: 8157, age6to17: 6883, t1: 38_237, t2: 82_847,
  rate1: [0.07, 0.135, 0.19, 0.23], base2: [3123, 6022, 8476, 10260], rate2: [0.032, 0.057, 0.08, 0.095],
} as const;
const CA_CITE = "CRA, How much you can get (July 2026 to June 2027)";
export function caChildBenefit(x: { under6: number; age6to17: number; afni: number }) {
  const P = CA_CCB_2026_27;
  const a = Math.max(0, Math.round(x.under6 || 0));
  const b = Math.max(0, Math.round(x.age6to17 || 0));
  const n = a + b;
  const max = a * P.under6 + b * P.age6to17;
  const i = Math.min(Math.max(n, 1), 4) - 1;
  const inc = Math.max(0, x.afni || 0);
  const reduction = n === 0 ? 0 : inc <= P.t1 ? 0 : inc <= P.t2 ? (inc - P.t1) * P.rate1[i] : P.base2[i] + (inc - P.t2) * P.rate2[i];
  const year = Math.max(0, r2(max - reduction));
  const items: CItem[] = [
    { tone: "info", text: `Maximum: ${a} under 6 × $8,157 + ${b} aged 6–17 × $6,883 = $${max.toLocaleString("en-CA")} a year.`, cite: CA_CITE },
    reduction > 0
      ? { tone: "warn", text: inc <= P.t2 ? `Adjusted family net income is over $38,237: minus ${(P.rate1[i] * 100).toFixed(1).replace(/\.0$/, "")}% of $${(inc - P.t1).toLocaleString("en-CA")} = $${Math.round(reduction).toLocaleString("en-CA")}.` : `Adjusted family net income is over $82,847: minus $${P.base2[i].toLocaleString("en-CA")} + ${(P.rate2[i] * 100).toFixed(1)}% of $${(inc - P.t2).toLocaleString("en-CA")} = $${Math.round(reduction).toLocaleString("en-CA")}.`, cite: CA_CITE }
      : { tone: "good", text: "Adjusted family net income is $38,237 or less: you get the maximum.", cite: CA_CITE },
    { tone: "info", text: "Payments from July 2026 to June 2027 use your 2025 family net income, so both parents must file their 2025 tax returns. The Child Disability Benefit and provincial benefits are not included.", cite: CA_CITE },
  ];
  return { asOf: CHILD_BENEFIT_AS_OF, max, reduction: Math.round(reduction), year: Math.round(year), month: r2(year / 12), items };
}

// ── Australia: Family Tax Benefit Part A from 1 July 2026 ──
export const AU_FTBA_2026 = { maxUnder13: 235.48, max13to19: 306.46, base: 75.6, supplement: 970.9, lowerFree: 69_131, higherFree1Child: 123_078 } as const;
const AU_CITE = "DSS Rates list 1 July 2026 (FTB Part A)";
export function auFtbA(x: { under13: number; age13to19: number; familyIncome: number }) {
  const P = AU_FTBA_2026;
  const a = Math.max(0, Math.round(x.under13 || 0));
  const b = Math.max(0, Math.round(x.age13to19 || 0));
  const maxFn = a * P.maxUnder13 + b * P.max13to19;
  const baseFn = (a + b) * P.base;
  const maxYear = r2(maxFn * 26 + (a + b) * P.supplement);
  const baseYear = r2(baseFn * 26 + (a + b) * P.supplement);
  const inc = Math.max(0, x.familyIncome || 0);
  const zone: "max" | "taper" | "base-or-less" = inc <= P.lowerFree ? "max" : inc <= P.higherFree1Child ? "taper" : "base-or-less";
  const items: CItem[] = [
    { tone: "info", text: `Maximum rate: ${a} under 13 × $235.48 + ${b} aged 13–19 × $306.46 = $${r2(maxFn).toFixed(2)} a fortnight. Base rate: $75.60 per child a fortnight.`, cite: AU_CITE },
    zone === "max"
      ? { tone: "good", text: `Family income of $${inc.toLocaleString("en-AU")} is within the $69,131 income free area: maximum rate.`, cite: AU_CITE }
      : zone === "taper"
        ? { tone: "warn", text: `Family income of $${inc.toLocaleString("en-AU")} is over $69,131: the maximum rate is reduced, but not below the base rate. The exact reduction is not calculated here; use the Services Australia estimator.`, cite: AU_CITE }
        : { tone: "warn", text: `Family income of $${inc.toLocaleString("en-AU")} is over $123,078 (the higher free area for one child; it is higher with more children): the base rate is reduced and may reach zero. Not calculated here.`, cite: AU_CITE },
    { tone: "info", text: `Plus up to $970.90 per child as the end-of-year supplement after you lodge your tax return. Per year: about $${baseYear.toLocaleString("en-AU")} at the base rate to $${maxYear.toLocaleString("en-AU")} at the maximum.`, cite: AU_CITE },
  ];
  return { asOf: CHILD_BENEFIT_AS_OF, zone, maxFortnight: r2(maxFn), baseFortnight: r2(baseFn), maxYear, baseYear, items };
}

// ── France: allocations familiales au 1er avril 2026 ──
export const FR_AF_2026 = {
  // Montants du barème pour 2 à 5 enfants, puis par enfant en plus.
  byKids: { 2: [152.25, 76.13, 38.06], 3: [347.32, 173.66, 86.83], 4: [542.38, 271.19, 135.6], 5: [737.45, 368.72, 184.37] } as Record<number, readonly [number, number, number]>,
  extra: [195.07, 97.53, 48.77],
  ceilTwo: [79_980, 106_604], ceilStep: 6664, ageBonus: [76.13, 38.06, 19.04],
} as const;
const FR_CITE = "CAF, barème allocations familiales au 1er avril 2026";
export function frAllocationsFamiliales(x: { children: number; resources: number }) {
  const P = FR_AF_2026;
  const n = Math.max(0, Math.round(x.children || 0));
  const extraKids = Math.max(0, n - 2);
  const c1 = P.ceilTwo[0] + extraKids * P.ceilStep;
  const c2 = P.ceilTwo[1] + extraKids * P.ceilStep;
  const res = Math.max(0, x.resources || 0);
  const tier = res <= c1 ? 0 : res <= c2 ? 1 : 2;
  const month = n < 2 ? 0 : n <= 5 ? P.byKids[n][tier] : r2(P.byKids[5][tier] + (n - 5) * P.extra[tier]);
  const label = ["taux plein", "taux à 50 %", "taux à 25 %"][tier];
  const fmt = (v: number) => v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const items: CItem[] = n < 2
    ? [{ tone: "warn", text: "Les allocations familiales commencent à 2 enfants à charge. Avec un seul enfant, d’autres aides de la CAF peuvent exister.", cite: FR_CITE }]
    : [
      { tone: "info", text: `${n} enfants, ressources de ${res.toLocaleString("fr-FR")} € : ${label} (plafonds ${c1.toLocaleString("fr-FR")} € et ${c2.toLocaleString("fr-FR")} €). Montant : ${fmt(month)} € par mois.`, cite: FR_CITE },
      { tone: "info", text: `Une majoration pour âge s’ajoute pour certains enfants plus âgés (${fmt(P.ageBonus[tier])} € au ${label}). Elle n’est pas ajoutée ici.`, cite: FR_CITE },
      { tone: "info", text: "La CAF retient les ressources de l’année N-2. Le barème change chaque 1er avril.", cite: FR_CITE },
    ];
  return { asOf: CHILD_BENEFIT_AS_OF, tier, month, year: r2(month * 12), ceilings: [c1, c2] as const, items };
}

// ── Bundle D (2026-12-25, 세운 「전부 진행」): Spain, mainland China, Taiwan, Singapore ──
// - ES: Ministerio de Inclusión, «Qué es el CAPI»: complemento de ayuda para la infancia 2026, 115,00 € al mes por hijo
//   menor de 3 años, 80,50 € de 3 a 6, 57,50 € de 6 a 18; límite de ingresos mensuales «solo CAPI» por tipo de hogar.
// - CN: 国务院《育儿补贴制度实施方案》(gov.cn 2025-07): 从2025年1月1日起，3周岁以下婴幼儿每孩每年3600元，直至年满3周岁；
//   2025年1月1日前出生、不满3周岁的按月数折算.
// - TW: 行政院 少子女化對策 (115-03-31): 0-6歲（未滿）育兒津貼 第1胎每月5,000元，第2胎6,000元，第3胎（含）以上7,000元.
// - SG: LifeSG «SG Child Support Package»: from April 2027, Child Credits $2,000 a year at ages 1-16 and a $10,000 PSEA
//   top-up at 17; children born on or after 1 Apr 2027 get a $10,000 Baby Gift, $5,000 CDA First Step Grant and
//   dollar-for-dollar CDA co-matching up to $5,000. Baby Bonus children move over automatically in April 2027.

export const ES_CAPI_2026 = { under3: 115, age3to6: 80.5, age6to18: 57.5 } as const;
// «Solo CAPI» monthly household income ceilings (Ministerio de Inclusión), by adults and minors.
const ES_CAPI_LIMIT: Record<string, number> = { "1-1": 2861.04, "1-2": 3521.28, "1-3": 4181.52, "2-1": 3521.28, "2-2": 4181.52, "3-1": 4181.52 };
const ES_CITE = "Ministerio de Inclusión, Seguridad Social y Migraciones: qué es el CAPI (importes 2026)";
export function esCapi(x: { under3: number; age3to6: number; age6to18: number; adults: number; monthlyIncome: number }) {
  const k = [x.under3, x.age3to6, x.age6to18].map((v) => Math.max(0, Math.round(v || 0)));
  const minors = k[0] + k[1] + k[2];
  const adults = Math.max(1, Math.round(x.adults || 1));
  const limit = minors === 0 ? 0 : ES_CAPI_LIMIT[`${adults}-${Math.min(minors, 3)}`] ?? 4841.76;
  const month = k[0] * ES_CAPI_2026.under3 + k[1] * ES_CAPI_2026.age3to6 + k[2] * ES_CAPI_2026.age6to18;
  const ok = minors > 0 && Math.max(0, x.monthlyIncome || 0) <= limit;
  const items: CItem[] = [
    { tone: ok ? "good" : "warn", text: ok ? `Con estos datos, unos ${month.toLocaleString("es-ES", { minimumFractionDigits: 2 })} € al mes (${(month * 12).toLocaleString("es-ES", { maximumFractionDigits: 0 })} € al año).` : minors === 0 ? "El complemento es por hijos menores de 18 años." : `Los ingresos del hogar superan el límite de ${limit.toLocaleString("es-ES")} € al mes para este tipo de hogar.`, cite: ES_CITE },
    { tone: "info", text: "Importes 2026 por hijo: 115 € (menor de 3 años), 80,50 € (de 3 a 6) y 57,50 € (de 6 a 18).", cite: ES_CITE },
    { tone: "warn", text: "También cuenta el patrimonio neto del hogar (sin la vivienda habitual), que aquí no se comprueba.", cite: ES_CITE },
  ];
  return { asOf: CHILD_BENEFIT_AS_OF, month: ok ? month : 0, year: ok ? month * 12 : 0, limit, items };
}

export const CN_CHILDCARE_SUBSIDY = 3600;
const CN_CITE = "国务院《育儿补贴制度实施方案》（中国政府网，2025年7月）";
/** Mainland China national childcare subsidy. `birth` = child's birth date (YYYY-MM-DD). Returns the yearly amounts. */
export function cnChildcareSubsidy(x: { birth: string }) {
  const [y, m] = x.birth.split("-").map(Number);
  const start = Math.max(y * 12 + m - 1, 2025 * 12); // months counted from Jan 2025
  const end = (y + 3) * 12 + m - 1; // until the 3rd birthday month
  const months = Math.max(0, end - start);
  const total = Math.round((months / 12) * CN_CHILDCARE_SUBSIDY);
  const items: CItem[] = [
    { tone: months > 0 ? "good" : "warn", text: months > 0 ? `可领 ${months} 个月，合计约 ${total.toLocaleString("zh-CN")} 元（每年 3,600 元，按月折算）。` : "孩子在2025年1月1日已满3周岁，或出生日期有误，不在补贴范围内。", cite: CN_CITE },
    { tone: "info", text: "一孩、二孩、三孩都一样，每孩每年3,600元，直至年满3周岁；2025年1月1日前出生、不满3周岁的按月数折算。", cite: CN_CITE },
    { tone: "info", text: "具体申领时间和渠道以当地公布为准。", cite: CN_CITE },
  ];
  return { asOf: CHILD_BENEFIT_AS_OF, months, total, items };
}

export const TW_CHILD_ALLOWANCE = [5000, 6000, 7000] as const;
const TW_CITE = "行政院 少子女化對策（115年3月31日）";
/** Taiwan 0-6 childcare allowance. `order` = birth order of each child under 6 (1, 2, 3+). */
export function twChildAllowance(x: { orders: number[] }) {
  const per = x.orders.map((o) => TW_CHILD_ALLOWANCE[Math.min(3, Math.max(1, Math.round(o))) - 1]);
  const month = per.reduce((s, v) => s + v, 0);
  const items: CItem[] = [
    { tone: month > 0 ? "good" : "info", text: month > 0 ? `每月約 ${month.toLocaleString("zh-TW")} 元，一年 ${(month * 12).toLocaleString("zh-TW")} 元。` : "請輸入未滿6歲的孩子。", cite: TW_CITE },
    { tone: "info", text: "未滿6歲：第1胎每月5,000元，第2胎6,000元，第3胎（含）以上7,000元；5-6歲就讀私立幼兒園或在家照顧，就學補助比照育兒津貼。", cite: TW_CITE },
    { tone: "warn", text: "申請條件（未領其他托育補助等）請向戶籍地公所確認，這裡不檢查資格。", cite: TW_CITE },
  ];
  return { asOf: CHILD_BENEFIT_AS_OF, month, year: month * 12, items };
}

const SG_CITE = "LifeSG, SG Child Support Package";
/** Singapore SG Child Support Package (from April 2027). `birth` = child's birth date. Returns cash a parent receives. */
export function sgChildSupport(x: { birth: string }) {
  const b = x.birth;
  const [y] = b.split("-").map(Number);
  const items: CItem[] = [];
  const newBorn = b >= "2027-04-01";
  // Child Credits are paid for ages 1 to 16, first payout April 2027: count birthdays from max(age 1, 2027) to age 16.
  const firstYear = Math.max(y + 1, 2027), lastYear = y + 16;
  const credits = b >= "2010-01-01" ? Math.max(0, lastYear - firstYear + 1) * 2000 : 0;
  const psea = b >= "2009-01-01" ? 10_000 : 0;
  const babyGift = newBorn ? 10_000 : 0;
  const topUp = !newBorn && b >= "2023-02-14";
  const fsg = newBorn ? 5000 : 0;
  const coMatch = b >= "2015-01-01" ? 5000 : 0;
  if (babyGift) items.push({ tone: "good", text: "Baby Gift: $10,000 cash in 2 parts within 12 months of birth.", cite: SG_CITE });
  if (topUp) items.push({ tone: "info", text: "Born from 14 Feb 2023 to 31 Mar 2027: the Baby Gift is topped up to $10,000 if eligible; how much depends on the Baby Bonus Cash Gift already received, so it is not added here.", cite: SG_CITE });
  if (credits) items.push({ tone: "good", text: `Child Credits: $2,000 a year from ${firstYear} to ${lastYear} (ages 1 to 16), about $${credits.toLocaleString("en-SG")} in all.`, cite: SG_CITE });
  if (psea) items.push({ tone: "info", text: "PSEA top-up: $10,000 in June of the year the child turns 17, for education.", cite: SG_CITE });
  if (fsg) items.push({ tone: "info", text: "CDA First Step Grant: $5,000 once the Child Development Account is opened.", cite: SG_CITE });
  if (coMatch) items.push({ tone: "info", text: "CDA co-matching: the government matches your savings dollar for dollar up to $5,000 (existing caps usable until 30 September 2027).", cite: SG_CITE });
  if (!psea) items.push({ tone: "warn", text: "Children born before 2009 are not covered.", cite: SG_CITE });
  items.push({ tone: "warn", text: "Singapore citizen children only. Payouts go to the bank account linked to the child's PayNow ID.", cite: SG_CITE });
  return { asOf: CHILD_BENEFIT_AS_OF, babyGift, credits, psea, fsg, coMatch, cash: babyGift + credits, items };
}
