// Individual tax residency, batch 2 (2026-12-25, bundle C): Germany (§ 8, § 9 AO, § 1 EStG), China (个人所得税法第一条), Singapore (IRAS).
// General information only: not tax advice; tax treaties can override the result.
// Sources: gesetze-im-internet.de AO §8 §9 and EStG §1; chinatax.gov.cn 中华人民共和国个人所得税法; iras.gov.sg "Working out my tax residency".
// Not computed because not verified here: DE erweiterte unbeschränkte Steuerpflicht (§ 1 Abs. 2 EStG) and the Grundfreibetrag amount,
// CN rules for non-domiciled people over several years (六年规则), SG Not Ordinarily Resident scheme.

export const RESIDENCY2_AS_OF = "2026-12-25";
export type Tone = "warn" | "info" | "good";
export type RItem = { tone: Tone; text: string; cite: string };
export type Verdict = "resident" | "nonresident" | "depends";

const days = (n: unknown) => Math.max(0, Math.min(366, Math.floor(Number(n) || 0)));
const months = (n: unknown) => Math.max(0, Math.min(120, Number(n) || 0));

// ── Germany ─────────────────────────────────────────────────────────
export function deResidency(x: { wohnsitz?: boolean; stayMonths?: number; privateStayOnly?: boolean }) {
  const m = months(x.stayMonths);
  let verdict: Verdict;
  let rule: string;
  if (x.wohnsitz) { verdict = "resident"; rule = "Wohnsitz im Inland (§ 8 AO)"; }
  else if (m > 6 && !(x.privateStayOnly && m <= 12)) { verdict = "resident"; rule = "Gewöhnlicher Aufenthalt: zusammenhängender Aufenthalt von mehr als sechs Monaten (§ 9 Satz 2 AO)"; }
  else if (m > 6) { verdict = "nonresident"; rule = "Mehr als sechs Monate, aber nur zu Besuchs-, Erholungs-, Kur- oder ähnlichen privaten Zwecken und nicht länger als ein Jahr (§ 9 Satz 3 AO)"; }
  else { verdict = x.wohnsitz === false ? "nonresident" : "depends"; rule = "Kein Wohnsitz angegeben und nicht mehr als sechs Monate Aufenthalt"; }
  const items: RItem[] = [
    { tone: "info", text: `${rule}. Wer im Inland einen Wohnsitz oder seinen gewöhnlichen Aufenthalt hat, ist unbeschränkt einkommensteuerpflichtig, also mit dem Welteinkommen.`, cite: "§ 1 Abs. 1 EStG" },
    { tone: "info", text: "Wohnsitz heißt: eine Wohnung unter Umständen innehaben, die darauf schließen lassen, dass man sie beibehalten und benutzen wird. Kurzfristige Unterbrechungen des Aufenthalts bleiben bei den sechs Monaten unberücksichtigt.", cite: "§ 8, § 9 AO" },
    { tone: "info", text: "Ohne Wohnsitz und gewöhnlichen Aufenthalt können Sie auf Antrag als unbeschränkt steuerpflichtig behandelt werden, wenn mindestens 90 % Ihrer Einkünfte der deutschen Einkommensteuer unterliegen oder die übrigen Einkünfte den Grundfreibetrag nicht übersteigen (Bescheinigung der ausländischen Steuerbehörde nötig).", cite: "§ 1 Abs. 3 EStG" },
    { tone: "warn", text: "Ein Doppelbesteuerungsabkommen kann bestimmen, welcher Staat besteuern darf. Das wird hier nicht geprüft.", cite: "—" },
  ];
  return { asOf: RESIDENCY2_AS_OF, verdict, stayMonths: m, items };
}

// ── China ───────────────────────────────────────────────────────────
export function cnResidency(x: { domicile?: boolean; days: number }) {
  const d = days(x.days);
  const verdict: Verdict = x.domicile || d >= 183 ? "resident" : "nonresident";
  const rule = x.domicile ? "在中国境内有住所" : d >= 183 ? `无住所，一个纳税年度内在境内居住累计满183天（${d}天）` : `无住所，一个纳税年度内在境内居住累计不满183天（${d}天）`;
  const items: RItem[] = [
    { tone: "info", text: `${rule}。居民个人从中国境内和境外取得的所得都要缴纳个人所得税；非居民个人只就从中国境内取得的所得缴纳。`, cite: "个人所得税法第一条" },
    { tone: "info", text: "纳税年度自公历1月1日起至12月31日止，183天按这一年累计计算。", cite: "个人所得税法第一条" },
    { tone: "warn", text: "无住所个人连续多年居住时境外所得的免税规定、以及税收协定的判定，这里没有计算。", cite: "—" },
  ];
  return { asOf: RESIDENCY2_AS_OF, verdict, days: d, items };
}

// ── Singapore ───────────────────────────────────────────────────────
export type SgRole = "employee" | "director" | "entertainer" | "professional";
export function sgResidency(x: { days: number; threeConsecutiveYears?: boolean; twoYearContinuous183?: boolean; role?: SgRole }) {
  const d = days(x.days);
  const role: SgRole = x.role ?? "employee";
  const twoYearOk = !!x.twoYearContinuous183 && role === "employee";
  let verdict: Verdict;
  let rule: string;
  if (d >= 183) { verdict = "resident"; rule = `Stayed or worked in Singapore at least 183 days in the calendar year (${d} days)`; }
  else if (x.threeConsecutiveYears) { verdict = "resident"; rule = "Three-year administrative concession: stayed or worked continuously for 3 consecutive years"; }
  else if (twoYearOk) { verdict = "resident"; rule = "Two-year administrative concession: employment across 2 calendar years with a continuous stay of at least 183 days"; }
  else { verdict = "nonresident"; rule = x.twoYearContinuous183 ? "The two-year concession does not apply to company directors, public entertainers or professionals" : `Fewer than 183 days (${d}) and no concession applies`; }
  const items: RItem[] = [
    { tone: "info", text: `${rule}. The test looks at the calendar year before the Year of Assessment.`, cite: "IRAS — Working out my tax residency" },
    { tone: "info", text: "Under the three-year concession you are treated as resident for all 3 years, even if you were here fewer than 183 days in the first and third years. Under the two-year concession the 183 days can include presence immediately before or after the employment.", cite: "IRAS" },
    { tone: "warn", text: "Resident and non-resident rates, the Not Ordinarily Resident scheme and tax treaties are not checked here.", cite: "—" },
  ];
  return { asOf: RESIDENCY2_AS_OF, verdict, days: d, items };
}

export const RESIDENCY2_SOURCES = {
  de: ["https://www.gesetze-im-internet.de/ao_1977/__8.html", "https://www.gesetze-im-internet.de/ao_1977/__9.html", "https://www.gesetze-im-internet.de/estg/__1.html"],
  cn: ["https://www.chinatax.gov.cn/n810219/n810744/n3752930/n3752974/c3970366/content.html"],
  sg: ["https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/working-out-my-tax-residency"],
} as const;
