// Kfz-Steuer für Pkw (KraftStG § 9, Erstzulassung ab 1.7.2009). Logic: lib/world-car-tax-2026.ts
import { useState } from "react";
import { CAR_TAX_AS_OF, deKfzSteuer, type DeFuel } from "../../../lib/world-car-tax-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell, { DE_VIZ_TEXT } from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "kfz-steuer-rechner-2026";

export default function DeKfzSteuer() {
  const [x, setX] = useState({ ccm: 1498, co2: 128, fuel: "petrol" as DeFuel, registered: "2026-03-01" });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { ccm: x.ccm, co2: x.co2, fuel: x.fuel, registered: x.registered };
  const r = deKfzSteuer(base);
  const eur = (n: number) => `${n.toLocaleString("de-DE")} €`;
  const combustion = x.fuel === "electric" ? "petrol" : x.fuel;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="EUR" text={DE_VIZ_TEXT}
      curve={{ title: "CO2-Ausstoß und Kfz-Steuer im Jahr", caption: "Über 95 g/km steigt der Satz je Gramm stufenweise von 2,00 € auf 4,00 € (Erstzulassung ab 2021).", xLabel: "CO2 (g/km)", yLabel: "Kfz-Steuer im Jahr", min: 0, max: 300, step: 5, current: x.co2, f: (v) => deKfzSteuer({ ...base, co2: v, fuel: combustion }).yearly ?? 0, formatX: (v) => `${v} g/km`, formatY: eur, onPick: (v) => upd({ co2: v, fuel: combustion }) }}
    >
      {(mode) => (
        <>
          <ChoiceChips<DeFuel> legend="Antrieb" value={x.fuel} options={[{ value: "petrol", label: "Benziner" }, { value: "diesel", label: "Diesel" }, { value: "electric", label: "Elektro" }]} onChange={(v) => upd({ fuel: v })} />
          {x.fuel !== "electric" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField label="Hubraum (cm³, Feld P.1 im Fahrzeugschein)" value={x.ccm} onChange={(v) => upd({ ccm: Math.max(0, Math.round(v)) })} step={50} suffix="cm³" />
              <NumberField label="CO2-Emissionen (g/km, Feld V.7)" value={x.co2} onChange={(v) => upd({ co2: Math.max(0, Math.round(v)) })} step={1} suffix="g/km" />
            </div>
          )}
          {(mode === "expert" || x.fuel === "electric") && (
            <label className="flex flex-col gap-1 text-sm font-medium">
              Erstzulassung
              <input type="date" min="2009-07-01" value={x.registered} onChange={(e) => e.target.value && upd({ registered: e.target.value })} className="min-h-11 rounded-md border border-border bg-background px-3 text-base text-foreground" />
            </label>
          )}
          <LaborResult mode={mode} headline={r.yearly === null ? "Erstzulassung vor Juli 2009: hier nicht berechnet" : x.fuel === "electric" ? (r.exemptUntil ? `Steuerfrei bis ${r.exemptUntil}` : "Keine Befreiung nach § 3d") : `Etwa ${eur(r.yearly)} Kfz-Steuer im Jahr`} items={r.items} dates={[]} datesTitle="" note={`Allgemeine Information nach dem Kraftfahrzeugsteuergesetz, keine Steuerberatung. Stand ${CAR_TAX_AS_OF}. Ihre Eingaben bleiben im Browser.`} />
        </>
      )}
    </CurveShell>
  );
}
