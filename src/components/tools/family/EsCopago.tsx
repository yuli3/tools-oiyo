// España: aportación farmacéutica y topes mensuales (Real Decreto-ley 11/2026). Logic: lib/world-medical-3-2026.ts
import { useState } from "react";
import { MEDICAL3_AS_OF, esCopagoFarmaceutico } from "../../../lib/world-medical-3-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "copago-farmaceutico-2026-tope-mensual";
type YN = "y" | "n";

export default function EsCopago() {
  const [x, setX] = useState({ pensioner: "y" as YN, income: 25_000, pvp: 150, exempt: "n" as YN });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { pensioner: x.pensioner === "y", income: x.income, monthlyPvp: x.pvp, exempt: x.exempt === "y" };
  const r = esCopagoFarmaceutico(base);
  const eur = (n: number) => `${n.toLocaleString("es-ES", { maximumFractionDigits: 2 })} €`;
  return (
    <CurveShell toolId={TOOL} lang="es" currency="EUR"
      curve={{ title: "Precio de las recetas del mes y lo que paga usted", caption: "Paga un porcentaje del precio hasta el tope mensual de su tramo; lo demás se lo devuelve su comunidad.", xLabel: "Precio de las recetas del mes", yLabel: "Lo que paga usted", min: 0, max: 500, step: 10, current: x.pvp, f: (v) => esCopagoFarmaceutico({ ...base, monthlyPvp: v }).monthly, formatX: eur, formatY: eur, onPick: (v) => upd({ pvp: v }) }}
    >
      {(mode) => (
        <>
          <ChoiceChips<YN> legend="¿Es usted pensionista?" value={x.pensioner} options={[{ value: "y", label: "Sí" }, { value: "n", label: "No, en activo" }]} onChange={(v) => upd({ pensioner: v })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Renta anual (base liquidable del IRPF)" value={x.income} onChange={(v) => upd({ income: Math.max(0, v) })} step={1_000} suffix="€" />
            <NumberField label="Precio de las recetas de este mes" value={x.pvp} onChange={(v) => upd({ pvp: Math.max(0, v) })} step={5} suffix="€" />
          </div>
          {mode === "expert" && <ChoiceChips<YN> legend="¿Está exento (IMV, pensión no contributiva, parado sin prestación…)?" value={x.exempt} options={[{ value: "n", label: "No" }, { value: "y", label: "Sí" }]} onChange={(v) => upd({ exempt: v })} />}
          <LaborResult mode={mode} headline={`Paga ${eur(r.monthly)} este mes (${r.pct} %${r.cap === null ? ", sin tope" : `, tope ${eur(r.cap)}`})`} items={r.items} dates={[]} datesTitle="" note={`Información general según el Real Decreto-ley 11/2026, no es consejo médico. Actualizado el ${MEDICAL3_AS_OF}. Sus datos se quedan en su navegador.`} />
        </>
      )}
    </CurveShell>
  );
}
