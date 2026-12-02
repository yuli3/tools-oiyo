// UK Making Tax Digital check, US sales tax economic nexus by state (2026-12-02). Engine: lib/en-gap-pack-2026.ts
import { useState } from "react";
import { EN_GAP_AS_OF, US_NEXUS, ukMtdCheck, usNexusAll, usNexusCheck } from "../../../lib/en-gap-pack-2026";
import { UK_TAX_NOTE } from "../../../lib/uk-tax-pack-2026";
import { US_TAX_NOTE } from "../../../lib/us-tax-pack-2026";
import RollNumber from "../../motion/RollNumber";
import { Items } from "../nts/Items";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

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
const Note = ({ text }: { text: string }) => <p className="text-xs leading-5 text-muted-foreground">{text} What you type stays in your browser. Updated: {EN_GAP_AS_OF}.</p>;

type Who = "sole" | "partnership" | "exempt";
const START: Record<string, string> = { "2026-04-06": "6 April 2026", "2027-04-06": "6 April 2027", "2028-04-06": "6 April 2028" };
export function UkMtd() {
  const [x, upd] = use("uk-making-tax-digital-income-tax-check", { selfEmployment: 42_000, property: 12_000, who: "sole" as Who });
  const r = ukMtdCheck({ selfEmployment: x.selfEmployment, property: x.property, partnershipOnly: x.who === "partnership", exemptType: x.who === "exempt" });
  const title = r.status === "required" ? `You must use it from ${START[r.start ?? ""]}` : r.status === "not-yet" ? "Not required under the announced thresholds" : r.status === "partnership" ? "Partnerships are not in yet" : "You may be exempt";
  return (
    <div className="space-y-4">
      <ChoiceChips<Who> legend="Which describes you?" value={x.who} options={[{ value: "sole", label: "Sole trader or landlord" }, { value: "partnership", label: "Partnership income only" }, { value: "exempt", label: "Trust, no NI number or digitally excluded" }]} onChange={(v) => upd({ who: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Self-employment turnover (before expenses)" value={x.selfEmployment} onChange={(v) => upd({ selfEmployment: v })} suffix="£" step={1_000} />
        <NumberField label="Property income (before expenses)" value={x.property} onChange={(v) => upd({ property: v })} suffix="£" step={1_000} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Qualifying income" value={`£${r.income.toLocaleString("en-GB")}`} />
        <Big label="Start date" value={r.status === "required" ? START[r.start ?? ""] : "None yet"} />
      </div>
      <Card title={title} items={r.items} />
      <Note text={UK_TAX_NOTE} />
    </div>
  );
}

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
export function UsNexus() {
  const [x, upd] = use("us-sales-tax-economic-nexus-by-state", { state: "CA", sales: 150_000, transactions: 120 });
  const r = usNexusCheck(x);
  const all = usNexusAll(x.sales, x.transactions);
  const title = r.status === "over" ? `Over the ${r.name} threshold` : r.status === "near" ? `Close to the ${r.name} threshold` : r.status === "under" ? `Under the ${r.name} threshold` : `${r.name} has no statewide sales tax`;
  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-foreground">
        State you sell into
        <select className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base" value={x.state} onChange={(e) => upd({ state: (e.target as HTMLSelectElement).value })}>
          {US_NEXUS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
        </select>
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Sales into this state in the period" value={x.sales} onChange={(v) => upd({ sales: v })} suffix="$" step={10_000} />
        <NumberField label="Separate transactions into this state" value={x.transactions} onChange={(v) => upd({ transactions: v })} suffix="orders" step={10} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Sales threshold" value={r.limit === null ? "None" : usd(r.limit)} />
        <Big label="Transaction test" value={r.transactions === null ? "None" : `${r.join} ${r.transactions}`} />
      </div>
      <Card title={title} items={r.items} />
      <section className="rounded-md border border-border bg-card px-4 py-4 text-sm">
        <h3 className="font-semibold text-foreground">If you sold the same amount into every state</h3>
        <p className="mt-1 text-muted-foreground">{all.length ? `${all.length} of 52 jurisdictions would be over: ${all.join(", ")}.` : "No state would be over with these figures."}</p>
      </section>
      <Note text={US_TAX_NOTE} />
    </div>
  );
}
