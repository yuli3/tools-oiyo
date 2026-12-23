// GENERATED from tools-oiyo src/lib/world-debt-relief-2-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Debt relief and wage garnishment, second pack: Japan, US, UK, France, Singapore, Canada, Australia, mainland China
// (2026-12-23, country × domain fill batch 6; CHOSEUN 「전부 진행. 승인.」). Only figures read on the official page are used.
//  JP  民事執行法 第152条, 民事執行法施行令 第2条 (e-Gov).
//  US  DOL WHD Fact Sheet #30 (Title III CCPA), Dec 2024.
//  UK  GOV.UK Debt Relief Orders (England and Wales).
//  FR  service-public.gouv.fr F115 Saisie sur salaire (vérifié le 01/04/2026).
//  SG  MinLaw Debt Repayment Scheme (updated 27 Nov 2026); IRDA 2018 s311(1)(a) (bankruptcy application, $15,000).
//  CA  OSB "Options for individuals" (consumer proposal: debts up to $250,000 excluding a mortgage on the principal residence);
//      Canada Gazette Part I 2025-11-29 proposes $325,000 one year after registration: not in force, shown as a note.
//  AU  AFSA Indexed amounts: Part IX debt agreement limits (unsecured debts, divisible property, after-tax income).
//  CN  最高人民法院关于审理民间借贷案件适用法律若干问题的规定 (法释〔2020〕6号) 第26条·第29条·第30条: 4× the 1-year LPR at contract.
export const DEBT2_AS_OF = "2026-12-23";
                                                                                       
const r2 = (n        ) => Math.round(n * 100) / 100;
const pos = (v         ) => Math.max(0, Number(v) || 0);

// ── Japan ──
                                                                                               
export const JP_CAP                                                  = { monthly: 330_000, semimonthly: 165_000, tenday: 110_000, daily: 11_000, bonus: 330_000 };
const JP = "民事執行法 第152条・施行令 第2条";
export function jpGarnishment(x                                                      ) {
  const net = pos(x.net);
  const frac = x.support ? 0.5 : 0.75;
  const cap = x.period === "retirement" ? null : JP_CAP[x.period];
  const protectedAmt = Math.floor(cap == null ? net * frac : Math.min(net * frac, cap));
  const seizable = net - protectedAmt;
  const items              = [
    { tone: "info", text: `差押えが禁止されるのは手取りの${x.support ? "2分の1" : "4分の3"}${cap == null ? "（退職手当には上限なし）" : `。ただし${cap.toLocaleString("ja-JP")}円を超える部分は差し押さえできます`}。`, cite: JP },
  ];
  if (x.support) items.push({ tone: "info", text: "養育費・婚姻費用など扶養義務の債権は、禁止範囲が2分の1になります。", cite: "民事執行法 第152条第3項" });
  items.push({ tone: "warn", text: "裁判所は申立てにより禁止範囲を広げたり狭めたりできます（第153条）。手取りは税・社会保険料を引いた額です。", cite: JP });
  return { asOf: DEBT2_AS_OF, net, protected: protectedAmt, seizable, items };
}

// ── United States ──
                                                                         
export const US_FLOOR                           = { weekly: 217.5, biweekly: 435, semimonthly: 471.25, monthly: 942.5 };
const US = "DOL Fact Sheet #30 (CCPA Title III)";
export function usGarnishment(x                                                                                                                ) {
  const d = pos(x.disposable);
  const items              = [];
  let max        ;
  if (!x.support || x.support === "none") {
    max = Math.max(0, Math.min(0.25 * d, d - US_FLOOR[x.period]));
    items.push({ tone: "info", text: `Ordinary debts: the lesser of 25% of disposable earnings or the amount above 30 × $7.25 (${US_FLOOR[x.period].toFixed(2)} for this pay period).`, cite: US });
  } else {
    const pct = (x.support === "with_family" ? 50 : 60) + (x.arrears12w ? 5 : 0);
    max = (d * pct) / 100;
    items.push({ tone: "info", text: `Child support or alimony: up to ${pct}% (50% if supporting another spouse or child, 60% if not, plus 5% when arrears are over 12 weeks).`, cite: US });
  }
  items.push({ tone: "warn", text: "Federal and state tax levies and bankruptcy court orders are not limited this way. If your state allows less, the lower state limit applies.", cite: US });
  return { asOf: DEBT2_AS_OF, disposable: d, maxGarnish: r2(max), keep: r2(d - max), items };
}

