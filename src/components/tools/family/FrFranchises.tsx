// France franchises médicales et participations forfaitaires (plafonds au 1er octobre 2026). Logic: lib/world-medical-3-2026.ts
import { useState } from "react";
import { MEDICAL3_AS_OF, frFranchises } from "../../../lib/world-medical-3-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "franchise-medicale-participation-forfaitaire-plafond-2026";
type YN = "y" | "n";

export default function FrFranchises() {
  const [x, setX] = useState({ boxes: 30, para: 10, transports: 0, consults: 12, exempt: "n" as YN });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { boxes: x.boxes, paramedicalActs: x.para, transports: x.transports, consultations: x.consults, exempt: x.exempt === "y" };
  const r = frFranchises(base);
  const eur = (n: number) => `${n.toLocaleString("fr-FR", { maximumFractionDigits: 0 })} €`;
  return (
    <CurveShell toolId={TOOL} lang="fr" currency="EUR"
      curve={{ title: "Boîtes de médicaments dans l'année et franchise payée", caption: "La franchise monte de 1 € par boîte puis s'arrête au plafond de 70 € par an.", xLabel: "Boîtes de médicaments par an", yLabel: "Franchises payées", min: 0, max: 120, step: 5, current: x.boxes, f: (v) => frFranchises({ ...base, boxes: v }).franchise, formatX: (v) => `${v}`, formatY: eur, onPick: (v) => upd({ boxes: v }) }}
    >
      {(mode) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Boîtes de médicaments par an" value={x.boxes} onChange={(v) => upd({ boxes: Math.max(0, Math.round(v)) })} step={1} />
            <NumberField label="Consultations, actes de médecin ou de biologie par an" value={x.consults} onChange={(v) => upd({ consults: Math.max(0, Math.round(v)) })} step={1} />
            {mode === "expert" && <NumberField label="Actes paramédicaux par an (kiné, infirmier…)" value={x.para} onChange={(v) => upd({ para: Math.max(0, Math.round(v)) })} step={1} />}
            {mode === "expert" && <NumberField label="Transports sanitaires par an" value={x.transports} onChange={(v) => upd({ transports: Math.max(0, Math.round(v)) })} step={1} />}
          </div>
          {mode === "expert" && <ChoiceChips<YN> legend="Êtes-vous exonéré (moins de 18 ans, C2S, grossesse) ?" value={x.exempt} options={[{ value: "n", label: "Non" }, { value: "y", label: "Oui" }]} onChange={(v) => upd({ exempt: v })} />}
          <LaborResult mode={mode} headline={`Reste à charge : ${eur(r.total)} par an (140 € au maximum)`} items={r.items} dates={[]} datesTitle="" note={`Information générale d'après Service-Public (plafonds au 1er octobre 2026), pas un avis médical. Mis à jour le ${MEDICAL3_AS_OF}. Vos données restent dans votre navigateur.`} />
        </>
      )}
    </CurveShell>
  );
}
