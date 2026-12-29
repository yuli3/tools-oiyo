// Student loan repayment and medical cost caps, bundle A (2026-12-25, 세운 「전부 진행」 승인).
// General information only. Sources read 2026-12-25:
// - US RAP: Edfinancial (studentaid.gov servicer) "Repayment Assistance Plan" and Illinois Attorney General RAP sheet:
//   payment = % of AGI ÷ 12 (1% for $10,000–$20,000 … 10% above $100,000; $120 a year at $10,000 or less),
//   minus $50 a month per dependent, at least $10; apply from 1 July 2026; forgiveness after 360 qualifying payments.
// - JP JASSO 所得連動返還方式 (第一種, 2017年4月以降採用): (課税対象所得 − 子1人33万円) × 9% ÷ 12, 1円未満切捨て, 最低2,000円.
// - DE BAföG (Deutsches Studierendenwerk FAQ 01/2026): Darlehensteil höchstens 10.010 € zurück, Rate 130 €/Monat
//   (390 € vierteljährlich), Beginn 5 Jahre nach Ende der Förderungshöchstdauer; 77 Raten bei Freistellung.
// - US ACA: HealthCare.gov out-of-pocket maximum: 2026 $10,600 / $21,200 family; 2027 $12,000 / $24,000.
// - JP 高額療養費 (港区 国民健康保険「令和8年8月から高額療養費の自己負担限度額が変わります」, 70歳未満).
// - DE Belastungsgrenze (BMG, Stand 13.04.2026): 2 % der jährlichen Bruttoeinnahmen zum Lebensunterhalt, 1 % für
//   schwerwiegend chronisch Kranke; Freibeträge für Angehörige nennt die Krankenkasse (hier Eingabe).

import { pickWorldYear } from "./world-year.ts";
export const LOANS_MEDICAL_AS_OF = "2026-12-25";
export type Tone = "warn" | "info" | "good";
export type AItem = { tone: Tone; text: string; cite: string };
const r2 = (n: number) => Math.round(n * 100) / 100;
const z = (n: unknown) => (Number.isFinite(Number(n)) ? Math.max(0, Number(n)) : 0);

// ── US Repayment Assistance Plan ──
const RAP_CITE = "Edfinancial / studentaid.gov RAP; Illinois Attorney General RAP sheet";
export function usRapPayment(x: { agi: number; dependents?: number }) {
  const agi = z(x.agi), deps = Math.round(z(x.dependents));
  const pct = agi <= 10_000 ? 0 : Math.min(10, Math.ceil((agi - 10_000) / 10_000));
  const yearly = agi <= 10_000 ? 120 : (agi * pct) / 100;
  const beforeDeps = yearly / 12;
  const monthly = Math.max(10, r2(beforeDeps - 50 * deps));
  const items: AItem[] = [
    { tone: "info", text: agi <= 10_000 ? "AGI of $10,000 or less: $120 a year, so $10 a month." : `AGI of $${agi.toLocaleString("en-US")} is in the ${pct}% band: ${pct}% × AGI ÷ 12 = $${r2(beforeDeps).toFixed(2)} a month.`, cite: RAP_CITE },
    deps > 0 ? { tone: "good", text: `${deps} dependent${deps === 1 ? "" : "s"} on your tax return: minus $50 each, so minus $${50 * deps}.`, cite: RAP_CITE } : { tone: "info", text: "Each dependent on your federal tax return lowers the payment by $50 a month.", cite: RAP_CITE },
    { tone: "info", text: "The payment is never below $10. If a full on-time payment cuts principal by less than $50, the Department adds up to $50; unpaid interest is not charged. What is left is forgiven after 360 qualifying payments (30 years).", cite: RAP_CITE },
    { tone: "warn", text: "RAP opened on 1 July 2026. The band edges are shown as the official sheet writes them ($10,000–$20,000 = 1%); check your servicer's figure.", cite: RAP_CITE },
  ];
  return { asOf: LOANS_MEDICAL_AS_OF, pct, monthly, yearly: r2(monthly * 12), items };
}

