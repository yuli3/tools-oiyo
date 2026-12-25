// Home loans and home sale/purchase tax, bundle B (2026-12-25). Logic: lib/world-home-2026.ts
import { useState } from "react";
import { HOME_AS_OF, annuity, auMortgage, deMortgage, esMortgage, frMortgage, onLandTransferTax, twYouthLoan, ukMortgage, usHomeSaleExclusion } from "../../../lib/world-home-2026";
import LaborResult from "../labor/LaborResult";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import { VizLangProvider, type VizText } from "../viz/i18n";
import { track } from "../viz/track";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";

export type HomeTool = "uk" | "de" | "fr" | "es" | "tw" | "au" | "us-sale" | "on-ltt";
export const HOME_TOOL_ID: Record<HomeTool, string> = {
  uk: "uk-mortgage-loan-to-income-calculator", de: "baufinanzierung-rechner-kuendigung-489-bgb", fr: "simulateur-pret-immobilier-taux-endettement-35",
  es: "hipoteca-cuota-comision-amortizacion-anticipada", tw: "taiwan-youth-home-loan-calculator", au: "australia-mortgage-serviceability-buffer-calculator",
  "us-sale": "us-home-sale-capital-gains-exclusion", "on-ltt": "ontario-land-transfer-tax-calculator",
};
const DE_TEXT: Partial<VizText> = { modeGroup: "Ansicht", easy: "Einfach", easyHint: "Nur das Wichtigste", expert: "Ausführlich", expertHint: "Mit Rechtsgrundlagen", table: "Als Tabelle zeigen", caseHead: ["Fall", "Betrag"], now: " (jetzt)", diff: "Unterschied" };
const fmt = (cur: string, loc: string, digits = 0) => (n: number) => new Intl.NumberFormat(loc, { style: "currency", currency: cur, maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
const INIT: Record<HomeTool, [number, number, number, number]> = {
  uk: [270_000, 60_000, 4.5, 25], de: [300_000, 0, 3.5, 30], fr: [220_000, 3_200, 3.3, 25], es: [180_000, 30_000, 2.8, 25],
  tw: [15_000_000, 1_200_000, 35, 40], au: [600_000, 120_000, 6, 30], "us-sale": [800_000, 300_000, 40_000, 0], "on-ltt": [800_000, 0, 0, 0],
};

export default function HomeMoney({ tool }: { tool: HomeTool }) {
  const id = HOME_TOOL_ID[tool];
  const [mode, setMode] = useAdvisoryMode(id);
  const easy = mode === "easy";
  const [a, setA] = useState(INIT[tool][0]);
  const [b, setB] = useState(INIT[tool][1]);
  const [c, setC] = useState(INIT[tool][2]);
  const [d, setD] = useState(INIT[tool][3]);
  const [e, setE] = useState(tool === "de" ? 10 : tool === "es" ? 4 : 0);
  const [f1, setF1] = useState(tool === "us-sale" || tool === "es");
  const [f2, setF2] = useState(tool === "us-sale");
  const [hh, setHh] = useState<"general" | "newlywed" | "minorChild">("general");
  const upd = <T,>(set: (v: T) => void) => (v: T) => { set(v); track("tool_calculate", { tool_id: id }, true); };
  const num = (label: string, v: number, set: (x: number) => void, suffix?: string, step = 1) => <NumberField label={label} value={v} onChange={upd((x: number) => set(Math.max(0, x)))} suffix={suffix} step={step} />;
  const check = (label: string, v: boolean, set: (x: boolean) => void) => (
    <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v} onChange={(ev) => upd(set)(ev.target.checked)} />{label}</label>
  );
  const toggle = <ModeToggle mode={mode} onChange={setMode} />;
  const en = (src: string) => `General information from ${src}, not financial or tax advice. Checked ${HOME_AS_OF}. Nothing you type leaves your browser.`;

  if (tool === "uk" || tool === "au") {
    const uk = tool === "uk";
    const cur = uk ? "GBP" : "AUD", loc = uk ? "en-GB" : "en-AU";
    const f = fmt(cur, loc, 2);
    const r = uk ? ukMortgage({ loan: a, income: b, ratePct: c, years: d }) : auMortgage({ loan: a, income: b, ratePct: c, years: d, otherDebt: easy ? 0 : e });
    return (
      <VizLangProvider value={{ lang: "en", currency: cur }}>
        <div className="space-y-4">
          {toggle}
          {num("Loan amount", a, setA, cur, 5000)}
          {num(uk ? "Gross income a year (joint if two borrowers)" : "Gross household income a year", b, setB, cur, 1000)}
          {num("Interest rate", c, setC, "%", 0.05)}
          {num("Term in years", d, setD, "years", 1)}
          {!uk && !easy && num("Other debts (car loan, card limits)", e, setE, cur, 1000)}
          <LaborResult mode={mode} headline={`About ${f(r.monthly)} a month`} sub={uk ? `Loan to income ${(r as ReturnType<typeof ukMortgage>).lti}×` : `At the +3 point test rate: ${f((r as ReturnType<typeof auMortgage>).bufferMonthly)}`} items={r.items} dates={[]} datesTitle="Dates" note={en(uk ? "the Bank of England" : "APRA")} />
          <CompareBars title="Total paid over the term" items={[{ label: "Loan", value: a }, { label: "Interest", value: r.totalInterest, current: true }]} format={fmt(cur, loc)} />
        </div>
      </VizLangProvider>
    );
  }
  if (tool === "de") {
    const r = deMortgage({ loan: a, ratePct: c, years: d, fixedYears: e });
    const f = fmt("EUR", "de-DE", 2);
    return (
      <VizLangProvider value={{ lang: "en", currency: "EUR", text: DE_TEXT }}>
        <div className="space-y-4">
          {toggle}
          {num("Darlehensbetrag", a, setA, "€", 5000)}
          {num("Sollzins", c, setC, "%", 0.05)}
          {num("Laufzeit bis zur vollen Tilgung", d, setD, "Jahre")}
          {num("Sollzinsbindung", e, setE, "Jahre")}
          <LaborResult mode={mode} headline={`Etwa ${f(r.monthly)} im Monat`} sub={`Zinsen über die ganze Laufzeit: ${fmt("EUR", "de-DE")(r.totalInterest)}`} items={r.items} dates={[]} datesTitle="Termine"
            note={`Allgemeine Information nach § 489 BGB, keine Rechts- oder Finanzberatung. Stand ${HOME_AS_OF}. Eingaben bleiben im Browser.`} />
          <CompareBars title="Rate bei anderem Zins" items={[c - 1, c, c + 1].filter((x) => x >= 0).map((x) => ({ label: `${x.toFixed(2)} %`, value: annuity(a, x, d).monthly, current: x === c }))} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (tool === "fr") {
    const r = frMortgage({ loan: a, ratePct: c, years: d, netIncome: b, otherLoans: easy ? 0 : e });
    const f = fmt("EUR", "fr-FR", 2);
    return (
      <VizLangProvider value={{ lang: "fr", currency: "EUR" }}>
        <div className="space-y-4">
          {toggle}
          {num("Montant emprunté", a, setA, "€", 5000)}
          {num("Revenus nets du foyer par mois", b, setB, "€", 100)}
          {num("Taux (hors assurance)", c, setC, "%", 0.05)}
          {num("Durée", d, setD, "ans")}
          {!easy && num("Autres crédits et assurance par mois", e, setE, "€", 10)}
          <LaborResult mode={mode} headline={`Mensualité d'environ ${f(r.monthly)}`} sub={`Taux d'effort ${r.effort.toLocaleString("fr-FR")} % · mensualité maximale à 35 % : ${f(r.maxMonthly)}`} items={r.items} dates={[]} datesTitle="Dates"
            note={`Information générale d'après le HCSF, pas un conseil en crédit. À jour au ${HOME_AS_OF}. Vos saisies restent dans le navigateur.`} />
          <CompareBars title="Mensualité et plafond de 35 %" items={[{ label: "Votre mensualité", value: r.monthly + (easy ? 0 : e), current: true }, { label: "Plafond 35 %", value: b * 0.35 }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (tool === "es") {
    const r = esMortgage({ loan: a, ratePct: c, years: d, fixed: f1, repayYear: e, repayAmount: b });
    const f = fmt("EUR", "es-ES", 2);
    return (
      <VizLangProvider value={{ lang: "es", currency: "EUR" }}>
        <div className="space-y-4">
          {toggle}
          {num("Importe del préstamo", a, setA, "€", 5000)}
          {num("Tipo de interés", c, setC, "%", 0.05)}
          {num("Plazo", d, setD, "años")}
          {check("Tipo fijo", f1, setF1)}
          {num("Capital que quiere amortizar", b, setB, "€", 1000)}
          {num("Año del préstamo en que amortiza", e, setE, undefined, 1)}
          <LaborResult mode={mode} headline={`Cuota de unos ${f(r.monthly)} al mes`} sub={`Compensación máxima por amortizar: ${f(r.fee)}`} items={r.items} dates={[]} datesTitle="Fechas"
            note={`Información general según la Ley 5/2019, no es asesoramiento. Revisado el ${HOME_AS_OF}. Lo que escribe no sale del navegador.`} />
          <CompareBars title="Intereses y compensación" items={[{ label: "Intereses totales", value: r.totalInterest }, { label: "Compensación máxima", value: r.fee, current: true }]} format={fmt("EUR", "es-ES")} />
        </div>
      </VizLangProvider>
    );
  }
  if (tool === "tw") {
    const r = twYouthLoan({ price: a, household: hh, age: c, years: d, graceYears: easy ? 0 : e, income: b });
    const f = fmt("TWD", "zh-TW");
    return (
      <VizLangProvider value={{ lang: "zh", currency: "TWD" }}>
        <div className="space-y-4">
          {toggle}
          {num("房屋總價", a, setA, "元", 100_000)}
          <label className="block text-sm font-medium" htmlFor="tw-hh">家庭狀況</label>
          <select id="tw-hh" className="min-h-11 w-full rounded-md border border-input bg-background px-3 text-base" value={hh} onChange={(ev) => upd(setHh)(ev.target.value as typeof hh)}>
            <option value="general">一般（上限1,000萬）</option><option value="newlywed">結婚2年內（1,200萬）</option><option value="minorChild">有未成年子女（1,500萬）</option>
          </select>
          {num("申請時年齡", c, setC, "歲")}
          {num("本人年所得", b, setB, "元", 10_000)}
          {num("貸款年限（最長40年）", d, setD, "年")}
          {!easy && num("寬限期（最長5年）", e, setE, "年")}
          <LaborResult mode={mode} headline={`可貸約${f(r.loan)}，每月約${f(r.monthly)}`} sub={r.graceMonths > 0 ? `寬限期每月只繳利息約${f(r.interestOnly)}` : "以前3年優惠利率1.775%計算"} items={r.items} dates={[]} datesTitle="日期"
            note={`依行政院公布之青年安心成家購屋優惠貸款條件整理的一般資訊，實際以承辦銀行核貸為準。${HOME_AS_OF}確認。輸入內容不會離開瀏覽器。`} />
          <CompareBars title="寬限期與否的月付金" items={[0, 5].map((g) => ({ label: g ? "寬限期5年後" : "無寬限期", value: annuity(r.loan, 1.775, Math.min(40, d), g).monthly, current: (e > 0) === (g > 0) }))} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (tool === "us-sale") {
    const r = usHomeSaleExclusion({ price: a, basis: b, sellingCosts: c, joint: !!d, owned2of5: f1, used2of5: f2, excludedInLast2Years: !!e });
    const f = fmt("USD", "en-US");
    return (
      <VizLangProvider value={{ lang: "en", currency: "USD" }}>
        <div className="space-y-4">
          {toggle}
          {num("Sale price", a, setA, "USD", 5000)}
          {num(easy ? "What you paid plus improvements" : "Adjusted basis (purchase price + improvements − depreciation)", b, setB, "USD", 5000)}
          {num("Selling costs (commission, closing)", c, setC, "USD", 1000)}
          {check("Married filing jointly", !!d, (v) => setD(v ? 1 : 0))}
          {check("Owned it at least 2 of the last 5 years", f1, setF1)}
          {check("Lived in it at least 2 of the last 5 years", f2, setF2)}
          {!easy && check("Excluded gain on another home in the last 2 years", !!e, (v) => setE(v ? 1 : 0))}
          <LaborResult mode={mode} headline={r.taxable > 0 ? `${f(r.taxable)} of the gain stays taxable` : "No tax on the gain"} sub={`Gain ${f(r.gain)} · excluded ${f(r.excluded)}`} items={r.items} dates={[]} datesTitle="Dates" note={en("IRS Topic 701")} />
          <CompareBars title="Gain, excluded and taxable" items={[{ label: "Gain", value: r.gain }, { label: "Excluded", value: r.excluded }, { label: "Taxable", value: r.taxable, current: true }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  const r = onLandTransferTax({ price: a, firstTimeBuyer: f1, singleFamily: !f2 });
  const f = fmt("CAD", "en-CA");
  return (
    <VizLangProvider value={{ lang: "en", currency: "CAD" }}>
      <div className="space-y-4">
        {toggle}
        {num("Purchase price", a, setA, "CAD", 5000)}
        {check("First-time homebuyer", f1, setF1)}
        {!easy && check("Not a one- or two-family home (no 2.5% band)", f2, setF2)}
        <LaborResult mode={mode} headline={`Ontario land transfer tax: ${f(r.tax)}`} sub={r.refund > 0 ? `After the first-time buyer refund: ${f(r.net)}` : undefined} items={r.items} dates={[]} datesTitle="Dates" note={en("Ontario.ca")} />
        <CompareBars title="Tax at other prices" items={[500_000, 800_000, 1_200_000, 2_500_000].map((p) => ({ label: `$${p / 1000}k`, value: onLandTransferTax({ price: p, firstTimeBuyer: f1 }).net, current: Math.abs(p - a) < 150_000 }))} format={f} />
      </div>
    </VizLangProvider>
  );
}
