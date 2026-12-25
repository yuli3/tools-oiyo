// Australia / Singapore / France routine childhood vaccination dates from a birth date. Logic: lib/world-vaccines-2026.ts
import { useState } from "react";
import { VACCINES_AS_OF, auVaccinationSchedule, sgVaccinationSchedule, frVaccinationSchedule } from "../../../lib/world-vaccines-2026";
import LaborResult from "../labor/LaborResult";
import { track } from "../viz/track";

const EN = { label: "Your child's date of birth", next: "Next", from: "from", allPast: "All routine appointments are due or past", past: "due or past", datesTitle: "Routine appointments and the date each is due from" };
const META = {
  au: { tool: "australia-baby-vaccination-schedule-dates", fn: auVaccinationSchedule, cite: "NIP schedule", t: EN, note: `General information from the National Immunisation Program Schedule (current from June 2026), not medical advice. Updated ${VACCINES_AS_OF}. The date stays in your browser.` },
  sg: { tool: "singapore-baby-vaccination-schedule-dates", fn: sgVaccinationSchedule, cite: "NCIS", t: EN, note: `General information from the National Childhood Immunisation Schedule (updated 12 October 2026), not medical advice. Updated ${VACCINES_AS_OF}. The date stays in your browser.` },
  fr: { tool: "calendrier-vaccinal-bebe-dates", fn: frVaccinationSchedule, cite: "Calendrier vaccinal", t: { label: "Date de naissance de votre enfant", next: "Prochain", from: "à partir du", allPast: "Tous les rendez-vous sont passés", past: "passé", datesTitle: "Rendez-vous de vaccination et date de chacun" }, note: `Information générale d'après le calendrier vaccinal publié sur Santé.fr, pas un avis médical. Mis à jour le ${VACCINES_AS_OF}. La date reste dans votre navigateur.` },
} as const;
const todayIso = () => new Date().toISOString().slice(0, 10);

export default function CountryVaccines({ country }: { country: "au" | "sg" | "fr" }) {
  const m = META[country];
  const [birth, setBirth] = useState("2026-06-01");
  const r = m.fn({ birthDate: birth, today: todayIso() });
  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-1 text-sm font-medium">
        {m.t.label}
        <input type="date" value={birth} onChange={(e) => { if (e.target.value) { setBirth(e.target.value); track("tool_calculate", { tool_id: m.tool }, true); } }} className="min-h-11 rounded-md border border-border bg-background px-3 text-base text-foreground" />
      </label>
      <LaborResult
        headline={r.next ? `${m.t.next} : ${r.next.age}, ${m.t.from} ${r.next.dueFrom}`.replace(" :", country === "fr" ? " :" : ":") : m.t.allPast}
        items={r.items}
        dates={r.rows.map((x) => ({ id: x.id, date: x.dueFrom, label: `${x.age}: ${x.vaccines.join(", ")}${x.status === "due or past" ? ` (${m.t.past})` : ""}`, cite: m.cite }))}
        datesTitle={m.t.datesTitle}
        note={m.note}
      />
    </div>
  );
}
