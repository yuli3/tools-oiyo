// Frais de notaire, allocation chômage (ARE), coût employeur (2026-12-02). Calcul : lib/fr-gap-pack-2026.ts
import { useState } from "react";
import { FR_GAP_AS_OF, frAre, frEmployerCost, frNotaryFees } from "../../../lib/fr-gap-pack-2026";
import { FR_TAX_NOTE } from "../../../lib/fr-tax-pack-2026";
import RollNumber from "../../motion/RollNumber";
import { Items } from "../nts/Items";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

type YN = "y" | "n";
const YES_NO = [{ value: "n", label: "Non" }, { value: "y", label: "Oui" }] as const;
const eur = (n: number) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const use = <T,>(id: string, init: T) => {
  const [x, setX] = useState(init);
  const upd = (p: Partial<T>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: id }, true); };
  return [x, upd] as const;
};
const Big = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-md border border-border bg-background px-4 py-3">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="mt-1 font-mono text-2xl font-bold text-foreground"><RollNumber value={value} /></p>
  </div>
);
const Card = ({ title, items }: { title: string; items: { tone: string; text: string; cite: string }[] }) => (
  <div className="rounded-md border border-border bg-card px-4 py-4 text-sm" aria-live="polite">
    <p className="text-lg font-semibold text-foreground">{title}</p>
    <Items items={items} />
  </div>
);
const Rows = ({ rows }: { rows: readonly (readonly [string, number])[] }) => (
  <dl className="grid gap-x-4 gap-y-1 rounded-md border border-border bg-card px-4 py-3 text-sm sm:grid-cols-2">
    {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-mono">{eur(v)}</dd></div>)}
  </dl>
);
const Note = () => <p className="text-xs leading-5 text-muted-foreground">{FR_TAX_NOTE} Vos saisies restent dans votre navigateur. Mise à jour : {FR_GAP_AS_OF}.</p>;

export function FrNotary() {
  const [x, upd] = use("frais-de-notaire-calcul-2026", { price: 250_000, kind: "ancien" as "ancien" | "neuf", rate: 5, primo: "n" as YN, debours: 0 });
  const r = frNotaryFees({ price: x.price, kind: x.kind, departmentRate: x.rate / 100, primoAccedant: x.primo === "y", debours: x.debours });
  return (
    <div className="space-y-4">
      <ChoiceChips<"ancien" | "neuf"> legend="Type de bien" value={x.kind} options={[{ value: "ancien", label: "Ancien" }, { value: "neuf", label: "Neuf (VEFA)" }]} onChange={(v) => upd({ kind: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Prix d'achat" value={x.price} onChange={(v) => upd({ price: v })} suffix="€" step={10_000} />
        {x.kind === "ancien" && <NumberField label="Taux du département" value={x.rate} onChange={(v) => upd({ rate: v })} suffix="%" step={0.1} />}
        <NumberField label="Débours et formalités (si connus)" value={x.debours} onChange={(v) => upd({ debours: v })} suffix="€" step={100} />
      </div>
      {x.kind === "ancien" && <ChoiceChips<YN> legend="Premier achat de résidence principale ?" value={x.primo} options={YES_NO} onChange={(v) => upd({ primo: v })} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Frais de notaire estimés" value={eur(r.total)} />
        <Big label="Part du prix" value={`${r.pct.toLocaleString("fr-FR")} %`} />
      </div>
      <Rows rows={[["Droits et taxes", r.duties], ["Émoluments hors taxes", r.emolumentsHt], ["TVA sur émoluments", r.tva], ["Sécurité immobilière", r.csi], ["Débours", r.debours]]} />
      <Card title={`Dont ${eur(r.duties)} de taxes`} items={r.items} />
      <Note />
    </div>
  );
}

export function FrAre() {
  const [x, upd] = use("allocation-chomage-are-calcul", { monthlyGross: 2_500, sjr: 0, age: 40 });
  const r = frAre(x);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Salaire brut mensuel moyen" value={x.monthlyGross} onChange={(v) => upd({ monthlyGross: v })} suffix="€" step={100} />
        <NumberField label="Salaire journalier de référence (si connu)" value={x.sjr} onChange={(v) => upd({ sjr: v })} suffix="€" step={1} />
        <NumberField label="Âge à la fin du contrat" value={x.age} onChange={(v) => upd({ age: v })} suffix="ans" step={1} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Allocation par jour (brut)" value={eur(r.daily)} />
        <Big label="Par mois (30 jours)" value={eur(r.monthly)} />
      </div>
      <Card title={r.degressive ? `À partir du 7e mois : ${eur(r.dailyFrom7)} par jour` : `Environ ${eur(r.monthly)} brut par mois`} items={r.items} />
      <Note />
    </div>
  );
}

export function FrEmployerCost() {
  const [x, upd] = use("cout-employeur-cotisations-patronales-2026", { monthlyGross: 3_000, reduced: "y" as YN, atRate: 0, fifty: "n" as YN });
  const r = frEmployerCost({ monthlyGross: x.monthlyGross, reducedRates: x.reduced === "y", atRate: x.atRate, fiftyPlus: x.fifty === "y" });
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Salaire brut mensuel" value={x.monthlyGross} onChange={(v) => upd({ monthlyGross: v })} suffix="€" step={100} />
        <NumberField label="Taux accidents du travail" value={x.atRate} onChange={(v) => upd({ atRate: v })} suffix="%" step={0.1} />
        <ChoiceChips<YN> legend="Taux réduits maladie et famille ?" value={x.reduced} options={YES_NO} onChange={(v) => upd({ reduced: v })} />
        <ChoiceChips<YN> legend="50 salariés ou plus ?" value={x.fifty} options={YES_NO} onChange={(v) => upd({ fifty: v })} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Big label="Coût total par mois" value={eur(r.cost)} />
        <Big label="Cotisations patronales" value={eur(r.total)} />
        <Big label="En plus du brut" value={`${r.pct.toLocaleString("fr-FR")} %`} />
      </div>
      <Rows rows={[["Maladie", r.parts.maladie], ["Solidarité autonomie", r.parts.csa], ["Vieillesse", r.parts.vieillesse], ["Allocations familiales", r.parts.famille], ["Chômage et AGS", r.parts.chomage], ["Retraite complémentaire", r.parts.retraite], ["FNAL et dialogue social", r.parts.fnalDialogue], ["Accidents du travail", r.parts.at]]} />
      <Card title={`Avant réduction générale : ${eur(r.cost * 12)} par an`} items={r.items} />
      <Note />
    </div>
  );
}
