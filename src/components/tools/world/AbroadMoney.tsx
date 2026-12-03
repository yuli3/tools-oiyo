// Money when you live abroad (2026-12-03): AU and CA tax residency, US foreign earned income exclusion, Japan foreign tax credit,
// UK State Pension abroad, Canada OAS abroad, leaving-the-country tax checklist. Engine: lib/world-abroad-money-2026.ts
import { useState, type ReactNode } from "react";
import { ABROAD_AS_OF, ABROAD_NOTE, CA_OAS_NR_TAX, UK_SP_AGREEMENT, UK_SP_EEA, UK_SP_NO_INCREASE_AGREEMENT, type LeaveCountry, auTaxResidency, caOasAbroad, caTaxResidency, jpForeignTaxCredit, leavingCountryChecklist, ukStatePensionAbroad, usForeignEarnedIncomeExclusion } from "../../../lib/world-abroad-money-2026";
import RollNumber from "../../motion/RollNumber";
import { Items } from "../nts/Items";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

type YN = "y" | "n";
const YES_NO = [{ value: "n", label: "No" }, { value: "y", label: "Yes" }] as const;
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
const Note = () => <p className="text-xs leading-5 text-muted-foreground">{ABROAD_NOTE} What you type stays in your browser. Updated: {ABROAD_AS_OF}.</p>;
const Step = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
  <section className="space-y-3 rounded-md border border-border bg-card px-4 py-4">
    <h2 className="text-base font-semibold text-foreground"><span className="mr-2 font-mono text-muted-foreground">{n}</span>{title}</h2>
    {children}
  </section>
);
const Bar = ({ label, value, max, unit }: { label: string; value: number; max: number; unit?: string }) => (
  <div>
    <div className="flex justify-between gap-3 text-sm"><span className="text-muted-foreground">{label}</span><span className="font-mono font-semibold text-foreground">{value.toLocaleString("en-US")} / {max.toLocaleString("en-US")}{unit ? ` ${unit}` : ""}</span></div>
    <progress className="mt-1 h-2 w-full" value={Math.min(value, max)} max={max || 1} aria-label={`${label}: ${value} of ${max}`} />
  </div>
);
const Select = ({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) => (
  <label className="block text-sm font-medium text-muted-foreground">{label}
    <select className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground" value={value} onChange={(e) => onChange((e.target as HTMLSelectElement).value)}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  </label>
);
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const yen = (n: number) => `¥${Math.round(n).toLocaleString("en-US")}`;
const cad = (n: number) => `$${n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function AuResidency() {
  const [x, upd] = use("australia-tax-residency-tests-check", { resides: "unsure" as "yes" | "no" | "unsure", days: 200, abodeAbroad: "n" as YN, domicile: "n" as YN, permanentAbroad: "n" as YN, cwSuper: "n" as YN });
  const r = auTaxResidency({ resides: x.resides, daysInAustralia: x.days, usualAbodeAbroadNoIntention: x.abodeAbroad === "y", domicileInAustralia: x.domicile === "y", permanentAbodeAbroad: x.permanentAbroad === "y", commonwealthSuper: x.cwSuper === "y" });
  const title = r.verdict === "resident" ? "Australian resident for tax purposes" : r.verdict === "foreign_resident" ? "Foreign resident for tax purposes" : "Not settled by the day and domicile tests";
  return (
    <div className="space-y-4">
      <Step n={1} title="Do you live in Australia?">
        <ChoiceChips<"yes" | "no" | "unsure"> legend="Do you reside in Australia in the ordinary sense (your home, family, work and daily life are here)?" value={x.resides} options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }, { value: "unsure", label: "Not sure" }]} onChange={(v) => upd({ resides: v })} />
      </Step>
      <Step n={2} title="Days in Australia">
        <NumberField label="Days in Australia in the income year (1 July to 30 June)" value={x.days} onChange={(v) => upd({ days: v })} suffix="days" step={1} quick={[30, 90]} />
        <ChoiceChips<YN> legend="Is your usual home overseas, with no intention to take up residence in Australia?" value={x.abodeAbroad} options={YES_NO} onChange={(v) => upd({ abodeAbroad: v })} />
      </Step>
      <Step n={3} title="Domicile and government work">
        <ChoiceChips<YN> legend="Is your domicile (permanent home by law) in Australia?" value={x.domicile} options={YES_NO} onChange={(v) => upd({ domicile: v })} />
        {x.domicile === "y" && <ChoiceChips<YN> legend="Is your permanent place of abode outside Australia?" value={x.permanentAbroad} options={YES_NO} onChange={(v) => upd({ permanentAbroad: v })} />}
        <ChoiceChips<YN> legend="Are you an Australian Government employee overseas in the CSS or PSS super scheme (or their spouse or child under 16)?" value={x.cwSuper} options={YES_NO} onChange={(v) => upd({ cwSuper: v })} />
      </Step>
      <div className="rounded-md border border-border bg-card px-4 py-4"><Bar label="Days against half the income year" value={r.days} max={183} unit="days" /></div>
      <Card title={title} items={r.items} />
      <Note />
    </div>
  );
}

export function CaResidency() {
  const [x, upd] = use("canada-tax-residency-status-check", { ties: "n" as YN, days: 200, treaty: "n" as YN, gov: "n" as YN });
  const r = caTaxResidency({ significantTies: x.ties === "y", daysInCanada: x.days, treatyResidentElsewhere: x.treaty === "y", governmentAbroad: x.gov === "y" });
  const title = { factual_resident: "Factual resident of Canada", deemed_resident: "Deemed resident of Canada", deemed_non_resident: "Deemed non-resident of Canada", non_resident: "Non-resident of Canada" }[r.status];
  return (
    <div className="space-y-4">
      <Step n={1} title="Your ties to Canada">
        <ChoiceChips<YN> legend="Do you have a home in Canada, or a spouse, common-law partner or dependants in Canada?" value={x.ties} options={YES_NO} onChange={(v) => upd({ ties: v })} />
      </Step>
      <Step n={2} title="Days and treaty">
        <NumberField label="Days in Canada in the tax year (part days count)" value={x.days} onChange={(v) => upd({ days: v })} suffix="days" step={1} quick={[30, 90]} />
        <ChoiceChips<YN> legend="Are you a resident of another country under its tax treaty with Canada?" value={x.treaty} options={YES_NO} onChange={(v) => upd({ treaty: v })} />
        {x.ties === "n" && <ChoiceChips<YN> legend="Did you live abroad as a government employee, Canadian Forces member or on a Global Affairs Canada program?" value={x.gov} options={YES_NO} onChange={(v) => upd({ gov: v })} />}
      </Step>
      <div className="rounded-md border border-border bg-card px-4 py-4"><Bar label="Days against the 183-day line" value={r.days} max={183} unit="days" /></div>
      <Card title={title} items={r.items} />
      <Note />
    </div>
  );
}

export function UsFeie() {
  const [x, upd] = use("us-foreign-earned-income-exclusion-calculator", { year: "2026" as "2025" | "2026" | "2027", income: 110_000, days: 365 });
  const r = usForeignEarnedIncomeExclusion({ year: Number(x.year), earnedIncome: x.income, qualifyingDays: x.days });
  return (
    <div className="space-y-4">
      <Step n={1} title="Your year abroad">
        <ChoiceChips<"2025" | "2026" | "2027"> legend="Tax year" value={x.year} options={[{ value: "2025", label: "2025" }, { value: "2026", label: "2026" }, { value: "2027", label: "2027" }]} onChange={(v) => upd({ year: v })} />
        <NumberField label="Qualifying days in the tax year" value={x.days} onChange={(v) => upd({ days: Math.min(365, v) })} suffix="days" step={1} />
        <p className="text-xs text-muted-foreground">Count the days of the year that fall inside your 12-month period with 330 full days abroad, or inside your period of bona fide residence.</p>
      </Step>
      <Step n={2} title="Your pay">
        <NumberField label="Foreign earned income for the year" value={x.income} onChange={(v) => upd({ income: v })} suffix="$" step={1_000} quick={[10_000, 50_000]} />
      </Step>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="You can exclude" value={usd(r.exclusion)} />
        <Big label="Still taxable" value={usd(r.stillTaxable)} />
      </div>
      <div className="rounded-md border border-border bg-card px-4 py-4"><Bar label="Income against your maximum ($)" value={Math.round(x.income)} max={r.prorated} /></div>
      <Card title={`Maximum for your days: ${usd(r.prorated)}`} items={r.items} />
      <Note />
    </div>
  );
}

export function JpForeignTaxCredit() {
  const [x, upd] = use("japan-foreign-tax-credit-limit-calculator", { tax: 1_000_000, foreign: 2_000_000, total: 8_000_000, paid: 300_000 });
  const r = jpForeignTaxCredit({ incomeTax: x.tax, foreignSourceIncome: x.foreign, totalIncome: x.total, foreignTax: x.paid });
  return (
    <div className="space-y-4">
      <Step n={1} title="From your Japanese return">
        <NumberField label="Income tax for the year, before this credit (所得税額)" value={x.tax} onChange={(v) => upd({ tax: v })} suffix="¥" step={10_000} quick={[100_000, 500_000]} />
        <NumberField label="Total income (所得総額)" value={x.total} onChange={(v) => upd({ total: v })} suffix="¥" step={100_000} quick={[1_000_000, 5_000_000]} />
      </Step>
      <Step n={2} title="Your foreign income and tax">
        <NumberField label="Adjusted foreign-source income (調整国外所得金額)" value={x.foreign} onChange={(v) => upd({ foreign: v })} suffix="¥" step={100_000} quick={[1_000_000, 5_000_000]} />
        <NumberField label="Foreign income tax paid, in yen" value={x.paid} onChange={(v) => upd({ paid: v })} suffix="¥" step={10_000} quick={[100_000, 500_000]} />
      </Step>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Credit you can use this year" value={yen(r.credited)} />
        <Big label={r.excessTax > 0 ? "Foreign tax over the limit" : "Unused limit to carry forward"} value={yen(r.excessTax > 0 ? r.excessTax : r.unusedLimit)} />
      </div>
      <div className="space-y-3 rounded-md border border-border bg-card px-4 py-4">
        <Bar label="From income tax (¥)" value={r.fromIncomeTax} max={r.incomeTaxLimit} />
        <Bar label="From reconstruction tax (¥)" value={r.fromReconstruction} max={r.reconstructionLimit} />
        <Bar label="From local inhabitant tax (¥)" value={r.fromLocal} max={r.localLimit} />
      </div>
      <Card title={r.excessTax > 0 ? "Part of the foreign tax is over this year's limit" : "All of the foreign tax fits this year's limit"} items={r.items} />
      <Note />
    </div>
  );
}

const UK_SP_COUNTRIES = [...UK_SP_EEA, "Switzerland", ...UK_SP_AGREEMENT, ...UK_SP_NO_INCREASE_AGREEMENT].sort((a, b) => a.localeCompare(b));
export function UkStatePensionAbroad() {
  const [x, upd] = use("uk-state-pension-abroad-increase-check", { country: "Spain", other: "n" as YN, uk: 12, abroad: 0 });
  const country = x.other === "y" ? "Another country" : x.country;
  const r = ukStatePensionAbroad({ country, ukQualifyingYears: x.uk, abroadYears: x.abroad });
  return (
    <div className="space-y-4">
      <Step n={1} title="Where will you live?">
        <ChoiceChips<YN> legend="Is your country in the list below?" value={x.other === "y" ? "n" : "y"} options={[{ value: "y", label: "Yes, pick it" }, { value: "n", label: "No, another country" }]} onChange={(v) => upd({ other: v === "y" ? "n" : "y" })} />
        {x.other === "n" && <Select label="Country" value={x.country} options={UK_SP_COUNTRIES} onChange={(v) => upd({ country: v })} />}
      </Step>
      <Step n={2} title="Your National Insurance record">
        <NumberField label="UK qualifying years" value={x.uk} onChange={(v) => upd({ uk: v })} suffix="years" step={1} quick={[10, 20]} />
        <NumberField label="Years of contributions in the EEA, Switzerland or an agreement country" value={x.abroad} onChange={(v) => upd({ abroad: v })} suffix="years" step={1} quick={[10, 20]} />
      </Step>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Yearly increase there" value={r.increases ? "Yes" : "No"} />
        <Big label="Years counted toward the 10-year minimum" value={String(r.totalForEligibility)} />
      </div>
      <div className="rounded-md border border-border bg-card px-4 py-4"><Bar label="Years against the minimum" value={r.totalForEligibility} max={10} unit="years" /></div>
      <Card title={r.increases ? "Your pension usually goes up each year there" : "Your pension is frozen while you live there"} items={r.items} />
      <Note />
    </div>
  );
}

const OAS_COUNTRIES = [...Object.keys(CA_OAS_NR_TAX), "Another country"];
export function CaOasAbroad() {
  const [x, upd] = use("canada-oas-pension-outside-canada-calculator", { years: 25, over75: "n" as YN, outside: "y" as YN, country: "United States" });
  const r = caOasAbroad({ yearsInCanadaAfter18: x.years, age75OrOver: x.over75 === "y", livingOutsideCanada: x.outside === "y", country: x.country });
  return (
    <div className="space-y-4">
      <Step n={1} title="Your years in Canada">
        <NumberField label="Years lived in Canada after age 18" value={x.years} onChange={(v) => upd({ years: v })} suffix="years" step={1} quick={[10, 20]} />
        <ChoiceChips<YN> legend="Are you 75 or older?" value={x.over75} options={YES_NO} onChange={(v) => upd({ over75: v })} />
      </Step>
      <Step n={2} title="Where you live now">
        <ChoiceChips<YN> legend="Do you live outside Canada?" value={x.outside} options={YES_NO} onChange={(v) => upd({ outside: v })} />
        {x.outside === "y" && <Select label="Country of residence" value={x.country} options={OAS_COUNTRIES} onChange={(v) => upd({ country: v })} />}
      </Step>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="OAS a month, at most" value={cad(r.monthly)} />
        <Big label={r.afterTax == null ? "Non-resident tax" : "After non-resident tax"} value={r.afterTax == null ? (x.outside === "y" ? "Up to 25%" : "None") : cad(r.afterTax)} />
      </div>
      <div className="rounded-md border border-border bg-card px-4 py-4"><Bar label="Years against the full 40" value={Math.min(40, r.years)} max={40} unit="years" /></div>
      <Card title={r.eligible ? `You meet the ${r.minimumYears}-year minimum` : `Under the ${r.minimumYears}-year minimum`} items={r.items} />
      <Note />
    </div>
  );
}

const LEAVE: { value: LeaveCountry; label: string }[] = [{ value: "UK", label: "United Kingdom" }, { value: "JP", label: "Japan" }, { value: "AU", label: "Australia" }, { value: "CA", label: "Canada" }];
export function LeavingChecklist({ only }: { only?: LeaveCountry }) {
  const [x, upd] = use("leaving-country-tax-checklist", { country: (only ?? "UK") as LeaveCountry, departure: "2027-03-31", sa: "n" as YN, agent: "n" as YN, months: 9, temp: "n" as YN });
  const r = leavingCountryChecklist({ country: x.country, departure: x.departure, selfAssessment: x.sa === "y", taxAgent: x.agent === "y", monthsResident: x.months, temporaryResident: x.temp === "y" });
  return (
    <div className="space-y-4">
      <Step n={1} title="Where and when">
        {!only && <ChoiceChips<LeaveCountry> legend="Country you are leaving" value={x.country} options={LEAVE} onChange={(v) => upd({ country: v })} />}
        <label className="block text-sm font-medium text-muted-foreground">Departure date
          <input type="date" value={x.departure} onChange={(e) => upd({ departure: (e.target as HTMLInputElement).value })} className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground" />
        </label>
      </Step>
      <Step n={2} title="One more question">
        {x.country === "UK" && <ChoiceChips<YN> legend="Do you usually send a Self Assessment tax return?" value={x.sa} options={YES_NO} onChange={(v) => upd({ sa: v })} />}
        {x.country === "JP" && <ChoiceChips<YN> legend="Will you appoint a tax agent (納税管理人) before you leave?" value={x.agent} options={YES_NO} onChange={(v) => upd({ agent: v })} />}
        {x.country === "AU" && <>
          <NumberField label="Months you were an Australian resident in the income year (1 July to 30 June)" value={x.months} onChange={(v) => upd({ months: Math.min(12, v) })} suffix="months" step={1} />
          <ChoiceChips<YN> legend="Are you a temporary resident (temporary visa)?" value={x.temp} options={YES_NO} onChange={(v) => upd({ temp: v })} />
        </>}
        {x.country === "CA" && <p className="text-sm text-muted-foreground">No more questions. The checklist uses your departure date.</p>}
      </Step>
      {r.dates.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {r.dates.map((d) => <Big key={d.label} label={d.label} value={d.date} />)}
        </div>
      )}
      {r.ok && r.partYearThreshold != null && <Big label="Tax-free threshold for the part year" value={`$${r.partYearThreshold.toLocaleString("en-AU")}`} />}
      <Card title="What to do about tax when you leave" items={r.items} />
      <Note />
    </div>
  );
}
