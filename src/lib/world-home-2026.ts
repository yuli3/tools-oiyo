// Home loans and home sale/purchase tax, bundle B (2026-12-25, 세운 「전부 진행」 승인).
// General information only. Sources read 2026-12-25:
// - UK: Bank of England PRA PS19/26 (14 Oct 2026, in force 28 Oct 2026): high LTI = loan ≥ 4.5 × income; aggregate flow limit 15 %.
// - DE: § 489 Abs. 1 BGB: Kündigung nach Ende der Sollzinsbindung mit 1 Monat Frist; in jedem Fall nach 10 Jahren
//   ab vollständigem Empfang mit 6 Monaten Frist.
// - FR: HCSF, mesure relative à l'octroi de crédits immobiliers: taux d'effort ≤ 35 %, durée ≤ 25 ans (+2 ans de différé),
//   20 % de la production trimestrielle peut déroger.
// - ES: Ley 5/2019 art. 23: compensación por reembolso anticipado — variable: 0,15 % (5 primeros años) o 0,25 % (3 primeros);
//   fijo: 2 % (10 primeros años), 1,5 % después.
// - TW: 行政院 115-07-16 青年安心成家購屋優惠貸款（115/8/1–118/7/31）: 一般1,000萬、新婚2年內1,200萬、有未成年子女1,500萬, 成數8成,
//   40年, 寬限期5年, 前3年優惠利率1.775%, 申請時未滿50歲且年齡＋貸款年限≤80, 本人年所得≤200萬.
// - AU: APRA (Nov 2026 update): serviceability buffer 3 percentage points; up to 20 % of new loans may have DTI ≥ 6.
// - US: IRS Topic 701: exclude up to $250,000 ($500,000 joint) of gain on a main home owned and used 2 of the last 5 years,
//   not if another home's gain was excluded in the 2 years before.
// - CA (Ontario): ontario.ca Land transfer tax: 0.5 % to $55,000, 1 % to $250,000, 1.5 % to $400,000, 2 % over $400,000,
//   2.5 % over $2,000,000 for land with one or two single-family residences; first-time buyer refund up to $4,000, apply within 18 months.

export const HOME_AS_OF = "2026-12-25";
export type Tone = "warn" | "info" | "good";
export type HItem = { tone: Tone; text: string; cite: string };
const r2 = (n: number) => Math.round(n * 100) / 100;
const z = (n: unknown) => (Number.isFinite(Number(n)) ? Math.max(0, Number(n)) : 0);

/** Level monthly payment (annuity). graceYears = interest-only months first, then repaid over the rest. */
export function annuity(principal: number, ratePct: number, years: number, graceYears = 0) {
  const p = z(principal), i = z(ratePct) / 100 / 12, n = Math.max(1, Math.round(z(years) * 12)), g = Math.min(n - 1, Math.round(z(graceYears) * 12));
  const m = n - g;
  const pay = i === 0 ? p / m : (p * i) / (1 - Math.pow(1 + i, -m));
  const interestOnly = p * i;
  const total = interestOnly * g + pay * m;
  return { monthly: r2(pay), interestOnly: r2(interestOnly), months: n, graceMonths: g, totalPaid: r2(total), totalInterest: r2(total - p) };
}

// UK
const UK_CITE = "Bank of England PRA, PS19/26 High loan to income lending (in force 28 Oct 2026)";
export function ukMortgage(x: { loan: number; income: number; ratePct: number; years: number }) {
  const a = annuity(x.loan, x.ratePct, x.years);
  const lti = z(x.income) > 0 ? r2(z(x.loan) / z(x.income)) : 0;
  const items: HItem[] = [
    { tone: lti >= 4.5 ? "warn" : "good", text: lti >= 4.5 ? `Loan to income ${lti}×: at or over 4.5×, so it counts as high LTI. Lenders as a whole may make only 15% of new mortgages like this, so fewer will offer it.` : `Loan to income ${lti}×: under the 4.5× high-LTI line.`, cite: UK_CITE },
    { tone: "info", text: "From 28 October 2026 the 15% applies to the market as a whole, not to each lender, so some lenders can do more high-LTI loans than before.", cite: UK_CITE },
    { tone: "info", text: "Lenders also test affordability with their own stressed rates; this tool does not.", cite: UK_CITE },
  ];
  return { asOf: HOME_AS_OF, ...a, lti, items };
}

