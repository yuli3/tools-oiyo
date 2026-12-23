// GENERATED from tools-oiyo src/lib/world-minimum-wage-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Minimum wage checks for six countries (2026-12-23, country × domain fill, batch 1; CHOSEUN card 「전부 승인 (원문 읽은 값만)」).
// Read on 2026-12-23 (official pages only):
//  FR  info.gouv.fr "Le SMIC revalorisé au 1er janvier 2026" (12,02 € / 1 823,03 €, Mayotte 9,33 € / 1 415,05 €, previous 11,88 €);
//      service-public.gouv.fr A17008 (26 Nov 2026): from 1 Dec 2026 12,51 € / 1 897,35 €, Mayotte 9,71 € / 1 472,68 €.
//  ES  Real Decreto 126/2026 (INAP summary of the BOE text): 1 221 €/mes, 40,70 €/día, annual comparison 17 094 €, hogar 9,55 €/h,
//      eventuales ≤120 días 57,82 €/jornada, "jornada inferior … a prorrata"; La Moncloa 19 Nov 2026: RD 1013/2026 for 2027
//      1 286 €/mes (14 pagas), 18 004 €/año, 42,87 €/día, hogar 10,06 €/h, eventuales 60,88 €/jornada.
//  CN  最低工资规定（劳动和社会保障部令第21号）第五条、第十二条、第十三条 (gov.cn gazette). Local standards are set by each
//      province. Presets reuse the 人社部 table already read for world-labor-pack-2026 (截至2026年10月1日); other places are typed.
//  TW  勞動部 (2026-09-24) and 行政院 (2026-10-14, 核定): 115年 29,500元/196元 → 116年1月1日 30,900元/205元.
//  CA  canada.ca (24 Mar 2026): federal minimum wage $18.15 from 1 April 2026; federally regulated employers pay the higher of the
//      federal and the provincial or territorial rate.
//  AU  Fair Work Ombudsman media release (1 Jul 2026): National Minimum Wage $26.44 an hour, $1,004.90 a 38-hour week, casual
//      $33.05 with the 25% loading, from the first full pay period on or after 1 July 2026; award minimums +4.75%.
// Not read and therefore not computed: earlier years outside the dates above, Canadian provincial rates, Australian award rates,
// junior and apprentice rates, Chinese provincial standards.
import { TW_MIN_WAGE_2026, TW_MIN_WAGE_2027 } from "./world-labor-pack-2026.mjs";

export const MIN_WAGE_AS_OF = "2026-12-23";
                                                                                    
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;
const iso = (d         ) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : new Date().toISOString().slice(0, 10));
const WEEKS_PER_MONTH = 52 / 12;

                                                            
const verdict = (pay               , min               )          =>
  pay === null || min === null ? { below: null, shortfall: 0 } : { below: pay + 1e-9 < min, shortfall: r2(Math.max(0, min - pay)) };

