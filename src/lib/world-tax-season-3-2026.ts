// Filing-season depth for the US, UK and Japan (2026-12-29, 나라별 도구 깊이 ②).
// General information and estimates only: not tax advice, no return preparation.
// Sources read 2026-12-29:
// - US EITC tax year 2026: Rev. Proc. 2025-32 §4.06 (earned income amount, maximum credit, phaseout amounts) and
//   §4.06(2) investment income limit $12,200; credit and phaseout percentages from 26 U.S.C. §32(b)(1)
//   (34/40/45/7.65 % and 15.98/21.06/21.06/7.65 %); they reproduce the IRS maximum credits exactly.
//   The IRS EIC Table works in $50 income steps, so the table amount can differ by a few dollars.
// - US deductions for tax years 2025-2028 (Schedule 1-A): qualified tips 26 U.S.C. §224 ($25,000, minus $100 for each
//   $1,000 of modified AGI over $150,000 / $300,000 joint); qualified overtime §225 ($12,500 / $25,000 joint, same
//   reduction); seniors §151(d)(5)(C) ($6,000 per person 65+, minus 6 % of modified AGI over $75,000 / $150,000 joint).
//   Married people must file jointly; a valid SSN is required (irs.gov "Working Families Tax Cuts" deductions page).
// - UK: Budget 2025 OOTLAR Annex A: personal allowance £12,570, basic band £37,700, higher to £125,140; dividend
//   allowance £500, dividend rates 8.75/33.75/39.35 % (2025-26) and 10.75/35.75/39.35 % (2026-27); CGT annual exempt
//   amount £3,000, rates 18/24 %. Payments on account: gov.uk "Understand your Self Assessment tax bill".
// - JP: 国税庁 タックスアンサー No.1900（給与所得者で確定申告が必要な人、所法121）、No.1600（公的年金等の確定申告不要制度）。

export const TAX_SEASON_3_AS_OF = "2026-12-29";
export type Tone = "warn" | "info" | "good";
export type S3Item = { tone: Tone; text: string; cite: string };
const pos = (n: unknown) => Math.max(0, Number(n) || 0);
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const gbp = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;

// ── US: Earned Income Tax Credit, tax year 2026 ──
/** [earned income amount, max credit, credit rate, phaseout rate, threshold other, threshold MFJ] by qualifying children 0..3+. */
export const US_EITC_2026 = [
  { earned: 8_680, max: 664, rate: 0.0765, phase: 0.0765, start: 10_860, startJoint: 18_140, end: 19_540, endJoint: 26_820 },
  { earned: 13_020, max: 4_427, rate: 0.34, phase: 0.1598, start: 23_890, startJoint: 31_160, end: 51_593, endJoint: 58_863 },
  { earned: 18_290, max: 7_316, rate: 0.40, phase: 0.2106, start: 23_890, startJoint: 31_160, end: 58_629, endJoint: 65_899 },
  { earned: 18_290, max: 8_231, rate: 0.45, phase: 0.2106, start: 23_890, startJoint: 31_160, end: 62_974, endJoint: 70_244 },
] as const;
export const US_EITC_INVESTMENT_LIMIT_2026 = 12_200;
const EITC_CITE = "Rev. Proc. 2025-32 §4.06; 26 U.S.C. §32";

