// Singapore road tax for cars (LTA formulas). Logic: lib/world-car-tax-2026.ts
import { useState } from "react";
import { CAR_TAX_AS_OF, sgRoadTax, type SgFuel } from "../../../lib/world-car-tax-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "singapore-road-tax-calculator";

export default function SgRoadTax() {
  const [x, setX] = useState({ fuel: "petrol" as SgFuel, cc: 1598, kw: 150, age: 3 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { fuel: x.fuel, engineCc: x.cc, powerKw: x.kw, ageYears: x.age };
  const r = sgRoadTax(base);
  const sgd = (n: number) => `S$${n.toLocaleString("en-SG", { maximumFractionDigits: 0 })}`;
  const ev = x.fuel === "electric";
  return (
    <CurveShell toolId={TOOL} lang="en" currency="SGD"
      curve={ev
        ? { title: "Power rating and road tax a year", caption: "The rate per kW steps up at 7.5, 30 and 230 kW; electric cars also pay a flat S$350 every 6 months.", xLabel: "Power rating (kW)", yLabel: "Road tax a year", min: 0, max: 400, step: 5, current: x.kw, f: (v) => sgRoadTax({ ...base, powerKw: v }).yearly, formatX: (v) => `${v} kW`, formatY: sgd, onPick: (v) => upd({ kw: v }) }
        : { title: "Engine capacity and road tax a year", caption: "The rate per cc steps up at 600, 1,000, 1,600 and 3,000 cc.", xLabel: "Engine capacity (cc)", yLabel: "Road tax a year", min: 0, max: 5000, step: 50, current: x.cc, f: (v) => sgRoadTax({ ...base, engineCc: v }).yearly, formatX: (v) => `${v.toLocaleString("en-SG")} cc`, formatY: sgd, onPick: (v) => upd({ cc: v }) }}
    >
      {(mode) => (
        <>
          <ChoiceChips<SgFuel> legend="Car type" value={x.fuel} options={[{ value: "petrol", label: "Petrol / CNG" }, { value: "electric", label: "Electric" }]} onChange={(v) => upd({ fuel: v })} />
          <div className="grid gap-4 sm:grid-cols-2">
            {ev
              ? <NumberField label="Power rating (kW, in the vehicle log card)" value={x.kw} onChange={(v) => upd({ kw: Math.max(0, v) })} step={5} suffix="kW" />
              : <NumberField label="Engine capacity (cc)" value={x.cc} onChange={(v) => upd({ cc: Math.max(0, Math.round(v)) })} step={50} suffix="cc" />}
            {mode === "expert" && <NumberField label="Full years since registration" value={x.age} onChange={(v) => upd({ age: Math.max(0, Math.round(v)) })} step={1} suffix="years" />}
          </div>
          <LaborResult mode={mode} headline={`About ${sgd(r.yearly)} a year (${sgd(r.sixMonthly)} every 6 months)`} items={r.items} dates={[]} datesTitle="" note={`General information from LTA OneMotoring's road tax formulas, not an official quote. Updated ${CAR_TAX_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
