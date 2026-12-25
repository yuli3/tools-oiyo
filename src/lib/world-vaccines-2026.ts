// Childhood vaccination schedules (2026-12-25): UK, Australia, Singapore routine schedules; France (batch 3, below).
// Values: UKHSA "Complete routine immunisation schedule from 1 September 2026" (GOV.UK);
// Australian Government "National Immunisation Program Schedule" current from June 2026 (health.gov.au);
// Singapore CDA "National Childhood Immunisation Schedule" updated 12 October 2026.
export const VACCINES_AS_OF = "2026-12-25";
type Tone = "good" | "warn" | "info";
export type VItem = { tone: Tone; text: string; cite: string };
const UK_CITE = "UKHSA, Complete routine immunisation schedule from 1 September 2026";
const AU_CITE = "Australian Government, National Immunisation Program Schedule (current from June 2026)";
const SG_CITE = "Communicable Diseases Agency, National Childhood Immunisation Schedule (updated 12 October 2026)";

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

export const AU_SCHEDULE: readonly Row[] = [
  { id: "birth", age: "Birth", due: {}, vaccines: ["Hepatitis B"] },
  { id: "2m", age: "2 months (can be given from 6 weeks)", due: { weeks: 6 }, vaccines: ["DTPa-hepB-IPV-Hib (6-in-1)", "Rotavirus", "Pneumococcal (20vPCV)"] },
  { id: "4m", age: "4 months", due: { months: 4 }, vaccines: ["DTPa-hepB-IPV-Hib (6-in-1)", "Rotavirus", "Pneumococcal"] },
  { id: "6m", age: "6 months", due: { months: 6 }, vaccines: ["DTPa-hepB-IPV-Hib (6-in-1)"] },
  { id: "12m", age: "12 months", due: { months: 12 }, vaccines: ["Meningococcal ACWY", "MMR", "Pneumococcal"] },
  { id: "18m", age: "18 months", due: { months: 18 }, vaccines: ["Hib", "MMRV", "DTPa"] },
  { id: "4y", age: "4 years", due: { months: 48 }, vaccines: ["DTPa-IPV"] },
  { id: "12y", age: "12 to 13 years (school Year 7)", due: { months: 144 }, vaccines: ["HPV", "dTpa"] },
  { id: "14y", age: "14 to 16 years (school Year 10)", due: { months: 168 }, vaccines: ["Meningococcal ACWY"] },
];
export const SG_SCHEDULE: readonly Row[] = [
  { id: "birth", age: "Birth", due: {}, vaccines: ["BCG", "Hepatitis B (dose 1)"] },
  { id: "2m", age: "2 months", due: { months: 2 }, vaccines: ["6-in-1 (DTaP/IPV/Hib/HepB)", "Pneumococcal (PCV13) dose 1"] },
  { id: "4m", age: "4 months", due: { months: 4 }, vaccines: ["5-in-1 (DTaP/IPV/Hib)", "Pneumococcal (PCV13) dose 2"] },
  { id: "6m", age: "6 months", due: { months: 6 }, vaccines: ["6-in-1 (DTaP/IPV/Hib/HepB)"] },
  { id: "12m", age: "12 months", due: { months: 12 }, vaccines: ["MMR (dose 1)", "Varicella (dose 1)", "Pneumococcal (PCV13) booster"] },
  { id: "15m", age: "15 months", due: { months: 15 }, vaccines: ["MMRV (dose 2 of MMR and varicella)"] },
  { id: "18m", age: "18 months", due: { months: 18 }, vaccines: ["5-in-1 booster (DTaP/IPV/Hib)"] },
  { id: "10y", age: "10 to 11 years (Primary 5)", due: { months: 120 }, vaccines: ["Tdap-IPV booster"] },
  { id: "12y", age: "12 to 13 years (Secondary 1, girls)", due: { months: 144 }, vaccines: ["HPV (dose 1, girls)"] },
  { id: "13y", age: "13 to 14 years (Secondary 2, girls)", due: { months: 156 }, vaccines: ["HPV (dose 2, girls)"] },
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

function build(schedule: readonly Row[], x: { birthDate: string; today?: string }) {
  const birth = /^\d{4}-\d{2}-\d{2}$/.test(x.birthDate) ? x.birthDate : "2026-01-01";
  const today = x.today && /^\d{4}-\d{2}-\d{2}$/.test(x.today) ? x.today : iso(new Date());
  const rows = schedule.map((r) => {
    const dueFrom = addDue(birth, r.due);
    return { id: r.id, age: r.age, vaccines: r.vaccines, dueFrom, status: dueFrom <= today ? "due or past" as const : "upcoming" as const };
  });
  const next = rows.find((r) => r.status === "upcoming") ?? null;
  return { birth, today, rows, next };
}

/** Australia, National Immunisation Program schedule current from June 2026 (routine doses for all children). */
export function auVaccinationSchedule(x: { birthDate: string; today?: string }) {
  const { birth, today, rows, next } = build(AU_SCHEDULE, x);
  const items: VItem[] = [
    { tone: "info", text: next ? `Next appointment: ${next.age}, from ${next.dueFrom}: ${next.vaccines.join(", ")}.` : "All routine NIP childhood appointments are due or past; check the Australian Immunisation Register that none were missed.", cite: AU_CITE },
    { tone: "info", text: "Influenza vaccine is free every year for children from 6 months to under 5 years.", cite: AU_CITE },
    { tone: "warn", text: "Aboriginal and Torres Strait Islander children also get meningococcal B (2, 4 and 12 months) and, in WA, NT, SA and Qld, hepatitis A (18 months and 4 years); some children with medical risk conditions get an extra pneumococcal dose at 6 months. These are not listed.", cite: AU_CITE },
    { tone: "warn", text: "School-age doses (Year 7, Year 10) are usually given through the state or territory school program. General information, not medical advice.", cite: AU_CITE },
  ];
  return { asOf: VACCINES_AS_OF, birthDate: birth, today, rows, next, items };
}

/** Singapore, National Childhood Immunisation Schedule updated 12 October 2026 (routine doses). */
export function sgVaccinationSchedule(x: { birthDate: string; today?: string }) {
  const { birth, today, rows, next } = build(SG_SCHEDULE, x);
  const items: VItem[] = [
    { tone: "info", text: next ? `Next appointment: ${next.age}, from ${next.dueFrom}: ${next.vaccines.join(", ")}.` : "All routine NCIS appointments are due or past; check the National Immunisation Registry that none were missed.", cite: SG_CITE },
    { tone: "info", text: "Annual influenza vaccination is recommended for all children from 6 months to under 5 years.", cite: SG_CITE },
    { tone: "warn", text: "Primary 5 and Secondary 1 and 2 doses (Tdap-IPV, HPV for girls, MMR catch-up) are given through the Health Promotion Board school programme.", cite: SG_CITE },
    { tone: "warn", text: "Babies of HBsAg-positive mothers get hepatitis B dose 2 at 1 month; PPSV23 and extra doses for medical conditions are not listed. Ask a doctor about subsidies. General information, not medical advice.", cite: SG_CITE },
  ];
  return { asOf: VACCINES_AS_OF, birthDate: birth, today, rows, next, items };
}

// Batch 3 (2026-12-25): France calendrier vaccinal, nourrissons et enfants (Santé.fr, publié le 03/05/2026, mis à jour le 30/10/2026)
// and Service-Public actualité A15642 (29 avril 2026) on méningocoques B and ACWY becoming obligatory for children born from 1 January 2023.
const FR_CITE = "Santé.fr, Vaccination : nourrissons et enfants (calendrier 2026) ; Service-Public, 29 avril 2026";
export const FR_SCHEDULE: readonly Row[] = [
  { id: "2m", age: "2 mois", due: { months: 2 }, vaccines: ["Hexavalent DTCaP-Hib-HepB (1re dose)", "Pneumocoque (1re dose)", "Rotavirus (recommandé)"] },
  { id: "3m", age: "3 mois", due: { months: 3 }, vaccines: ["Méningocoque B (1re dose)"] },
  { id: "4m", age: "4 mois", due: { months: 4 }, vaccines: ["Hexavalent (2e dose)", "Pneumocoque (2e dose)", "Rotavirus (recommandé)"] },
  { id: "5m", age: "5 mois", due: { months: 5 }, vaccines: ["Méningocoque B (2e dose)"] },
  { id: "6m", age: "6 mois", due: { months: 6 }, vaccines: ["Méningocoques ACWY (1re dose)"] },
  { id: "11m", age: "11 mois", due: { months: 11 }, vaccines: ["Hexavalent (rappel)", "Pneumocoque (rappel)"] },
  { id: "12m", age: "12 mois", due: { months: 12 }, vaccines: ["ROR (1re dose)", "Méningocoque B (rappel)", "Méningocoques ACWY (rappel)"] },
  { id: "16m", age: "16 à 18 mois", due: { months: 16 }, vaccines: ["ROR (2e dose)"] },
  { id: "6y", age: "6 ans", due: { months: 72 }, vaccines: ["DTCaP (rappel)"] },
];

/** France, calendrier vaccinal des nourrissons et enfants (2026), jusqu'à 6 ans. Texte en français. */
export function frVaccinationSchedule(x: { birthDate: string; today?: string }) {
  const { birth, today, rows, next } = build(FR_SCHEDULE, x);
  const items: VItem[] = [
    { tone: "info", text: next ? `Prochain rendez-vous : ${next.age}, à partir du ${next.dueFrom} : ${next.vaccines.join(", ")}.` : "Tous les rendez-vous du calendrier jusqu'à 6 ans sont passés ; vérifiez le carnet de santé avec votre médecin.", cite: FR_CITE },
    { tone: "info", text: "Les méningocoques B et ACWY sont obligatoires pour les enfants nés à partir du 1er janvier 2023, avec un rattrapage prévu de 2 à 4 ans révolus.", cite: FR_CITE },
    { tone: "info", text: "Bronchiolite (VRS) : si la mère n'a pas été vaccinée pendant la grossesse, des anticorps monoclonaux sont recommandés après la naissance.", cite: FR_CITE },
    { tone: "warn", text: "Les vaccins de l'adolescence (11 à 14 ans) et ceux réservés à certains enfants (grippe, hépatite A, BCG selon le risque) ne sont pas listés. Information générale, pas un avis médical.", cite: FR_CITE },
  ];
  return { asOf: VACCINES_AS_OF, birthDate: birth, today, rows, next, items };
}