export function usEitc(x: { children: number; earnedIncome: number; agi?: number; joint: boolean; investmentIncome?: number; age?: number }) {
  const kids = Math.min(3, Math.max(0, Math.round(Number(x.children) || 0)));
  const P = US_EITC_2026[kids];
  const earned = pos(x.earnedIncome), agi = x.agi == null ? earned : pos(x.agi), inv = pos(x.investmentIncome);
  const start = x.joint ? P.startJoint : P.start, end = x.joint ? P.endJoint : P.end;
  const items: S3Item[] = [];
  let reason: string | null = null;
  if (inv > US_EITC_INVESTMENT_LIMIT_2026) reason = `Investment income ${usd(inv)} is over ${usd(US_EITC_INVESTMENT_LIMIT_2026)}, so no credit is allowed.`;
  else if (kids === 0 && x.age != null && (x.age < 25 || x.age > 64)) reason = "Without a qualifying child you must be at least 25 and under 65 at the end of the year.";
  else if (earned <= 0) reason = "You need earned income (wages or self-employment) to get the credit.";
  const phaseIn = Math.min(P.max, earned * P.rate);
  const phaseBase = Math.max(earned, agi);
  const credit = reason ? 0 : Math.max(0, Math.round(phaseIn - Math.max(0, phaseBase - start) * P.phase));
  if (reason) items.push({ tone: "warn", text: reason, cite: EITC_CITE });
  items.push(
    { tone: "info", text: `${kids === 3 ? "3 or more" : kids} qualifying child${kids === 1 ? "" : "ren"}: ${(P.rate * 100).toFixed(P.rate < 0.1 ? 2 : 0)}% of earned income up to ${usd(P.earned)}, so at most ${usd(P.max)}.`, cite: EITC_CITE },
    { tone: phaseBase > start ? "warn" : "good", text: phaseBase > start
      ? `The larger of earned income and AGI (${usd(phaseBase)}) is over ${usd(start)}: the credit drops by ${(P.phase * 100).toFixed(2)}% of the excess and reaches zero at ${usd(end)}.`
      : `Income is not over the ${usd(start)} phaseout threshold${x.joint ? " for married filing jointly" : ""}.`, cite: EITC_CITE },
    { tone: "info", text: `Investment income must be ${usd(US_EITC_INVESTMENT_LIMIT_2026)} or less. You, your spouse and each qualifying child need a valid SSN. Married filing separately qualifies only in limited cases.`, cite: "Rev. Proc. 2025-32 §4.06(2); IRS Publication 596 (2026)" },
    { tone: "info", text: "The IRS EIC Table works in $50 income steps, so the amount on your return can differ from this estimate by a few dollars. Refunds with the EITC are not issued before mid-February.", cite: "IRS Publication 596 (2026)" },
  );
  return { asOf: TAX_SEASON_3_AS_OF, taxYear: 2026, children: kids, credit, maxCredit: P.max, phaseoutStart: start, phaseoutEnd: end, eligible: !reason && credit > 0, items };
}

// ── US: tips, overtime and senior deductions (Schedule 1-A), tax years 2025-2028 ──
export const US_1A = { tips: 25_000, overtime: 12_500, overtimeJoint: 25_000, phaseStart: 150_000, phaseStartJoint: 300_000, perStep: 100, step: 1_000, senior: 6_000, seniorStart: 75_000, seniorStartJoint: 150_000, seniorRate: 0.06 } as const;

