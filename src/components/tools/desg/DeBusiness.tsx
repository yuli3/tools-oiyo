// Deutschland, Unternehmen (2026-12-02): Steuerkalender, Grunderwerbsteuer, Minijob, Arbeitgeberkosten, Kleinunternehmer.
// Logic: lib/de-business-pack-2026.ts and lib/world-small-business-vat-2026.ts
import { useEffect, useState } from "react";
import { DE_BIZ_AS_OF, DE_LAENDER, deAfa, type DeAfaMethod, deEmployerCost, deGrunderwerbsteuer, deMinijob, deTaxCalendar, type DeFiler, type DeLand } from "../../../lib/de-business-pack-2026";
import { deKleinunternehmer } from "../../../lib/world-small-business-vat-2026";
import RollNumber from "../../motion/RollNumber";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

type YN = "y" | "n";
const YES_NO = [{ value: "n", label: "Nein" }, { value: "y", label: "Ja" }] as const;
const eur = (n: number) => `${n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const eur0 = (n: number) => `${Math.round(n).toLocaleString("de-DE")} €`;
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
const NOTE = `Allgemeine Information, keine Steuer- oder Rechtsberatung. Stand ${DE_BIZ_AS_OF}. Ihre Eingaben bleiben im Browser.`;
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

export function DeTaxCalendar() {
  const [x, upd] = use("steuerkalender-2026", { vat: "monthly" as DeFiler, payroll: "n" as YN, prepayments: "y" as YN, tradeTax: "n" as YN, advised: "n" as YN });
  // Heute erst im Browser setzen, damit die vorab erzeugte Seite und der Browser dasselbe zeigen.
  const [today, setToday] = useState<string | undefined>(undefined);
  useEffect(() => { const d = new Date(); setToday(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`); }, []);
  const r = deTaxCalendar({ today: today ?? "2026-01-01", vat: x.vat, payroll: x.payroll === "y", prepayments: x.prepayments === "y", tradeTax: x.tradeTax === "y", advised: x.advised === "y" });
  const list = today ? r.upcoming : r.all;
  return (
    <div className="space-y-4">
      <ChoiceChips<DeFiler> legend="Umsatzsteuer-Voranmeldung" value={x.vat} options={[{ value: "monthly", label: "Monatlich" }, { value: "quarterly", label: "Vierteljährlich" }, { value: "none", label: "Keine" }]} onChange={(v) => upd({ vat: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips<YN> legend="Lohnsteuer-Anmeldung (monatlich)?" value={x.payroll} options={YES_NO} onChange={(v) => upd({ payroll: v })} />
        <ChoiceChips<YN> legend="Einkommen- oder Körperschaftsteuer-Vorauszahlungen?" value={x.prepayments} options={YES_NO} onChange={(v) => upd({ prepayments: v })} />
        <ChoiceChips<YN> legend="Gewerbesteuer oder Grundsteuer?" value={x.tradeTax} options={YES_NO} onChange={(v) => upd({ tradeTax: v })} />
        <ChoiceChips<YN> legend="Steuererklärung mit Steuerberater?" value={x.advised} options={YES_NO} onChange={(v) => upd({ advised: v })} />
      </div>
      <LaborResult
        headline={today ? (r.next ? `Nächster Termin: ${day(r.next.date)}` : "Für 2026 steht kein Termin mehr aus") : "Alle Termine 2026"}
        sub={today && r.next ? r.next.label : undefined}
        items={r.items}
        dates={list.map((d) => ({ ...d, date: day(d.date) }))}
        datesTitle={today ? "Ihre kommenden Termine" : "Termine 2026"}
        note={NOTE}
      />
    </div>
  );
}

export function DeGrunderwerb() {
  const [x, upd] = use("grunderwerbsteuer-rechner-bundeslaender", { price: 400_000, inventory: 0, land: "NW" as DeLand });
  const r = deGrunderwerbsteuer(x);
  if (!r.ok) return null;
  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-muted-foreground">
        Bundesland
        <select value={x.land} onChange={(e) => upd({ land: e.target.value as DeLand })} className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground">
          {DE_LAENDER.map(([id, name, rate]) => <option key={id} value={id}>{name} ({rate.toLocaleString("de-DE", { minimumFractionDigits: 1 })} %)</option>)}
        </select>
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Kaufpreis (€)" value={x.price} onChange={(v) => upd({ price: v })} step={10_000} />
        <NumberField label="Davon Inventar, z. B. Küche (€)" value={x.inventory} onChange={(v) => upd({ inventory: v })} step={1_000} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label={`Grunderwerbsteuer (${r.rate.toLocaleString("de-DE", { minimumFractionDigits: 1 })} %)`} value={eur0(r.tax)} />
        <Big label="Bemessungsgrundlage" value={eur0(r.base)} />
      </div>
      <LaborResult headline={`${r.land}: ${eur0(r.tax)} Grunderwerbsteuer`} items={r.items} dates={[]} datesTitle="" note={NOTE} />
    </div>
  );
}

export function DeMinijob() {
  const [x, upd] = use("minijob-rechner-2026", { monthlyPay: 603, hours: 43, kind: "business" as "business" | "household", rvExempt: "n" as YN, privateInsured: "n" as YN });
  const r = deMinijob({ ...x, rvExempt: x.rvExempt === "y", privateInsured: x.privateInsured === "y" });
  return (
    <div className="space-y-4">
      <ChoiceChips<"business" | "household"> legend="Wo arbeiten Sie?" value={x.kind} options={[{ value: "business", label: "Im Betrieb (gewerblich)" }, { value: "household", label: "Im Privathaushalt" }]} onChange={(v) => upd({ kind: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Verdienst im Monat (€)" value={x.monthlyPay} onChange={(v) => upd({ monthlyPay: v })} step={10} />
        <NumberField label="Stunden im Monat" value={x.hours} onChange={(v) => upd({ hours: v })} step={1} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceChips<YN> legend="Von der Rentenversicherung befreit?" value={x.rvExempt} options={YES_NO} onChange={(v) => upd({ rvExempt: v })} />
        <ChoiceChips<YN> legend="Privat krankenversichert?" value={x.privateInsured} options={YES_NO} onChange={(v) => upd({ privateInsured: v })} />
      </div>
      {r.employer && r.net !== null && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Big label="Sie bekommen" value={eur(r.net)} />
          <Big label="Abgaben des Arbeitgebers" value={eur(r.employer.total)} />
          <Big label="Kosten für den Arbeitgeber" value={eur(r.employer.cost)} />
        </div>
      )}
      <LaborResult headline={r.zone === "minijob" ? "Das ist ein Minijob" : r.zone === "midijob" ? "Kein Minijob mehr: Midijob" : "Reguläre Beschäftigung"} sub={r.hourly !== null ? `Stundenlohn: ${eur(r.hourly)}` : undefined} items={r.items} dates={[]} datesTitle="" note={NOTE} />
    </div>
  );
}

export function DeEmployerCost() {
  const [x, upd] = use("arbeitgeberkosten-rechner-2026", { monthlyGross: 4_000, extraRate: 2.9, u1Rate: 0, u2Rate: 0 });
  const r = deEmployerCost(x);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Bruttogehalt im Monat (€)" value={x.monthlyGross} onChange={(v) => upd({ monthlyGross: v })} step={100} />
        <NumberField label="Zusatzbeitrag der Krankenkasse (%)" value={x.extraRate} onChange={(v) => upd({ extraRate: v })} step={0.1} />
        <NumberField label="Umlage U1 Ihrer Kasse (%)" value={x.u1Rate} onChange={(v) => upd({ u1Rate: v })} step={0.1} />
        <NumberField label="Umlage U2 Ihrer Kasse (%)" value={x.u2Rate} onChange={(v) => upd({ u2Rate: v })} step={0.01} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Big label="Gesamtkosten im Monat" value={eur(r.cost)} />
        <Big label="Arbeitgeberanteile" value={eur(r.total)} />
        <Big label="Aufschlag auf das Brutto" value={`${r.pct.toLocaleString("de-DE")} %`} />
      </div>
      <dl className="grid gap-x-4 gap-y-1 rounded-md border border-border bg-card px-4 py-3 text-sm sm:grid-cols-2">
        {([["Krankenversicherung", r.parts.kv], ["Pflegeversicherung", r.parts.pv], ["Rentenversicherung", r.parts.rv], ["Arbeitslosenversicherung", r.parts.alv], ["Insolvenzgeldumlage", r.parts.insolvency], ["Umlagen U1 + U2", r.parts.u1 + r.parts.u2]] as const).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-mono">{eur(v)}</dd></div>
        ))}
      </dl>
      <LaborResult headline={`Im Jahr rund ${eur0(r.cost * 12)}`} sub="Ohne Sonderzahlungen, zwölf gleiche Monate" items={r.items} dates={[]} datesTitle="" note={NOTE} />
    </div>
  );
}

