// Childhood vaccination schedules batch 1 (2026-12-25): UK routine schedule.
// Values: UKHSA "Complete routine immunisation schedule from 1 September 2026" (GOV.UK).
export const VACCINES_AS_OF = "2026-12-25";
type Tone = "good" | "warn" | "info";
export type VItem = { tone: Tone; text: string; cite: string };
const UK_CITE = "UKHSA, Complete routine immunisation schedule from 1 September 2026";

type Due = { weeks?: number; months?: number };
type Row = { id: string; age: string; due: Due; vaccines: string[]; bornFrom?: string };
export const UK_SCHEDULE: readonly Row[] = [
  { id: "8w", age: "8 weeks", due: { weeks: 8 }, vaccines: ["6-in-1 (DTaP/IPV/Hib/HepB)", "MenB", "Rotavirus"] },
  { id: "12w", age: "12 weeks", due: { weeks: 12 }, vaccines: ["6-in-1 (DTaP/IPV/Hib/HepB)", "MenB", "Rotavirus"] },
  { id: "16w", age: "16 weeks", due: { weeks: 16 }, vaccines: ["6-in-1 (DTaP/IPV/Hib/HepB)", "Pneumococcal (PCV)"] },
  { id: "1y", age: "1 year (on or after the first birthday)", due: { months: 12 }, vaccines: ["Pneumococcal (PCV)", "MenB", "MMRV"] },
  { id: "18m", age: "18 months", due: { months: 18 }, vaccines: ["6-in-1 (DTaP/IPV/Hib/HepB)", "MMRV"], bornFrom: "2024-07-01" },
  { id: "3y4m", age: "3 years 4 months", due: { months: 40 }, vaccines: ["4-in-1 pre-school booster (dTaP/IPV)", "MMRV"] },
  { id: "12y", age: "12 to 13 years (school year 8)", due: { months: 144 }, vaccines: ["HPV"] },
  { id: "14y", age: "14 years (school year 9)", due: { months: 168 }, vaccines: ["3-in-1 teenage booster (Td/IPV)", "MenACWY"] },
];

const iso = (d: Date) => d.toISOString().slice(0, 10);
function addDue(birth: string, due: Due): string {
  const d = new Date(`${birth}T00:00:00Z`);
  if (due.weeks) d.setUTCDate(d.getUTCDate() + due.weeks * 7);
  if (due.months) {
    const day = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + due.months);
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(day, last));
  }
  return iso(d);
}

/** birthDate and today as YYYY-MM-DD. Lists the routine appointments with the date each is due from. */
export function ukVaccinationSchedule(x: { birthDate: string; today?: string }) {
  const birth = /^\d{4}-\d{2}-\d{2}$/.test(x.birthDate) ? x.birthDate : "2026-01-01";
  const today = x.today && /^\d{4}-\d{2}-\d{2}$/.test(x.today) ? x.today : iso(new Date());
  const rows = UK_SCHEDULE.filter((r) => !r.bornFrom || birth >= r.bornFrom).map((r) => {
    const dueFrom = addDue(birth, r.due);
    return { id: r.id, age: r.age, vaccines: r.vaccines, dueFrom, status: dueFrom <= today ? "due or past" as const : "upcoming" as const };
  });
  const next = rows.find((r) => r.status === "upcoming") ?? null;
  const items: VItem[] = [
    { tone: "info", text: next ? `Next appointment: ${next.age}, from ${next.dueFrom}: ${next.vaccines.join(", ")}.` : "All routine childhood appointments in the schedule are due or past; check with your GP practice that none were missed.", cite: UK_CITE },
    { tone: "info", text: "Your GP practice should invite you. If a dose was missed, it can usually still be given: ask the practice.", cite: UK_CITE },
  ];
  if (birth < "2024-07-01") items.push({ tone: "warn", text: "Children born before 1 July 2024 have no 18-month appointment and were offered MMR (not MMRV) under the earlier schedule; the practice will say if a catch-up applies.", cite: UK_CITE });
  items.push({ tone: "warn", text: "Selective vaccines (BCG, hepatitis B at birth, flu for risk groups) and the yearly children's flu vaccine are not listed. General information, not medical advice.", cite: UK_CITE });
  return { asOf: VACCINES_AS_OF, birthDate: birth, today, rows, next, items };
}
