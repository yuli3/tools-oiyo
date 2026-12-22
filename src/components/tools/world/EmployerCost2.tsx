// Employer cost of one employee: Canada, Australia, Singapore (2026-12-23). Engine: lib/world-employer-cost-2-2026.ts
import { useState, type CSSProperties } from "react";
import { EMP2_AS_OF, auEmployerCost, caEmployerCost, sgEmployerCost, type Emp2Part } from "../../../lib/world-employer-cost-2-2026";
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
const money = (v: number, loc: string) => `$${v.toLocaleString(loc, { maximumFractionDigits: v % 1 ? 2 : 0, minimumFractionDigits: v % 1 ? 2 : 0 })}`;
const Big = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-md bg-muted/60 px-4 py-3">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="mt-1 tabular-nums text-2xl font-bold text-foreground"><RollNumber value={value} /></p>
  </div>
);
/** Salary plus each on-cost as one stacked bar, with a legend underneath. */
const Stack = ({ parts, loc }: { parts: Emp2Part[]; loc: string }) => {
  const total = parts.reduce((a, p) => a + p.amount, 0) || 1;
  const tone = ["bg-primary/25", "bg-primary", "bg-amber-500", "bg-emerald-600"];
  return (
    <div>
      <div className="flex h-9 w-full overflow-hidden rounded-md" role="img" aria-label={parts.map((p) => `${p.label}: ${money(p.amount, loc)}`).join(", ")}>
        {parts.filter((p) => p.amount > 0).map((p, i) => (
          <div key={p.id} className={`w-(--w) ${tone[i % tone.length]}`} style={{ "--w": `${(p.amount / total) * 100}%` } as CSSProperties} />
        ))}
      </div>
      <ul className="mt-2 space-y-1 text-sm">
        {parts.map((p, i) => (
          <li key={p.id} className="flex items-center gap-2">
            <span className={`inline-block size-3 shrink-0 rounded-sm ${tone[i % tone.length]}`} aria-hidden="true" />
            <span className="flex-1 text-muted-foreground">{p.label}</span>
            <span className="tabular-nums font-medium text-foreground">{money(p.amount, loc)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
const Result = ({ items }: { items: { tone: string; text: string; cite: string }[] }) => (
  <div className="border-t-2 border-primary bg-muted/50 px-4 py-4 text-sm" aria-live="polite"><Items items={items} /></div>
);
const Note = ({ text }: { text: string }) => <p className="text-xs leading-5 text-muted-foreground">{text} {EMP2_AS_OF}</p>;

export function CaEmployerCost() {
  const [x, upd] = use("canada-employer-payroll-cost-calculator", { salary: 70_000, year: "2027" });
  const r = caEmployerCost({ salary: x.salary, year: x.year === "2026" ? 2026 : 2027 });
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Year" value={x.year} options={[{ value: "2026", label: "2026" }, { value: "2027", label: "2027" }]} onChange={(v) => upd({ year: v })} />
      <NumberField label="Annual salary" value={x.salary} onChange={(v) => upd({ salary: v })} suffix="$" step={5_000} quick={[50_000, 70_000, 100_000]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Total cost a year" value={money(r.total, "en-CA")} />
        <Big label="On top of salary" value={`${money(r.extra, "en-CA")} (${r.extraPct}%)`} />
      </div>
      <Stack parts={r.parts} loc="en-CA" />
      <Result items={r.items} />
      <Note text="General information from CRA and ESDC tables, not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function AuEmployerCost() {
  const [x, upd] = use("australia-employer-super-cost-calculator", { salary: 80_000, pkg: "n" });
  const r = auEmployerCost({ salary: x.salary, packageIncludesSuper: x.pkg === "y" });
  return (
    <div className="space-y-4">
      <ChoiceChips legend="The amount is" value={x.pkg} options={[{ value: "n", label: "Salary (super on top)" }, { value: "y", label: "Package including super" }]} onChange={(v) => upd({ pkg: v })} />
      <NumberField label="Annual amount" value={x.salary} onChange={(v) => upd({ salary: v })} suffix="$" step={5_000} quick={[60_000, 80_000, 120_000]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Total cost a year" value={money(r.total, "en-AU")} />
        <Big label="Super guarantee" value={money(r.extra, "en-AU")} />
      </div>
      <Stack parts={r.parts} loc="en-AU" />
      <Result items={r.items} />
      <Note text="General information from the ATO, not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function SgEmployerCost() {
  const [x, upd] = use("singapore-employer-cpf-cost-calculator", { wage: 5_000, age: 30, member: "y" });
  const r = sgEmployerCost({ monthlyWage: x.wage, age: x.age, cpfMember: x.member === "y" });
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Employee" value={x.member} options={[{ value: "y", label: "Citizen or PR (CPF)" }, { value: "n", label: "Foreigner (no CPF)" }]} onChange={(v) => upd({ member: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Monthly wage" value={x.wage} onChange={(v) => upd({ wage: v })} suffix="$" step={500} quick={[3_000, 5_000, 8_000]} />
        {x.member === "y" && <NumberField label="Age" value={x.age} onChange={(v) => upd({ age: v })} suffix="yrs" step={1} />}
      </div>
      {r.computed ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Big label="Total cost a month" value={money(r.total, "en-SG")} />
            <Big label="A year (12 months)" value={money(r.annualTotal, "en-SG")} />
          </div>
          <Stack parts={r.parts} loc="en-SG" />
        </>
      ) : null}
      <Result items={r.items} />
      <Note text="General information from cpf.gov.sg, not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}
