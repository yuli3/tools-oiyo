// Great Britain Ofgem energy price cap, Oct 2026 – Mar 2027. Logic: lib/world-energy-2026.ts
import { useState } from "react";
import { ENERGY_AS_OF, ukEnergyPriceCap, type UkCapPeriod } from "../../../lib/world-energy-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "uk-energy-price-cap-bill-calculator";
type YN = "y" | "n";

export default function UkEnergyCap() {
  const [x, setX] = useState({ elec: 3000, gas: 12000, hasGas: "y" as YN, period: "2027q1" as UkCapPeriod });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { elecKwh: x.elec, gasKwh: x.gas, hasGas: x.hasGas === "y", period: x.period };
  const r = ukEnergyPriceCap(base);
  const gbp = (n: number) => `£${n.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="GBP"
      curve={{ title: "Electricity use and a year's bill at the cap", caption: "The cap limits each unit and the daily standing charge, so the bill still grows with use.", xLabel: "Electricity a year (kWh)", yLabel: "Energy bill a year", min: 0, max: 8000, step: 250, current: x.elec, f: (v) => ukEnergyPriceCap({ ...base, elecKwh: v }).cost.year, formatX: (v) => `${v.toLocaleString("en-GB")} kWh`, formatY: gbp, onPick: (v) => upd({ elec: v }) }}
    >
      {(mode) => (
        <>
          <ChoiceChips<UkCapPeriod> legend="Price cap period" value={x.period} options={[{ value: "2027q1", label: "Jan–Mar 2027" }, { value: "2026q4", label: "Oct–Dec 2026" }]} onChange={(v) => upd({ period: v })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Electricity a year (kWh, from your bill)" value={x.elec} onChange={(v) => upd({ elec: Math.max(0, v) })} step={100} suffix="kWh" />
            {x.hasGas === "y" && <NumberField label="Gas a year (kWh, from your bill)" value={x.gas} onChange={(v) => upd({ gas: Math.max(0, v) })} step={500} suffix="kWh" />}
          </div>
          {mode === "expert" && <ChoiceChips<YN> legend="Do you have mains gas?" value={x.hasGas} options={[{ value: "y", label: "Yes" }, { value: "n", label: "Electricity only" }]} onChange={(v) => upd({ hasGas: v })} />}
          <LaborResult mode={mode} headline={`About ${gbp(r.cost.year)} a year at the ${r.rates.label} cap`} items={r.items} dates={[]} datesTitle="" note={`General information from Ofgem's price cap announcements, Direct Debit averages across Great Britain. Updated ${ENERGY_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
