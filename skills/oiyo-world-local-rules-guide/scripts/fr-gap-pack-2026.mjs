// GENERATED from tools-oiyo src/lib/fr-gap-pack-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// France gap pack (2026-12-02, country gap scan batch 1): frais de notaire, allocation chômage (ARE), coût employeur.
// Facts read on 2026-12-02:
// - impots.gouv.fr « J'achète un bien immobilier… » (modifié le 17/07/2026): barème des émoluments, droits, CSI.
// - service-public.gouv.fr F14860 (vérifié le 23/07/2026) et francetravail.fr: formule de l'ARE.
// - cleiss.fr « Taux de cotisations… au 1er janvier 2026 »: taux patronaux, plafond mensuel 4 005 €.
// Not read: débours, remise sur émoluments, réduction générale 2026, SMIC 2026, formation/apprentissage, versement mobilité, durée de l'ARE.
import { franceTransferDuties,                     } from "./acquisition-tax-countries.mjs";
                                                    
export const FR_GAP_AS_OF = "2026-12-02";
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;
const eur = (n        ) => `${r2(n).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

/** Émoluments proportionnels de vente, hors taxes (taux applicables depuis le 01/01/2021). */
export const FR_EMOLUMENTS                     = [[6_500, 0.0387], [17_000, 0.01596], [60_000, 0.01064], [Infinity, 0.00799]];
export const FR_TVA = 0.2;
export const FR_CSI = { rate: 0.001, min: 15 }         ;
export function frEmoluments(price        ) {
  let t = 0, lo = 0;
  for (const [hi, r] of FR_EMOLUMENTS) { if (price <= lo) break; t += (Math.min(price, hi) - lo) * r; lo = hi; }
  return r2(t);
}
export function frNotaryFees(x                                                                                                              ) {
  const price = pos(x.price), kind = x.kind ?? "ancien";
  const rate = Math.min(0.05, Math.max(0.012, Number(x.departmentRate ?? 0.045)));
  const duties = franceTransferDuties(price, kind, rate, !!x.primoAccedant).total;
  const ht = frEmoluments(price), tva = r2(ht * FR_TVA);
  const csi = price > 0 ? Math.max(FR_CSI.min, r2(price * FR_CSI.rate)) : 0;
  const debours = pos(x.debours);
  const total = r2(duties + ht + tva + csi + debours);
  const items           = [
    { tone: "info", text: kind === "neuf" ? `Neuf : taxe de publicité foncière au taux réduit, ${eur(duties)}.` : `Ancien : taxe départementale ${(rate * 100).toLocaleString("fr-FR")} % (de 1,20 % à 5 % jusqu'au 31/03/2028 ; 4,5 % au plus pour un premier achat de résidence principale), taxe communale 1,20 % et frais d'assiette 2,37 % de la part départementale : ${eur(duties)}.`, cite: "impots.gouv.fr, modifié le 17/07/2026" },
    { tone: "info", text: `Émoluments du notaire : 3,870 % jusqu'à 6 500 €, 1,596 % jusqu'à 17 000 €, 1,064 % jusqu'à 60 000 €, 0,799 % au-delà, soit ${eur(ht)} hors taxes et ${eur(ht + tva)} avec la TVA à 20 %.`, cite: "impots.gouv.fr (taux applicables depuis le 01/01/2021)" },
    { tone: "info", text: `Contribution de sécurité immobilière : 0,1 %, 15 € au minimum, soit ${eur(csi)}.`, cite: "impots.gouv.fr" },
    { tone: "warn", text: debours > 0 ? `Débours et formalités : ${eur(debours)}, montant que vous avez saisi.` : "Débours et formalités (cadastre, urbanisme, publicité foncière) : montant non vérifié, compté ici pour 0 €. Demandez-le à l'étude.", cite: "non vérifié" },
    { tone: "warn", text: "Non calculés : la remise possible sur les émoluments, les frais de prêt et de garantie, et les cas particuliers d'exonération.", cite: "non vérifié" },
  ];
  return { duties, emolumentsHt: ht, tva, csi, debours, total, pct: price > 0 ? r2(total / price * 100) : 0, items };
}

