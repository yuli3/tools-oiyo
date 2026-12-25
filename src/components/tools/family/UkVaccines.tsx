// UK routine childhood vaccination dates from a birth date. Logic: lib/world-vaccines-2026.ts
import { useState } from "react";
import { VACCINES_AS_OF, ukVaccinationSchedule } from "../../../lib/world-vaccines-2026";
import LaborResult from "../labor/LaborResult";
import { track } from "../viz/track";

const TOOL = "uk-baby-vaccination-schedule-dates";
const todayIso = () => new Date().toISOString().slice(0, 10);

export default function UkVaccines() {
  const [birth, setBirth] = useState("2026-06-01");
  const r = ukVaccinationSchedule({ birthDate: birth, today: todayIso() });
  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Your child's date of birth
        <input type="date" value={birth} onChange={(e) => { if (e.target.value) { setBirth(e.target.value); track("tool_calculate", { tool_id: TOOL }, true); } }} className="min-h-11 rounded-md border border-border bg-background px-3 text-base text-foreground" />
      </label>
      <LaborResult
        headline={r.next ? `Next: ${r.next.age}, from ${r.next.dueFrom}` : "All routine appointments are due or past"}
        items={r.items}
        dates={r.rows.map((x) => ({ id: x.id, date: x.dueFrom, label: `${x.age}: ${x.vaccines.join(", ")}${x.status === "due or past" ? " (due or past)" : ""}`, cite: "UKHSA schedule" }))}
        datesTitle="Routine appointments and the date each is due from"
        note={`General information from the UKHSA routine schedule (from 1 September 2026), not medical advice. Updated ${VACCINES_AS_OF}. The date stays in your browser.`}
      />
    </div>
  );
}
