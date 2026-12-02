// GENERATED from tools-oiyo src/lib/cn-gap-pack-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// China gap pack (2026-12-02, country gap scan batch 1): year-end bonus tax comparison, annual settlement
// refund estimate, employer social-insurance and housing-fund cost. Facts read on 2026-12-02 from gov.cn
// (财政部 税务总局公告2023年第30号 and its monthly table, 公告2023年第32号, 国家税务总局令第57号).
// Local contribution rates were NOT read from an official source: the employer tool only multiplies rates the user types in.
import { BASIC_DEDUCTION, IIT_COMPREHENSIVE, progressive,             } from "./cn-tax-pack-2026.mjs";
export const CN_GAP_AS_OF = "2026-12-02";
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;
const yuan = (n        ) => `${r2(n).toLocaleString("zh-CN")}元`;

/** 按月换算后的综合所得税率表（公告2023年第30号附件）：[月应纳税所得额上限, 税率, 速算扣除数] */
export const CN_MONTHLY_TABLE                             = [[3_000, 0.03, 0], [12_000, 0.1, 210], [25_000, 0.2, 1_410], [35_000, 0.25, 2_660], [55_000, 0.3, 4_410], [80_000, 0.35, 7_160], [Infinity, 0.45, 15_160]];
export const CN_BONUS_POLICY_END = "2027-12-31";
/** 单独计税：奖金÷12 查月度表，应纳税额＝奖金×税率－速算扣除数。 */
export function cnBonusSeparateTax(bonus        ) {
  const b = pos(bonus);
  const row = CN_MONTHLY_TABLE.find(([cap]) => b / 12 <= cap) ;
  return { tax: r2(Math.max(0, b * row[1] - row[2])), rate: row[1] };
}
export function cnBonusCompare(x                                                        ) {
  const salary = pos(x.salary), bonus = pos(x.bonus), ded = pos(x.deductions);
  const taxableSalary = Math.max(0, salary - BASIC_DEDUCTION - ded);
  const sep = cnBonusSeparateTax(bonus);
  const separate = r2(progressive(taxableSalary, IIT_COMPREHENSIVE) + sep.tax);
  const merged = r2(progressive(Math.max(0, salary + bonus - BASIC_DEDUCTION - ded), IIT_COMPREHENSIVE));
  const better                                 = Math.abs(separate - merged) < 0.005 ? "same" : separate < merged ? "separate" : "merged";
  const items           = [
    { tone: "info", text: `单独计税：奖金${yuan(bonus)}÷12＝${yuan(bonus / 12)}，适用税率${Math.round(sep.rate * 100)}%，奖金税额${yuan(sep.tax)}；工资部分另按综合所得计税。合计${yuan(separate)}。`, cite: "财政部 税务总局公告2023年第30号第一条" },
    { tone: "info", text: `并入综合所得：工资与奖金合计后减除60,000元和各项扣除，按3%至45%计税，合计${yuan(merged)}。`, cite: "财政部 税务总局公告2023年第30号第二条" },
    { tone: better === "same" ? "info" : "good", text: better === "same" ? "两种方式税额相同。" : `${better === "separate" ? "单独计税" : "并入综合所得"}少缴${yuan(Math.abs(separate - merged))}。可在年度汇算时选择。`, cite: "本工具估算" },
    { tone: "warn", text: "全年一次性奖金单独计税政策执行至2027年12月31日；一个纳税年度内只能使用一次的规定出自国税发〔2005〕9号，本工具未核对该文件原文。", cite: "公告2023年第30号第三条；国税发〔2005〕9号未核对" },
  ];
  if (taxableSalary === 0 && bonus > 0) items.push({ tone: "warn", text: "工资不足以用完60,000元和各项扣除时，并入综合所得通常更有利，因为单独计税不能再减除这些扣除。", cite: "本工具估算" });
  return { separate, merged, better, saving: r2(Math.abs(separate - merged)), bonusTax: sep.tax, items };
}

