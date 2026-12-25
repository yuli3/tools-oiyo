// Ontario child support table amount (Federal Child Support Tables 2025). Logic: lib/world-child-support-ca-2026.ts
import { useState } from "react";
import { CA_CHILD_SUPPORT_AS_OF, onChildSupport } from "../../../lib/world-child-support-ca-2026";
import LaborResult from "../labor/LaborResult";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "ontario-child-support-calculator";

export default function OnChildSupport() {
  const [x, setX] = useState({ income: 75000, children: 1 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const r = onChildSupport(x);
  const cad = (n: number) => `$${Math.round(n).toLocaleString("en-CA")}`;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="CAD"
      curve={{ title: "Paying parent's income and the monthly table amount", caption: "The table amount rises with income; above $150,000 a fixed percentage is added.", xLabel: "Paying parent's yearly income", yLabel: "Child support a month", min: 16000, max: 250000, step: 1000, current: x.income, f: (v) => onChildSupport({ income: v, children: x.children }).monthly, formatX: cad, formatY: cad, onPick: (v) => upd({ income: v }) }}
    >
      {(mode) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Paying parent's yearly income" value={x.income} onChange={(v) => upd({ income: Math.max(0, v) })} step={1000} suffix="CAD" />
            <NumberField label="Number of children" value={x.children} onChange={(v) => upd({ children: Math.max(1, Math.min(10, Math.round(v))) })} step={1} />
          </div>
          <LaborResult mode={mode} headline={`About ${cad(r.monthly)} a month (${cad(r.yearly)} a year)`} items={r.items} dates={[]} datesTitle="" note={`General information from Justice Canada's 2025 simplified tables for Ontario. Updated ${CA_CHILD_SUPPORT_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