export function DeKleinunternehmer() {
  const [x, upd] = use("kleinunternehmer-grenze-rechner", { priorYear: 20_000, currentYear: 30_000, founded: "n" as YN, optedOut: "n" as YN });
  const r = deKleinunternehmer({ priorYear: x.priorYear, currentYear: x.currentYear, founded: x.founded === "y", optedOut: x.optedOut === "y" });
  const HEAD = { kleinunternehmer: "Sie sind Kleinunternehmer: keine Umsatzsteuer", regelbesteuerung: "Regelbesteuerung: Umsatzsteuer ausweisen", wechsel_unterjaehrig: "Grenze überschritten: Wechsel noch im laufenden Jahr", verzicht: "Verzicht: Regelbesteuerung für fünf Jahre" } as const;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Umsatz im Vorjahr, netto (€)" value={x.priorYear} onChange={(v) => upd({ priorYear: v })} step={1_000} />
        <NumberField label="Umsatz im laufenden Jahr, netto (€)" value={x.currentYear} onChange={(v) => upd({ currentYear: v })} step={1_000} />
        <ChoiceChips<YN> legend="In diesem Jahr gegründet?" value={x.founded} options={YES_NO} onChange={(v) => upd({ founded: v })} />
        <ChoiceChips<YN> legend="Auf die Regelung verzichtet?" value={x.optedOut} options={YES_NO} onChange={(v) => upd({ optedOut: v })} />
      </div>
      <LaborResult headline={HEAD[r.status]} sub={`Vorjahr ${eur0(x.priorYear)} · laufendes Jahr ${eur0(x.currentYear)}`} items={r.items.map((i) => ({ ...i }))} dates={[]} datesTitle="" note={NOTE} />
    </div>
  );
}

