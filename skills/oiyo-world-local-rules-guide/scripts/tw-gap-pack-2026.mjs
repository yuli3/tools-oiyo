// GENERATED from tools-oiyo src/lib/tw-gap-pack-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Taiwan gap pack (2026-12-02, country gap scan batch 1): NHI supplementary premium, employer cost of labor/health
// insurance and labor pension, house-and-land income tax 2.0. Facts read on 2026-12-02:
// - 健保署「二代健保補充保險費簡介」115.01.05 版 and 「補充保險費規定」114年1月: 2.11 %, thresholds, employer formula.
// - 健保署 保險費負擔金額表(三) (114.1.1 table): 5.17 %, employer 60 %, 1.56 persons, top grade 313,000.
// - 勞動部 FAQ (updated 2026-03-17): 115年 12.5 % incl. 1 % 就業保險; 勞保局 負擔比例一覽表: employer 70 %.
// - 勞保局 投保薪資分級表 (116-01-01): top grade 45,800.
// - 所得稅法第14條之4 (text promulgated 110-04-28) and 財政部 房地合一稅2.0 Q&A.
// Not read: 勞退 月提繳工資 cap, 職災 rates by industry, later amendments to 第14條之4.
                                                    
export const TW_GAP_AS_OF = "2026-12-02";
const pos = (n         ) => Math.max(0, Number(n) || 0);
const nt = (n        ) => `${Math.round(n).toLocaleString("zh-TW")} 元`;

export const TW_SUPP = { rate: 0.0211, single: 20_000, basicWage: 29_500, cap: 10_000_000, bonusMultiple: 4 }         ;
                                                                                                  
const SUPP_LABEL                             = { bonus: "獎金", partTime: "兼職薪資", professional: "執行業務收入", dividend: "股利所得", interest: "利息所得", rent: "租金收入" };
export function twSupplementPremium(x                                                                              ) {
  const amount = pos(x.amount), insured = pos(x.insured);
  let base = 0;
  const items           = [];
  if (x.kind === "bonus") {
    const over = Math.max(0, pos(x.bonusBefore) + amount - TW_SUPP.bonusMultiple * insured);
    base = Math.min(amount, over, TW_SUPP.cap);
    items.push({ tone: "info", text: `獎金：全年累計超過當月投保金額 4 倍（${nt(TW_SUPP.bonusMultiple * insured)}）的部分才扣。本次計費金額 ${nt(base)}。`, cite: "健保署 二代健保補充保險費簡介 115.01.05 版" });
  } else {
    const threshold = x.kind === "partTime" ? TW_SUPP.basicWage : TW_SUPP.single;
    base = amount >= threshold ? Math.min(amount, TW_SUPP.cap) : 0;
    items.push({ tone: base > 0 ? "info" : "good", text: base > 0 ? `${SUPP_LABEL[x.kind]}單次給付達 ${nt(threshold)}，以全額 ${nt(base)} 計費。` : `${SUPP_LABEL[x.kind]}單次給付未達 ${nt(threshold)}，不扣補充保險費。`, cite: "健保署 二代健保補充保險費簡介 115.01.05 版" });
  }
  if (amount > TW_SUPP.cap) items.push({ tone: "info", text: "單次給付超過 1,000 萬元的部分不計。", cite: "健保署 二代健保補充保險費簡介" });
  const premium = Math.round(base * TW_SUPP.rate);
  items.push({ tone: "info", text: `補充保險費率 2.11%（自 110 年 1 月 1 日起），由給付單位在給付時扣取。`, cite: "健保署 二代健保補充保險費簡介 115.01.05 版" });
  items.push({ tone: "warn", text: "免扣對象（例如低收入戶、在職業工會投保者的執行業務收入等）與需要的證明文件，本工具沒有計算。", cite: "未確認" });
  return { base, premium, items };
}
/** 投保單位補充保險費 =（每月支付薪資所得總額 − 受僱者當月投保金額總額）× 2.11% */
export function twEmployerSupplement(x                                               ) {
  const base = Math.max(0, pos(x.totalSalary) - pos(x.totalInsured));
  return { base, premium: Math.round(base * TW_SUPP.rate) };
}

