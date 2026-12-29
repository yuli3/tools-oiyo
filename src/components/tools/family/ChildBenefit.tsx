// Child and family benefits, 9 countries (2026-12-25; ES CN TW SG = bundle D). Logic: lib/world-child-benefit-2026.ts
import { useState } from "react";
import { CHILD_BENEFIT_AS_OF, auFtbA, caChildBenefit, cnChildcareSubsidy, deKindergeld, esCapi, frAllocationsFamiliales, sgChildSupport, twChildAllowance, usChildTaxCredit } from "../../../lib/world-child-benefit-2026";
import LaborResult from "../labor/LaborResult";
import DateField from "../payroll/DateField";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import { VizLangProvider, type VizText } from "../viz/i18n";
import { track } from "../viz/track";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";

export type BenefitCountry = "us" | "de" | "ca" | "au" | "fr" | "es" | "cn" | "tw" | "sg";
export const CHILD_BENEFIT_TOOL_ID: Record<BenefitCountry, string> = {
  us: "us-child-tax-credit-calculator-2026", de: "kindergeld-rechner-2026", ca: "canada-child-benefit-calculator-2026-27",
  au: "australia-family-tax-benefit-a-calculator-2026-27", fr: "allocations-familiales-calcul-2026",
  es: "complemento-ayuda-infancia-capi-2026", cn: "china-childcare-subsidy-3600-calculator", tw: "taiwan-childcare-allowance-calculator", sg: "singapore-child-support-package-calculator",
};
const DE_TEXT: Partial<VizText> = { modeGroup: "Ansicht", easy: "Einfach", easyHint: "Nur das Wichtigste", expert: "Ausführlich", expertHint: "Mit Rechtsgrundlagen", table: "Als Tabelle zeigen", caseHead: ["Fall", "Betrag"], now: " (jetzt)", diff: "Unterschied" };
const fmt = (cur: string, loc: string, digits = 0) => (n: number) => new Intl.NumberFormat(loc, { style: "currency", currency: cur, maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);

export default function ChildBenefit({ country }: { country: BenefitCountry }) {
  const id = CHILD_BENEFIT_TOOL_ID[country];
  const [mode, setMode] = useAdvisoryMode(id);
  const easy = mode === "easy";
  const [a, setA] = useState(country === "fr" ? 2 : 1);
  const [b, setB] = useState(1);
  const [income, setIncome] = useState(country === "us" ? 90_000 : country === "fr" ? 60_000 : country === "au" ? 80_000 : country === "es" ? 2_500 : 70_000);
  const [earned, setEarned] = useState(90_000);
  const [joint, setJoint] = useState(true);
  const [others, setOthers] = useState(0);
  const [taxYear, setTaxYear] = useState<2026 | 2027>(2026);
  const [c3, setC3] = useState(0);
  const [birth, setBirth] = useState(country === "sg" ? "2027-05-01" : "2025-03-15");
  const upd = (f: () => void) => { f(); track("tool_calculate", { tool_id: id }, true); };
  const n = (label: string, v: number, set: (x: number) => void, suffix?: string, step = 1, int = false) => (
    <NumberField label={label} value={v} onChange={(x) => upd(() => set(int ? Math.max(0, Math.round(x)) : Math.max(0, x)))} suffix={suffix} step={step} />
  );
  const toggle = <ModeToggle mode={mode} onChange={setMode} />;

  if (country === "us") {
    const r = usChildTaxCredit({ children: a, otherDependents: easy ? 0 : others, magi: income, earnedIncome: easy ? income : earned, joint, year: taxYear });
    const f = fmt("USD", "en-US");
    return (
      <VizLangProvider value={{ lang: "en", currency: "USD" }}>
        <div className="space-y-4">
          {toggle}
          <label className="flex min-h-11 flex-col gap-1 text-sm">Tax year
            <select className="min-h-11 rounded-md border px-3 text-base" value={taxYear} onChange={(e) => upd(() => setTaxYear(e.target.value === "2027" ? 2027 : 2026))}>
              <option value="2026">2026 (return filed in 2027)</option>
              <option value="2027">2027 ($2,300 per child)</option>
            </select>
          </label>
          {n("Qualifying children under 17", a, setA, undefined, 1, true)}
          {n(easy ? "Household income (modified AGI)" : "Modified AGI", income, setIncome, "USD", 1000)}
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={joint} onChange={(e) => upd(() => setJoint(e.target.checked))} />Married filing jointly</label>
          {!easy && n("Earned income (wages, self-employment)", earned, setEarned, "USD", 1000)}
          {!easy && n("Other dependents (credit of $500 each)", others, setOthers, undefined, 1, true)}
          <LaborResult mode={mode} headline={`Child Tax Credit for ${r.year}: ${f(r.credit)}`} sub={`Up to ${f(r.refundableMax)} of it can be paid as a refund even with no tax.`} items={r.items} dates={[]} datesTitle="Dates"
            note={`General information from ${r.year === 2027 ? "Rev. Proc. 2026-35" : "Rev. Proc. 2025-32"} and 26 U.S.C. §24, not tax advice. Checked ${CHILD_BENEFIT_AS_OF}. Nothing you type leaves your browser.`} />
          <CompareBars title="Credit before and after the income limit" items={[{ label: "Before the income limit", value: r.gross }, { label: "Your credit", value: r.credit, current: true }, { label: "Refundable part", value: r.refundableMax }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (country === "de") {
    const r = deKindergeld({ children: a });
    const f = fmt("EUR", "de-DE");
    return (
      <VizLangProvider value={{ lang: "en", currency: "EUR", text: DE_TEXT }}>
        <div className="space-y-4">
          {toggle}
          {n("Kinder mit Anspruch auf Kindergeld", a, setA, undefined, 1, true)}
          <LaborResult mode={mode} headline={`${f(r.month)} Kindergeld im Monat`} sub={`${f(r.year)} im Jahr`} items={r.items} dates={[]} datesTitle="Termine"
            note={`Allgemeine Information nach BMBFSFJ und § 62 ff. EStG, keine Steuerberatung. Stand ${CHILD_BENEFIT_AS_OF}. Eingaben bleiben im Browser.`} />
          <CompareBars title="Kindergeld im Jahr nach Zahl der Kinder" items={[1, 2, 3, 4].map((k) => ({ label: `${k} ${k === 1 ? "Kind" : "Kinder"}`, value: k * 259 * 12, current: k === a }))} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (country === "ca") {
    const r = caChildBenefit({ under6: a, age6to17: b, afni: income });
    const f = fmt("CAD", "en-CA");
    return (
      <VizLangProvider value={{ lang: "en", currency: "CAD" }}>
        <div className="space-y-4">
          {toggle}
          {n("Children under 6", a, setA, undefined, 1, true)}
          {n("Children aged 6 to 17", b, setB, undefined, 1, true)}
          {n("Adjusted family net income for 2025", income, setIncome, "CAD", 1000)}
          <LaborResult mode={mode} headline={`About ${f(r.year)} a year (${fmt("CAD", "en-CA", 2)(r.month)} a month)`} sub="Canada child benefit, July 2026 to June 2027" items={r.items} dates={[]} datesTitle="Dates"
            note={`General information from the Canada Revenue Agency, not tax advice. Checked ${CHILD_BENEFIT_AS_OF}. Nothing you type leaves your browser.`} />
          <CompareBars title="Maximum and your amount" items={[{ label: "Maximum for your children", value: r.max }, { label: "Your estimate", value: r.year, current: true }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (country === "au") {
    const r = auFtbA({ under13: a, age13to19: b, familyIncome: income });
    const f = fmt("AUD", "en-AU");
    return (
      <VizLangProvider value={{ lang: "en", currency: "AUD" }}>
        <div className="space-y-4">
          {toggle}
          {n("Children under 13", a, setA, undefined, 1, true)}
          {n("Children aged 13 to 19 (secondary study from 16)", b, setB, undefined, 1, true)}
          {n("Adjusted taxable income of the family", income, setIncome, "AUD", 1000)}
          <LaborResult mode={mode} headline={r.zone === "max" ? `Maximum rate: ${fmt("AUD", "en-AU", 2)(r.maxFortnight)} a fortnight` : `Between ${fmt("AUD", "en-AU", 2)(r.baseFortnight)} and ${fmt("AUD", "en-AU", 2)(r.maxFortnight)} a fortnight, or less`} sub="Family Tax Benefit Part A from 1 July 2026" items={r.items} dates={[]} datesTitle="Dates"
            note={`General information from the Department of Social Services rates list. The income test reduction is not calculated. Checked ${CHILD_BENEFIT_AS_OF}. Nothing you type leaves your browser.`} />
          <CompareBars title="A year, with the end-of-year supplement" items={[{ label: "At the base rate", value: r.baseYear, current: r.zone !== "max" }, { label: "At the maximum rate", value: r.maxYear, current: r.zone === "max" }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (country === "es") {
    const r = esCapi({ under3: a, age3to6: b, age6to18: c3, adults: joint ? 2 : 1, monthlyIncome: income });
    const f = fmt("EUR", "es-ES", 2);
    return (
      <VizLangProvider value={{ lang: "es", currency: "EUR" }}>
        <div className="space-y-4">
          {toggle}
          {n("Hijos menores de 3 años", a, setA, undefined, 1, true)}
          {n("Hijos de 3 a 6 años", b, setB, undefined, 1, true)}
          {n("Hijos de 6 a 18 años", c3, setC3, undefined, 1, true)}
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={joint} onChange={(e) => upd(() => setJoint(e.target.checked))} />Dos adultos en el hogar</label>
          {n("Ingresos mensuales del hogar", income, setIncome, "€", 100)}
          <LaborResult mode={mode} headline={r.month > 0 ? `${f(r.month)} al mes` : "Sin complemento con estos datos"} sub={r.month > 0 ? `${fmt("EUR", "es-ES")(r.year)} al año · límite ${fmt("EUR", "es-ES", 2)(r.limit)} al mes` : undefined} items={r.items} dates={[]} datesTitle="Fechas"
            note={`Información general según el Ministerio de Inclusión (importes 2026), no es una resolución. Revisado el ${CHILD_BENEFIT_AS_OF}. Lo que escribe no sale del navegador.`} />
          <CompareBars title="Importe mensual por hijo según la edad" items={[{ label: "Menor de 3", value: 115, current: a > 0 }, { label: "De 3 a 6", value: 80.5, current: b > 0 }, { label: "De 6 a 18", value: 57.5, current: c3 > 0 }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (country === "cn") {
    const r = cnChildcareSubsidy({ birth: /^\d{4}-\d{2}-\d{2}$/.test(birth) ? birth : "2025-01-01" });
    const f = fmt("CNY", "zh-CN");
    return (
      <VizLangProvider value={{ lang: "zh", currency: "CNY" }}>
        <div className="space-y-4">
          {toggle}
          <DateField label="孩子的出生日期" value={birth} onChange={(v) => upd(() => setBirth(v))} />
          <LaborResult mode={mode} headline={r.months > 0 ? `合计约 ${f(r.total)}` : "不在补贴范围"} sub={r.months > 0 ? `可领 ${r.months} 个月 · 每年 3,600 元` : undefined} items={r.items} dates={[]} datesTitle="日期"
            note={`一般信息，依据国务院《育儿补贴制度实施方案》，以当地申领规定为准。核对日 ${CHILD_BENEFIT_AS_OF}。输入内容不会离开浏览器。`} />
          <CompareBars title="补贴金额" items={[{ label: "每年", value: 3600 }, { label: "你的孩子合计", value: r.total, current: true }, { label: "最多（3年）", value: 10800 }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (country === "tw") {
    const orders = [...Array(a).keys()].map((i) => i + 1 + Math.max(0, others));
    const r = twChildAllowance({ orders });
    const f = fmt("TWD", "zh-TW");
    return (
      <VizLangProvider value={{ lang: "zh", currency: "TWD" }}>
        <div className="space-y-4">
          {toggle}
          {n("未滿6歲的孩子人數", a, setA, undefined, 1, true)}
          {n("年滿6歲以上的哥哥姊姊人數（算胎次用）", others, setOthers, undefined, 1, true)}
          <LaborResult mode={mode} headline={r.month > 0 ? `每月約 ${f(r.month)}` : "請輸入孩子"} sub={r.month > 0 ? `一年 ${f(r.year)}` : undefined} items={r.items} dates={[]} datesTitle="日期"
            note={`一般資訊，依據行政院少子女化對策，實際以公所核定為準。查核日 ${CHILD_BENEFIT_AS_OF}。輸入內容不會離開瀏覽器。`} />
          <CompareBars title="每月育兒津貼（依胎次）" items={[{ label: "第1胎", value: 5000 }, { label: "第2胎", value: 6000 }, { label: "第3胎以上", value: 7000 }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  if (country === "sg") {
    const r = sgChildSupport({ birth: /^\d{4}-\d{2}-\d{2}$/.test(birth) ? birth : "2027-04-01" });
    const f = fmt("SGD", "en-SG");
    return (
      <VizLangProvider value={{ lang: "en", currency: "SGD" }}>
        <div className="space-y-4">
          {toggle}
          <DateField label="Child's date of birth" value={birth} onChange={(v) => upd(() => setBirth(v))} />
          <LaborResult mode={mode} headline={`About ${f(r.cash)} in cash from April 2027`} sub={`Plus ${f(r.psea)} PSEA top-up at 17${r.fsg ? ` and a ${f(r.fsg)} CDA grant` : ""}`} items={r.items} dates={[]} datesTitle="Dates"
            note={`General information from LifeSG (SG Child Support Package), not a decision on eligibility. Checked ${CHILD_BENEFIT_AS_OF}. Nothing you type leaves your browser.`} />
          <CompareBars title="What the package pays" items={[{ label: "Baby Gift", value: r.babyGift }, { label: "Child Credits", value: r.credits, current: true }, { label: "PSEA top-up", value: r.psea }, { label: "CDA grant", value: r.fsg }]} format={f} />
        </div>
      </VizLangProvider>
    );
  }
  const r = frAllocationsFamiliales({ children: a, resources: income });
  const f = fmt("EUR", "fr-FR", 2);
  return (
    <VizLangProvider value={{ lang: "fr", currency: "EUR" }}>
      <div className="space-y-4">
        {toggle}
        {n("Enfants à charge", a, setA, undefined, 1, true)}
        {n("Ressources du foyer (revenu net catégoriel N-2)", income, setIncome, "€", 1000)}
        <LaborResult mode={mode} headline={r.month > 0 ? `${f(r.month)} par mois` : "Pas d’allocations familiales"} sub={r.month > 0 ? `soit ${f(r.year)} par an, hors majoration pour âge` : undefined} items={r.items} dates={[]} datesTitle="Dates"
          note={`Information générale d’après le barème de la CAF, pas une décision de la CAF. À jour au ${CHILD_BENEFIT_AS_OF}. Vos saisies restent dans le navigateur.`} />
        {a >= 2 && <CompareBars title="Montant mensuel selon les ressources" items={["Taux plein", "Taux à 50 %", "Taux à 25 %"].map((label, tier) => ({ label, value: frAllocationsFamiliales({ children: a, resources: tier === 0 ? 0 : tier === 1 ? r.ceilings[0] + 1 : r.ceilings[1] + 1 }).month, current: tier === r.tier }))} format={f} />}
      </div>
    </VizLangProvider>
  );
}
