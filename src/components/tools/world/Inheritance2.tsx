// Inheritance: China statutory shares, Singapore intestacy, Canada returns after a death, Australia inherited home CGT
// (2026-12-23). Engine: lib/world-inheritance-2-2026.ts
import { useState, type CSSProperties } from "react";
import { INH2_AS_OF, auInheritedHouseCgt, caEstateDeadlines, cnInheritanceShares, sgIntestateSuccession, type Share } from "../../../lib/world-inheritance-2-2026";
import { Items } from "../nts/Items";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

const use = <T,>(id: string, init: T) => {
  const [x, setX] = useState(init);
  const upd = (p: Partial<T>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: id }, true); };
  return [x, upd] as const;
};
const Note = ({ text }: { text: string }) => <p className="text-xs leading-5 text-muted-foreground">{text} {INH2_AS_OF}</p>;
const TONE = ["bg-primary", "bg-amber-500", "bg-emerald-600", "bg-sky-600", "bg-rose-500", "bg-violet-500", "bg-primary/40", "bg-amber-300"];
const pct = (v: number) => `${Math.round(v * 1000) / 10}%`;
/** One bar split by heir, with each heir's share listed under it. */
const Shares = ({ heirs, names }: { heirs: Share[]; names: Record<string, string> }) => {
  const count: Record<string, number> = {};
  const label = (h: Share) => { count[h.who] = (count[h.who] ?? 0) + 1; return `${names[h.who] ?? h.who} ${count[h.who]}`; };
  const rows = heirs.map((h) => ({ ...h, name: label(h) }));
  return (
    <div className="border-t-2 border-primary bg-muted/50 px-4 py-4" aria-live="polite">
      <div className="flex h-9 w-full overflow-hidden rounded-md" role="img" aria-label={rows.map((h) => `${h.name} ${pct(h.share)}`).join(", ")}>
        {rows.map((h, i) => <div key={i} className={`w-(--w) ${TONE[i % TONE.length]}`} style={{ "--w": `${h.share * 100}%` } as CSSProperties} />)}
      </div>
      <ul className="mt-2 space-y-1 text-sm">
        {rows.map((h, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className={`inline-block size-3 shrink-0 rounded-sm ${TONE[i % TONE.length]}`} aria-hidden="true" />
            <span className="flex-1 text-muted-foreground">{h.name}</span>
            <span className="tabular-nums font-semibold text-foreground">{pct(h.share)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
const YN = (yes: string, no: string) => [{ value: "y", label: yes }, { value: "n", label: no }];

export function CnInheritanceShares() {
  const [x, upd] = use("china-statutory-inheritance-share-calculator", { spouse: "y", children: 2, childBranches: 0, parents: 2, siblings: 0, siblingBranches: 0, grandparents: 0 });
  const r = cnInheritanceShares({ spouse: x.spouse === "y", children: x.children, predeceasedChildBranches: x.childBranches, parents: x.parents, siblings: x.siblings, predeceasedSiblingBranches: x.siblingBranches, grandparents: x.grandparents });
  return (
    <div className="space-y-4">
      <ChoiceChips legend="配偶在世吗" value={x.spouse} options={YN("在世", "不在或无")} onChange={(v) => upd({ spouse: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="在世的子女" value={x.children} onChange={(v) => upd({ children: v })} />
        <NumberField label="先去世但有子女的子女" value={x.childBranches} onChange={(v) => upd({ childBranches: v })} />
        <NumberField label="在世的父母" value={x.parents} onChange={(v) => upd({ parents: v })} />
        <NumberField label="兄弟姐妹" value={x.siblings} onChange={(v) => upd({ siblings: v })} />
        <NumberField label="先去世但有子女的兄弟姐妹" value={x.siblingBranches} onChange={(v) => upd({ siblingBranches: v })} />
        <NumberField label="祖父母、外祖父母" value={x.grandparents} onChange={(v) => upd({ grandparents: v })} />
      </div>
      {r.heirs.length > 0 && <Shares heirs={r.heirs} names={{ spouse: "配偶", child: "子女", child_branch: "代位（子女一支）", parent: "父母", sibling: "兄弟姐妹", sibling_branch: "代位（兄弟姐妹一支）", grandparent: "祖父母" }} />}
      <Items items={r.items} />
      <Note text="一般性法律说明，不构成法律意见。输入只保存在浏览器中。更新：" />
    </div>
  );
}

export function SgIntestateSuccession() {
  const [x, upd] = use("singapore-intestate-succession-calculator", { spouse: "y", issue: 2, parents: 2, siblings: 0, grandparents: 0, unclesAunts: 0 });
  const r = sgIntestateSuccession({ spouse: x.spouse === "y", issueBranches: x.issue, parents: x.parents, siblingBranches: x.siblings, grandparents: x.grandparents, unclesAunts: x.unclesAunts });
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Surviving spouse?" value={x.spouse} options={YN("Yes", "No")} onChange={(v) => upd({ spouse: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Children (count a child who died leaving children as one)" value={x.issue} onChange={(v) => upd({ issue: v })} />
        <NumberField label="Surviving parents" value={x.parents} onChange={(v) => upd({ parents: v })} />
        <NumberField label="Brothers and sisters (same rule)" value={x.siblings} onChange={(v) => upd({ siblings: v })} />
        <NumberField label="Grandparents" value={x.grandparents} onChange={(v) => upd({ grandparents: v })} />
        <NumberField label="Uncles and aunts" value={x.unclesAunts} onChange={(v) => upd({ unclesAunts: v })} />
      </div>
      <Shares heirs={r.heirs} names={{ spouse: "Spouse", child_branch: "Child", parent: "Parent", sibling_branch: "Sibling", grandparent: "Grandparent", uncle_aunt: "Uncle or aunt", government: "Government" }} />
      <Items items={r.items} />
      <Note text="General information from Singapore Statutes Online, not legal advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

const today = () => new Date().toISOString().slice(0, 10);
const DateInput = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <label className="block text-sm font-medium text-foreground">
    {label}
    <input type="date" className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base" value={value} onChange={(e) => onChange((e.target as HTMLInputElement).value)} />
  </label>
);
const CA_ROWS: Record<string, string> = { final_file: "File the final return", final_pay: "Pay any balance owing", prior_year: "Last year's return (not yet filed)", rights_or_things: "Rights or things return", t3: "T3 return for the estate" };

export function CaEstateDeadlines() {
  const [x, upd] = use("canada-final-return-deadline-after-death", { death: today(), business: "n", prior: "y", noa: "", trust: "" });
  const r = caEstateDeadlines({ death: x.death, business: x.business === "y", priorYearFiled: x.prior === "y", noticeOfAssessment: x.noa || undefined, trustYearEnd: x.trust || undefined });
  return (
    <div className="space-y-4">
      <DateInput label="Date of death" value={x.death} onChange={(v) => upd({ death: v })} />
      <ChoiceChips legend="Did the person have business income?" value={x.business} options={YN("Yes", "No")} onChange={(v) => upd({ business: v })} />
      <ChoiceChips legend="Was last year's return already filed?" value={x.prior} options={YN("Yes", "No")} onChange={(v) => upd({ prior: v })} />
      <DateInput label="Notice of assessment date for the final return (optional)" value={x.noa} onChange={(v) => upd({ noa: v })} />
      <DateInput label="Estate trust year-end (optional)" value={x.trust} onChange={(v) => upd({ trust: v })} />
      <ol className="border-t-2 border-primary bg-muted/50 px-4 py-2" aria-live="polite">
        {[...r.rows].sort((a, b) => a.due.localeCompare(b.due)).map((row) => (
          <li key={row.key} className="flex items-baseline gap-3 border-b border-border py-2 last:border-0">
            <span className="tabular-nums text-lg font-bold text-foreground">{row.due}</span>
            <span className="text-sm text-muted-foreground">{CA_ROWS[row.key]}</span>
          </li>
        ))}
      </ol>
      <Items items={r.items} />
      <Note text="General information from canada.ca, not tax advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function AuInheritedHouseCgt() {
  const [x, upd] = use("australia-inherited-house-cgt-exemption-check", { pre85death: "n", pre85acq: "n", home: "y", income: "n", two: "y", after: "n", afterIncome: "n" });
  const r = auInheritedHouseCgt({ deathBefore1985: x.pre85death === "y", deceasedAcquiredBefore1985: x.pre85acq === "y", mainResidenceAtDeath: x.home === "y", incomeProducingAtDeath: x.income === "y", settleWithin2Years: x.two === "y", afterDeathHome: x.after === "y", afterDeathIncome: x.afterIncome === "y" });
  const head = { exempt: "Exempt from CGT", partial: "Partial exemption at most", maybe: "Full exemption does not apply" }[r.verdict];
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Did the person die before 20 September 1985?" value={x.pre85death} options={YN("Yes", "No")} onChange={(v) => upd({ pre85death: v })} />
      {x.pre85death === "n" && (
        <>
          <ChoiceChips legend="Did they acquire the home before 20 September 1985?" value={x.pre85acq} options={YN("Yes", "No")} onChange={(v) => upd({ pre85acq: v })} />
          <ChoiceChips legend="Was it their main residence just before death?" value={x.home} options={YN("Yes", "No")} onChange={(v) => upd({ home: v })} />
          <ChoiceChips legend="Was it producing income (rented out) just before death?" value={x.income} options={YN("Yes", "No")} onChange={(v) => upd({ income: v })} />
          <ChoiceChips legend="Will the sale settle within 2 years of the death?" value={x.two} options={YN("Yes", "No")} onChange={(v) => upd({ two: v })} />
          <ChoiceChips legend="Since the death, has it been the home of the spouse, a person allowed to live there under the will, or you?" value={x.after} options={YN("Yes", "No")} onChange={(v) => upd({ after: v })} />
          <ChoiceChips legend="Since the death, has it produced income?" value={x.afterIncome} options={YN("Yes", "No")} onChange={(v) => upd({ afterIncome: v })} />
        </>
      )}
      <div className={`border-t-2 px-4 py-4 ${r.verdict === "exempt" ? "border-primary" : "border-destructive"} bg-muted/50`} aria-live="polite">
        <p className="text-2xl font-bold text-foreground">{head}</p>
      </div>
      <Items items={r.items} />
      <Note text="General information from the ATO, not tax advice. What you choose stays in your browser. Updated:" />
    </div>
  );
}