// ── United Kingdom ──
const UK = "GOV.UK: Debt Relief Orders";
export function ukDebtReliefOrder(x                                                                                             ) {
  const checks = [
    { key: "debts", ok: pos(x.debts) < 50_000, text: "Debts under £50,000" },
    { key: "spare", ok: pos(x.spareIncome) < 75, text: "Less than £75 a month spare income after normal household costs" },
    { key: "assets", ok: pos(x.assets) < 2_000, text: "Assets worth under £2,000" },
    { key: "vehicle", ok: pos(x.vehicle) < 4_000, text: "No vehicle worth £4,000 or more" },
    { key: "residence", ok: x.livedEW3y, text: "Lived, stayed or worked in England and Wales in the last 3 years" },
  ];
  const ok = checks.every((c) => c.ok);
  const items              = [
    { tone: ok ? "good" : "warn", text: ok ? "You may be able to get a DRO. Apply through an approved debt adviser; there is no fee." : "At least one condition is not met, so a DRO is not available. Other options include a debt management plan, IVA or bankruptcy.", cite: UK },
    { tone: "info", text: "A DRO usually lasts 12 months; creditors cannot take action without the court's permission during it.", cite: UK },
  ];
  return { asOf: DEBT2_AS_OF, eligible: ok, checks, items };
}

// ── France ──
export const FR_BAREME                     = [[373.33, 1 / 20], [727.5, 1 / 10], [1083.33, 1 / 5], [1435.83, 1 / 4], [1789.17, 1 / 3], [2150.83, 2 / 3]];
export const FR_SBI = 651.69;
export const FR_PER_DEPENDANT = 145;
const FR = "service-public.gouv.fr F115 (saisie sur salaire)";
export function frGarnishment(x                                                                ) {
  const net = pos(x.monthlyNet), dep = Math.floor(pos(x.dependants));
  const add = dep * FR_PER_DEPENDANT;
  let seizable = 0, prev = 0;
  const bands                                                          = [];
  for (const [limit, rate] of FR_BAREME) {
    const top = limit + add;
    const part = Math.max(0, Math.min(net, top) - prev);
    bands.push({ upTo: r2(top), rate, amount: r2(part * rate) });
    seizable += part * rate; prev = top;
  }
  const rest = Math.max(0, net - prev);
  bands.push({ upTo: null, rate: 1, amount: r2(rest) });
  seizable += rest;
  const items              = [
    { tone: "info", text: `Barème mensuel : 1/20, 1/10, 1/5, 1/4, 1/3, 2/3 puis la totalité au-delà de ${r2(2150.83 + add)} €. Chaque seuil augmente de 145 € par personne à charge.`, cite: FR },
  ];
  if (x.alimony) {
    seizable = Math.max(0, net - FR_SBI);
    items.push({ tone: "warn", text: `Pension alimentaire : le créancier peut saisir tout le salaire sauf le solde bancaire insaisissable (${FR_SBI} €).`, cite: FR });
  }
  items.push({ tone: "warn", text: "La base est en principe la moyenne des salaires nets des 12 derniers mois. Le barème ici utilise le salaire net que vous saisissez.", cite: FR });
  return { asOf: DEBT2_AS_OF, net, seizable: r2(seizable), keep: r2(net - seizable), bands: x.alimony ? [] : bands, items };
}

// ── Singapore ──
const SGD = "MinLaw: Debt Repayment Scheme";
export function sgDebtRelief(x                                                                                                                                         ) {
  const checks = [
    { key: "limit", ok: pos(x.liabilities) <= 150_000, text: "Total liabilities not more than $150,000" },
    { key: "employed", ok: x.employed, text: "Gainfully employed with regular income" },
    { key: "history", ok: !x.bankruptOrDrsIn5y, text: "Not bankrupt or under the DRS in the last 5 years" },
    { key: "court", ok: !x.courtArrangementIn5y, text: "No court-based arrangement in the last 5 years" },
    { key: "business", ok: !x.soleProprietorOrPartner, text: "Not a sole proprietor or partner" },
  ];
  const ok = checks.every((c) => c.ok);
  const items              = [
    { tone: ok ? "good" : "warn", text: ok ? "You may be suitable for the Debt Repayment Scheme, which is considered before bankruptcy." : "At least one DRS condition is not met.", cite: SGD },
    { tone: "info", text: pos(x.liabilities) >= 15_000 ? "A bankruptcy application needs debts of at least $15,000 that you cannot pay. Yours meet that figure." : "A bankruptcy application needs debts of at least $15,000, so it is not available at this amount.", cite: "IRDA 2018 s311(1)(a)" },
  ];
  return { asOf: DEBT2_AS_OF, eligible: ok, checks, items };
}