export function usNewDeductions(x: { magi: number; joint: boolean; tips?: number; overtimePremium?: number; seniors?: number; marriedSeparate?: boolean; taxYear?: number }) {
  const magi = pos(x.magi), joint = !!x.joint;
  const ty = Math.round(Number(x.taxYear) || 2026);
  const inRange = ty >= 2025 && ty <= 2028;
  const items: S3Item[] = [];
  if (x.marriedSeparate) {
    items.push({ tone: "warn", text: "Married people must file a joint return to claim these deductions.", cite: "26 U.S.C. §224(f), §225, §151(d)(5)(C)(v)" });
    return { asOf: TAX_SEASON_3_AS_OF, taxYear: ty, tips: 0, overtime: 0, senior: 0, total: 0, items };
  }
  if (!inRange) {
    items.push({ tone: "warn", text: "These deductions apply only to tax years 2025 to 2028.", cite: "26 U.S.C. §224(h), §225(g)" });
    return { asOf: TAX_SEASON_3_AS_OF, taxYear: ty, tips: 0, overtime: 0, senior: 0, total: 0, items };
  }
  const start = joint ? US_1A.phaseStartJoint : US_1A.phaseStart;
  // §224(b)(2): $100 for each $1,000 over the threshold (whole $1,000 steps; the statute does not add "or fraction").
  const cut = Math.floor(Math.max(0, magi - start) / US_1A.step) * US_1A.perStep;
  const tipsIn = pos(x.tips), otIn = pos(x.overtimePremium);
  const tips = Math.max(0, Math.min(tipsIn, US_1A.tips) - cut);
  const otCap = joint ? US_1A.overtimeJoint : US_1A.overtime;
  const overtime = Math.max(0, Math.min(otIn, otCap) - cut);
  const seniors = Math.min(joint ? 2 : 1, Math.max(0, Math.round(Number(x.seniors) || 0)));
  const sStart = joint ? US_1A.seniorStartJoint : US_1A.seniorStart;
  const senior = Math.round(Math.max(0, seniors * US_1A.senior - Math.max(0, magi - sStart) * US_1A.seniorRate));
  if (tipsIn > 0) items.push({ tone: tips > 0 ? "good" : "warn", text: `Qualified tips: ${usd(Math.min(tipsIn, US_1A.tips))} (cap $25,000)${cut ? ` minus ${usd(cut)} for income over ${usd(start)}` : ""} = ${usd(tips)}. Cash, card and shared tips in an occupation that customarily received tips count; service charges do not.`, cite: "26 U.S.C. §224" });
  if (otIn > 0) items.push({ tone: overtime > 0 ? "good" : "warn", text: `Qualified overtime: only the premium part (the "half" of time-and-a-half required by the FLSA). ${usd(Math.min(otIn, otCap))} (cap ${usd(otCap)})${cut ? ` minus ${usd(cut)}` : ""} = ${usd(overtime)}.`, cite: "26 U.S.C. §225" });
  if (seniors > 0) items.push({ tone: senior > 0 ? "good" : "warn", text: `Senior deduction: $6,000 × ${seniors}${magi > sStart ? ` minus 6% of ${usd(magi - sStart)} over ${usd(sStart)}` : ""} = ${usd(senior)}. It is on top of the regular extra standard deduction for age 65.`, cite: "26 U.S.C. §151(d)(5)(C)" });
  items.push({ tone: "info", text: "You can take these whether or not you itemize. They reduce taxable income (Form 1040 line 13b), not AGI, and need a valid SSN. Self-employed people in a specified service business cannot take the tips deduction.", cite: "irs.gov Schedule 1-A; Working Families Tax Cuts deductions" });
  return { asOf: TAX_SEASON_3_AS_OF, taxYear: ty, tips, overtime, senior, total: tips + overtime + senior, reduction: cut, items };
}

// ── UK: dividend tax and capital gains tax (Self Assessment) ──
export type UkYear = "2025-26" | "2026-27";
export const UK_DIV_CGT: Record<UkYear, { pa: number; basic: number; additionalFrom: number; divAllowance: number; div: [number, number, number]; aea: number; cgt: [number, number] }> = {
  "2025-26": { pa: 12_570, basic: 37_700, additionalFrom: 125_140, divAllowance: 500, div: [0.0875, 0.3375, 0.3935], aea: 3_000, cgt: [0.18, 0.24] },
  "2026-27": { pa: 12_570, basic: 37_700, additionalFrom: 125_140, divAllowance: 500, div: [0.1075, 0.3575, 0.3935], aea: 3_000, cgt: [0.18, 0.24] },
};
const UK_CITE = "GOV.UK Budget 2025 OOTLAR Annex A: rates and allowances";

