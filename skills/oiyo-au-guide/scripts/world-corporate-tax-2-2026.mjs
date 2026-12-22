// GENERATED from tools-oiyo src/lib/world-corporate-tax-2-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Corporate income tax, second set (2026-12-23, country × domain fill batch 3; CHOSEUN card 「전부 승인 (원문 읽은 값만)」).
// The first set (JP UK US FR ES DE) is world-corporate-tax-2026.ts. Read on 2026-12-23, official sources only:
//  CA  canada.ca Corporation tax rates (modified 2026-10-21): 38 % basic, 28 % after abatement, net 15 % general, 9 % small
//      business; Income Tax Act s. 125(2) business limit $500,000 (nil if associated and not shared), s. 125(5.1) reductions:
//      A × 0.225 % × (taxable capital − $10M) ÷ $90,000 and A ÷ $500,000 × 5 × (AAII − $50,000), the greater one.
//  AU  ATO Company tax rates 2025-26 (24 Jun 2026): 25 % base rate entities, 30 % otherwise; ATO Company tax rate changes
//      (4 Sep 2026): base rate entity = aggregated turnover under $50m and 80 % or less base rate entity passive income.
//  SG  IRAS CIT rate, rebates and exemption schemes: 17 %; partial exemption 75 % of the first $10,000 and 50 % of the next
//      $190,000; new start-ups (first 3 YAs) 75 % of the first $100,000 and 50 % of the next $100,000; YA 2026 rebate enhanced
//      to 50 % of tax payable, cash grant $2,000 for active companies with a local employee, total cap $40,000.
//  TW  所得稅法第5條第4項 (修正 2026-09-11): 120,000 元以下免徵; 超過者全部所得 20 %, 但不得超過超過 120,000 元部分之半數.
// National tax only: provincial / state taxes, SG exempt income and TW 未分配盈餘 are not computed.
export const CIT2_AS_OF = "2026-12-23";
                                                                                      
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;

// ── Canada (federal Part I tax, CCPC small business deduction) ──
export function caCorporateTax(x                                                                                                                                          ) {
  const income = pos(x.taxableIncome);
  const ccpc = x.ccpc !== false;
  const A = x.businessLimit === undefined ? 500_000 : pos(x.businessLimit);
  const capGrind = r2((A * 0.00225 * Math.max(0, pos(x.taxableCapital) - 10_000_000)) / 90_000);
  const passiveGrind = r2((A / 500_000) * 5 * Math.max(0, pos(x.aaii) - 50_000));
  const limit = ccpc ? Math.max(0, r2(A - Math.max(capGrind, passiveGrind))) : 0;
  const abi = x.activeBusinessIncome === undefined ? income : Math.min(income, pos(x.activeBusinessIncome));
  const smallBase = Math.min(abi, limit);
  const generalBase = income - smallBase;
  const tax = r2(smallBase * 0.09 + generalBase * 0.15);
  const items             = [
    { tone: "info", text: `Federal rate: 38% basic, 28% after the provincial abatement, 15% net after the general rate reduction; 9% on income eligible for the small business deduction.`, cite: "canada.ca, Corporation tax rates (2026-10-21)" },
    ccpc
      ? { tone: "info", text: `Business limit $${A.toLocaleString("en-CA")} reduced by the greater of the taxable capital grind ($${capGrind.toLocaleString("en-CA")}) and the passive income grind ($${passiveGrind.toLocaleString("en-CA")}): $${limit.toLocaleString("en-CA")} at 9%.`, cite: "Income Tax Act s. 125(2), 125(5.1)" }
      : { tone: "info", text: "Not a CCPC: all taxable income at 15%.", cite: "canada.ca, Corporation tax rates" },
    { tone: "info", text: `Federal tax about $${tax.toLocaleString("en-CA")} (${smallBase.toLocaleString("en-CA")} × 9% + ${generalBase.toLocaleString("en-CA")} × 15%).`, cite: "Own arithmetic" },
    { tone: "warn", text: "Provincial or territorial tax, the zero-emission manufacturer rates and associated-group sharing of the limit are not computed.", cite: "Not computed" },
  ];
  return { country: "CA"         , smallBusinessLimit: limit, smallBase, generalBase, tax, effectiveRate: income ? r2((tax / income) * 100) : 0, items };
}