// ── Japan JASSO income-linked repayment ──
const JASSO_CITE = "JASSO 所得連動返還方式 返還月額の算出の概要";
export function jpJassoIncomeLinked(x: { taxableIncome: number; children?: number }) {
  const kids = Math.round(z(x.children));
  const base = Math.max(0, z(x.taxableIncome) - 330_000 * kids);
  const calc = Math.floor((base * 0.09) / 12);
  const monthly = Math.max(2000, calc);
  const items: AItem[] = [
    { tone: "info", text: `課税対象所得から子ども${kids}人分（1人33万円）を引いた${base.toLocaleString("ja-JP")}円 × 9% ÷ 12 = ${calc.toLocaleString("ja-JP")}円。`, cite: JASSO_CITE },
    calc < 2000 ? { tone: "good", text: "2,000円未満なので、返還月額は最低の2,000円です。", cite: JASSO_CITE } : { tone: "info", text: "毎年の所得で返還月額が見直されます。", cite: JASSO_CITE },
    { tone: "info", text: "対象は2017年4月以降に採用された第一種奨学金です。被扶養者の場合は扶養者の所得も合算します（授業料後払い制度を除く）。", cite: JASSO_CITE },
  ];
  return { asOf: LOANS_MEDICAL_AS_OF, monthly, yearly: monthly * 12, items };
}

// ── Germany BAföG ──
export const BAFOEG = { cap: 10_010, rate: 130, quarter: 390, startYears: 5, lowIncomeRates: 77 } as const;
const BAFOEG_CITE = "Deutsches Studierendenwerk, FAQ BAföG 01/2026";
export function deBafoegRepayment(x: { loanPart: number; endYear?: number }) {
  const loan = z(x.loanPart);
  const due = Math.min(loan, BAFOEG.cap);
  const months = Math.ceil(due / BAFOEG.rate);
  const start = x.endYear ? Math.round(x.endYear) + BAFOEG.startYears : null;
  const items: AItem[] = [
    { tone: loan > BAFOEG.cap ? "good" : "info", text: loan > BAFOEG.cap ? `Vom Darlehensteil (${loan.toLocaleString("de-DE")} €) müssen höchstens 10.010 € zurückgezahlt werden.` : `Zurückzuzahlen: ${due.toLocaleString("de-DE")} € (Obergrenze 10.010 €).`, cite: BAFOEG_CITE },
    { tone: "info", text: `In der Regel 130 € im Monat, vierteljährlich 390 € abgebucht: etwa ${months} Monatsraten.`, cite: BAFOEG_CITE },
    { tone: "info", text: start ? `Beginn etwa ${start}: fünf Jahre nach dem Ende der Förderungshöchstdauer, nicht nach dem Studienende.` : "Die Rückzahlung beginnt fünf Jahre nach dem Ende der Förderungshöchstdauer.", cite: BAFOEG_CITE },
    { tone: "info", text: "Bei geringem Einkommen kann man sich freistellen lassen; mit kleineren Raten ist man nach 77 Raten schuldenfrei. Ein Nachlass für vorzeitige Rückzahlung gibt es nur auf Antrag.", cite: BAFOEG_CITE },
  ];
  return { asOf: LOANS_MEDICAL_AS_OF, due, months, startYear: start, items };
}

// ── US ACA out-of-pocket maximum ──
export const ACA_OOP = { 2026: [10_600, 21_200], 2027: [12_000, 24_000] } as const;
const ACA_CITE = "HealthCare.gov, out-of-pocket maximum/limit";
export function usAcaOutOfPocket(x: { year?: 2026 | 2027; family?: boolean; expectedCostShare?: number }) {
  const year = pickWorldYear(x.year); // plan year = calendar year unless chosen
  const cap = ACA_OOP[year][x.family ? 1 : 0];
  const share = z(x.expectedCostShare);
  const pay = Math.min(cap, share);
  const items: AItem[] = [
    { tone: "info", text: `For a ${year} Marketplace plan the out-of-pocket maximum is at most $${cap.toLocaleString("en-US")} (${x.family ? "family" : "individual"}). Your plan's own limit can be lower.`, cite: ACA_CITE },
    share > cap ? { tone: "good", text: `Deductibles, copays and coinsurance of $${share.toLocaleString("en-US")} stop at $${cap.toLocaleString("en-US")}: the plan pays 100% of covered in-network care after that.`, cite: ACA_CITE } : { tone: "info", text: `Your expected cost share of $${share.toLocaleString("en-US")} is under the limit.`, cite: ACA_CITE },
    { tone: "warn", text: "Premiums, out-of-network care and services the plan does not cover do not count toward the limit.", cite: ACA_CITE },
  ];
  return { asOf: LOANS_MEDICAL_AS_OF, year, cap, pay, items };
}

