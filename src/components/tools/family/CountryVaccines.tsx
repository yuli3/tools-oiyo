// Australia / Singapore routine childhood vaccination dates from a birth date. Logic: lib/world-vaccines-2026.ts
import { useState } from "react";
import { VACCINES_AS_OF, auVaccinationSchedule, sgVaccinationSchedule } from "../../../lib/world-vaccines-2026";
import LaborResult from "../labor/LaborResult";
import { track } from "../viz/track";

const META = {
  au: { tool: "australia-baby-vaccination-schedule-dates", fn: auVaccinationSchedule, cite: "NIP schedule", note: "the National Immunisation Program Schedule (current from June 2026)" },
  sg: { tool: "singapore-baby-vaccination-schedule-dates", fn: sgVaccinationSchedule, cite: "NCIS", note: "the National Childhood Immunisation Schedule (updated 12 October 2026)" },
} as const;
const todayIso = () => new Date().toISOString().slice(0, 10);

export default function CountryVaccines({ country }: { country: "au" | "sg" }) {
  const m = META[country];
  const [birth, setBirth] = useState("2026-06-01");
  const r = m.fn({ birthDate: birth, today: todayIso() });
  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Your child's date of birth
        <input type="date" value={birth} onChange={(e) => { if (e.target.value) { setBirth(e.target.value); track("tool_calculate", { tool_id: m.tool }, true); } }} className="min-h-11 rounded-md border border-border bg-background px-3 text-base text-foreground" />
      </label>
      <LaborResult
        headline={r.next ? `Next: ${r.next.age}, from ${r.next.dueFrom}` : "All routine appointments are due or past"}
        items={r.items}
        dates={r.rows.map((x) => ({ id: x.id, date: x.dueFrom, label: `${x.age}: ${x.vaccines.join(", ")}${x.status === "due or past" ? " (due or past)" : ""}`, cite: m.cite }))}
        datesTitle="Routine appointments and the date each is due from"
        note={`General information from ${m.note}, not medical advice. Updated ${VACCINES_AS_OF}. The date stays in your browser.`}
      />
    </div>
  );
}
