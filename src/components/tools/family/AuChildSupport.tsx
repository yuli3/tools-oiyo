// Australia basic child support formula (2026). Logic: lib/world-child-support-2026.ts
import { useState } from "react";
import { CHILD_SUPPORT_AS_OF, auChildSupport, type AuAges } from "../../../lib/world-child-support-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "australia-child-support-calculator";

export default function AuChildSupport() {
  const [x, setX] = useState({ incomeA: 80000, incomeB: 40000, nightsA: 73, children: 1, ages: "young" as AuAges });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const r = auChildSupport(x);
  const aud = (n: number) => `$${Math.round(n).toLocaleString("en-AU")}`;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="AUD"
      curve={{ title: "Nights with parent A and yearly child support", caption: "More nights of care lower the share of costs a parent pays.", xLabel: "Nights a year with parent A", yLabel: "Child support a year", min: 0, max: 365, step: 1, current: x.nightsA, f: (v) => auChildSupport({ ...x, nightsA: v }).yearly, formatX: (v) => `${v} nights`, formatY: aud, onPick: (v) => upd({ nightsA: v }) }}
    >
      {(mode) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Parent A: child support income (after the self-support amount)" value={x.incomeA} onChange={(v) => upd({ incomeA: Math.max(0, v) })} step={1000} suffix="AUD" />
            <NumberField label="Parent B: child support income (after the self-support amount)" value={x.incomeB} onChange={(v) => upd({ incomeB: Math.max(0, v) })} step={1000} suffix="AUD" />
            <NumberField label="Nights a year the children stay with parent A" value={x.nightsA} onChange={(v) => upd({ nightsA: Math.max(0, Math.min(365, Math.round(v))) })} step={1} suffix="nights" />
            <NumberField label="Number of children" value={x.children} onChange={(v) => upd({ children: Math.max(1, Math.min(10, Math.round(v))) })} step={1} />
          </div>
          {mode === "expert" && <ChoiceChips<AuAges> legend="Children's ages" value={x.ages} options={[{ value: "young", label: "All 0–12" }, { value: "teen", label: "All 13 or older" }, { value: "mixed", label: "Mixed ages" }]} onChange={(v) => upd({ ages: v })} />}
          <LaborResult mode={mode} headline={r.payer ? `Parent ${r.payer} pays about ${aud(r.yearly)} a year (${aud(r.monthly)} a month)` : "No child support under the basic formula"} items={r.items} dates={[]} datesTitle="" note={`General information from Services Australia and the DSS Child Support Guide, for child support periods starting in 2026. Updated ${CHILD_SUPPORT_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
