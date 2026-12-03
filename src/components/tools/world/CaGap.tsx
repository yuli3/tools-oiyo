// Canada: registered plan room, CPP/EI, self-employed, GST/HST registration, federal termination (2026-12-02). Engine: lib/ca-gap-pack-2026.ts
import { useState } from "react";
import { CA_GAP_AS_OF, CA_GAP_NOTE, type CaWorker, caCppEi, caFederalTermination, caFhsaRoom, caGstRegistration, caRrspRoom, caSelfEmployed, caTfsaRoom } from "../../../lib/ca-gap-pack-2026";
import type { CaProvince } from "../../../lib/world-tax-season-2027";
import RollNumber from "../../motion/RollNumber";
import { Items } from "../nts/Items";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";
import { useWorldYear } from "./YearChoice";

type YN = "y" | "n";
const YES_NO = [{ value: "n", label: "No" }, { value: "y", label: "Yes" }] as const;
const PROV = [{ value: "on", label: "Ontario" }, { value: "bc", label: "British Columbia" }, { value: "ab", label: "Alberta" }] as const;
const YEARS = [{ value: "2026", label: "2026" }, { value: "2027", label: "2027" }] as const;
const cad = (n: number) => `$${Math.round(n).toLocaleString("en-CA")}`;
const cad2 = (n: number) => `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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
const Note = () => <p className="text-xs leading-5 text-muted-foreground">{CA_GAP_NOTE} What you type stays in your browser. Updated: {CA_GAP_AS_OF}.</p>;

type Plan = "rrsp" | "tfsa" | "fhsa";
export function CaPlanRoom() {
  const [x, upd] = use("canada-rrsp-tfsa-fhsa-contribution-room-calculator", { plan: "rrsp" as Plan, year: "" as "" | "2026" | "2027", earned: 80_000, pa: 0, unused: 0, birth: 1990, contributed: 0, withdrawn: 0, fhsaYears: 1, fhsaPaid: 4_000 });
  const [auto] = useWorldYear();
  const year = x.year ? (Number(x.year) as 2026 | 2027) : auto;
  const rrsp = caRrspRoom({ year, earnedIncomePrev: x.earned, pensionAdjustment: x.pa, unusedRoom: x.unused });
  const tfsa = caTfsaRoom({ birthYear: x.birth, year, contributed: x.contributed, withdrawnBeforeThisYear: x.withdrawn });
  const n = Math.max(0, Math.min(15, Math.floor(x.fhsaYears)));
  const fhsa = caFhsaRoom({ prior: Array.from({ length: n }, () => (n ? x.fhsaPaid / n : 0)) });
  return (
    <div className="space-y-4">
      <ChoiceChips<Plan> legend="Which account?" value={x.plan} options={[{ value: "rrsp", label: "RRSP" }, { value: "tfsa", label: "TFSA" }, { value: "fhsa", label: "FHSA" }]} onChange={(v) => upd({ plan: v })} />
      {x.plan !== "fhsa" && <ChoiceChips<"2026" | "2027"> legend="Year" value={String(year) as "2026" | "2027"} options={YEARS} onChange={(v) => upd({ year: v })} />}
      {x.plan === "rrsp" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField label={`Earned income in ${year - 1}`} value={x.earned} onChange={(v) => upd({ earned: v })} suffix="$" step={1_000} />
            <NumberField label="Pension adjustment (T4 box 52)" value={x.pa} onChange={(v) => upd({ pa: v })} suffix="$" step={500} />
            <NumberField label="Unused room carried forward" value={x.unused} onChange={(v) => upd({ unused: v })} suffix="$" step={1_000} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Big label={`RRSP room for ${year}`} value={cad(rrsp.total)} />
            <Big label="New room this year" value={cad(rrsp.created)} />
          </div>
          <Card title={`You can deduct up to ${cad(rrsp.total)}`} items={rrsp.items} />
        </>
      )}
      {x.plan === "tfsa" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField label="Year of birth" value={x.birth} onChange={(v) => upd({ birth: v })} suffix="" step={1} />
            <NumberField label="Total contributed so far" value={x.contributed} onChange={(v) => upd({ contributed: v })} suffix="$" step={1_000} />
            <NumberField label="Withdrawn before this year" value={x.withdrawn} onChange={(v) => upd({ withdrawn: v })} suffix="$" step={1_000} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Big label={`TFSA room in ${year}`} value={cad(tfsa.room)} />
            <Big label="Limits added up" value={cad(tfsa.total)} />
          </div>
          <Card title={`Room left: ${cad(tfsa.room)}`} items={tfsa.items} />
        </>
      )}
      {x.plan === "fhsa" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField label="Full years since you opened it (0 = opened this year)" value={x.fhsaYears} onChange={(v) => upd({ fhsaYears: v })} suffix="years" step={1} />
            <NumberField label="Total contributed in those years" value={x.fhsaPaid} onChange={(v) => upd({ fhsaPaid: v })} suffix="$" step={1_000} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Big label="FHSA room this year" value={cad(fhsa.room)} />
            <Big label="Left of $40,000" value={cad(fhsa.lifetimeLeft)} />
          </div>
          <Card title={`You can put in up to ${cad(fhsa.room)}`} items={fhsa.items} />
        </>
      )}
      <Note />
    </div>
  );
}

export function CaCppEi() {
  const [x, upd] = use("canada-cpp-ei-contributions-calculator-2026", { earnings: 70_000, year: "" as "" | "2026" | "2027", worker: "employee" as CaWorker, opt: "n" as YN });
  const [auto] = useWorldYear();
  const year = x.year ? (Number(x.year) as 2026 | 2027) : auto;
  const r = caCppEi({ earnings: x.earnings, year, worker: x.worker, eiOptIn: x.opt === "y" });
  return (
    <div className="space-y-4">
      <ChoiceChips<CaWorker> legend="How do you work?" value={x.worker} options={[{ value: "employee", label: "Employee" }, { value: "self", label: "Self-employed" }]} onChange={(v) => upd({ worker: v })} />
      <ChoiceChips<"2026" | "2027"> legend="Year" value={String(year) as "2026" | "2027"} options={YEARS} onChange={(v) => upd({ year: v })} />
      {x.worker === "self" && <ChoiceChips<YN> legend="Opted in to EI special benefits?" value={x.opt} options={YES_NO} onChange={(v) => upd({ opt: v })} />}
      <NumberField label={x.worker === "self" ? "Net self-employment income for the year" : "Pay for the year, before deductions"} value={x.earnings} onChange={(v) => upd({ earnings: v })} suffix="$" step={1_000} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="You pay" value={cad2(r.worker)} />
        <Big label={x.worker === "self" ? "Per month" : "Your employer pays"} value={cad2(x.worker === "self" ? r.worker / 12 : r.employer)} />
      </div>
      <dl className="grid gap-x-4 gap-y-1 rounded-md border border-border bg-card px-4 py-3 text-sm sm:grid-cols-3">
        {([["CPP", r.cpp], ["CPP2", r.cpp2], ["EI", r.ei]] as const).map(([k, v]) => <div key={k} className="flex justify-between gap-2"><dt className="text-muted-foreground">{k} (one half)</dt><dd className="font-mono">{cad2(v)}</dd></div>)}
      </dl>
      <Card title={`${cad2(r.worker)} from you in ${r.year}`} items={r.items} />
      <Note />
    </div>
  );
}

export function CaSelfEmployed() {
  const [x, upd] = use("canada-self-employed-tax-cpp-calculator-2026", { netIncome: 60_000, province: "on" as CaProvince, opt: "n" as YN });
  const r = caSelfEmployed({ netIncome: x.netIncome, province: x.province, eiOptIn: x.opt === "y" });
  return (
    <div className="space-y-4">
      <ChoiceChips<CaProvince> legend="Province" value={x.province} options={PROV} onChange={(v) => upd({ province: v })} />
      <NumberField label="Net self-employment income (after expenses)" value={x.netIncome} onChange={(v) => upd({ netIncome: v })} suffix="$" step={1_000} />
      <ChoiceChips<YN> legend="Opted in to EI special benefits?" value={x.opt} options={YES_NO} onChange={(v) => upd({ opt: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Set aside for the year" value={cad(r.setAside)} />
        <Big label="Per month" value={cad(r.monthly)} />
      </div>
      <dl className="grid gap-x-4 gap-y-1 rounded-md border border-border bg-card px-4 py-3 text-sm sm:grid-cols-2">
        {([["CPP and CPP2, both halves", r.cppBoth], ["EI", r.ei], ["Federal tax", r.federal], [`${r.provinceName} tax`, r.provincial]] as const).map(([k, v]) => <div key={k} className="flex justify-between gap-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-mono">{cad2(v)}</dd></div>)}
      </dl>
      <Card title={`About ${r.rate}% of your net income`} items={r.items} />
      <Note />
    </div>
  );
}

type Kind = "normal" | "psb" | "taxi";
export function CaGst() {
  const [x, upd] = use("canada-gst-hst-registration-threshold-check", { q1: 6_000, q2: 7_000, q3: 8_000, q4: 11_000, kind: "normal" as Kind });
  const r = caGstRegistration({ quarters: [x.q1, x.q2, x.q3, x.q4], publicServiceBody: x.kind === "psb", taxiOrRideShare: x.kind === "taxi" });
  const title = r.status === "taxi" ? "You must register" : r.status === "now" ? "Register within 29 days" : r.status === "after-month" ? "You must register after one more month" : "You do not have to register yet";
  return (
    <div className="space-y-4">
      <ChoiceChips<Kind> legend="Your business" value={x.kind} options={[{ value: "normal", label: "Most businesses" }, { value: "psb", label: "Public service body" }, { value: "taxi", label: "Taxi or ride-sharing" }]} onChange={(v) => upd({ kind: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Three quarters ago" value={x.q1} onChange={(v) => upd({ q1: v })} suffix="$" step={1_000} />
        <NumberField label="Two quarters ago" value={x.q2} onChange={(v) => upd({ q2: v })} suffix="$" step={1_000} />
        <NumberField label="Last quarter" value={x.q3} onChange={(v) => upd({ q3: v })} suffix="$" step={1_000} />
        <NumberField label="This quarter so far" value={x.q4} onChange={(v) => upd({ q4: v })} suffix="$" step={1_000} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Last four quarters" value={cad(r.sum)} />
        <Big label="Room before the threshold" value={cad(r.left)} />
      </div>
      <Card title={title} items={r.items} />
      <Note />
    </div>
  );
}

type Why = "employer" | "cause" | "quit";
export function CaTermination() {
  const [x, upd] = use("canada-federal-termination-notice-severance-calculator", { years: 5, months: 0, weeklyWage: 1_200, days: 5, why: "employer" as Why });
  const r = caFederalTermination({ years: x.years, months: x.months, weeklyWage: x.weeklyWage, daysPerWeek: x.days, justCause: x.why === "cause", resigned: x.why === "quit" });
  return (
    <div className="space-y-4">
      <ChoiceChips<Why> legend="How did the job end?" value={x.why} options={[{ value: "employer", label: "Employer ended it" }, { value: "cause", label: "Dismissed for just cause" }, { value: "quit", label: "I resigned" }]} onChange={(v) => upd({ why: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Years of service" value={x.years} onChange={(v) => upd({ years: v })} suffix="years" step={1} />
        <NumberField label="Extra months" value={x.months} onChange={(v) => upd({ months: v })} suffix="months" step={1} />
        <NumberField label="Regular weekly wages" value={x.weeklyWage} onChange={(v) => upd({ weeklyWage: v })} suffix="$" step={50} />
        <NumberField label="Days worked per week" value={x.days} onChange={(v) => upd({ days: v })} suffix="days" step={1} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Notice" value={`${r.noticeWeeks} weeks`} />
        <Big label="Severance pay" value={cad2(r.severance)} />
      </div>
      <Card title={r.total ? `Up to ${cad2(r.total)} if notice is paid out` : "No notice or severance pay under the Code"} items={r.items} />
      <Note />
    </div>
  );
}
