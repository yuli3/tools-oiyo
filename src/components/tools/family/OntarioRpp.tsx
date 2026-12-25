// Ontario Regulated Price Plan (OEB, 1 Nov 2026): Time-of-Use vs Ultra-Low Overnight vs Tiered. Logic: lib/world-energy-2026.ts
import { useState } from "react";
import { ENERGY_AS_OF, ontarioRpp } from "../../../lib/world-energy-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "ontario-electricity-price-plan-calculator";
type Season = "winter" | "summer";
type YN = "y" | "n";

export default function OntarioRpp() {
  const [x, setX] = useState({ kwh: 750, season: "winter" as Season, small: "n" as YN, off: 65, mid: 17, uo: 30, uw: 20, un: 15 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { monthlyKwh: x.kwh, season: x.season, smallBusiness: x.small === "y", touOffPct: x.off, touMidPct: x.mid, uloOvernightPct: x.uo, uloWeekendPct: x.uw, uloOnPct: x.un };
  const r = ontarioRpp(base);
  const best = r.plans.find((p) => p.id === r.best)!;
  const money = (n: number) => `$${n.toLocaleString("en-CA", { maximumFractionDigits: 0 })}`;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="CAD"
      curve={{ title: "Monthly use and the cheapest plan's electricity cost", caption: "Each plan prices every kWh, so the cost grows with use; tiered steps up above the monthly threshold.", xLabel: "Electricity a month (kWh)", yLabel: "Electricity cost a month", min: 0, max: 2500, step: 50, current: x.kwh, f: (v) => Math.min(...ontarioRpp({ ...base, monthlyKwh: v }).plans.map((p) => p.cost)), formatX: (v) => `${v.toLocaleString("en-CA")} kWh`, formatY: money, onPick: (v) => upd({ kwh: v }) }}
    >
      {(mode) => (
        <>
          <ChoiceChips<Season> legend="Season" value={x.season} options={[{ value: "winter", label: "Winter (Nov–Apr)" }, { value: "summer", label: "Summer (May–Oct)" }]} onChange={(v) => upd({ season: v })} />
          <NumberField label="Electricity a month (kWh, from your bill)" value={x.kwh} onChange={(v) => upd({ kwh: Math.max(0, v) })} step={50} suffix="kWh" />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Time-of-Use: share used off-peak (%)" value={x.off} onChange={(v) => upd({ off: Math.min(100, Math.max(0, v)) })} step={5} suffix="%" />
            <NumberField label="Time-of-Use: share used mid-peak (%)" value={x.mid} onChange={(v) => upd({ mid: Math.min(100, Math.max(0, v)) })} step={5} suffix="%" />
          </div>
          {mode === "expert" && (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <NumberField label="Ultra-Low: 11 p.m.–7 a.m. (%)" value={x.uo} onChange={(v) => upd({ uo: Math.min(100, Math.max(0, v)) })} step={5} suffix="%" />
                <NumberField label="Ultra-Low: weekend daytime (%)" value={x.uw} onChange={(v) => upd({ uw: Math.min(100, Math.max(0, v)) })} step={5} suffix="%" />
                <NumberField label="Ultra-Low: weekdays 4–9 p.m. (%)" value={x.un} onChange={(v) => upd({ un: Math.min(100, Math.max(0, v)) })} step={5} suffix="%" />
              </div>
              <ChoiceChips<YN> legend="Account type" value={x.small} options={[{ value: "n", label: "Home" }, { value: "y", label: "Small business" }]} onChange={(v) => upd({ small: v })} />
            </>
          )}
          <LaborResult mode={mode} headline={`${best.label} is cheapest: about ${money(best.cost)} a month for electricity`} items={r.items} dates={[]} datesTitle="" note={`General information from the Ontario Energy Board's prices for 1 November 2026, electricity charges only. The splits are your own estimate; on-peak is what is left. Updated ${ENERGY_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
