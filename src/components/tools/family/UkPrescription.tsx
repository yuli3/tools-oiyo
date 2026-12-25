// England prescription charges and PPC 2026/27. Logic: lib/world-medical-2-2026.ts
import { useState } from "react";
import { MEDICAL2_AS_OF, ukPrescriptionCost } from "../../../lib/world-medical-2-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "england-prescription-prepayment-certificate-calculator";
type YN = "y" | "n";

export default function UkPrescription() {
  const [x, setX] = useState({ items: 2, exempt: "n" as YN });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const r = ukPrescriptionCost({ itemsPerMonth: x.items, exempt: x.exempt === "y" });
  const gbp = (n: number) => `£${n.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="GBP"
      curve={{ title: "Items a month and a year of prescriptions", caption: "Paying per item rises with every item; a 12-month PPC stays at £114.50.", xLabel: "Items a month", yLabel: "Cost a year, paying per item", min: 0, max: 6, step: 1, current: x.items, f: (v) => ukPrescriptionCost({ itemsPerMonth: v }).payYear, formatX: (v) => `${v}`, formatY: gbp, onPick: (v) => upd({ items: v }) }}
    >
      {(mode) => (
        <>
          <NumberField label="Prescribed items you pay for each month" value={x.items} onChange={(v) => upd({ items: Math.max(0, v) })} step={1} />
          {mode === "expert" && <ChoiceChips<YN> legend="Do you already get free prescriptions (exempt)?" value={x.exempt} options={[{ value: "n", label: "No" }, { value: "y", label: "Yes" }]} onChange={(v) => upd({ exempt: v })} />}
          <LaborResult mode={mode} headline={r.best === "exempt" ? "Free prescriptions" : r.best === "ppc12" ? `12-month PPC saves about ${gbp(r.saving)}` : `Pay per item: ${gbp(r.payYear)} a year`} items={r.items} dates={[]} datesTitle="" note={`General information from NHSBSA and GOV.UK (charges frozen for 2026/27), not medical advice. Updated ${MEDICAL2_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
