// Australia: study loan repayment, transfer duty, redundancy pay, GST registration, rental bond (2026-12-02). Engine: lib/au-gap-pack-2026.ts
import { useState } from "react";
import { AU_GAP_AS_OF, AU_GAP_NOTE, type AuBondState, type AuDutyState, type AuLoanYear, auGstRegistration, auHelpRepayment, auRedundancy, auRentalBond, auTransferDuty } from "../../../lib/au-gap-pack-2026";
import RollNumber from "../../motion/RollNumber";
import { Items } from "../nts/Items";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

type YN = "y" | "n";
const YES_NO = [{ value: "n", label: "No" }, { value: "y", label: "Yes" }] as const;
const aud = (n: number) => `$${Math.round(n).toLocaleString("en-AU")}`;
const aud2 = (n: number) => `$${n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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
const Note = () => <p className="text-xs leading-5 text-muted-foreground">{AU_GAP_NOTE} What you type stays in your browser. Updated: {AU_GAP_AS_OF}.</p>;

export function AuHelp() {
  const [x, upd] = use("australia-help-debt-repayment-calculator-2026-27", { year: "2026-27" as AuLoanYear, taxableIncome: 90_000, fringeBenefits: 0, investmentLoss: 0, superContributions: 0, debt: 0 });
  const r = auHelpRepayment({ ...x, debt: x.debt || undefined });
  return (
    <div className="space-y-4">
      <ChoiceChips<AuLoanYear> legend="Income year" value={x.year} options={[{ value: "2026-27", label: "2026–27" }, { value: "2025-26", label: "2025–26" }]} onChange={(v) => upd({ year: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Taxable income" value={x.taxableIncome} onChange={(v) => upd({ taxableIncome: v })} suffix="$" step={1_000} quick={[5_000, 10_000, 50_000]} />
        <NumberField label="Loan balance (optional)" value={x.debt} onChange={(v) => upd({ debt: v })} suffix="$" step={1_000} />
        <NumberField label="Reportable fringe benefits" value={x.fringeBenefits} onChange={(v) => upd({ fringeBenefits: v })} suffix="$" step={500} />
        <NumberField label="Net investment losses" value={x.investmentLoss} onChange={(v) => upd({ investmentLoss: v })} suffix="$" step={500} />
        <NumberField label="Reportable super contributions" value={x.superContributions} onChange={(v) => upd({ superContributions: v })} suffix="$" step={500} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Compulsory repayment for the year" value={aud2(r.repayment)} />
        <Big label="Per month" value={aud(r.monthly)} />
      </div>
      <Card title={r.repayment ? `${aud2(r.repayment)} for ${r.year}` : "No compulsory repayment"} items={r.items} />
      <Note />
    </div>
  );
}

export function AuDuty() {
  const [x, upd] = use("australia-stamp-duty-calculator-nsw-qld", { state: "nsw" as AuDutyState, value: 900_000, residential: "y" as YN });
  const r = auTransferDuty({ state: x.state, value: x.value, residential: x.residential === "y" });
  return (
    <div className="space-y-4">
      <ChoiceChips<AuDutyState> legend="State" value={x.state} options={[{ value: "nsw", label: "New South Wales" }, { value: "qld", label: "Queensland" }]} onChange={(v) => upd({ state: v })} />
      <NumberField label="Price or dutiable value" value={x.value} onChange={(v) => upd({ value: v })} suffix="$" step={10_000} quick={[50_000, 100_000, 500_000]} />
      {x.state === "nsw" && <ChoiceChips<YN> legend="Residential land?" value={x.residential} options={YES_NO} onChange={(v) => upd({ residential: v })} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Transfer duty" value={aud2(r.duty)} />
        <Big label="Share of the price" value={`${r.pct}%`} />
      </div>
      <Card title={`${aud2(r.duty)} at general rates`} items={r.items} />
      <Note />
    </div>
  );
}

type Emp = "standard" | "small" | "casual";
export function AuRedundancy() {
  const [x, upd] = use("australia-redundancy-pay-calculator", { years: 5, weeklyBasePay: 1_500, weeklyFullPay: 0, age: 40, emp: "standard" as Emp });
  const r = auRedundancy({ years: x.years, weeklyBasePay: x.weeklyBasePay, weeklyFullPay: x.weeklyFullPay, age: x.age, smallBusiness: x.emp === "small", casual: x.emp === "casual" });
  return (
    <div className="space-y-4">
      <ChoiceChips<Emp> legend="Your job" value={x.emp} options={[{ value: "standard", label: "Permanent, 15 or more staff" }, { value: "small", label: "Permanent, fewer than 15 staff" }, { value: "casual", label: "Casual" }]} onChange={(v) => upd({ emp: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Years of continuous service" value={x.years} onChange={(v) => upd({ years: v })} suffix="years" step={1} />
        <NumberField label="Your age" value={x.age} onChange={(v) => upd({ age: v })} suffix="" step={1} />
        <NumberField label="Weekly base pay for ordinary hours" value={x.weeklyBasePay} onChange={(v) => upd({ weeklyBasePay: v })} suffix="$" step={50} />
        <NumberField label="Weekly full pay (if different)" value={x.weeklyFullPay} onChange={(v) => upd({ weeklyFullPay: v })} suffix="$" step={50} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Redundancy pay" value={aud2(r.redundancyPay)} />
        <Big label="Notice" value={`${r.noticeWeeks} weeks`} />
      </div>
      <Card title={r.weeks ? `${r.weeks} weeks of redundancy pay` : "No redundancy pay under the national minimum"} items={r.items} />
      <Note />
    </div>
  );
}

type Kind = "normal" | "npo" | "taxi";
export function AuGst() {
  const [x, upd] = use("australia-gst-registration-threshold-check", { last: 55_000, month: 7_000, next: 70_000, kind: "normal" as Kind });
  const r = auGstRegistration({ last11Months: x.last, thisMonth: x.month, next11Months: x.next, nonProfit: x.kind === "npo", taxiOrRideSourcing: x.kind === "taxi" });
  return (
    <div className="space-y-4">
      <ChoiceChips<Kind> legend="Your business" value={x.kind} options={[{ value: "normal", label: "Most businesses" }, { value: "npo", label: "Non-profit" }, { value: "taxi", label: "Taxi or ride-sourcing" }]} onChange={(v) => upd({ kind: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Turnover, previous 11 months" value={x.last} onChange={(v) => upd({ last: v })} suffix="$" step={1_000} />
        <NumberField label="Turnover, this month" value={x.month} onChange={(v) => upd({ month: v })} suffix="$" step={500} />
        <NumberField label="Expected turnover, next 11 months" value={x.next} onChange={(v) => upd({ next: v })} suffix="$" step={1_000} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Current GST turnover" value={aud(r.current)} />
        <Big label="Projected GST turnover" value={aud(r.projected)} />
      </div>
      <Card title={r.status === "optional" ? "Registration is optional for now" : "You must register"} items={r.items} />
      <Note />
    </div>
  );
}

export function AuBond() {
  const [x, upd] = use("australia-rental-bond-maximum-check", { state: "qld" as AuBondState, weeklyRent: 650, asked: 2_600 });
  const r = auRentalBond(x);
  return (
    <div className="space-y-4">
      <ChoiceChips<AuBondState> legend="State" value={x.state} options={[{ value: "qld", label: "Queensland" }, { value: "vic", label: "Victoria" }]} onChange={(v) => upd({ state: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Weekly rent" value={x.weeklyRent} onChange={(v) => upd({ weeklyRent: v })} suffix="$" step={10} />
        <NumberField label="Bond you were asked for" value={x.asked} onChange={(v) => upd({ asked: v })} suffix="$" step={50} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Maximum bond" value={r.max === null ? "No set limit" : aud2(r.max)} />
        <Big label="Over the maximum" value={aud2(r.over)} />
      </div>
      <Card title={r.noCap ? "No maximum at this rent" : r.over > 0 ? "The bond asked is too high" : "Within the maximum"} items={r.items} />
      <Note />
    </div>
  );
}
