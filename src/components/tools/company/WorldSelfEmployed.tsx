// Self-employed tax: Germany Gewerbesteuer, Taiwan 執行業務所得, Singapore MediSave, Australia sole trader. Logic: lib/world-self-employed-2026.ts
import { useState } from "react";
import { SELF_EMPLOYED_AS_OF, TW_PRACTICE_RATES, auSoleTrader, deGewerbesteuer, sgSelfEmployedMedisave, twPracticeIncome, type AuYear, type TwPractice } from "../../../lib/world-self-employed-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell, { DE_VIZ_TEXT, TW_VIZ_TEXT } from "../viz/CurveShell";
import { track } from "../viz/track";

type Country = "de" | "tw" | "sg" | "au";
type YN = "y" | "n";
const TOOL: Record<Country, string> = { de: "gewerbesteuer-rechner-einzelunternehmer-2026", tw: "taiwan-professional-practice-income-expense-rate", sg: "singapore-self-employed-medisave-calculator-2026", au: "australia-sole-trader-tax-offset-calculator" };
const de = (n: number) => `${Math.round(n).toLocaleString("de-DE")} €`;
const usd = (n: number) => `$${Math.round(n).toLocaleString("en")}`;

export default function WorldSelfEmployed({ country }: { country: Country }) {
  const [x, setX] = useState({ profit: 60_000, hebesatz: 400, corp: "n" as YN, prof: "lawyer" as TwPractice, receipts: 1_000_000, nti: 30_000, age: 40, nbi: 80_000, other: 0, year: "2026-27" as AuYear, small: "y" as YN });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL[country] }, true); };

  if (country === "de") {
    const inp = { hebesatz: x.hebesatz, corporation: x.corp === "y" };
    const r = deGewerbesteuer({ ...inp, profit: x.profit });
    return (
      <CurveShell toolId={TOOL.de} lang="en" currency="EUR" text={DE_VIZ_TEXT}
        curve={{ title: "Gewinn und Gewerbesteuer", caption: "Gewerbesteuer und, für Einzelunternehmen, die Belastung nach Anrechnung auf die Einkommensteuer.", xLabel: "Gewinn (Gewerbeertrag)", yLabel: "Gewerbesteuer", min: 0, max: 300_000, step: 1_000, current: x.profit, f: (v) => deGewerbesteuer({ ...inp, profit: v }).gewerbesteuer, formatX: de, formatY: de, onPick: (v) => upd({ profit: v }), marks: inp.corporation ? [] : [{ at: 24_500, label: "24.500" }] }}
      >
        {(mode) => (
          <>
            <NumberField label="Gewinn aus Gewerbebetrieb im Jahr (€)" value={x.profit} onChange={(v) => upd({ profit: v })} step={1_000} />
            <NumberField label="Hebesatz Ihrer Gemeinde (%)" value={x.hebesatz} onChange={(v) => upd({ hebesatz: v })} step={5} />
            {mode === "expert" && <ChoiceChips<YN> legend="Rechtsform" value={x.corp} options={[{ value: "n", label: "Einzelunternehmen / Personengesellschaft" }, { value: "y", label: "Kapitalgesellschaft" }]} onChange={(v) => upd({ corp: v })} />}
            <LaborResult mode={mode} headline={`Gewerbesteuer ${de(r.gewerbesteuer)}${inp.corporation ? "" : ` · nach Anrechnung ${de(r.netBurden)}`}`} items={r.items} dates={[]} datesTitle="" note={`Allgemeine Information nach § 11, § 16 GewStG und § 35 EStG, keine Steuerberatung. Stand ${SELF_EMPLOYED_AS_OF}. Ihre Eingaben verlassen den Browser nicht.`} />
          </>
        )}
      </CurveShell>
    );
  }

  if (country === "tw") {
    const r = twPracticeIncome({ profession: x.prof, receipts: x.receipts });
    const opts = (Object.keys(TW_PRACTICE_RATES) as TwPractice[]).map((k) => ({ value: k, label: `${TW_PRACTICE_RATES[k].label} ${Math.round(TW_PRACTICE_RATES[k].rate * 100)}%` }));
    return (
      <CurveShell toolId={TOOL.tw} lang="zh" currency="TWD" text={TW_VIZ_TEXT}
        curve={{ title: "收入與執行業務所得", caption: "按費用標準減除費用後的所得。", xLabel: "全年執行業務收入", yLabel: "執行業務所得", min: 0, max: 5_000_000, step: 10_000, current: x.receipts, f: (v) => twPracticeIncome({ profession: x.prof, receipts: v }).income, formatX: (n) => `${Math.round(n / 10_000)}萬`, formatY: (n) => `${Math.round(n / 10_000)}萬`, onPick: (v) => upd({ receipts: v }) }}
      >
        {(mode) => (
          <>
            <ChoiceChips<TwPractice> legend="執行業務類別（費用率）" value={x.prof} options={opts} onChange={(v) => upd({ prof: v })} />
            <NumberField label="全年執行業務收入（元）" value={x.receipts} onChange={(v) => upd({ receipts: v })} step={10_000} />
            <LaborResult mode={mode} headline={`執行業務所得 ${r.income.toLocaleString("zh-TW")} 元`} items={r.items} dates={[]} datesTitle="" note={`依一百十四年度執行業務者費用標準整理的一般資訊，非稅務建議。更新 ${SELF_EMPLOYED_AS_OF}。輸入內容不會離開您的瀏覽器。`} />
          </>
        )}
      </CurveShell>
    );
  }

  if (country === "sg") {
    const r = sgSelfEmployedMedisave({ nti: x.nti, age: x.age });
    return (
      <CurveShell toolId={TOOL.sg} lang="en" currency="SGD"
        curve={{ title: "Net trade income and MediSave", caption: "Yearly MediSave for a self-employed person at your age (non-pensioner, 2026 rates).", xLabel: "Net trade income (NTI)", yLabel: "MediSave", min: 0, max: 150_000, step: 500, current: x.nti, f: (v) => sgSelfEmployedMedisave({ nti: v, age: x.age }).contribution, formatX: usd, formatY: usd, onPick: (v) => upd({ nti: v }), marks: [{ at: 6_000, label: "6k" }, { at: 12_000, label: "12k" }, { at: 18_000, label: "18k" }] }}
      >
        {(mode) => (
          <>
            <NumberField label="Net trade income for the year (S$)" value={x.nti} onChange={(v) => upd({ nti: v })} step={500} />
            <NumberField label="Your age" value={x.age} onChange={(v) => upd({ age: v })} step={1} />
            <LaborResult mode={mode} headline={`MediSave ${usd(r.contribution)} for the year`} items={r.items} dates={[]} datesTitle="" note={`General information from CPF Board 2026 rates, not financial advice. Updated ${SELF_EMPLOYED_AS_OF}. Your input stays in your browser.`} />
          </>
        )}
      </CurveShell>
    );
  }

  const base = { otherTaxable: x.other, year: x.year, turnoverUnder5m: x.small === "y" };
  const r = auSoleTrader({ ...base, netBusinessIncome: x.nbi });
  return (
    <CurveShell toolId={TOOL.au} lang="en" currency="AUD"
      curve={{ title: "Business income and total tax", caption: "Income tax minus the small business offset, plus the 2% Medicare levy.", xLabel: "Net small business income", yLabel: "Total tax", min: 0, max: 300_000, step: 1_000, current: x.nbi, f: (v) => auSoleTrader({ ...base, netBusinessIncome: v }).total, formatX: usd, formatY: usd, onPick: (v) => upd({ nbi: v }), marks: [{ at: 18_200, label: "18,200" }, { at: 45_000, label: "45k" }, { at: 135_000, label: "135k" }, { at: 190_000, label: "190k" }] }}
    >
      {(mode) => (
        <>
          <NumberField label="Net small business income (A$)" value={x.nbi} onChange={(v) => upd({ nbi: v })} step={1_000} />
          <ChoiceChips<AuYear> legend="Income year" value={x.year} options={[{ value: "2026-27", label: "2026–27" }, { value: "2025-26", label: "2025–26" }]} onChange={(v) => upd({ year: v })} />
          {mode === "expert" && (
            <>
              <NumberField label="Other taxable income, such as wages (A$)" value={x.other} onChange={(v) => upd({ other: v })} step={1_000} />
              <ChoiceChips<YN> legend="Aggregated turnover under $5 million?" value={x.small} options={[{ value: "y", label: "Yes" }, { value: "n", label: "No" }]} onChange={(v) => upd({ small: v })} />
            </>
          )}
          <LaborResult mode={mode} headline={`Estimated tax ${usd(r.total)} (offset ${usd(r.offset)})`} items={r.items} dates={[]} datesTitle="" note={`General information from the ATO, not tax advice. Updated ${SELF_EMPLOYED_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