export function ukDividendCgt(x: { year?: UkYear; otherIncome: number; dividends?: number; gains?: number; bandExtension?: number; lastYearTax?: number; deductedAtSourcePct?: number }) {
  const year: UkYear = x.year === "2026-27" ? "2026-27" : "2025-26";
  const R = UK_DIV_CGT[year];
  const other = pos(x.otherIncome), div = pos(x.dividends), gains = pos(x.gains);
  const ani = other + div;
  const pa = Math.max(0, R.pa - Math.max(0, ani - 100_000) / 2);
  const basicTop = R.basic + pos(x.bandExtension);
  const higherTop = R.additionalFrom - pa + pos(x.bandExtension); // additional rate starts at £125,140 of income
  const nTax = Math.max(0, other - pa);
  const dTax = Math.max(0, div - Math.max(0, pa - other));
  // Dividends sit on top of other income; the £500 allowance is taxed at 0 % but still uses up the band.
  const slices = (from: number, amount: number) => {
    const to = from + amount;
    const b = Math.max(0, Math.min(to, basicTop) - from);
    const h = Math.max(0, Math.min(to, higherTop) - Math.max(from, basicTop));
    return { b, h, a: Math.max(0, amount - b - h) };
  };
  const allowanceUsed = Math.min(dTax, R.divAllowance);
  const taxedDiv = slices(nTax + allowanceUsed, dTax - allowanceUsed);
  const dividendTax = Math.round(taxedDiv.b * R.div[0] + taxedDiv.h * R.div[1] + taxedDiv.a * R.div[2]);
  const taxableGains = Math.max(0, gains - R.aea);
  const roomInBasic = Math.max(0, basicTop - (nTax + dTax));
  const gBasic = Math.min(taxableGains, roomInBasic);
  const cgt = Math.round(gBasic * R.cgt[0] + (taxableGains - gBasic) * R.cgt[1]);
  const pct = (n: number) => `${(n * 100).toFixed(2).replace(/\.00$/, "")}%`;
  const items: S3Item[] = [
    { tone: "info", text: `${year}: Personal Allowance ${gbp(pa)}${pa < R.pa ? " (reduced by £1 for every £2 of income over £100,000)" : ""}, basic rate band ${gbp(basicTop)}. Dividends are taxed after your other income.`, cite: UK_CITE },
    { tone: dividendTax ? "warn" : "good", text: `Dividends: first ${gbp(R.divAllowance)} at 0%, then ${pct(R.div[0])} in the basic band, ${pct(R.div[1])} higher, ${pct(R.div[2])} additional. Tax ${gbp(dividendTax)}.`, cite: UK_CITE },
    { tone: cgt ? "warn" : "good", text: `Capital gains: ${gbp(R.aea)} annual exempt amount, then ${pct(R.cgt[0])} within the unused basic band (${gbp(roomInBasic)}) and ${pct(R.cgt[1])} above. Tax ${gbp(cgt)}. Residential property gains need a separate return within 60 days of completion.`, cite: "GOV.UK Capital Gains Tax rates and allowances" },
  ];
  if (year === "2026-27") items.push({ tone: "info", text: "Dividend ordinary and upper rates rise by 2 points from 6 April 2026 (10.75% and 35.75%).", cite: UK_CITE });
  const last = x.lastYearTax == null ? null : pos(x.lastYearTax);
  let poa: number | null = null;
  if (last != null) {
    const exempt = last < 1_000 || pos(x.deductedAtSourcePct) > 80;
    poa = exempt ? 0 : Math.round(last / 2);
    items.push({ tone: "info", text: exempt
      ? "No payments on account: last year's Self Assessment bill was under £1,000 or more than 80% of your tax was taken at source."
      : `Payments on account: ${gbp(poa)} by 31 January and again by 31 July (each half of last year's bill, including Class 4 NI). Capital gains tax is not included in payments on account; it is paid with the balancing payment.`, cite: "GOV.UK Understand your Self Assessment tax bill: payments on account" });
  }
  items.push({ tone: "info", text: "Income tax on salary, pensions or trading profit is not included here. Scottish taxpayers use these UK rates for dividends and gains.", cite: "Not modelled" });
  return { asOf: TAX_SEASON_3_AS_OF, year, personalAllowance: pa, dividendTax, taxableGains, cgt, total: dividendTax + cgt, paymentOnAccount: poa, items };
}