// ── Japan 高額療養費 (70歳未満, 令和8年8月から) ──
export type KogakuBand = "a" | "i" | "u" | "e" | "o";
export const KOGAKU_2026_08: Record<KogakuBand, { base: number; threshold: number | null; many: number; yearCap: number; label: string }> = {
  a: { base: 270_300, threshold: 901_000, many: 140_100, yearCap: 1_680_000, label: "ア（賦課基準額901万円超）" },
  i: { base: 179_100, threshold: 597_000, many: 93_000, yearCap: 1_100_000, label: "イ（600万円超〜901万円以下）" },
  u: { base: 85_800, threshold: 286_000, many: 44_400, yearCap: 530_000, label: "ウ（210万円超〜600万円以下）" },
  e: { base: 61_500, threshold: null, many: 44_400, yearCap: 530_000, label: "エ（210万円以下）" },
  o: { base: 36_900, threshold: null, many: 24_600, yearCap: 290_000, label: "オ（住民税非課税）" },
};
const KOGAKU_CITE = "港区 国民健康保険「令和8年8月から高額療養費の自己負担限度額が変わります」（70歳未満）";
export function jpKogakuLimit(x: { band: KogakuBand; totalMedicalCost: number; manyTimes?: boolean; copayRate?: number }) {
  const b = KOGAKU_2026_08[x.band] ?? KOGAKU_2026_08.u;
  const total = z(x.totalMedicalCost);
  const limit = x.manyTimes ? b.many : b.threshold === null ? b.base : Math.floor(b.base + Math.max(0, total - b.threshold) * 0.01);
  const copay = Math.floor(total * (x.copayRate ?? 0.3));
  const refund = Math.max(0, copay - limit);
  const items: AItem[] = [
    { tone: "info", text: `${b.label}: ${x.manyTimes ? "年4回目以降は" : b.threshold === null ? "月の上限は" : `${b.base.toLocaleString("ja-JP")}円 ＋（総医療費 − ${b.threshold.toLocaleString("ja-JP")}円）× 1% で`} ${limit.toLocaleString("ja-JP")}円。`, cite: KOGAKU_CITE },
    refund > 0 ? { tone: "good", text: `窓口負担${copay.toLocaleString("ja-JP")}円のうち、${refund.toLocaleString("ja-JP")}円が払い戻し（限度額適用認定証やマイナ保険証なら窓口で上限まで）。`, cite: KOGAKU_CITE } : { tone: "info", text: `窓口負担${copay.toLocaleString("ja-JP")}円は上限以下です。`, cite: KOGAKU_CITE },
    { tone: "info", text: `令和8年8月から年間上限（8月〜翌年7月）${b.yearCap.toLocaleString("ja-JP")}円も加わりました。超えた分は保険者から還付されます。`, cite: KOGAKU_CITE },
    { tone: "warn", text: "70歳以上、世帯合算、食事代・差額ベッド代は計算していません。令和9年8月以降の限度額は改めて公表されます。", cite: KOGAKU_CITE },
  ];
  return { asOf: LOANS_MEDICAL_AS_OF, limit, copay, refund, yearCap: b.yearCap, items };
}

// ── Germany Belastungsgrenze ──
const BG_CITE = "Bundesgesundheitsministerium, Belastungsgrenze (Stand 13.04.2026)";
export function deBelastungsgrenze(x: { grossIncome: number; allowances?: number; chronic?: boolean; paidSoFar?: number }) {
  const base = Math.max(0, z(x.grossIncome) - z(x.allowances));
  const rate = x.chronic ? 0.01 : 0.02;
  const limit = r2(base * rate);
  const paid = z(x.paidSoFar);
  const items: AItem[] = [
    { tone: "info", text: `${x.chronic ? "1 %" : "2 %"} von ${base.toLocaleString("de-DE")} € (Bruttoeinnahmen des Haushalts minus Freibeträge) = ${limit.toLocaleString("de-DE", { minimumFractionDigits: 2 })} € Zuzahlungen im Jahr.`, cite: BG_CITE },
    paid >= limit && limit > 0 ? { tone: "good", text: `Bereits ${paid.toLocaleString("de-DE")} € gezahlt: Befreiung für den Rest des Jahres bei der Krankenkasse beantragen.`, cite: BG_CITE } : { tone: "info", text: `Noch ${Math.max(0, r2(limit - paid)).toLocaleString("de-DE")} € bis zur Grenze. Quittungen sammeln.`, cite: BG_CITE },
    { tone: "info", text: "Die Freibeträge für Ehepartner und Kinder nennt Ihre Krankenkasse; hier geben Sie sie selbst ein.", cite: BG_CITE },
  ];
  return { asOf: LOANS_MEDICAL_AS_OF, limit, remaining: Math.max(0, r2(limit - paid)), items };
}
