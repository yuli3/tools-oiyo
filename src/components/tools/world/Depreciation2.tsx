// Tax depreciation: Canada CCA, Australia small business, Singapore capital allowances (2026-12-23). Engine: lib/world-depreciation-2-2026.ts
import { useState, type CSSProperties } from "react";
import { CA_CCA_CLASSES, DEP2_AS_OF, auSmallBusinessDepreciation, caCca, sgCapitalAllowance, type Dep2Row } from "../../../lib/world-depreciation-2-2026";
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
  <div className="rounded-md bg-muted/60 px-4 py-3">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="mt-1 tabular-nums text-2xl font-bold text-foreground"><RollNumber value={value} /></p>
  </div>
);
const Result = ({ title, items }: { title: string; items: { tone: string; text: string; cite: string }[] }) => (
  <div className="border-t-2 border-primary bg-muted/50 px-4 py-4 text-sm" aria-live="polite">
    <p className="text-lg font-semibold text-foreground">{title}</p>
    <Items items={items} />
  </div>
);
/** Deduction per year as horizontal bars. */
const Years = ({ rows, money }: { rows: Dep2Row[]; money: (v: number) => string }) => {
  const max = Math.max(1, ...rows.map((r) => r.deduction));
  return (
    <ol className="space-y-1.5" aria-label="Deduction by year">
      {rows.map((r) => (
        <li key={r.year} className="flex items-center gap-2 text-sm">
          <span className="w-14 shrink-0 text-muted-foreground">Year {r.year}</span>
          <span className="h-4 flex-1 rounded-sm bg-muted"><span className="block h-4 w-(--w) rounded-sm bg-primary" style={{ "--w": `${(r.deduction / max) * 100}%` } as CSSProperties} /></span>
          <span className="tabular-nums text-foreground">{money(r.deduction)}</span>
        </li>
      ))}
    </ol>
  );
};
const Note = ({ text }: { text: string }) => <p className="text-xs leading-5 text-muted-foreground">{text} {DEP2_AS_OF}</p>;
const usd = (loc: string) => (v: number) => `$${v.toLocaleString(loc, { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 })}`;

export function CaCca() {
  const [x, upd] = use("canada-cca-depreciation-calculator", { cost: 10_000, classId: "8", years: 5 });
  const r = caCca(x);
  const m = usd("en-CA");
  return (
    <div className="space-y-4">
      <ChoiceChips legend="CCA class" value={x.classId} options={CA_CCA_CLASSES.map((c) => ({ value: c.id, label: `${c.id} · ${c.rate}%` }))} onChange={(v) => upd({ classId: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Cost of the property" value={x.cost} onChange={(v) => upd({ cost: v })} suffix="$" step={500} />
        <NumberField label="Years to show" value={x.years} onChange={(v) => upd({ years: Math.min(15, v) })} step={1} />
      </div>
      <Years rows={r.rows} money={m} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="First-year CCA" value={m(r.rows[0]?.deduction ?? 0)} />
        <Big label={`UCC after year ${r.rows.length}`} value={m(r.rows[r.rows.length - 1]?.closing ?? 0)} />
      </div>
      <Result title={`Class ${x.classId}: ${r.rate}% declining balance`} items={r.items} />
      <Note text="General information from canada.ca (T4002), not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function AuDepreciation() {
  const [x, upd] = use("australia-instant-asset-write-off-calculator", { cost: 15_000, turnover: 2_000_000, poolOpening: 0, years: 5 });
  const r = auSmallBusinessDepreciation(x);
  const m = usd("en-AU");
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Cost of the asset" value={x.cost} onChange={(v) => upd({ cost: v })} suffix="$" step={1_000} />
        <NumberField label="Aggregated annual turnover" value={x.turnover} onChange={(v) => upd({ turnover: v })} suffix="$" step={500_000} />
        <NumberField label="Small business pool balance at the start (optional)" value={x.poolOpening} onChange={(v) => upd({ poolOpening: v })} suffix="$" step={1_000} />
      </div>
      {r.rows.length > 0 && <Years rows={r.rows} money={m} />}
      <Big label="First-year deduction" value={m(r.rows[0]?.deduction ?? 0)} />
      <Result title={r.instant ? "Instant asset write-off" : r.rows.length ? "Small business pool" : "Not a small business"} items={r.items} />
      <Note text="General information from the ATO, not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function SgCapitalAllowance() {
  const [x, upd] = use("singapore-capital-allowance-calculator", { cost: 3_000, kind: "other" as "computer" | "lowValue" | "other", lowValueClaimedThisYa: 0 });
  const r = sgCapitalAllowance(x);
  const m = usd("en-SG");
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Asset" value={x.kind} options={[{ value: "computer", label: "Computer or automation equipment" }, { value: "lowValue", label: "Low-value asset (up to $5,000)" }, { value: "other", label: "Other plant and machinery" }]} onChange={(v) => upd({ kind: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Cost" value={x.cost} onChange={(v) => upd({ cost: v })} suffix="$" step={100} />
        {x.kind === "lowValue" && <NumberField label="Low-value assets already claimed this YA" value={x.lowValueClaimedThisYa} onChange={(v) => upd({ lowValueClaimedThisYa: v })} suffix="$" step={1_000} />}
      </div>
      <Years rows={r.rows} money={m} />
      <Big label="Allowance in the first YA" value={m(r.rows[0]?.deduction ?? 0)} />
      <Result title={r.rows.length === 1 ? "100% write-off in 1 year" : "Write-off over 3 years"} items={r.items} />
      <Note text="General information from IRAS, not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}
