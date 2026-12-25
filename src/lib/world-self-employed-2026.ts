// Self-employed tax, bundle C (2026-12-25): Germany Gewerbesteuer for sole traders and partnerships (§ 11, § 16 GewStG, § 35 EStG),
// Taiwan 執行業務所得 by the 一百十四年度執行業務者費用標準, Singapore self-employed MediSave (CPF 2026 rates), Australia sole trader tax with
// the small business income tax offset (ATO). General information only: not tax advice.
// Sources: gesetze-im-internet.de GewStG §11 §16, EStG §35; law-out.mof.gov.tw GL011721; cpf.gov.sg MARates2026.pdf; ato.gov.au resident rates and SBITO.
// Not computed because not verified here: DE Hinzurechnungen/Kürzungen (§§ 8, 9 GewStG) and the § 35 cap by the income tax share;
// TW 著作人 exemption amount and NHI-based doctor rates; SG pensioner phase-in and Notice of Computation timing; AU Medicare levy low-income reduction and surcharge.

export const SELF_EMPLOYED_AS_OF = "2026-12-25";
export type Tone = "warn" | "info" | "good";
export type SItem = { tone: Tone; text: string; cite: string };

const money = (n: unknown) => Math.max(0, Number(n) || 0);
const r2 = (n: number) => Math.round(n * 100) / 100;

// ── Germany: Gewerbesteuer ──────────────────────────────────────────
export const DE_GEWST = { freibetrag: 24_500, messzahl: 0.035, mindestHebesatz: 280, anrechnungFaktor: 4 } as const;
export function deGewerbesteuer(x: { profit: number; hebesatz: number; corporation?: boolean }) {
  const rounded = Math.floor(money(x.profit) / 100) * 100;
  const freibetrag = x.corporation ? 0 : Math.min(DE_GEWST.freibetrag, rounded);
  const base = rounded - freibetrag;
  const messbetrag = r2(base * DE_GEWST.messzahl);
  const hebesatz = Math.max(DE_GEWST.mindestHebesatz, Math.floor(Number(x.hebesatz) || 0));
  const gewerbesteuer = r2(messbetrag * hebesatz / 100);
  const anrechnung = x.corporation ? 0 : r2(Math.min(messbetrag * DE_GEWST.anrechnungFaktor, gewerbesteuer));
  const items: SItem[] = [
    { tone: "info", text: `Gewerbeertrag auf volle 100 € abgerundet: ${rounded.toLocaleString("de-DE")} €${x.corporation ? "" : `, minus Freibetrag ${freibetrag.toLocaleString("de-DE")} €`}. Steuermessbetrag = 3,5 % = ${messbetrag.toLocaleString("de-DE")} €.`, cite: "§ 11 GewStG" },
    { tone: "info", text: `Gewerbesteuer = Messbetrag × Hebesatz ${hebesatz} % = ${gewerbesteuer.toLocaleString("de-DE")} €. Ohne eigenen Hebesatz der Gemeinde gelten 280 %.`, cite: "§ 16 GewStG" },
    x.corporation
      ? { tone: "info", text: "Kapitalgesellschaften haben keinen Freibetrag und keine Anrechnung auf die Einkommensteuer.", cite: "§ 11 GewStG, § 35 EStG" }
      : { tone: "good", text: `Die Einkommensteuer sinkt um das 4,0-fache des Messbetrags, höchstens um die tatsächlich zu zahlende Gewerbesteuer: ${anrechnung.toLocaleString("de-DE")} €.`, cite: "§ 35 EStG" },
    { tone: "warn", text: "Der Gewinn wird hier als Gewerbeertrag angenommen. Hinzurechnungen und Kürzungen sowie die Begrenzung der Anrechnung auf die anteilige Einkommensteuer werden nicht berechnet.", cite: "§§ 8, 9 GewStG, § 35 EStG" },
  ];
  return { asOf: SELF_EMPLOYED_AS_OF, rounded, freibetrag, messbetrag, hebesatz, gewerbesteuer, anrechnung, netBurden: r2(gewerbesteuer - anrechnung), items };
}

