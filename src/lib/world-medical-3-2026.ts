// Medical cost caps batch 3 (2026-12-25): France franchises médicales and participations forfaitaires.
// Values: Service-Public « Frais médicaux » (publié le 16 septembre 2026; décret JO 12 septembre 2026), caps raised from 1 October 2026.
export const MEDICAL3_AS_OF = "2026-12-25";
type Tone = "good" | "warn" | "info";
export type M3Item = { tone: Tone; text: string; cite: string };
const z = (v: unknown) => Math.max(0, Number(v) || 0);
const r2 = (v: number) => Math.round(v * 100) / 100;
const FR_CITE = "Service-Public, Frais médicaux (16 septembre 2026)";
export const FR_FRANCHISE_2026 = {
  box: 1, paramedical: 1, transport: 4, consult: 2,
  franchiseCap: 70, participationCap: 70, oldCap: 50,
  dayParamedical: 4, dayTransport: 8, dayConsultSamePro: 8,
} as const;
const eur = (v: number) => `${v.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €`;

/** Counts are for one person over one calendar year (from 1 October 2026 caps). */
export function frFranchises(x: { boxes: number; paramedicalActs: number; transports: number; consultations: number; exempt?: boolean }) {
  const P = FR_FRANCHISE_2026;
  const franchiseRaw = r2(z(x.boxes) * P.box + z(x.paramedicalActs) * P.paramedical + z(x.transports) * P.transport);
  const participationRaw = r2(z(x.consultations) * P.consult);
  const franchise = x.exempt ? 0 : Math.min(franchiseRaw, P.franchiseCap);
  const participation = x.exempt ? 0 : Math.min(participationRaw, P.participationCap);
  const total = r2(franchise + participation);
  const items: M3Item[] = x.exempt
    ? [{ tone: "good", text: "Vous êtes exonéré (moins de 18 ans, complémentaire santé solidaire, grossesse à partir du 6e mois…) : ni franchise ni participation forfaitaire.", cite: FR_CITE }]
    : [
        { tone: "info", text: `Franchises : ${eur(franchiseRaw)} avant plafond (1 € par boîte, 1 € par acte paramédical, 4 € par transport), plafonnées à ${eur(P.franchiseCap)} par an : ${eur(franchise)}.`, cite: FR_CITE },
        { tone: "info", text: `Participations forfaitaires : ${eur(participationRaw)} avant plafond (2 € par consultation, acte de médecin ou de biologie), plafonnées à ${eur(P.participationCap)} par an : ${eur(participation)}.`, cite: FR_CITE },
        { tone: franchiseRaw > P.franchiseCap || participationRaw > P.participationCap ? "good" : "info", text: `Reste à votre charge au titre de ces deux montants : ${eur(total)} sur 140 € au maximum par an.`, cite: FR_CITE },
        { tone: "warn", text: `Plafonds journaliers non calculés ici : 4 € par jour pour les actes paramédicaux, 8 € par jour pour les transports, 8 € par jour chez un même professionnel. Avant le 1er octobre 2026, chaque plafond annuel était de ${eur(P.oldCap)}.`, cite: FR_CITE },
      ];
  return { asOf: MEDICAL3_AS_OF, rates: P, franchiseRaw, participationRaw, franchise, participation, total, items };
}
