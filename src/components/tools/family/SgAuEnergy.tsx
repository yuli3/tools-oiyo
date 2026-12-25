// Singapore SP regulated tariff (Q4 2026) and Australia AER Default Market Offer 2026-27. Logic: lib/world-energy-2026.ts
import { useState } from "react";
import { ENERGY_AS_OF, sgElectricityTariff, auDefaultMarketOffer, AU_DMO_2026, type AuDmoZone } from "../../../lib/world-energy-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

function Sg() {
  const TOOL = "singapore-electricity-tariff-calculator";
  const [x, setX] = useState({ elec: 350, gas: 0 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const r = sgElectricityTariff({ elecKwh: x.elec, gasKwh: x.gas });
  const sgd = (n: number) => `S$${n.toLocaleString("en-SG", { maximumFractionDigits: 0 })}`;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="SGD"
      curve={{ title: "Electricity use and the monthly energy charge", caption: "One flat rate per kWh, so the charge rises in a straight line.", xLabel: "Electricity a month (kWh)", yLabel: "Charge a month", min: 0, max: 1500, step: 25, current: x.elec, f: (v) => sgElectricityTariff({ elecKwh: v, gasKwh: x.gas }).total, formatX: (v) => `${v} kWh`, formatY: sgd, onPick: (v) => upd({ elec: v }) }}
    >
      {(mode) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Electricity a month (kWh, from your SP bill)" value={x.elec} onChange={(v) => upd({ elec: Math.max(0, v) })} step={25} suffix="kWh" />
            {mode === "expert" && <NumberField label="Town gas a month (kWh)" value={x.gas} onChange={(v) => upd({ gas: Math.max(0, v) })} step={10} suffix="kWh" />}
          </div>
          <LaborResult mode={mode} headline={`About ${sgd(r.total)} a month at the ${r.period} tariff`} items={r.items} dates={[]} datesTitle="" note={`General information from SP Group's published tariff, including GST. Updated ${ENERGY_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}

function Au() {
  const TOOL = "australia-default-market-offer-check";
  const [x, setX] = useState({ zone: "ausgrid" as AuDmoZone, pct: -10 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const r = auDefaultMarketOffer({ zone: x.zone, planVsRefPct: x.pct });
  const aud = (n: number) => `$${Math.round(n).toLocaleString("en-AU")}`;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="AUD"
      curve={{ title: "Your plan versus the reference price", caption: "Offers must show how far above or below the reference price they are at the reference usage.", xLabel: "Plan vs reference price (%)", yLabel: "Plan cost a year", min: -40, max: 40, step: 1, current: x.pct, f: (v) => auDefaultMarketOffer({ zone: x.zone, planVsRefPct: v }).plan ?? 0, formatX: (v) => `${v > 0 ? "+" : ""}${v} %`, formatY: aud, onPick: (v) => upd({ pct: v }) }}
    >
      {(mode) => (
        <>
          <ChoiceChips<AuDmoZone> legend="Distribution zone (on your bill)" value={x.zone} options={(Object.keys(AU_DMO_2026) as AuDmoZone[]).map((k) => ({ value: k, label: AU_DMO_2026[k].label }))} onChange={(v) => upd({ zone: v })} />
          <NumberField label="Your plan vs the reference price (%, minus if below)" value={x.pct} onChange={(v) => upd({ pct: Math.max(-90, Math.min(200, v)) })} step={1} suffix="%" />
          <LaborResult mode={mode} headline={`Reference price ${aud(r.reference)}; your plan about ${aud(r.plan ?? 0)} a year`} items={r.items} dates={[]} datesTitle="" note={`General information from the AER's Default Market Offer 2026-27 (from 1 July 2026). Updated ${ENERGY_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}

export default function SgAuEnergy({ country }: { country: "sg" | "au" }) {
  return country === "sg" ? <Sg /> : <Au />;
}