// ── Japan: 確定申告が必要かの判定（給与所得者・公的年金等） ──
export function jpFilingRequired(x: { salary?: number; employers?: number; otherIncome?: number; unadjustedSalary?: number; pension?: number; foreignPension?: boolean; familyCompanyOfficerPayments?: boolean; noWithholdingPayer?: boolean; deductionsExceptSmall?: number }) {
  const salary = pos(x.salary), other = pos(x.otherIncome), pension = pos(x.pension);
  const employers = Math.max(0, Math.round(Number(x.employers) || (salary > 0 ? 1 : 0)));
  const reasons: S3Item[] = [];
  const C1900 = "国税庁 タックスアンサー No.1900（所得税法第121条）";
  if (salary > 0) {
    if (salary > 20_000_000) reasons.push({ tone: "warn", text: "給与の年間収入金額が2,000万円を超えています。年末調整されないため確定申告が必要です。", cite: C1900 });
    if (employers <= 1 && other > 200_000) reasons.push({ tone: "warn", text: `給与・退職所得以外の所得が${other.toLocaleString("ja-JP")}円で20万円を超えています（副業・FX・雑所得など。収入ではなく経費を引いた所得で判定）。`, cite: C1900 });
    if (employers >= 2) {
      const sub = pos(x.unadjustedSalary);
      const small = salary - pos(x.deductionsExceptSmall) <= 1_500_000 && other <= 200_000;
      if (sub + other > 200_000 && !small) reasons.push({ tone: "warn", text: `年末調整されなかった給与（${sub.toLocaleString("ja-JP")}円）と他の所得の合計が20万円を超えています。`, cite: C1900 });
    }
    if (x.familyCompanyOfficerPayments) reasons.push({ tone: "warn", text: "同族会社の役員などで、その会社から貸付金の利子や資産の賃貸料を受け取っています（20万円以下でも申告が必要）。", cite: C1900 });
    if (x.noWithholdingPayer) reasons.push({ tone: "warn", text: "源泉徴収義務のない者（家事使用人を雇う個人など）から給与を受けています。", cite: C1900 });
  }
  const pensionOnly = salary === 0 && pension > 0;
  if (pension > 0) {
    const ok = pension <= 4_000_000 && !x.foreignPension && (pensionOnly ? other : other + salary) <= 200_000;
    if (!ok && pensionOnly) reasons.push({ tone: "warn", text: x.foreignPension
      ? "外国の制度に基づく年金を受け取っているため、公的年金等の申告不要制度は使えません。"
      : pension > 4_000_000 ? "公的年金等の収入が400万円を超えています。" : "公的年金等以外の所得が20万円を超えています。", cite: "国税庁 タックスアンサー No.1600" });
  }
  const required = reasons.length > 0;
  const items: S3Item[] = required ? reasons : [{ tone: "good", text: pensionOnly
    ? "公的年金等の収入400万円以下、他の所得20万円以下なので、所得税の確定申告は不要です（申告不要制度）。"
    : "この条件では所得税の確定申告は不要です（年末調整で完結）。", cite: pensionOnly ? "国税庁 タックスアンサー No.1600" : C1900 }];
  items.push(
    { tone: "info", text: "医療費控除・寄附金控除（ふるさと納税6自治体以上）・住宅ローン控除の初年分などで税金が戻る場合は、申告不要でも還付申告ができます（5年以内）。", cite: "国税庁 タックスアンサー No.1900・No.1600" },
    { tone: "info", text: "所得税の申告が不要でも、20万円以下の副業所得などは住民税の申告が必要なことがあります。お住まいの市区町村で確認してください。", cite: "国税庁 タックスアンサー No.1600（注2）" },
    { tone: "info", text: "令和8年分の申告期間は2027年2月16日（火）から3月15日（月）までです。", cite: "国税庁 確定申告特集" },
  );
  return { asOf: TAX_SEASON_3_AS_OF, required, reasons: reasons.length, items };
}
