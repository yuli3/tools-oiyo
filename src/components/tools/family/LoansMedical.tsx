// Student loan repayment + medical cost caps, bundle A (2026-12-25). Logic: lib/world-loans-medical-2026.ts
import { useState } from "react";
import { BAFOEG, KOGAKU_2026_08, LOANS_MEDICAL_AS_OF, type KogakuBand, deBafoegRepayment, deBelastungsgrenze, jpJassoIncomeLinked, jpKogakuLimit, usAcaOutOfPocket, usRapPayment } from "../../../lib/world-loans-medical-2026";
import LaborResult from "../labor/LaborResult";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import { VizLangProvider, type VizText } from "../viz/i18n";
import { track } from "../viz/track";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { worldYear } from "../../../lib/world-year";

export type LoansMedicalTool = "us-rap" | "jp-jasso" | "de-bafoeg" | "us-aca" | "jp-kogaku" | "de-bg";
export const LOANS_MEDICAL_TOOL_ID: Record<LoansMedicalTool, string> = {
  "us-rap": "us-student-loan-rap-calculator-2026", "jp-jasso": "jasso-shotoku-rendo-henkan-keisan", "de-bafoeg": "bafoeg-rueckzahlung-rechner",
  "us-aca": "us-aca-out-of-pocket-maximum-2026-2027", "jp-kogaku": "kogaku-ryoyohi-keisan-2026-08", "de-bg": "zuzahlung-belastungsgrenze-rechner-2026",
};
const DE_TEXT: Partial<VizText> = { modeGroup: "Ansicht", easy: "Einfach", easyHint: "Nur das Wichtigste", expert: "Ausführlich", expertHint: "Mit Rechtsgrundlagen", table: "Als Tabelle zeigen", caseHead: ["Fall", "Betrag"], now: " (jetzt)", diff: "Unterschied" };
const fmt = (cur: string, loc: string, digits = 0) => (n: number) => new Intl.NumberFormat(loc, { style: "currency", currency: cur, maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
const check = (label: string, v: boolean, set: (x: boolean) => void) => (
  <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v} onChange={(e) => set(e.target.checked)} />{label}</label>
);

export default function LoansMedical({ tool }: { tool: LoansMedicalTool }) {
  const id = LOANS_MEDICAL_TOOL_ID[tool];
  const [mode, setMode] = useAdvisoryMode(id);
  const easy = mode === "easy";
  const init: Record<LoansMedicalTool, number> = { "us-rap": 60_000, "jp-jasso": 2_000_000, "de-bafoeg": 15_000, "us-aca": 25_000, "jp-kogaku": 1_000_000, "de-bg": 40_000 };
  const [v, setV] = useState(init[tool]);
  const [k, setK] = useState(0);
  const [x, setX] = useState(tool === "de-bafoeg" ? 2026 : 0);
  const [flag, setFlag] = useState(tool === "us-aca" ? worldYear() === 2027 : false);
  const [band, setBand] = useState<KogakuBand>("u");
  const upd = <T,>(set: (a: T) => void) => (a: T) => { set(a); track("tool_calculate", { tool_id: id }, true); };
  const num = (label: string, val: number, set: (a: number) => void, suffix?: string, step = 1, int = false) => (
    <NumberField label={label} value={val} onChange={upd((a: number) => set(int ? Math.max(0, Math.round(a)) : Math.max(0, a)))} suffix={suffix} step={step} />
  );
  const toggle = <ModeToggle mode={mode} onChange={setMode} />;
  const enNote = (src: string) => `General information from ${src}, not financial or legal advice. Checked ${LOANS_MEDICAL_AS_OF}. Nothing you type leaves your browser.`;

  if (tool === "us-rap") {
    const r = usRapPayment({ agi: v, dependents: k });
    const f = fmt("USD", "en-US", 2);
    return (
      <VizLangProvider value={{ lang: "en", currency: "USD" }}>
        <div className="space-y-4">
          {toggle}
          {num(easy ? "Your income (adjusted gross income)" : "Adjusted gross income (AGI)", v, setV, "USD", 1000)}
          {num("Dependents on your tax return", k, setK, undefined, 1, true)}
          <LaborResult mode={mode} headline={`About ${f(r.monthly)} a month under RAP`} sub={`${r.pct}% band · ${f(r.yearly)} a year`} items={r.items} dates={[]} datesTitle="Dates" note={enNote("Federal Student Aid servicer and state guidance on the Repayment Assistance Plan")} />
          <CompareBars title="Monthly payment by income" items={[30_000, 60_000, 90_000, 120_000].map((a) => ({ label: `$${a / 1000}k AGI`, value: usRapPayment({ agi: a, dependents: k }).monthly, current: Math.abs(a - v) < 15_000 }))} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (tool === "us-aca") {
    const year = flag ? 2027 : 2026;
    const r = usAcaOutOfPocket({ year, family: k > 0, expectedCostShare: v });
    const f = fmt("USD", "en-US");
    return (
      <VizLangProvider value={{ lang: "en", currency: "USD" }}>
        <div className="space-y-4">
          {toggle}
          {num("Expected deductibles, copays and coinsurance this year", v, setV, "USD", 500)}
          {check("Family plan (more than one person)", k > 0, upd((a: boolean) => setK(a ? 1 : 0)))}
          {check("Plan year 2027", flag, upd(setFlag))}
          <LaborResult mode={mode} headline={`You pay at most ${f(r.cap)} in ${year}`} sub={`Your estimate: ${f(r.pay)}`} items={r.items} dates={[]} datesTitle="Dates" note={enNote("HealthCare.gov")} />
          <CompareBars title="Your cost share and the limit" items={[{ label: "Without a limit", value: v }, { label: "With the limit", value: r.pay, current: true }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (tool === "jp-jasso") {
    const r = jpJassoIncomeLinked({ taxableIncome: v, children: k });
    const f = fmt("JPY", "ja-JP");
    return (
      <VizLangProvider value={{ lang: "ja", currency: "JPY" }}>
        <div className="space-y-4">
          {toggle}
          {num(easy ? "前年の所得（課税対象所得）" : "課税対象所得（住民税の課税標準額などから算出）", v, setV, "円", 10_000)}
          {num("扶養している子ども", k, setK, "人", 1, true)}
          <LaborResult mode={mode} headline={`返還月額は約${f(r.monthly)}`} sub={`年間${f(r.yearly)}（毎年見直し）`} items={r.items} dates={[]} datesTitle="日程"
            note={`日本学生支援機構（JASSO）の公表内容による一般的な情報です。実際の月額はJASSOが決めます。${LOANS_MEDICAL_AS_OF}確認。入力内容はブラウザの外に送られません。`} />
          <CompareBars title="所得ごとの返還月額" items={[1_000_000, 2_000_000, 3_000_000, 4_000_000].map((a) => ({ label: `${a / 10_000}万円`, value: jpJassoIncomeLinked({ taxableIncome: a, children: k }).monthly, current: Math.abs(a - v) < 500_000 }))} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (tool === "jp-kogaku") {
    const r = jpKogakuLimit({ band, totalMedicalCost: v, manyTimes: flag });
    const f = fmt("JPY", "ja-JP");
    return (
      <VizLangProvider value={{ lang: "ja", currency: "JPY" }}>
        <div className="space-y-4">
          {toggle}
          <label className="block text-sm font-medium" htmlFor="kogaku-band">所得区分（70歳未満）</label>
          <select id="kogaku-band" className="min-h-11 w-full rounded-md border border-input bg-background px-3 text-base" value={band} onChange={(e) => upd(setBand)(e.target.value as KogakuBand)}>
            {(Object.keys(KOGAKU_2026_08) as KogakuBand[]).map((b) => <option key={b} value={b}>{KOGAKU_2026_08[b].label}</option>)}
          </select>
          {num("ひと月の総医療費（10割）", v, setV, "円", 10_000)}
          {!easy && check("過去12か月に3回以上上限に達した（多数回）", flag, upd(setFlag))}
          <LaborResult mode={mode} headline={`ひと月の上限は${f(r.limit)}`} sub={r.refund > 0 ? `3割負担${f(r.copay)}のうち${f(r.refund)}が戻ります` : `3割負担は${f(r.copay)}`} items={r.items} dates={[]} datesTitle="日程"
            note={`令和8年8月からの限度額（70歳未満）による一般的な情報です。実際の支給額は加入している保険者が決めます。${LOANS_MEDICAL_AS_OF}確認。入力内容はブラウザの外に送られません。`} />
          <CompareBars title="窓口負担と上限" items={[{ label: "3割負担", value: r.copay }, { label: "自己負担の上限", value: Math.min(r.copay, r.limit), current: true }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (tool === "de-bafoeg") {
    const r = deBafoegRepayment({ loanPart: v, endYear: x || undefined });
    const f = fmt("EUR", "de-DE");
    return (
      <VizLangProvider value={{ lang: "en", currency: "EUR", text: DE_TEXT }}>
        <div className="space-y-4">
          {toggle}
          {num("Erhaltener Darlehensteil (meist die Hälfte des BAföG)", v, setV, "€", 500)}
          {num("Ende der Förderungshöchstdauer (Jahr)", x, setX, undefined, 1, true)}
          <LaborResult mode={mode} headline={`${f(r.due)} zurückzahlen`} sub={`${BAFOEG.rate} € im Monat · etwa ${r.months} Raten${r.startYear ? ` · ab etwa ${r.startYear}` : ""}`} items={r.items} dates={[]} datesTitle="Termine"
            note={`Allgemeine Information nach dem Deutschen Studierendenwerk (BAföG-FAQ 01/2026), keine Rechtsberatung. Den Bescheid schickt das Bundesverwaltungsamt. Stand ${LOANS_MEDICAL_AS_OF}. Eingaben bleiben im Browser.`} />
          <CompareBars title="Darlehen und Rückzahlung" items={[{ label: "Erhaltenes Darlehen", value: v }, { label: "Höchstens zurück", value: r.due, current: true }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  const r = deBelastungsgrenze({ grossIncome: v, allowances: easy ? 0 : x, chronic: flag, paidSoFar: k });
  const f = fmt("EUR", "de-DE", 2);
  return (
    <VizLangProvider value={{ lang: "en", currency: "EUR", text: DE_TEXT }}>
      <div className="space-y-4">
        {toggle}
        {num("Bruttoeinnahmen des Haushalts im Jahr", v, setV, "€", 1000)}
        {!easy && num("Freibeträge für Angehörige (laut Krankenkasse)", x, setX, "€", 100)}
        {num("Schon gezahlte Zuzahlungen in diesem Jahr", k, setK, "€", 10)}
        {check("Schwerwiegend chronisch krank (1 %)", flag, upd(setFlag))}
        <LaborResult mode={mode} headline={`Belastungsgrenze: ${f(r.limit)} im Jahr`} sub={r.remaining > 0 ? `Noch ${f(r.remaining)} bis zur Befreiung` : "Grenze erreicht: Befreiung beantragen"} items={r.items} dates={[]} datesTitle="Termine"
          note={`Allgemeine Information nach dem Bundesgesundheitsministerium, keine Rechtsberatung. Über die Befreiung entscheidet Ihre Krankenkasse. Stand ${LOANS_MEDICAL_AS_OF}. Eingaben bleiben im Browser.`} />
        <CompareBars title="Zuzahlungen und Grenze" items={[{ label: "Schon gezahlt", value: k }, { label: "Belastungsgrenze", value: r.limit, current: true }]} format={f} />
      </div>
    </VizLangProvider>
  );
}