// ── Canada ──
export const CA_PROPOSAL_LIMIT = 250_000;
const CA = "OSB: Options for individuals (consumer proposal)";
export function caDebtRelief(x                                        ) {
  const d = pos(x.debtsExcludingHomeMortgage);
  const ok = d <= CA_PROPOSAL_LIMIT;
  const items              = [
    { tone: ok ? "good" : "warn", text: ok ? "Your debts are within $250,000 (not counting a mortgage on your principal residence), so a consumer proposal is possible through a Licensed Insolvency Trustee." : "Debts are over $250,000 excluding the home mortgage: a consumer proposal is not available; a Division I proposal or bankruptcy are the other routes.", cite: CA },
    { tone: "info", text: "A regulation proposed in the Canada Gazette (29 Nov 2025) would raise the limit to $325,000 one year after it is registered. It is not applied here.", cite: "Canada Gazette Part I, 2025-11-29" },
  ];
  return { asOf: DEBT2_AS_OF, eligible: ok, limit: CA_PROPOSAL_LIMIT, items };
}

// ── Australia ──
export const AU_DA = { unsecuredDebts: 155_773.8, divisibleProperty: 311_547.6, afterTaxIncome: 116_830.35 };
const AU = "AFSA: Indexed amounts (Bankruptcy Act s185C)";
export function auDebtRelief(x                                                                                                                           ) {
  const checks = [
    { key: "insolvent", ok: x.insolvent, text: "Unable to pay debts when they are due" },
    { key: "debts", ok: pos(x.unsecuredDebts) <= AU_DA.unsecuredDebts, text: `Unsecured debts not over $${AU_DA.unsecuredDebts.toLocaleString("en-AU")}` },
    { key: "property", ok: pos(x.divisibleProperty) <= AU_DA.divisibleProperty, text: `Divisible property not over $${AU_DA.divisibleProperty.toLocaleString("en-AU")}` },
    { key: "income", ok: pos(x.afterTaxIncome) <= AU_DA.afterTaxIncome, text: `After-tax income for the year not over $${AU_DA.afterTaxIncome.toLocaleString("en-AU")}` },
    { key: "history", ok: !x.previousIn10y, text: "No bankruptcy, debt agreement or personal insolvency agreement in the last 10 years" },
  ];
  const ok = checks.every((c) => c.ok);
  const items              = [
    { tone: ok ? "good" : "warn", text: ok ? "You may be able to propose a Part IX debt agreement." : "At least one debt agreement condition is not met.", cite: AU },
    { tone: "info", text: "AFSA updates these limits on 20 March and 20 September.", cite: AU },
  ];
  return { asOf: DEBT2_AS_OF, eligible: ok, checks, items };
}

// ── Mainland China ──
const CN = "最高人民法院 民间借贷规定（法释〔2020〕6号）第26条·第29条·第30条";
export function cnLoanInterestCap(x                                                                              ) {
  const p = pos(x.principal), rate = pos(x.agreedRatePct), lpr = pos(x.lprPct), yrs = pos(x.years ?? 1);
  const cap = r2(lpr * 4);
  const protectedRate = Math.min(rate, cap);
  const over = rate > cap;
  const items              = [
    { tone: over ? "warn" : "good", text: over ? `约定年利率 ${rate}% 超过合同成立时一年期LPR的四倍（${cap}%），超过部分法院不予支持。` : `约定年利率 ${rate}% 没有超过合同成立时一年期LPR的四倍（${cap}%）。`, cite: CN },
    { tone: "info", text: "逾期利率、违约金和其他费用可以一并主张，但总计超过一年期LPR四倍的部分不予支持。", cite: "同上 第29条·第30条" },
    { tone: "warn", text: "LPR 请按合同成立时全国银行间同业拆借中心公布的一年期数值填写。2019年8月20日之前的借贷，参照起诉时的LPR四倍。", cite: "同上 第32条" },
  ];
  return { asOf: DEBT2_AS_OF, capRatePct: cap, protectedRatePct: protectedRate, over, interestAgreed: r2(p * rate / 100 * yrs), interestProtected: r2(p * protectedRate / 100 * yrs), items };
}
