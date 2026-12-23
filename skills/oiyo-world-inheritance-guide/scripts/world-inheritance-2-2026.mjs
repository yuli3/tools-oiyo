// GENERATED from tools-oiyo src/lib/world-inheritance-2-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Inheritance, second pack: mainland China, Singapore, Canada, Australia (2026-12-23, country × domain fill batch 6;
// CHOSEUN 「전부 진행. 승인.」). Only rules read on the official page are applied. Sources:
//  CN  民法典 第1127条 (法定继承顺序), 第1128条 (代位继承), 第1130条 (同一顺序一般均等).
//  SG  Intestate Succession Act 1967 s7 rules 1–9 (Singapore Statutes Online, current version).
//  CA  CRA "Filing due dates for the final return" and "Other returns" (canada.ca, modified 2026-01-20).
//  AU  ATO "Inherited property and CGT" (updated 22 June 2026): main-residence exemption for an inherited dwelling.
export const INH2_AS_OF = "2026-12-23";
                                                                                      
                                                   

const CN = "民法典 第1127条·第1128条·第1130条";
const SG = "Intestate Succession Act 1967 s7";
const CA = "CRA: Filing due dates for the final return";
const AU = "ATO: Inherited property and CGT";
const n0 = (v         ) => Math.max(0, Math.floor(Number(v) || 0));

/** 民法典: first order (spouse, children, parents) excludes the second (siblings, grandparents). A predeceased child's or
 * sibling's branch takes the share its head would have taken (第1128条). Shares are equal within the order (第1130条). */
export function cnInheritanceShares(x                                                                                                                                                                          ) {
  const first          = [];
  const add = (list         , who        , n        ) => { for (let i = 0; i < n; i += 1) list.push({ who, share: 0 }); };
  if (x.spouse) add(first, "spouse", 1);
  add(first, "child", n0(x.children));
  add(first, "child_branch", n0(x.predeceasedChildBranches));
  add(first, "parent", Math.min(2, n0(x.parents)));
  const second          = [];
  add(second, "sibling", n0(x.siblings));
  add(second, "sibling_branch", n0(x.predeceasedSiblingBranches));
  add(second, "grandparent", Math.min(4, n0(x.grandparents)));
  const order = first.length ? 1 : second.length ? 2 : 0;
  const heirs = order === 1 ? first : order === 2 ? second : [];
  heirs.forEach((h) => { h.share = 1 / heirs.length; });
  const items             = [];
  if (order === 1) items.push({ tone: "info", text: "第一顺序继承人（配偶、子女、父母）继承，第二顺序不继承。", cite: CN });
  if (order === 2) items.push({ tone: "info", text: "没有第一顺序继承人，由第二顺序（兄弟姐妹、祖父母、外祖父母）继承。", cite: CN });
  if (order === 0) items.push({ tone: "warn", text: "第一、第二顺序都没有继承人，此处不计算之后的归属。", cite: CN });
  if (n0(x.predeceasedChildBranches) || n0(x.predeceasedSiblingBranches)) items.push({ tone: "info", text: "先于被继承人死亡的子女（或兄弟姐妹）的一支，由其晚辈直系血亲（或子女）代位继承，一般只能继承其父母有权继承的份额。", cite: "民法典 第1128条" });
  items.push({ tone: "warn", text: "同一顺序一般均等；对生活有特殊困难又缺乏劳动能力的、尽了主要扶养义务的、有能力却不尽扶养义务的，可以多分或少分；继承人协商同意的，也可以不均等。遗嘱、遗赠扶养协议优先于法定继承，此处不计算。", cite: "民法典 第1130条" });
  return { asOf: INH2_AS_OF, order, heirs, items };
}

/** Singapore intestacy (non-Muslim), s7 rules 1–9. Branches = children (or siblings) who survive plus those who died
 * leaving issue; each branch takes per stirpes. */
export function sgIntestateSuccession(x                                                                                                                                    ) {
  const issue = n0(x.issueBranches), parents = Math.min(2, n0(x.parents)), sib = n0(x.siblingBranches), gp = n0(x.grandparents), ua = n0(x.unclesAunts);
  const out          = [];
  const split = (who        , n        , total        ) => { for (let i = 0; i < n; i += 1) out.push({ who, share: total / n }); };
  let rule = "";
  if (x.spouse && issue) { out.push({ who: "spouse", share: 0.5 }); split("child_branch", issue, 0.5); rule = "Spouse and issue: spouse one-half, issue the other half per stirpes."; }
  else if (x.spouse && parents) { out.push({ who: "spouse", share: 0.5 }); split("parent", parents, 0.5); rule = "Spouse and parents, no issue: spouse one-half, parents the other half in equal shares."; }
  else if (x.spouse) { out.push({ who: "spouse", share: 1 }); rule = "Spouse with no issue and no parent: the whole estate."; }
  else if (issue) { split("child_branch", issue, 1); rule = "Issue and no spouse: the whole estate to the issue per stirpes."; }
  else if (parents) { split("parent", parents, 1); rule = "No spouse or issue: parents in equal shares."; }
  else if (sib) { split("sibling_branch", sib, 1); rule = "Brothers and sisters in equal shares; children of a sibling who died take that sibling's share."; }
  else if (gp) { split("grandparent", gp, 1); rule = "Grandparents in equal shares."; }
  else if (ua) { split("uncle_aunt", ua, 1); rule = "Uncles and aunts in equal shares."; }
  else { out.push({ who: "government", share: 1 }); rule = "No relatives in the rules: the estate goes to the Government."; }
  const items             = [
    { tone: "info", text: rule, cite: SG },
    { tone: "warn", text: "This Act does not apply to the estate of a Muslim; that goes by the Administration of Muslim Law Act. A valid will overrides intestacy. Check the application section before relying on it.", cite: SG },
  ];
  return { asOf: INH2_AS_OF, heirs: out, items };
}