export const FR_ARE = { fixed: 13.18, variable: 0.404, alt: 0.57, cap: 0.75, min: 32.13, retraite: 0.03, daysPerMonth: 30, degressiveSjr: 159.68, degressiveFloor: 92.57, degressiveCut: 0.3 }         ;
export function frAre(x                                                       ) {
  const A = FR_ARE;
  const sjr = pos(x.sjr) || r2(pos(x.monthlyGross) * 12 / 365);
  const f1 = sjr * A.variable + A.fixed, f2 = sjr * A.alt;
  let daily = Math.min(Math.max(f1, f2), sjr * A.cap);
  const usedMin = daily < A.min && sjr > 0;
  if (usedMin) daily = Math.min(A.min, sjr * A.cap);
  daily = r2(daily);
  const afterRetraite = r2(Math.max(Math.min(daily, A.min), daily - sjr * A.retraite));
  const monthly = r2(daily * A.daysPerMonth);
  const degressive = sjr > A.degressiveSjr && pos(x.age) < 55;
  const dailyFrom7 = degressive ? r2(Math.max(A.degressiveFloor, daily * (1 - A.degressiveCut))) : daily;
  const items           = [
    { tone: "info", text: `Salaire journalier de référence : ${eur(sjr)}${pos(x.sjr) ? "" : " (approximation : salaire brut mensuel × 12 ÷ 365 ; France Travail le calcule sur votre période de référence réelle)"}.`, cite: "francetravail.fr" },
    { tone: "info", text: `Deux formules : 40,4 % du SJR + 13,18 € = ${eur(f1)} ; 57 % du SJR = ${eur(f2)}. La plus élevée est retenue, sans dépasser 75 % du SJR (${eur(sjr * A.cap)}).`, cite: "service-public.gouv.fr F14860 ; francetravail.fr (13,18 € depuis le 01/07/2025)" },
    { tone: "info", text: `Versement sur 30 jours par mois : ${eur(monthly)} brut. Une retenue de 3 % du SJR pour la retraite complémentaire s'applique, sans faire passer l'allocation sous 32,13 € : environ ${eur(afterRetraite)} par jour avant CSG et CRDS.`, cite: "service-public.gouv.fr F14860" },
  ];
  if (usedMin) items.push({ tone: "info", text: "L'allocation minimale de 32,13 € par jour s'applique (réduite en cas de temps partiel, non calculé ici).", cite: "service-public.gouv.fr F14860" });
  if (degressive) items.push({ tone: "warn", text: `Dégressivité : au-delà d'un salaire journalier de 159,68 €, l'allocation baisse de 30 % à partir du 7e mois, sans descendre sous 92,57 € par jour : ${eur(dailyFrom7)}. Elle ne s'applique pas à partir de 55 ans pour les fins de contrat depuis le 1er avril 2025.`, cite: "service-public.gouv.fr F14860 ; francetravail.fr" });
  items.push({ tone: "warn", text: "La fiche lue vise les fins de contrat avant le 1er avril 2025 ; la page de France Travail donne la même formule. La durée des droits, le différé, la CSG et la CRDS ne sont pas calculés.", cite: "non vérifié : durée et prélèvements" });
  return { sjr, daily, monthly, afterRetraite, degressive, dailyFrom7, items };
}

export const FR_PMSS_2026 = 4_005;
export const FR_EMPLOYER = { maladie: [7, 13], csa: 0.3, vieillessePlaf: 8.55, vieillesseDeplaf: 2.11, af: [3.45, 5.25], chomage: 4, ags: 0.25, dialogue: 0.16, fnalSmall: 0.1, fnalLarge: 0.5, retraiteT1: 4.72, retraiteT2: 12.95, cegT1: 1.29, cegT2: 1.62, cet: 0.21 }         ;
export function frEmployerCost(x                                                                                        ) {
  const E = FR_EMPLOYER, P = FR_PMSS_2026;
  const g = pos(x.monthlyGross), reduced = x.reducedRates !== false;
  const t1 = Math.min(g, P), t2 = Math.max(0, Math.min(g, 8 * P) - P), b4 = Math.min(g, 4 * P);
  const p = (b        , r        ) => r2(b * r / 100);
  const parts = {
    maladie: p(g, reduced ? E.maladie[0] : E.maladie[1]), csa: p(g, E.csa),
    vieillesse: r2(p(t1, E.vieillessePlaf) + p(g, E.vieillesseDeplaf)),
    famille: p(g, reduced ? E.af[0] : E.af[1]),
    chomage: r2(p(b4, E.chomage) + p(b4, E.ags)),
    retraite: r2(p(t1, E.retraiteT1 + E.cegT1) + p(t2, E.retraiteT2 + E.cegT2) + (g > P ? p(Math.min(g, 8 * P), E.cet) : 0)),
    fnalDialogue: r2((x.fiftyPlus ? p(g, E.fnalLarge) : p(t1, E.fnalSmall)) + p(g, E.dialogue)),
    at: p(g, pos(x.atRate)),
  };
  const total = r2(Object.values(parts).reduce((s, n) => s + n, 0));
  const items           = [
    { tone: "info", text: `Maladie ${reduced ? "7 %" : "13 %"}, solidarité autonomie 0,3 %, vieillesse 8,55 % jusqu'au plafond (4 005 € par mois) et 2,11 % sur la totalité, allocations familiales ${reduced ? "3,45 %" : "5,25 %"}.`, cite: "cleiss.fr, taux au 1er janvier 2026" },
    { tone: "info", text: "Chômage 4 % et AGS 0,25 % jusqu'à 16 020 € ; retraite complémentaire 4,72 % + CEG 1,29 % sur la tranche 1, 12,95 % + 1,62 % sur la tranche 2 ; FNAL et dialogue social 0,16 %.", cite: "cleiss.fr, taux au 1er janvier 2026" },
    { tone: "warn", text: "Les taux réduits (maladie 7 %, allocations familiales 3,45 %) dépendent du niveau de salaire par rapport au SMIC. Le SMIC 2026 n'a pas été vérifié : choisissez vous-même le taux applicable.", cite: "cleiss.fr ; SMIC non vérifié" },
    { tone: "warn", text: "La réduction générale des cotisations patronales, qui allège fortement le coût des bas salaires, n'est pas calculée. Le résultat est donc un maximum pour ces salaires.", cite: "non vérifié : réduction générale 2026" },
    { tone: "warn", text: pos(x.atRate) > 0 ? "Accidents du travail : calculés avec le taux que vous avez saisi." : "Accidents du travail : taux propre à l'entreprise, compté ici pour 0 %. Saisissez le taux notifié.", cite: "cleiss.fr (taux variable)" },
    { tone: "warn", text: "Non calculés : formation professionnelle, taxe d'apprentissage, versement mobilité, prévoyance et mutuelle. Calcul pour un salarié non cadre ; l'assiette de la CET diffère selon les sources.", cite: "non vérifié" },
  ];
  return { parts, total, cost: r2(g + total), pct: g > 0 ? r2(total / g * 100) : 0, items };
}