// ── France: SMIC ──
const FR_SMIC                                                                                                                     = [
  { from: "2026-12-01", hourly: 12.51, monthly35: 1897.35, mayotteHourly: 9.71, mayotteMonthly: 1472.68 },
  { from: "2026-06-01", hourly: 12.31, monthly35: 1867.02, mayotteHourly: 9.56, mayotteMonthly: 1449.93 },
  { from: "2026-01-01", hourly: 12.02, monthly35: 1823.03, mayotteHourly: 9.33, mayotteMonthly: 1415.05 },
];
export function frSmic(x                                                                                                ) {
  const date = iso(x.date), row = FR_SMIC.find((r) => date >= r.from) ?? null;
  const hours = pos(x.hoursPerWeek) || 35, monthlyHours = hours * WEEKS_PER_MONTH;
  const minHourly = row ? (x.mayotte ? row.mayotteHourly : row.hourly) : null;
  const minMonthly = minHourly === null ? null : r2(minHourly * monthlyHours);
  const payHourly = x.hourly ? pos(x.hourly) : x.monthly ? r2(pos(x.monthly) / monthlyHours) : null;
  const v = verdict(payHourly, minHourly);
  const items           = row
    ? [
        { tone: "info", text: `SMIC au ${date} : ${minHourly .toFixed(2).replace(".", ",")} € brut de l'heure${x.mayotte ? " (Mayotte)" : ""}, soit ${(x.mayotte ? row.mayotteMonthly : row.monthly35)?.toFixed(2).replace(".", ",")} € brut par mois pour 35 heures par semaine.`, cite: row.from === "2026-12-01" ? "service-public.gouv.fr, actualité A17008 (26/11/2026)" : row.from === "2026-06-01" ? "info.gouv.fr, Le SMIC revalorisé le 1er juin 2026" : "info.gouv.fr, SMIC au 1er janvier 2026" },
        { tone: "info", text: `Pour ${hours} h par semaine (${r2(monthlyHours)} h par mois), le minimum mensuel brut est de ${minMonthly .toFixed(2).replace(".", ",")} €.`, cite: "Calcul : SMIC horaire × heures × 52 ÷ 12" },
        v.below === null ? { tone: "info", text: "Saisissez votre salaire horaire ou mensuel brut pour le comparer.", cite: "—" }
          : v.below ? { tone: "warn", text: `Votre salaire horaire brut (${payHourly .toFixed(2).replace(".", ",")} €) est inférieur au SMIC de ${v.shortfall.toFixed(2).replace(".", ",")} € de l'heure, soit environ ${r2(v.shortfall * monthlyHours).toFixed(2).replace(".", ",")} € par mois.`, cite: "Calcul" }
          : { tone: "good", text: `Votre salaire horaire brut (${payHourly .toFixed(2).replace(".", ",")} €) atteint le SMIC.`, cite: "Calcul" },
        { tone: "warn", text: "Non pris en compte : minimums de branche (souvent plus élevés), apprentis et jeunes de moins de 18 ans, primes et avantages en nature.", cite: "Non vérifié" },
      ]
    : [{ tone: "warn", text: "Cette date est antérieure au 1er janvier 2026 : le montant n'a pas été vérifié ici.", cite: "Non vérifié" }];
  return { country: "FR"         , date, minHourly, minMonthly, payHourly, ...v, items };
}

// ── Spain: SMI ──
const ES_SMI                                                                                                                         = {
  2026: { monthly: 1221, daily: 40.7, annual: 17094, hogar: 9.55, eventual: 57.82, cite: "Real Decreto 126/2026, de 18 de febrero (BOE 18/02/2026)" },
  2027: { monthly: 1286, daily: 42.87, annual: 18004, hogar: 10.06, eventual: 60.88, cite: "Real Decreto 1013/2026, de 18 de noviembre (La Moncloa, 19/11/2026)" },
};
export function esSmi(x                                                              ) {
  const year = x.year === 2027 ? 2027 : 2026, t = ES_SMI[year];
  const pct = Math.min(100, pos(x.jornadaPct) || 100) / 100;
  const minAnnual = r2(t.annual * pct);
  const pay = x.annualGross === undefined || x.annualGross === null ? null : pos(x.annualGross);
  const v = verdict(pay, minAnnual);
  const n = (k        ) => k.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const items           = [
    { tone: "info", text: `SMI ${year}: ${n(t.monthly)} €/mes en 14 pagas o ${n(t.daily)} €/día; en cómputo anual, ${n(t.annual)} €.`, cite: t.cite },
    { tone: "info", text: pct < 1 ? `Con una jornada del ${r2(pct * 100)} %, el mínimo se cobra a prorrata: ${n(minAnnual)} € al año (${n(minAnnual / 12)} € al mes en 12 pagas).` : `En 12 pagas con las extras prorrateadas son ${n(t.annual / 12)} € al mes.`, cite: "RD art. 1: «Si se realizase jornada inferior se percibirá a prorrata»" },
    v.below === null ? { tone: "info", text: "Escriba su salario bruto anual para compararlo.", cite: "—" }
      : v.below ? { tone: "warn", text: `Su salario bruto anual (${n(pay )} €) queda ${n(v.shortfall)} € por debajo del SMI en cómputo anual.`, cite: "RD art. 3: comparación en cómputo anual" }
      : { tone: "good", text: `Su salario bruto anual (${n(pay )} €) alcanza el SMI en cómputo anual.`, cite: "RD art. 3" },
    { tone: "info", text: `Empleo de hogar por horas: ${n(t.hogar)} €/hora. Eventuales y temporeros de hasta 120 días: ${n(t.eventual)} €/jornada.`, cite: t.cite },
    { tone: "warn", text: "No se comprueban los salarios del convenio colectivo, que pueden ser más altos.", cite: "No verificado" },
  ];
  return { country: "ES"         , year, minAnnual, minMonthly14: t.monthly, pay, ...v, items };
}