// ── Australia ──
export function auCompanyTax(x                                                                   ) {
  const income = pos(x.taxableIncome);
  const bre = pos(x.turnover) < 50_000_000 && (x.passivePct === undefined ? 0 : pos(x.passivePct)) <= 80;
  const rate = bre ? 25 : 30;
  const tax = r2((income * rate) / 100);
  const items             = [
    { tone: "info", text: bre ? "Base rate entity (aggregated turnover under $50 million and 80% or less base rate entity passive income): 25%." : "Not a base rate entity: 30%.", cite: "ATO Company tax rate changes (4 Sep 2026); Company tax rates 2025-26 (24 Jun 2026)" },
    { tone: "info", text: `Tax about $${tax.toLocaleString("en-AU")} on $${income.toLocaleString("en-AU")} of taxable income.`, cite: "Own arithmetic" },
    { tone: "warn", text: "Franking, losses, offsets and PAYG instalments are not computed.", cite: "Not computed" },
  ];
  return { country: "AU"         , baseRateEntity: bre, rate, tax, items };
}

// ── Singapore (YA 2026) ──
export function sgCorporateTax(x                                                                          ) {
  const ci = pos(x.chargeableIncome);
  const [t1, t2] = x.startUp ? [100_000, 100_000] : [10_000, 190_000];
  const exempt = r2(Math.min(ci, t1) * 0.75 + Math.min(Math.max(0, ci - t1), t2) * 0.5);
  const taxable = r2(ci - exempt);
  const gross = r2(taxable * 0.17);
  const rebate = r2(Math.min(40_000, Math.max(gross * 0.5, x.localEmployee ? 2_000 : 0)));
  const net = r2(Math.max(0, gross - rebate));
  const items             = [
    { tone: "info", text: x.startUp ? `New start-up exemption (first 3 YAs): 75% of the first $100,000 and 50% of the next $100,000 = $${exempt.toLocaleString("en-SG")} exempt.` : `Partial tax exemption: 75% of the first $10,000 and 50% of the next $190,000 = $${exempt.toLocaleString("en-SG")} exempt.`, cite: "IRAS, CIT rate, rebates and tax exemption schemes" },
    { tone: "info", text: `Tax at 17% on $${taxable.toLocaleString("en-SG")}: $${gross.toLocaleString("en-SG")}.`, cite: "IRAS, CIT rate 17%" },
    { tone: "info", text: `YA 2026 rebate: 50% of tax payable${x.localEmployee ? ", at least $2,000 as a cash grant" : ""}, up to $40,000 in total: $${rebate.toLocaleString("en-SG")}. Tax less total benefit: about $${net.toLocaleString("en-SG")}.`, cite: "IRAS, YA 2026 enhanced CIT Rebate" },
    { tone: "warn", text: "Start-up conditions (Singapore tax resident, 20 shareholders or fewer, not investment holding or property development) and income taxed at concessionary rates are not checked.", cite: "Not checked" },
  ];
  return { country: "SG"         , exempt, taxable, gross, rebate, net, items };
}

// ── Taiwan 營利事業所得稅 ──
export function twProfitSeekingTax(x                           ) {
  const ci = Math.floor(pos(x.taxableIncome));
  const tax = ci <= 120_000 ? 0 : Math.round(Math.min(ci * 0.2, (ci - 120_000) / 2));
  const items             = [
    { tone: "info", text: ci <= 120_000 ? "全年課稅所得額 12 萬元以下，免徵營利事業所得稅。" : `全部課稅所得額 × 20% = ${Math.round(ci * 0.2).toLocaleString("zh-TW")} 元，但不得超過超過 12 萬元部分之半數（${Math.round((ci - 120_000) / 2).toLocaleString("zh-TW")} 元），應納 ${tax.toLocaleString("zh-TW")} 元。`, cite: "所得稅法第5條第4項" },
    { tone: "warn", text: "未分配盈餘加徵、最低稅負、投資抵減與暫繳不在這裡計算。", cite: "未計算" },
  ];
  return { country: "TW"         , tax, effectiveRate: ci ? r2((tax / ci) * 100) : 0, items };
}
