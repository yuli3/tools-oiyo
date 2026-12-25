// UK Child Maintenance Service calculation (weekly). Logic: lib/world-child-support-2026.ts
import { useState } from "react";
import { CHILD_SUPPORT_AS_OF, ukChildMaintenance } from "../../../lib/world-child-support-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "uk-child-maintenance-calculator";
type YN = "y" | "n";

export default function UkChildMaintenance() {
  const [x, setX] = useState({ gross: 600, children: 1, other: 0, nights: 0, benefits: "n" as YN });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { grossWeekly: x.gross, children: x.children, otherChildren: x.other, nightsPerYear: x.nights, onBenefits: x.benefits === "y" };
  const r = ukChildMaintenance(base);
  const gbp = (n: number) => `£${n.toLocaleString("en-GB", { maximumFractionDigits: 2 })}`;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="GBP"
      curve={{ title: "Paying parent's gross weekly income and maintenance a week", caption: "Flat £7 up to £100, a reduced rate to £200, then a percentage of income up to £3,000.", xLabel: "Gross income a week", yLabel: "Maintenance a week", min: 0, max: 3200, step: 50, current: x.gross, f: (v) => ukChildMaintenance({ ...base, grossWeekly: v }).afterCare, formatX: gbp, formatY: gbp, onPick: (v) => upd({ gross: v }) }}
    >
      {(mode) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Paying parent's gross income a week" value={x.gross} onChange={(v) => upd({ gross: Math.max(0, v) })} step={10} suffix="£" />
            <NumberField label="Children this maintenance is for" value={x.children} onChange={(v) => upd({ children: Math.max(1, Math.round(v)) })} step={1} min={1} />
            {mode === "expert" && <NumberField label="Other children living with the paying parent" value={x.other} onChange={(v) => upd({ other: Math.max(0, Math.round(v)) })} step={1} />}
            {mode === "expert" && <NumberField label="Nights a year the children stay with the paying parent" value={x.nights} onChange={(v) => upd({ nights: Math.min(365, Math.max(0, Math.round(v))) })} step={1} />}
          </div>
          {mode === "expert" && <ChoiceChips<YN> legend="Does the paying parent get benefits such as Universal Credit with no earnings?" value={x.benefits} options={[{ value: "n", label: "No" }, { value: "y", label: "Yes" }]} onChange={(v) => upd({ benefits: v })} />}
          <LaborResult mode={mode} headline={`About ${gbp(r.afterCare)} a week (${r.rate} rate)`} items={r.items} dates={[]} datesTitle="" note={`General information from the Child Support Act 1991 and GOV.UK, not legal advice. Updated ${CHILD_SUPPORT_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