// DE
const DE_CITE = "§ 489 Abs. 1 BGB (gesetze-im-internet.de)";
export function deMortgage(x: { loan: number; ratePct: number; years: number; fixedYears: number }) {
  const a = annuity(x.loan, x.ratePct, x.years);
  const fixed = Math.round(z(x.fixedYears));
  const items: HItem[] = [
    { tone: "info", text: `Sollzinsbindung ${fixed} Jahre: Endet sie vor der vollen Rückzahlung, können Sie mit einem Monat Frist zum Ende der Bindung kündigen.`, cite: DE_CITE },
    fixed > 10 ? { tone: "good", text: "Bei mehr als 10 Jahren Zinsbindung: Nach 10 Jahren ab vollständiger Auszahlung können Sie mit 6 Monaten Frist kündigen, ohne Vorfälligkeitsentschädigung.", cite: DE_CITE } : { tone: "info", text: "Unabhängig davon gilt: 10 Jahre nach vollständiger Auszahlung ist eine Kündigung mit 6 Monaten Frist immer möglich.", cite: DE_CITE },
    { tone: "info", text: "Wer vorher aus einem festen Zins aussteigt, zahlt meist eine Vorfälligkeitsentschädigung; die Bank berechnet sie.", cite: DE_CITE },
  ];
  return { asOf: HOME_AS_OF, ...a, items };
}

// FR
const FR_CITE = "HCSF, mesure relative à l'octroi de crédits immobiliers";
export function frMortgage(x: { loan: number; ratePct: number; years: number; netIncome: number; otherLoans?: number; insurance?: number }) {
  const a = annuity(x.loan, x.ratePct, x.years);
  const charge = a.monthly + z(x.insurance) + z(x.otherLoans);
  const effort = z(x.netIncome) > 0 ? r2((charge / z(x.netIncome)) * 100) : 0;
  const tooLong = z(x.years) > 25;
  const items: HItem[] = [
    { tone: effort > 35 ? "warn" : "good", text: `Taux d'effort : ${effort.toLocaleString("fr-FR")} % (mensualité, assurance et autres crédits ÷ revenus nets). Plafond : 35 %.`, cite: FR_CITE },
    { tone: tooLong ? "warn" : "info", text: tooLong ? "Durée au-delà de 25 ans : hors norme (27 ans possibles seulement avec un différé, par exemple en VEFA)." : "Durée maximale : 25 ans, plus 2 ans de différé quand l'entrée dans le logement est décalée.", cite: FR_CITE },
    { tone: "info", text: "Les banques peuvent déroger pour 20 % de leurs nouveaux prêts chaque trimestre, surtout pour la résidence principale et les primo-accédants.", cite: FR_CITE },
  ];
  return { asOf: HOME_AS_OF, ...a, effort, maxMonthly: r2(z(x.netIncome) * 0.35 - z(x.insurance) - z(x.otherLoans)), items };
}