// ── Taiwan: 執行業務所得 (一百十四年度費用標準) ─────────────────────
export const TW_PRACTICE_RATES = {
  lawyer: { label: "律師", rate: 0.30 },
  lawyerLegalAid: { label: "律師（法律扶助、義務辯護收入）", rate: 0.50 },
  accountant: { label: "會計師", rate: 0.35 },
  architect: { label: "建築師", rate: 0.35 },
  engineer: { label: "技師", rate: 0.35 },
  landAgent: { label: "地政士", rate: 0.30 },
  bookkeeper: { label: "記帳士", rate: 0.35 },
  artist: { label: "書畫家", rate: 0.30 },
  performer: { label: "演藝人員（演員、歌手、模特兒、節目主持人等）", rate: 0.45 },
  brokerInsurance: { label: "保險經紀人", rate: 0.26 },
  broker: { label: "一般經紀人", rate: 0.20 },
} as const;
export type TwPractice = keyof typeof TW_PRACTICE_RATES;
export function twPracticeIncome(x: { profession: TwPractice; receipts: number }) {
  const p = TW_PRACTICE_RATES[x.profession] ?? TW_PRACTICE_RATES.lawyer;
  const receipts = money(x.receipts);
  const expenses = Math.round(receipts * p.rate);
  const income = receipts - expenses;
  const items: SItem[] = [
    { tone: "info", text: `${p.label}未依法記帳或無法提供憑證時，費用按收入的 ${Math.round(p.rate * 100)}% 計算：費用 ${expenses.toLocaleString("zh-TW")} 元，執行業務所得 ${income.toLocaleString("zh-TW")} 元。`, cite: "一百十四年度執行業務者費用標準" },
    { tone: "info", text: "這是 114 年度（2025 年所得、2026 年 5 月申報）的標準。設帳記載並保存憑證的，按實際收入減必要費用計算。", cite: "財政部" },
    { tone: "warn", text: "著作人稿費版稅的免稅額、醫師依健保點數計算的費用，以及綜合所得稅額本身不在此計算。", cite: "—" },
  ];
  return { asOf: SELF_EMPLOYED_AS_OF, label: p.label, rate: p.rate, receipts, expenses, income, items };
}

// ── Singapore: self-employed MediSave (2026) ────────────────────────
type SgBand = { low: number; base: number; slope: number; full: number; cap: number };
const SG_MA: Record<"u35" | "u45" | "u50" | "o50", SgBand> = {
  u35: { low: 0.04, base: 480, slope: 0.16, full: 0.08, cap: 7_680 },
  u45: { low: 0.045, base: 540, slope: 0.18, full: 0.09, cap: 8_640 },
  u50: { low: 0.05, base: 600, slope: 0.20, full: 0.10, cap: 9_600 },
  o50: { low: 0.0525, base: 630, slope: 0.21, full: 0.105, cap: 10_080 },
};
export function sgSelfEmployedMedisave(x: { nti: number; age: number }) {
  const nti = money(x.nti);
  const age = Math.max(0, Number(x.age) || 0);
  const key = age < 35 ? "u35" : age < 45 ? "u45" : age < 50 ? "u50" : "o50";
  const b = SG_MA[key];
  let contribution = 0;
  let rule: string;
  if (nti <= 6_000) rule = "Net trade income of $6,000 or less: no MediSave contribution is required";
  else if (nti <= 12_000) { contribution = nti * b.low; rule = `${(b.low * 100).toFixed(2)}% of net trade income`; }
  else if (nti <= 18_000) { contribution = b.base + b.slope * (nti - 12_000); rule = `Phase-in: $${b.base} + ${b.slope} × (NTI − $12,000)`; }
  else { contribution = Math.min(nti * b.full, b.cap); rule = `${(b.full * 100).toFixed(2)}% of net trade income, capped at $${b.cap.toLocaleString("en-SG")}`; }
  contribution = r2(contribution);
  const items: SItem[] = [
    { tone: "info", text: `${rule}. MediSave due: $${contribution.toLocaleString("en-SG")} for the year.`, cite: "CPF Board — MediSave contribution rates for self-employed persons, 2026" },
    { tone: "info", text: "Rates depend on your age and your net trade income (NTI) for the year. You pay after receiving the Notice of Computation from IRAS.", cite: "CPF Board, IRAS" },
    { tone: "warn", text: "Pensioners have lower rates (6% cap) that are not computed here. Voluntary contributions and tax relief are not included.", cite: "CPF Board" },
  ];
  return { asOf: SELF_EMPLOYED_AS_OF, ageBand: key, nti, contribution, items };
}

