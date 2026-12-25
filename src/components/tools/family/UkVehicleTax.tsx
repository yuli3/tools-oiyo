// UK car tax (VED) for cars first registered on or after 1 April 2017, rates from 1 April 2026. Logic: lib/world-car-tax-2026.ts
import { useState } from "react";
import { CAR_TAX_AS_OF, ukVehicleTax, type UkFuel } from "../../../lib/world-car-tax-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "uk-car-tax-calculator-2026";

export default function UkVehicleTax() {
  const [x, setX] = useState({ co2: 120, fuel: "petrol" as UkFuel, price: 30_000, registered: "2026-05-01" });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { co2: x.co2, fuel: x.fuel, listPrice: x.price, registered: x.registered };
  const r = ukVehicleTax(base);
  const gbp = (n: number) => `£${n.toLocaleString("en-GB")}`;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="GBP"
      curve={{ title: "CO2 emissions and the first tax payment", caption: "The first payment climbs steeply by CO2 band; from the second year most cars pay the same £200.", xLabel: "CO2 (g/km)", yLabel: "First tax payment", min: 0, max: 300, step: 5, current: x.co2, f: (v) => ukVehicleTax({ ...base, co2: v, fuel: x.fuel === "electric" ? "petrol" : x.fuel }).firstYear, formatX: (v) => `${v} g/km`, formatY: gbp, onPick: (v) => upd({ co2: v, fuel: x.fuel === "electric" ? "petrol" : x.fuel }) }}
    >
      {(mode) => (
        <>
          <ChoiceChips<UkFuel> legend="Fuel" value={x.fuel} options={[{ value: "petrol", label: "Petrol" }, { value: "dieselRde2", label: "Diesel (RDE2)" }, { value: "dieselOther", label: "Other diesel" }, { value: "alternative", label: "Hybrid / alternative" }, { value: "electric", label: "Electric" }]} onChange={(v) => upd({ fuel: v })} />
          <div className="grid gap-4 sm:grid-cols-2">
            {x.fuel !== "electric" && <NumberField label="CO2 emissions (g/km, on the V5C)" value={x.co2} onChange={(v) => upd({ co2: Math.max(0, Math.round(v)) })} step={1} suffix="g/km" />}
            <NumberField label="List price when new" value={x.price} onChange={(v) => upd({ price: Math.max(0, v) })} step={1_000} suffix="£" />
          </div>
          {mode === "expert" && (
            <label className="flex flex-col gap-1 text-sm font-medium">
              First registration date
              <input type="date" min="2017-04-01" value={x.registered} onChange={(e) => e.target.value && upd({ registered: e.target.value })} className="min-h-11 rounded-md border border-border bg-background px-3 text-base text-foreground" />
            </label>
          )}
          <LaborResult mode={mode} headline={`First payment ${gbp(r.firstYear)}, then ${gbp(r.yearly)} a year`} items={r.items} dates={[]} datesTitle="" note={`General information from GOV.UK and DVLA V149 (rates from 1 April 2026). Updated ${CAR_TAX_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
