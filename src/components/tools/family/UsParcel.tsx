// US import duty after the de minimis suspension. Logic: lib/world-parcel-import-3-2026.ts
import { useState } from "react";
import { PARCEL3_AS_OF, usParcel } from "../../../lib/world-parcel-import-3-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

const TOOL = "us-de-minimis-suspended-import-duty-calculator";
type YN = "y" | "n";

export default function UsParcel() {
  const [x, setX] = useState({ value: 60, rate: 15, gift: "n" as YN, postal: "y" as YN });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL }, true); };
  const base = { dutyRatePct: x.rate, gift: x.gift === "y", postal: x.postal === "y" };
  const r = usParcel({ ...base, value: x.value });
  const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  return (
    <CurveShell toolId={TOOL} lang="en" currency="USD"
      curve={{ title: "Order value and duty", caption: "No $800 de minimis any more; only real gifts up to $100 stay free.", xLabel: "Order value", yLabel: "Duty", min: 0, max: 1_000, step: 10, current: x.value, f: (v) => usParcel({ ...base, value: v }).duty, formatX: usd, formatY: usd, onPick: (v) => upd({ value: v }) }}
    >
      {(mode) => (
        <>
          <NumberField label="Value of the goods (US$)" value={x.value} onChange={(v) => upd({ value: v })} step={10} />
          <NumberField label="Total duty rate for the product (%)" value={x.rate} onChange={(v) => upd({ rate: v })} step={0.5} />
          <ChoiceChips<YN> legend="Sent by mail?" value={x.postal} options={[{ value: "y", label: "Mail" }, { value: "n", label: "Courier or freight" }]} onChange={(v) => upd({ postal: v })} />
          {mode === "expert" && <ChoiceChips<YN> legend="A real gift from a person abroad?" value={x.gift} options={[{ value: "n", label: "No, a purchase" }, { value: "y", label: "Yes, a gift" }]} onChange={(v) => upd({ gift: v })} />}
          <LaborResult mode={mode} headline={r.giftExempt ? "Duty-free gift" : `Duty about ${usd(r.duty)}`} items={r.items} dates={[]} datesTitle="" note={`General information from the Federal Register, not customs advice. Updated ${PARCEL3_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
