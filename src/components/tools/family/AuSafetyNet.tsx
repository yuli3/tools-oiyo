// Australia Medicare Safety Nets 2026. Logic: lib/world-medical-2-2026.ts
import { useState } from "react";
import { AU_MSN_2026, MEDICAL2_AS_OF, auMedicareSafetyNet } from "../../../lib/world-medical-2-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "australia-medicare-safety-net-2026-calculator";
type YN = "y" | "n";

export default function AuSafetyNet() {
  const [x, setX] = useState({ gap: 300, oop: 1_200, concession: "n" as YN, next: 500 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { gapSoFar: x.gap, concession: x.concession === "y", nextOutOfPocket: x.next };
  const r = auMedicareSafetyNet({ ...base, outOfPocketSoFar: x.oop });
  const aud = (n: number) => `A$${n.toLocaleString("en-AU", { maximumFractionDigits: 0 })}`;
  const emsn = x.concession === "y" ? AU_MSN_2026.extendedConcession : AU_MSN_2026.extendedGeneral;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="AUD"
      curve={{ title: "Out-of-pocket so far and money back on the next bill", caption: `Past ${aud(emsn)} of out-of-pocket costs, 80 % of the next out-of-hospital bill comes back.`, xLabel: "Out of pocket so far this year", yLabel: "Back from the next bill", min: 0, max: 4_000, step: 50, current: x.oop, f: (v) => auMedicareSafetyNet({ ...base, outOfPocketSoFar: v }).extraBack, formatX: aud, formatY: aud, onPick: (v) => upd({ oop: v }) }}
    >
      {(mode) => (
        <>
          <NumberField label="Out-of-pocket costs so far in 2026 (A$)" value={x.oop} onChange={(v) => upd({ oop: v })} step={50} />
          <NumberField label="Next out-of-hospital bill, out of pocket (A$)" value={x.next} onChange={(v) => upd({ next: v })} step={50} />
          <ChoiceChips<YN> legend="Concession card or Family Tax Benefit Part A?" value={x.concession} options={[{ value: "n", label: "No" }, { value: "y", label: "Yes" }]} onChange={(v) => upd({ concession: v })} />
          {mode === "expert" && <NumberField label="Gap amounts so far (schedule fee minus Medicare benefit, A$)" value={x.gap} onChange={(v) => upd({ gap: v })} step={10} />}
          <LaborResult mode={mode} headline={r.emsnReached ? `Extended safety net reached · about ${aud(r.extraBack)} back` : `${aud(r.extendedRemaining)} to the extended safety net`} items={r.items} dates={[]} datesTitle="" note={`General information from MBS Online (thresholds from 1 January 2026), not medical or financial advice. Updated ${MEDICAL2_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