// ── China: 最低工资规定 第十二条 (local standard: preset or typed) ──
/** 人社部 全国各地区最低工资标准情况（截至2026年10月1日）, same values as world-labor-pack-2026. */
export const CN_MIN_WAGE_PRESETS                                                                         = [
  { id: "beijing", name: "北京", monthly: 2540, hourly: 27.7 },
  { id: "shanghai", name: "上海", monthly: 2740, hourly: 25 },
  { id: "shenzhen", name: "深圳", monthly: 2700, hourly: 25.4 },
  { id: "guangdong1", name: "广东一档", monthly: 2680, hourly: null },
  { id: "guangdong2", name: "广东二档", monthly: 2300, hourly: null },
  { id: "guangdong3", name: "广东三档", monthly: 2040, hourly: null },
];
export function cnMinimumWage(x                                                                                                                                                      ) {
  const fullTime = x.fullTime !== false, std = pos(x.localStandard);
  const excluded = pos(x.overtimePay) + pos(x.specialAllowances) + pos(x.welfare);
  const counted = r2(Math.max(0, pos(x.wage) - excluded));
  const v = verdict(std ? counted : null, std || null);
  const months = fullTime ? Math.max(1, Math.round(pos(x.monthsOwed) || 1)) : 1;
  const backPay = r2(v.shortfall * months);
  const unit = fullTime ? "元/月" : "元/小时";
  const items           = [
    { tone: "info", text: fullTime ? "全日制劳动者适用月最低工资标准；非全日制适用小时最低工资标准。" : "非全日制劳动者适用小时最低工资标准。", cite: "最低工资规定 第五条" },
    { tone: "info", text: `比较时先剔除：延长工作时间工资、中班夜班高温低温井下有毒有害等特殊条件津贴、法定福利待遇。剔除 ${r2(excluded)} 元后计入 ${counted} ${unit}。`, cite: "最低工资规定 第十二条" },
    !std ? { tone: "warn", text: "请输入当地（省、市）现行最低工资标准。各地标准由省级政府公布，本工具不自带。", cite: "未核实：各地标准" }
      : v.below ? { tone: "warn", text: `计入部分比当地标准 ${std} ${unit} 少 ${v.shortfall} 元。${fullTime ? `${months} 个月应补发约 ${backPay} 元；` : ""}劳动保障行政部门可责令限期补发，并可责令按所欠工资的 1 至 5 倍支付赔偿金（约 ${backPay} ～ ${r2(backPay * 5)} 元）。`, cite: "最低工资规定 第十三条" }
      : { tone: "good", text: `计入部分达到当地标准 ${std} ${unit}。`, cite: "计算" },
    { tone: "warn", text: "当地标准是否含个人缴纳的社会保险费和住房公积金，各地规定不同，请看当地人社部门公布的说明。", cite: "未核实：各地口径" },
  ];
  return { country: "CN"         , fullTime, counted, excluded: r2(excluded), ...v, backPay, compensationMin: backPay, compensationMax: r2(backPay * 5), items };
}

// ── Taiwan: 最低工資 ──
const TW_MIN                                                                    = [
  { from: "2027-01-01", ...TW_MIN_WAGE_2027, cite: "勞動部新聞稿（115-09-24）、行政院核定（115-10-14）" },
  { from: "2026-01-01", ...TW_MIN_WAGE_2026, cite: "勞動部新聞稿（115-09-24）：現行月薪29,500元、時薪196元" },
];
export function twMinimumWage(x                                                      ) {
  const date = iso(x.date), row = TW_MIN.find((r) => date >= r.from) ?? null;
  const isHourly = !x.monthly && !!x.hourly;
  const pay = x.monthly ? pos(x.monthly) : x.hourly ? pos(x.hourly) : null;
  const min = row ? (isHourly ? row.hourly : row.monthly) : null;
  const v = verdict(pay, min);
  const nt = (n        ) => n.toLocaleString("zh-TW");
  const items           = row
    ? [
        { tone: "info", text: `${date} 適用最低工資：月薪 ${nt(row.monthly)} 元、時薪 ${nt(row.hourly)} 元。`, cite: row.cite },
        v.below === null ? { tone: "info", text: "輸入月薪或時薪即可比較。", cite: "—" }
          : v.below ? { tone: "warn", text: `您輸入的${isHourly ? "時薪" : "月薪"} ${nt(pay )} 元低於最低工資 ${nt(v.shortfall)} 元。`, cite: "計算" }
          : { tone: "good", text: `您輸入的${isHourly ? "時薪" : "月薪"} ${nt(pay )} 元已達最低工資。`, cite: "計算" },
        ...(date < "2027-01-01" ? [{ tone: "info"         , text: "116年1月1日起調整為月薪30,900元、時薪205元。", cite: "行政院核定（115-10-14）" }] : []),
        { tone: "warn", text: "加班費、津貼是否計入，以及部分工時、外籍家事勞工的規定，這裡不判斷。", cite: "未核實" },
      ]
    : [{ tone: "warn", text: "115年以前的金額未在這裡核實。", cite: "未核實" }];
  return { country: "TW"         , date, min, pay, ...v, items };
}

