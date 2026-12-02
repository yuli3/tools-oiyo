// Singapore: BSD and ABSD, GST registration, IRAS due dates, TDSR and MSR (2026-12-02). Engines: lib/sg-gap-pack-2026.ts, lib/world-small-business-vat-2026.ts
import { useEffect, useState } from "react";
import { SG_GAP_AS_OF, SG_GAP_NOTE, type SgBuyer, type SgTaxType, sgDueDates, sgStampDuty, sgTdsr } from "../../../lib/sg-gap-pack-2026";
import { sgGstRegistration } from "../../../lib/world-small-business-vat-2026";
import RollNumber from "../../motion/RollNumber";
import { Items } from "../nts/Items";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

type YN = "y" | "n";
const YES_NO = [{ value: "n", label: "No" }, { value: "y", label: "Yes" }] as const;
const sgd = (n: number) => `S$${Math.round(n).toLocaleString("en-SG")}`;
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
const Note = () => <p className="text-xs leading-5 text-muted-foreground">{SG_GAP_NOTE} What you type stays in your browser. Updated: {SG_GAP_AS_OF}.</p>;

type Nth = "1" | "2" | "3";
export function SgStampDuty() {
  const [x, upd] = use("singapore-bsd-absd-stamp-duty-calculator", { value: 1_500_000, residential: "y" as YN, buyer: "sc" as SgBuyer, nth: "1" as Nth });
  const r = sgStampDuty({ value: x.value, residential: x.residential === "y", buyer: x.buyer, propertyCount: Number(x.nth) });
  return (
    <div className="space-y-4">
      <NumberField label="Purchase price or market value, whichever is higher" value={x.value} onChange={(v) => upd({ value: v })} suffix="S$" step={50_000} quick={[100_000, 500_000, 1_000_000]} />
      <ChoiceChips<YN> legend="Residential property?" value={x.residential} options={YES_NO} onChange={(v) => upd({ residential: v })} />
      {x.residential === "y" && (
        <>
          <ChoiceChips<SgBuyer> legend="Buyer" value={x.buyer} options={[{ value: "sc", label: "Singapore Citizen" }, { value: "spr", label: "Permanent Resident" }, { value: "foreigner", label: "Foreigner" }, { value: "entity", label: "Entity" }]} onChange={(v) => upd({ buyer: v })} />
          {(x.buyer === "sc" || x.buyer === "spr") && <ChoiceChips<Nth> legend="This will be your" value={x.nth} options={[{ value: "1", label: "First home" }, { value: "2", label: "Second" }, { value: "3", label: "Third or later" }]} onChange={(v) => upd({ nth: v })} />}
        </>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Buyer's Stamp Duty" value={sgd(r.bsd)} />
        <Big label="Additional Buyer's Stamp Duty" value={sgd(r.absd)} />
      </div>
      <Card title={`${sgd(r.total)} in total, ${r.pct}% of the price`} items={r.items} />
      <Note />
    </div>
  );
}

export function SgGst() {
  const [x, upd] = use("singapore-gst-registration-threshold-check", { past: 850_000, forecast: 1_100_000, date: SG_GAP_AS_OF });
  const r = sgGstRegistration({ calendarYearTurnover: x.past, forecastNext12: x.forecast, forecastDate: x.date });
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Taxable turnover, last calendar year" value={x.past} onChange={(v) => upd({ past: v })} suffix="S$" step={50_000} />
        <NumberField label="Expected taxable turnover, next 12 months" value={x.forecast} onChange={(v) => upd({ forecast: v })} suffix="S$" step={50_000} />
      </div>
      <label className="block text-sm font-medium text-foreground">
        Date you made the forecast
        <input type="date" className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base" value={x.date} onChange={(e) => upd({ date: (e.target as HTMLInputElement).value })} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Apply by" value={r.applyBy ?? "No deadline"} />
        <Big label="Registered from" value={r.registeredFrom ?? "Not required"} />
      </div>
      <Card title={r.liable ? "You are liable to register for GST" : "No compulsory registration on these figures"} items={r.items} />
      <Note />
    </div>
  );
}

type Filter = SgTaxType | "all";
const TYPE_LABEL: Record<SgTaxType, string> = { individual: "Individual", corporate: "Corporate", gst: "GST", employer: "Employer records", international: "International" };
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export function SgCalendar() {
  const [x, upd] = use("singapore-tax-calendar-2026", { type: "all" as Filter });
  const [today, setToday] = useState<string>(SG_GAP_AS_OF);
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  const r = sgDueDates({ type: x.type, today });
  return (
    <div className="space-y-4">
      <ChoiceChips<Filter> legend="Show" value={x.type} options={[{ value: "all", label: "All" }, { value: "individual", label: "Individual" }, { value: "corporate", label: "Corporate" }, { value: "gst", label: "GST" }, { value: "employer", label: "Employer" }, { value: "international", label: "International" }]} onChange={(v) => upd({ type: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Next due date" value={r.next ? day(r.next.date) : "None left in 2026"} />
        <Big label="Days left" value={r.days === null ? "0" : String(r.days)} />
      </div>
      <ol className="divide-y divide-border rounded-md border border-border bg-card text-sm">
        {r.rows.map((d) => (
          <li key={d.date + d.what} className={`flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-4 ${d.passed ? "text-muted-foreground" : "text-foreground"}`}>
            <span className="w-28 shrink-0 font-mono font-semibold">{day(d.date)}</span>
            <span className="flex-1">{d.what}</span>
            <span className="text-xs text-muted-foreground">{TYPE_LABEL[d.type]}{d.passed ? " · passed" : ""}</span>
          </li>
        ))}
      </ol>
      <Card title={r.next ? r.next.what : "All 2026 dates have passed"} items={r.items} />
      <Note />
    </div>
  );
}

export function SgTdsr() {
  const [x, upd] = use("singapore-tdsr-msr-calculator", { fixedIncome: 9_000, variableIncome: 1_000, otherDebts: 600, loan: 800_000, ratePct: 3, years: 25, residential: "y" as YN, msr: "n" as YN });
  const r = sgTdsr({ ...x, residential: x.residential === "y", msrApplies: x.msr === "y" });
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Fixed monthly income" value={x.fixedIncome} onChange={(v) => upd({ fixedIncome: v })} suffix="S$" step={500} />
        <NumberField label="Variable monthly income (average)" value={x.variableIncome} onChange={(v) => upd({ variableIncome: v })} suffix="S$" step={500} />
        <NumberField label="Other monthly debt repayments" value={x.otherDebts} onChange={(v) => upd({ otherDebts: v })} suffix="S$" step={100} />
        <NumberField label="Loan you want" value={x.loan} onChange={(v) => upd({ loan: v })} suffix="S$" step={10_000} quick={[50_000, 100_000, 500_000]} />
        <NumberField label="Loan interest rate" value={x.ratePct} onChange={(v) => upd({ ratePct: v })} suffix="%" step={0.1} />
        <NumberField label="Loan tenure" value={x.years} onChange={(v) => upd({ years: v })} suffix="years" step={1} />
      </div>
      <ChoiceChips<YN> legend="Residential property?" value={x.residential} options={YES_NO} onChange={(v) => upd({ residential: v })} />
      <ChoiceChips<YN> legend="HDB flat, or executive condominium still in its minimum occupation period?" value={x.msr} options={YES_NO} onChange={(v) => upd({ msr: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Largest loan that fits" value={sgd(r.maxLoan)} />
        <Big label="Your TDSR" value={`${r.tdsr}%`} />
      </div>
      <Card title={r.pass === false ? "Over the limit" : r.pass ? "Within the limit" : `Room for ${sgd(r.room)} a month`} items={r.items} />
      <Note />
    </div>
  );
}