// ── Australia: sole trader tax with the small business income tax offset ──
const AU_RATES = {
  "2026-27": [[18_200, 0, 0], [45_000, 0, 0.15], [135_000, 4_020, 0.30], [190_000, 31_020, 0.37], [Infinity, 51_370, 0.45]],
  "2025-26": [[18_200, 0, 0], [45_000, 0, 0.16], [135_000, 4_288, 0.30], [190_000, 31_288, 0.37], [Infinity, 51_638, 0.45]],
} as const;
export type AuYear = keyof typeof AU_RATES;
export function auResidentTax(taxable: number, year: AuYear = "2026-27") {
  const t = money(taxable);
  const rows = AU_RATES[year] ?? AU_RATES["2026-27"];
  let prev = 0;
  for (const [top, base, rate] of rows) {
    if (t <= top) return r2(base + (t - Math.max(prev, 18_200)) * rate * (rate ? 1 : 0));
    prev = top;
  }
  return 0;
}
export function auSoleTrader(x: { netBusinessIncome: number; otherTaxable?: number; year?: AuYear; turnoverUnder5m?: boolean }) {
  const year: AuYear = x.year === "2025-26" ? "2025-26" : "2026-27";
  const nbi = money(x.netBusinessIncome);
  const taxable = nbi + money(x.otherTaxable);
  const tax = auResidentTax(taxable, year);
  const eligible = x.turnoverUnder5m !== false;
  const share = taxable > 0 ? Math.min(1, nbi / taxable) : 0;
  const offset = eligible ? r2(Math.min(1_000, tax * share * 0.16)) : 0;
  const medicare = r2(taxable * 0.02);
  const total = r2(Math.max(0, tax - offset) + medicare);
  const items: SItem[] = [
    { tone: "info", text: `Taxable income $${taxable.toLocaleString("en-AU")}: income tax at ${year} resident rates $${tax.toLocaleString("en-AU")}.`, cite: "ATO — Tax rates for Australian residents" },
    eligible
      ? { tone: "good", text: `Small business income tax offset: 16% of the tax on your net small business income, up to $1,000 = $${offset.toLocaleString("en-AU")}. Aggregated turnover must be under $5 million.`, cite: "ATO — Small business income tax offset" }
      : { tone: "info", text: "No small business income tax offset: aggregated turnover is $5 million or more.", cite: "ATO" },
    { tone: "info", text: `Medicare levy 2% of taxable income: $${medicare.toLocaleString("en-AU")}. Estimated total $${total.toLocaleString("en-AU")}.`, cite: "ATO" },
    { tone: "warn", text: "Assumes a full-year resident with the tax-free threshold. Medicare levy low-income reduction and surcharge, other offsets and PAYG instalments are not computed.", cite: "—" },
  ];
  return { asOf: SELF_EMPLOYED_AS_OF, year, taxable, tax, offset, medicare, total, items };
}

export const SELF_EMPLOYED_SOURCES = {
  de: ["https://www.gesetze-im-internet.de/gewstg/__11.html", "https://www.gesetze-im-internet.de/gewstg/__16.html", "https://www.gesetze-im-internet.de/estg/__35.html"],
  tw: ["https://law-out.mof.gov.tw/LawContent.aspx?id=GL011721"],
  sg: ["https://www.cpf.gov.sg/content/dam/web/member/faq/growing-your-savings/documents/MARates2026.pdf"],
  au: ["https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents", "https://www.ato.gov.au/businesses-and-organisations/income-deductions-and-concessions/income-and-deductions-for-business/concessions-offsets-and-rebates/small-business-income-tax-offset"],
} as const;