const iso = (d      ) => d.toISOString().slice(0, 10);
const day = (s        ) => new Date(`${s}T00:00:00Z`);
const addMonths = (s        , m        ) => { const d = day(s); const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + m, d.getUTCDate())); if (t.getUTCDate() !== d.getUTCDate()) t.setUTCDate(0); return iso(t); };
const addDays = (s        , n        ) => { const d = day(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const later = (a        , b        ) => (a > b ? a : b);

/** CRA due dates after a death. */
export function caEstateDeadlines(x                                                                                                                     ) {
  const d = day(x.death), y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, dd = d.getUTCDate();
  const sixMonths = addMonths(x.death, 6);
  const lateYear = m >= 11; // Nov 1 – Dec 31
  const finalFile = x.business ? (m === 12 && dd >= 16 ? sixMonths : `${y + 1}-06-15`) : lateYear ? sixMonths : `${y + 1}-04-30`;
  const finalPay = lateYear ? sixMonths : `${y + 1}-04-30`;
  const rows                                 = [{ key: "final_file", due: finalFile }, { key: "final_pay", due: finalPay }];
  const normalPrior = x.business ? `${y}-06-15` : `${y}-04-30`;
  if (x.priorYearFiled === false && x.death <= normalPrior) rows.push({ key: "prior_year", due: sixMonths });
  const oneYear = addMonths(x.death, 12);
  rows.push({ key: "rights_or_things", due: x.noticeOfAssessment ? later(oneYear, addDays(x.noticeOfAssessment, 90)) : oneYear });
  if (x.trustYearEnd) rows.push({ key: "t3", due: addDays(x.trustYearEnd, 90) });
  const items             = [
    { tone: "info", text: x.business ? "With business income the final return is due June 15 of the next year (6 months after death if death was Dec 16–31), but any balance is still due by the regular date." : "Death Jan 1–Oct 31: final return due April 30 of the next year. Death Nov 1–Dec 31: 6 months after the date of death.", cite: CA },
    { tone: "info", text: "Rights or things return: the later of 1 year after death or 90 days after the notice of assessment for the final return.", cite: "CRA: Other returns" },
  ];
  if (!x.noticeOfAssessment) items.push({ tone: "warn", text: "No notice of assessment date given, so only the 1-year date is shown for the rights or things return.", cite: "CRA: Other returns" });
  if (x.trustYearEnd) items.push({ tone: "info", text: "T3 trust return for the estate: 90 days after the trust's tax year-end.", cite: "CRA: T3 filing" });
  return { asOf: INH2_AS_OF, rows, items };
}

/** ATO: is a dwelling you inherited exempt from CGT when you sell it? */
export function auInheritedHouseCgt(x                                                                                                                                                                                                                    ) {
  const items             = [];
  let verdict                                 = "partial";
  if (x.deathBefore1985) { verdict = "exempt"; items.push({ tone: "good", text: "The person died before 20 September 1985: the dwelling is exempt.", cite: AU }); }
  else {
    const qualifies = x.deceasedAcquiredBefore1985 || (x.mainResidenceAtDeath && !x.incomeProducingAtDeath);
    if (qualifies && x.settleWithin2Years) { verdict = "exempt"; items.push({ tone: "good", text: "Fully exempt: the dwelling qualifies and the sale settles within 2 years of the death.", cite: AU }); }
    else if (qualifies && x.afterDeathHome && !x.afterDeathIncome) { verdict = "exempt"; items.push({ tone: "good", text: "Fully exempt: from the death until you sold it, it was the main residence of the spouse, a person with a right to occupy it under the will, or you, and it was not used to produce income.", cite: AU }); }
    else if (qualifies) { verdict = "partial"; items.push({ tone: "warn", text: "The 2-year rule and the after-death residence rule are not met: you may get only a partial exemption. The Commissioner can extend the 2-year period in some cases.", cite: AU }); }
    else { verdict = "maybe"; items.push({ tone: "warn", text: "The deceased did not acquire it before 20 September 1985, and it was not their main residence (or it produced income) just before death: the full exemption on this page does not apply.", cite: AU }); }
  }
  items.push({ tone: "info", text: "Cost base and how a partial exemption is worked out are not calculated here.", cite: AU });
  return { asOf: INH2_AS_OF, verdict, items };
}