// ES
const ES_CITE = "Ley 5/2019, art. 23 (BOE)";
export function esMortgage(x: { loan: number; ratePct: number; years: number; fixed: boolean; repayYear: number; repayAmount: number; variableOption?: "3" | "5" }) {
  const a = annuity(x.loan, x.ratePct, x.years);
  const y = Math.max(1, Math.round(z(x.repayYear) || 1));
  const opt = x.variableOption === "3" ? "3" : "5";
  const capPct = x.fixed ? (y <= 10 ? 2 : 1.5) : opt === "3" ? (y <= 3 ? 0.25 : 0) : (y <= 5 ? 0.15 : 0);
  const fee = r2((z(x.repayAmount) * capPct) / 100);
  const items: HItem[] = [
    { tone: capPct === 0 ? "good" : "info", text: capPct === 0 ? `Amortizar en el año ${y} de un préstamo variable: sin compensación.` : `Compensación máxima ${capPct.toLocaleString("es-ES")} % del capital amortizado: ${fee.toLocaleString("es-ES")} €. Nunca más que la pérdida real del banco.`, cite: ES_CITE },
    { tone: "info", text: x.fixed ? "Tipo fijo: hasta el 2 % en los 10 primeros años y el 1,5 % después." : "Tipo variable: el contrato elige 0,15 % en los 5 primeros años o 0,25 % en los 3 primeros; después, nada.", cite: ES_CITE },
  ];
  return { asOf: HOME_AS_OF, ...a, capPct, fee, items };
}

// TW
export const TW_YOUTH = { start: "2026-08-01", end: "2029-07-31", caps: { general: 10_000_000, newlywed: 12_000_000, minorChild: 15_000_000 }, ltv: 0.8, years: 40, grace: 5, rate: 1.775 } as const;
const TW_CITE = "行政院 115-07-16「青年安心成家購屋優惠貸款」（115年8月1日至118年7月31日）";
export function twYouthLoan(x: { price: number; household?: "general" | "newlywed" | "minorChild"; age: number; years?: number; graceYears?: number; income: number }) {
  const cap = TW_YOUTH.caps[x.household ?? "general"] ?? TW_YOUTH.caps.general;
  const years = Math.min(TW_YOUTH.years, Math.round(z(x.years) || TW_YOUTH.years));
  const grace = Math.min(TW_YOUTH.grace, Math.round(z(x.graceYears)));
  const loan = Math.min(cap, Math.floor(z(x.price) * TW_YOUTH.ltv));
  const a = annuity(loan, TW_YOUTH.rate, years, grace);
  const ageOk = z(x.age) < 50 && z(x.age) + years <= 80;
  const incomeOk = z(x.income) <= 2_000_000;
  const items: HItem[] = [
    { tone: "info", text: `可貸上限：房價8成與${(cap / 10_000).toLocaleString("zh-TW")}萬元取低，約${(loan / 10_000).toLocaleString("zh-TW")}萬元。`, cite: TW_CITE },
    { tone: ageOk ? "good" : "warn", text: ageOk ? `年齡${x.age}歲加貸款${years}年未超過80，符合年齡條件。` : "須申請時未滿50歲，且年齡加貸款年限不超過80。", cite: TW_CITE },
    { tone: incomeOk ? "good" : "warn", text: incomeOk ? "本人年所得未超過200萬元。" : "本人年所得超過200萬元，不符資格。", cite: TW_CITE },
    { tone: "info", text: `前3年優惠利率1.775%（銀行減0.125%、政府補貼0.375%），之後補貼每年減少，第6年後回到原利率。寬限期最長5年、貸款最長40年。`, cite: TW_CITE },
    { tone: "warn", text: "各地區房價上限、自住承諾與一人一戶等條件請向承辦銀行確認。", cite: TW_CITE },
  ];
  return { asOf: HOME_AS_OF, loan, cap, eligible: ageOk && incomeOk, ...a, items };
}

// AU
const AU_CITE = "APRA, update on macroprudential settings (November 2026)";
export function auMortgage(x: { loan: number; ratePct: number; years: number; income: number; otherDebt?: number }) {
  const a = annuity(x.loan, x.ratePct, x.years);
  const b = annuity(x.loan, z(x.ratePct) + 3, x.years);
  const dti = z(x.income) > 0 ? r2((z(x.loan) + z(x.otherDebt)) / z(x.income)) : 0;
  const items: HItem[] = [
    { tone: "info", text: `Banks check you could pay at ${r2(z(x.ratePct) + 3)}% (your rate + 3 points): $${b.monthly.toLocaleString("en-AU")} a month instead of $${a.monthly.toLocaleString("en-AU")}.`, cite: AU_CITE },
    { tone: dti >= 6 ? "warn" : "good", text: dti >= 6 ? `Debt to income ${dti}×: 6 or more. Banks may write only 20% of new loans at this level, so approval can be harder.` : `Debt to income ${dti}×: under 6.`, cite: AU_CITE },
  ];
  return { asOf: HOME_AS_OF, ...a, bufferMonthly: b.monthly, dti, items };
}