// ── Canada: federal minimum wage (federally regulated private sector) ──
export function caFederalMinimumWage(x                                                             ) {
  const date = iso(x.date), federal = date >= "2026-04-01" ? 18.15 : null;
  const prov = pos(x.provincialRate) || null;
  const min = federal === null ? null : Math.max(federal, prov ?? 0);
  const pay = x.hourly ? pos(x.hourly) : null;
  const v = verdict(pay, min);
  const items           = federal === null
    ? [{ tone: "warn", text: "The federal rate before 1 April 2026 was not verified here.", cite: "Not verified" }]
    : [
        { tone: "info", text: "Federal minimum wage: $18.15 an hour from 1 April 2026, for employees in the federally regulated private sector (for example banks, airlines, telecoms, interprovincial trucking).", cite: "canada.ca, Government of Canada raises the federal minimum wage (24 Mar 2026)" },
        prov !== null ? { tone: "info", text: `Your province or territory rate ($${prov.toFixed(2)}) ${prov > federal ? "is higher, so it applies" : "is not higher, so the federal rate applies"}: employers pay the higher of the two.`, cite: "canada.ca (24 Mar 2026)" }
          : { tone: "info", text: "If your province or territory has a higher rate, federally regulated employers must pay the higher one. Type it to compare.", cite: "canada.ca (24 Mar 2026)" },
        v.below === null ? { tone: "info", text: "Type your hourly wage to compare.", cite: "—" }
          : v.below ? { tone: "warn", text: `$${pay .toFixed(2)} is $${v.shortfall.toFixed(2)} an hour below $${min .toFixed(2)}.`, cite: "Own arithmetic" }
          : { tone: "good", text: `$${pay .toFixed(2)} meets the $${min .toFixed(2)} minimum.`, cite: "Own arithmetic" },
        { tone: "warn", text: "Provincial rates themselves are not stored here, and most jobs are provincially regulated: check your province's employment standards office.", cite: "Not verified: provincial rates" },
      ];
  return { country: "CA"         , date, federal, min, pay, ...v, items };
}

// ── Australia: National Minimum Wage (award and agreement free adults) ──
export function auNationalMinimumWage(x                                                      ) {
  const date = iso(x.date), known = date >= "2026-07-01";
  const min = known ? (x.casual ? 33.05 : 26.44) : null;
  const pay = x.hourly ? pos(x.hourly) : null;
  const v = verdict(pay, min);
  const items           = !known
    ? [{ tone: "warn", text: "Rates before 1 July 2026 were not verified here.", cite: "Not verified" }]
    : [
        { tone: "info", text: x.casual ? "Casual National Minimum Wage: $33.05 an hour, which includes the 25% casual loading." : "National Minimum Wage: $26.44 an hour, or $1,004.90 for a 38-hour week.", cite: "Fair Work Ombudsman, minimum wage increase media release (1 Jul 2026)" },
        { tone: "info", text: "It applies from the first full pay period starting on or after 1 July 2026.", cite: "Fair Work Ombudsman (1 Jul 2026)" },
        v.below === null ? { tone: "info", text: "Type your hourly rate to compare.", cite: "—" }
          : v.below ? { tone: "warn", text: `$${pay .toFixed(2)} is $${v.shortfall.toFixed(2)} an hour below $${min .toFixed(2)}, about $${r2(v.shortfall * 38).toFixed(2)} for a 38-hour week.`, cite: "Own arithmetic" }
          : { tone: "good", text: `$${pay .toFixed(2)} meets the $${min .toFixed(2)} minimum.`, cite: "Own arithmetic" },
        { tone: "warn", text: "Most workers are covered by an award with a higher minimum (awards rose 4.75% from 1 July 2026). Juniors, apprentices and trainees have other rates. Check the Fair Work pay guides.", cite: "Not computed: award rates" },
      ];
  return { country: "AU"         , date, min, weekly: known && !x.casual ? 1004.9 : null, pay, ...v, items };
}
