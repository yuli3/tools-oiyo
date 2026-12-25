// Tax residency batch 2: Germany, China, Singapore. Logic: lib/world-tax-residency-2-2026.ts
import { useState } from "react";
import { RESIDENCY2_AS_OF, cnResidency, deResidency, sgResidency, type SgRole } from "../../../lib/world-tax-residency-2-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell, { DE_VIZ_TEXT } from "../viz/CurveShell";
import { track } from "../viz/track";

type Country = "de" | "cn" | "sg";
type YN = "y" | "n";
const TOOL: Record<Country, string> = { de: "unbeschraenkte-steuerpflicht-wohnsitz-6-monate", cn: "china-tax-resident-183-days-check", sg: "singapore-tax-residency-183-days-check" };

export default function WorldResidency2({ country }: { country: Country }) {
  const [x, setX] = useState({ wohnsitz: "n" as YN, months: 4, priv: "n" as YN, domicile: "n" as YN, days: 120, three: "n" as YN, two: "n" as YN, role: "employee" as SgRole });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL[country] }, true); };

  if (country === "de") {
    const inp = { wohnsitz: x.wohnsitz === "y", privateStayOnly: x.priv === "y" };
    const r = deResidency({ ...inp, stayMonths: x.months });
    return (
      <CurveShell toolId={TOOL.de} lang="en" currency="EUR" text={DE_VIZ_TEXT}
        curve={{ title: "Aufenthaltsdauer und Steuerpflicht", caption: "1 = unbeschränkt steuerpflichtig, 0 = nicht (nach Ihren Angaben).", xLabel: "Zusammenhängender Aufenthalt in Deutschland (Monate)", yLabel: "Unbeschränkt", min: 0, max: 24, step: 0.5, current: x.months, f: (v) => (deResidency({ ...inp, stayMonths: v }).verdict === "resident" ? 1 : 0), formatX: (n) => `${n} Mon.`, formatY: (n) => (n ? "ja" : "nein"), onPick: (v) => upd({ months: v }), marks: [{ at: 6, label: "6" }, { at: 12, label: "12" }] }}
      >
        {(mode) => (
          <>
            <ChoiceChips<YN> legend="Haben Sie in Deutschland eine Wohnung, die Sie beibehalten und nutzen?" value={x.wohnsitz} options={[{ value: "y", label: "Ja" }, { value: "n", label: "Nein" }]} onChange={(v) => upd({ wohnsitz: v })} />
            <NumberField label="Zusammenhängender Aufenthalt in Deutschland (Monate)" value={x.months} onChange={(v) => upd({ months: v })} step={0.5} />
            {mode === "expert" && <ChoiceChips<YN> legend="Nur Besuch, Erholung, Kur oder ähnliche private Zwecke?" value={x.priv} options={[{ value: "n", label: "Nein" }, { value: "y", label: "Ja" }]} onChange={(v) => upd({ priv: v })} />}
            <LaborResult mode={mode} headline={r.verdict === "resident" ? "Unbeschränkt einkommensteuerpflichtig" : r.verdict === "nonresident" ? "Nicht unbeschränkt steuerpflichtig (ggf. beschränkt mit inländischen Einkünften)" : "Hängt vom Wohnsitz ab"} items={r.items} dates={[]} datesTitle="" note={`Allgemeine Information nach § 8, § 9 AO und § 1 EStG, keine Steuerberatung. Stand ${RESIDENCY2_AS_OF}. Ihre Eingaben verlassen den Browser nicht.`} />
          </>
        )}
      </CurveShell>
    );
  }

  if (country === "cn") {
    const dom = x.domicile === "y";
    const r = cnResidency({ domicile: dom, days: x.days });
    return (
      <CurveShell toolId={TOOL.cn} lang="zh" currency="CNY"
        curve={{ title: "境内居住天数与居民个人判定", caption: "1 = 居民个人，0 = 非居民个人。", xLabel: "一个纳税年度内在境内居住天数", yLabel: "居民个人", min: 0, max: 366, step: 1, current: x.days, f: (v) => (cnResidency({ domicile: dom, days: v }).verdict === "resident" ? 1 : 0), formatX: (n) => `${Math.round(n)}天`, formatY: (n) => (n ? "是" : "否"), onPick: (v) => upd({ days: v }), marks: [{ at: 183, label: "183" }] }}
      >
        {(mode) => (
          <>
            <ChoiceChips<YN> legend="在中国境内有住所吗？（因户籍、家庭、经济利益关系而习惯性居住）" value={x.domicile} options={[{ value: "y", label: "有" }, { value: "n", label: "没有" }]} onChange={(v) => upd({ domicile: v })} />
            <NumberField label="今年在中国境内居住天数" value={x.days} onChange={(v) => upd({ days: v })} step={1} />
            <LaborResult mode={mode} headline={r.verdict === "resident" ? "本年度为居民个人" : "本年度为非居民个人"} items={r.items} dates={[]} datesTitle="" note={`依个人所得税法第一条整理的一般信息，不是税务意见。更新 ${RESIDENCY2_AS_OF}。输入内容不会离开您的浏览器。`} />
          </>
        )}
      </CurveShell>
    );
  }

  const base = { threeConsecutiveYears: x.three === "y", twoYearContinuous183: x.two === "y", role: x.role };
  const r = sgResidency({ ...base, days: x.days });
  return (
    <CurveShell toolId={TOOL.sg} lang="en" currency="SGD"
      curve={{ title: "Days in Singapore and tax residency", caption: "1 = tax resident, 0 = non-resident (with your answers).", xLabel: "Days in Singapore in the calendar year", yLabel: "Resident", min: 0, max: 366, step: 1, current: x.days, f: (v) => (sgResidency({ ...base, days: v }).verdict === "resident" ? 1 : 0), formatX: (n) => `${Math.round(n)} days`, formatY: (n) => (n ? "yes" : "no"), onPick: (v) => upd({ days: v }), marks: [{ at: 183, label: "183" }] }}
    >
      {(mode) => (
        <>
          <NumberField label="Days you stayed or worked in Singapore in the year" value={x.days} onChange={(v) => upd({ days: v })} step={1} />
          <ChoiceChips<YN> legend="Have you stayed or worked here continuously for 3 consecutive years?" value={x.three} options={[{ value: "n", label: "No" }, { value: "y", label: "Yes" }]} onChange={(v) => upd({ three: v })} />
          {mode === "expert" && (
            <>
              <ChoiceChips<YN> legend="Does your job span 2 calendar years with a continuous stay of at least 183 days?" value={x.two} options={[{ value: "n", label: "No" }, { value: "y", label: "Yes" }]} onChange={(v) => upd({ two: v })} />
              <ChoiceChips<SgRole> legend="Your role" value={x.role} options={[{ value: "employee", label: "Employee" }, { value: "director", label: "Company director" }, { value: "entertainer", label: "Public entertainer" }, { value: "professional", label: "Professional" }]} onChange={(v) => upd({ role: v })} />
            </>
          )}
          <LaborResult mode={mode} headline={r.verdict === "resident" ? "Singapore tax resident for the year" : "Non-resident for the year"} items={r.items} dates={[]} datesTitle="" note={`General information from IRAS, not tax advice. Updated ${RESIDENCY2_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