export function DeAfa() {
  const [x, upd] = use("afa-rechner-2026", { cost: 12_000, life: 5, purchase: "2026-07-01", method: "linear" as DeAfaMethod });
  const r = deAfa(x);
  return (
    <div className="space-y-4">
      <ChoiceChips<DeAfaMethod> legend="Methode" value={x.method} options={[{ value: "linear", label: "Linear" }, { value: "degressive", label: "Degressiv" }, { value: "ev", label: "Elektrofahrzeug" }]} onChange={(v) => upd({ method: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Anschaffungskosten, netto (€)" value={x.cost} onChange={(v) => upd({ cost: v })} step={500} />
        <NumberField label="Nutzungsdauer (Jahre)" value={x.life} onChange={(v) => upd({ life: v })} step={1} />
      </div>
      <label className="block text-sm font-medium text-muted-foreground">
        Tag der Anschaffung
        <input type="date" value={x.purchase} onChange={(e) => upd({ purchase: e.target.value })} className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground" />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label={`AfA im ersten Jahr (${r.rows[0]?.year ?? ""})`} value={eur(r.firstYear)} />
        <Big label="Restwert danach" value={eur(r.rows[0]?.rest ?? 0)} />
      </div>
      <div className="overflow-x-auto rounded-md border border-border bg-card">
        <table className="w-full text-sm">
          <caption className="sr-only">Abschreibungsplan</caption>
          <thead><tr className="text-left text-muted-foreground"><th scope="col" className="px-3 py-2 font-medium">Jahr</th><th scope="col" className="px-3 py-2 text-right font-medium">AfA</th><th scope="col" className="px-3 py-2 text-right font-medium">Restwert</th><th scope="col" className="px-3 py-2 font-medium">Methode</th></tr></thead>
          <tbody className="motion-stagger">
            {r.rows.map((row) => <tr key={row.year} className="border-t border-border"><td className="px-3 py-2">{row.year}</td><td className="px-3 py-2 text-right font-mono">{eur(row.amount)}</td><td className="px-3 py-2 text-right font-mono">{eur(row.rest)}</td><td className="px-3 py-2 text-muted-foreground">{row.mode}</td></tr>)}
          </tbody>
        </table>
      </div>
      <LaborResult headline={r.method === "linear" ? "Lineare AfA" : r.method === "degressive" ? "Degressive AfA" : "AfA für Elektrofahrzeuge"} sub={r.rate !== null ? `Satz: ${r.rate.toLocaleString("de-DE")} %` : undefined} items={r.items} dates={[]} datesTitle="" note={NOTE} />
    </div>
  );
}