// US home sale exclusion
const US_CITE = "IRS Topic no. 701, Sale of your home";
export function usHomeSaleExclusion(x: { price: number; sellingCosts?: number; basis: number; joint?: boolean; owned2of5: boolean; used2of5: boolean; excludedInLast2Years?: boolean }) {
  const gain = Math.max(0, z(x.price) - z(x.sellingCosts) - z(x.basis));
  const ok = x.owned2of5 && x.used2of5 && !x.excludedInLast2Years;
  const cap = x.joint ? 500_000 : 250_000;
  const excluded = ok ? Math.min(gain, cap) : 0;
  const taxable = gain - excluded;
  const items: HItem[] = [
    { tone: "info", text: `Gain: $${gain.toLocaleString("en-US")} (price minus selling costs minus your basis).`, cite: US_CITE },
    ok ? { tone: "good", text: `You meet the 2-out-of-5-years ownership and use tests: up to $${cap.toLocaleString("en-US")} is excluded.`, cite: US_CITE } : { tone: "warn", text: "Ownership or use under 24 months in the last 5 years, or an exclusion in the last 2 years: no full exclusion. A partial exclusion may apply for work, health or unforeseen events (Publication 523); not calculated.", cite: US_CITE },
    taxable > 0 ? { tone: "warn", text: `$${taxable.toLocaleString("en-US")} stays taxable and is reported on Form 8949 and Schedule D.`, cite: US_CITE } : { tone: "info", text: "If you get Form 1099-S you still report the sale, even when all the gain is excluded.", cite: US_CITE },
  ];
  return { asOf: HOME_AS_OF, gain, excluded, taxable, items };
}

// Ontario land transfer tax
export const ON_LTT = [[55_000, 0.005], [250_000, 0.01], [400_000, 0.015], [2_000_000, 0.02], [Infinity, 0.025]] as const;
const ON_CITE = "Ontario.ca, Land transfer tax (calculating; refunds for first-time homebuyers)";
export function onLandTransferTax(x: { price: number; singleFamily?: boolean; firstTimeBuyer?: boolean }) {
  const p = z(x.price);
  const sfr = x.singleFamily !== false;
  let tax = 0, prev = 0;
  for (const [top, rate] of ON_LTT) {
    const r = top === Infinity && !sfr ? 0.02 : rate;
    if (p > prev) tax += (Math.min(p, top) - prev) * r;
    prev = top;
  }
  tax = r2(tax);
  const refund = x.firstTimeBuyer ? Math.min(4000, tax) : 0;
  const items: HItem[] = [
    { tone: "info", text: `0.5% to $55,000, 1% to $250,000, 1.5% to $400,000, 2% above${sfr ? ", and 2.5% above $2,000,000 for one or two single-family homes" : ""}: $${tax.toLocaleString("en-CA")}.`, cite: ON_CITE },
    x.firstTimeBuyer ? { tone: "good", text: `First-time homebuyer refund up to $4,000: $${refund.toLocaleString("en-CA")}. Claim it within 18 months of registration.`, cite: ON_CITE } : { tone: "info", text: "First-time homebuyers can get up to $4,000 back.", cite: ON_CITE },
    { tone: "warn", text: "Toronto charges its own municipal land transfer tax on top; not calculated.", cite: ON_CITE },
  ];
  return { asOf: HOME_AS_OF, tax, refund, net: r2(tax - refund), items };
}