export const TW_EMPLOYER = { laborRate: 0.125, laborShare: 0.7, laborCap: 45_800, nhiRate: 0.0517, nhiShare: 0.6, nhiPersons: 1.56, nhiCap: 313_000, nhiFloor: 29_500, pensionMin: 6 }         ;
export function twEmployerCost(x                                                                                                            ) {
  const E = TW_EMPLOYER;
  const wage = pos(x.wage);
  const labInsured = Math.min(pos(x.laborInsured) || wage, E.laborCap);
  const nhiInsured = Math.min(Math.max(pos(x.healthInsured) || wage, wage > 0 ? E.nhiFloor : 0), E.nhiCap);
  const pensionRate = Math.max(E.pensionMin, pos(x.pensionRate) || E.pensionMin);
  const parts = {
    labor: Math.round(labInsured * 115 * 7 / 10_000) + Math.round(labInsured * 7 / 1_000), // 勞保 11.5% 與就保 1% 分開四捨五入
    health: Math.round(nhiInsured * E.nhiRate * E.nhiShare * E.nhiPersons),
    pension: Math.round(wage * pensionRate / 100),
    injury: Math.round(labInsured * pos(x.injuryRate) / 100),
  };
  const total = parts.labor + parts.health + parts.pension + parts.injury;
  const items           = [
    { tone: "info", text: `勞保與就業保險：費率合計 12.5%（其中 1% 為就業保險），雇主負擔 70%，投保薪資 ${nt(labInsured)}（最高 45,800 元）。`, cite: "勞動部常見問答（115 年費率）；勞保局 保險費負擔比例一覽表" },
    { tone: "info", text: `健保：費率 5.17%，雇主負擔 60%，並按本人加平均眷口數共 1.56 人計算，投保金額 ${nt(nhiInsured)}（最高 313,000 元）。`, cite: "健保署 保險費負擔金額表（三）" },
    { tone: "info", text: `勞工退休金：雇主每月提繳不得低於工資的 6%，這裡以 ${pensionRate}% 計算。`, cite: "勞工退休金條例第 14 條" },
    { tone: "warn", text: "這裡直接用您輸入的金額計算。實際投保薪資與提繳工資要對照分級表取級距，所以會有小額差異；月提繳工資的上限沒有確認。", cite: "未確認：分級表級距與勞退上限" },
    { tone: "warn", text: pos(x.injuryRate) > 0 ? "職業災害保險費以您輸入的費率計算。費率依行業別而不同。" : "職業災害保險費由雇主負擔，費率依行業別而不同，這裡以 0% 計算。請填入貴單位的費率。", cite: "未確認：行業別費率" },
    { tone: "warn", text: "健保表格是 114 年 1 月 1 日起的版本；115 年的最低投保金額以基本工資 29,500 元計。補充保險費、工資墊償基金提繳與年滿 65 歲等特殊情形沒有計算。", cite: "健保署 簡介 115.01.05 版；其餘未確認" },
  ];
  return { parts, total, cost: wage + total, pct: wage > 0 ? Math.round(total / wage * 1000) / 10 : 0, items };
}

export const TW_HLT = { selfUseExempt: 4_000_000, selfUseRate: 0.1, expenseRate: 0.03, expenseCap: 300_000, fileDays: 30 }         ;
export function twHouseLandRate(years        , resident         ) {
  if (!resident) return years <= 2 ? 0.45 : 0.35;
  return years <= 2 ? 0.45 : years <= 5 ? 0.35 : years <= 10 ? 0.2 : 0.15;
}
export function twHouseLandTax(x                                                                                                                                                      ) {
  const price = pos(x.price), years = pos(x.years), resident = x.resident !== false;
  const deemed = Math.min(price * TW_HLT.expenseRate, TW_HLT.expenseCap);
  const expenses = pos(x.expenses) > 0 ? pos(x.expenses) : deemed;
  const income = price - pos(x.cost) - expenses - pos(x.landIncrease);
  const taxable = Math.max(0, income);
  const selfUse = resident && !!x.selfUse && years >= 6;
  const special = resident && !selfUse && !!x.special20 && years <= 5;
  const rate = selfUse ? TW_HLT.selfUseRate : special ? 0.2 : twHouseLandRate(years, resident);
  const tax = Math.round(selfUse ? Math.max(0, taxable - TW_HLT.selfUseExempt) * rate : taxable * rate);
  const items           = [
    { tone: "info", text: `課稅所得＝成交價額 ${nt(price)} − 取得成本 ${nt(pos(x.cost))} − 費用 ${nt(expenses)} − 土地漲價總數額 ${nt(pos(x.landIncrease))}＝${nt(income)}。`, cite: "財政部 房地合一稅 2.0 問答" },
    selfUse
      ? { tone: "good", text: "自住房地（持有並設籍滿 6 年）：課稅所得 400 萬元以下免稅，超過的部分稅率 10%。", cite: "所得稅法第 4 條之 5、第 14 條之 4" }
      : { tone: "info", text: `持有 ${years} 年，${resident ? "境內居住者" : "非境內居住者"}，稅率 ${Math.round(rate * 100)}%。${special ? "（調職、非自願離職、合建或都更等情形，持有 5 年以下適用 20%。）" : ""}`, cite: "所得稅法第 14 條之 4 第 3 項" },
  ];
  if (!(pos(x.expenses) > 0)) items.push({ tone: "info", text: `沒有費用證明時，以成交價額的 3% 計算，上限 30 萬元：${nt(deemed)}。`, cite: "財政部 房地合一稅 2.0 問答" });
  if (x.selfUse && !selfUse) items.push({ tone: "warn", text: "自住優惠需要持有並設籍滿 6 年，這裡以一般稅率計算。", cite: "所得稅法第 4 條之 5" });
  if (income < 0) items.push({ tone: "info", text: "交易損失不用繳稅，但仍然要申報。損失後續扣抵的規定這裡沒有計算。", cite: "未確認：損失扣抵" });
  items.push({ tone: "warn", text: "不論有沒有應納稅額，都要在完成所有權移轉登記日的次日起 30 日內申報。", cite: "財政部 房地合一稅 2.0 問答" });
  items.push({ tone: "warn", text: "適用對象是 105 年 1 月 1 日以後取得、110 年 7 月 1 日以後交易的房地。自住優惠的其他條件（例如 6 年內以一次為限、沒有出租或營業使用）與法條在 110 年之後的修正，本工具沒有確認。", cite: "未確認" });
  return { income, taxable, rate, tax, selfUse, items };
}