export const CN_SETTLE_EXEMPT = { income: 120_000, owe: 400, until: "2027-12-31" }         ;
/** 汇算：应退或应补＝(收入额－60000－专项扣除－专项附加扣除－其他扣除－捐赠)×税率－速算扣除数－减免税额－已预缴税额。 */
export function cnAnnualSettlement(x                                                                                                                                ) {
  const income = pos(x.income);
  const taxable = Math.max(0, income - BASIC_DEDUCTION - pos(x.special) - pos(x.additional) - pos(x.other) - pos(x.donation));
  const due = r2(Math.max(0, progressive(taxable, IIT_COMPREHENSIVE) - pos(x.relief)));
  const diff = r2(due - pos(x.prepaid));
  const status                            = diff < -0.004 ? "refund" : diff > 0.004 ? "owe" : "even";
  const exempt = status === "owe" && (income <= CN_SETTLE_EXEMPT.income || diff <= CN_SETTLE_EXEMPT.owe);
  const items           = [{ tone: "info", text: `应纳税所得额${yuan(taxable)}，全年应纳税额${yuan(due)}，已预缴${yuan(pos(x.prepaid))}。`, cite: "个人所得税综合所得汇算清缴管理办法（国家税务总局令第57号）第三条" }];
  if (status === "refund") items.push({ tone: "good", text: `预计可退${yuan(-diff)}。退税需要自己在次年3月1日至6月30日办理汇算并申请；不申请退税的可以不办。`, cite: "国家税务总局令第57号第五条、第六条、第七条" });
  if (status === "owe") items.push(exempt
    ? { tone: "good", text: `预计需补${yuan(diff)}，但符合免予办理的条件（全年综合所得收入不超过12万元，或补税不超过400元）。扣缴义务人未依法预扣预缴的除外。`, cite: "财政部 税务总局公告2023年第32号（适用至2027年12月31日取得的所得）" }
    : { tone: "warn", text: `预计需补${yuan(diff)}。应在次年3月1日至6月30日办理汇算并补缴。`, cite: "国家税务总局令第57号第五条、第七条" });
  if (status === "even") items.push({ tone: "good", text: "已预缴税额与应纳税额一致，无需办理汇算。", cite: "国家税务总局令第57号第六条" });
  items.push({ tone: "warn", text: "劳务报酬、稿酬、特许权使用费换算为收入额的方法未在本工具核对的文件中查到，请直接填入个人所得税App显示的“收入额”。全年一次性奖金选择单独计税的，不计入这里的收入。", cite: "未核对" });
  return { taxable, due, diff, status, exempt, items };
}

/** 单位社保公积金成本：各地比例不同，本工具只按用户填写的比例相乘。 */
export function cnEmployerCost(x                                                                                                                                                ) {
  const wage = pos(x.wage), base = pos(x.base) || wage, hBase = pos(x.housingBase) || base;
  const part = (b        , p        ) => r2(b * pos(p) / 100);
  const parts = { pension: part(base, x.pension), medical: part(base, x.medical), unemployment: part(base, x.unemployment), injury: part(base, x.injury), housing: part(hBase, x.housing) };
  const total = r2(parts.pension + parts.medical + parts.unemployment + parts.injury + parts.housing);
  const items           = [
    { tone: "warn", text: "缴费比例和缴费基数上下限由各省市规定并每年调整，本工具没有内置任何城市的官方数值。请按当地社保、医保和公积金管理部门公布的单位比例填写。", cite: "未核对：各地比例" },
    { tone: "info", text: `社保基数${yuan(base)}，公积金基数${yuan(hBase)}。工资高于或低于当地上下限时，请把基数改为上限或下限。`, cite: "本工具估算" },
    { tone: "info", text: "生育保险在多数地区已并入职工基本医疗保险，请把单位医疗比例填为合并后的比例。", cite: "未核对" },
  ];
  return { parts, total, cost: r2(wage + total), pct: wage > 0 ? r2(total / wage * 100) : 0, items };
}
