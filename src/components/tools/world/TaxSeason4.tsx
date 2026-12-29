// Other-country depth: SG property tax, AU Medicare levy surcharge, CA EI regular benefit. Logic: lib/world-tax-season-4-2026.ts
import { useState } from "react";
import { TAX_SEASON_4_AS_OF, auMedicareLevySurcharge, caEiRegular, sgPropertyTax, type AuMlsYear, type SgPropertyUse } from "../../../lib/world-tax-season-4-2026";
import { worldYear } from "../../../lib/world-year";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import { VizLangProvider } from "../viz/i18n";
import { track } from "../viz/track";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";

const money = (cur: string, loc: string) => (n: number) => new Intl.NumberFormat(loc, { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(n);
const sgd = money("SGD", "en-SG"), aud = money("AUD", "en-AU"), cad = money("CAD", "en-CA");
const check = (label: string, v: boolean, set: (x: boolean) => void) => (
  <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v} onChange={(e) => set(e.target.checked)} />{label}</label>
);
const enNote = (src: string) => `General information from ${src}, not tax advice. Checked ${TAX_SEASON_4_AS_OF}. Nothing you type leaves your browser.`;

function useTool(id: string) {
  const [mode, setMode] = useAdvisoryMode(id);
  const ping = () => track("tool_calculate", { tool_id: id }, true);
  return { mode, easy: mode === "easy", toggle: <ModeToggle mode={mode} onChange={setMode} />, ping };
}

export function SgPropertyTax() {
  const t = useTool("singapore-property-tax-calculator");
  const [x, setX] = useState({ av: 30_000, use: "owner" as SgPropertyUse, hdb: true, year: String(worldYear()) });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); t.ping(); };
  const r = sgPropertyTax({ annualValue: x.av, use: x.use, hdb: x.hdb, year: Number(x.year) });
  return (
    <VizLangProvider value={{ lang: "en", currency: "SGD" }}>
      <div className="space-y-4">
        {t.toggle}
        <ChoiceChips<SgPropertyUse> legend="How the property is used" value={x.use} options={[{ value: "owner", label: "Home I live in" }, { value: "residential", label: "Rented out / other home" }, { value: "other", label: "Shop, office, land" }]} onChange={(v) => upd({ use: v })} />
        <NumberField label="Annual value (on your property tax bill)" value={x.av} onChange={(v) => upd({ av: Math.max(0, v) })} suffix="SGD" step={1000} />
        {x.use === "owner" && check("HDB flat", x.hdb, (v) => upd({ hdb: v }))}
        {!t.easy && <ChoiceChips<string> legend="Bill year" value={x.year} options={[{ value: "2026", label: "2026" }, { value: "2027", label: "2027" }]} onChange={(v) => upd({ year: v })} />}
        <LaborResult mode={t.mode} headline={`Property tax for ${r.year}: about ${sgd(r.payable)} a year`} sub={r.rebate ? `${sgd(r.tax)} before the ${sgd(r.rebate)} rebate.` : "Before any rebate."} items={r.items} dates={[]} datesTitle="" note={enNote("IRAS and gov.sg")} />
        <CompareBars title="Tax by how the property is used" items={([["owner", "Live in it"], ["residential", "Rent it out"], ["other", "Non-residential"]] as const).map(([u, label]) => ({ label, value: sgPropertyTax({ annualValue: x.av, use: u, year: 2027 }).tax, current: u === x.use }))} format={sgd} />
      </div>
    </VizLangProvider>
  );
}

export function AuMls() {
  const t = useTool("australia-medicare-levy-surcharge-calculator");
  const [x, setX] = useState({ year: "2026-27" as AuMlsYear, family: false, income: 120_000, partner: 0, kids: 0, rfb: 0, days: 365 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); t.ping(); };
  const r = auMedicareLevySurcharge({ year: x.year, family: x.family, mlsIncome: x.income, partnerMlsIncome: x.partner, dependentChildren: x.kids, reportableFringeBenefits: t.easy ? 0 : x.rfb, daysWithoutCover: t.easy ? 365 : x.days });
  return (
    <VizLangProvider value={{ lang: "en", currency: "AUD" }}>
      <div className="space-y-4">
        {t.toggle}
        <ChoiceChips<AuMlsYear> legend="Income year" value={x.year} options={[{ value: "2025-26", label: "2025-26 (tax return from July 2026)" }, { value: "2026-27", label: "2026-27" }]} onChange={(v) => upd({ year: v })} />
        {check("I have a spouse or dependent children (family thresholds)", x.family, (v) => upd({ family: v }))}
        <NumberField label="Your income for MLS purposes" value={x.income} onChange={(v) => upd({ income: Math.max(0, v) })} suffix="AUD" step={1000} />
        {x.family && <NumberField label="Spouse's income for MLS purposes" value={x.partner} onChange={(v) => upd({ partner: Math.max(0, v) })} suffix="AUD" step={1000} />}
        {x.family && <NumberField label="Dependent children" value={x.kids} onChange={(v) => upd({ kids: Math.max(0, Math.round(v)) })} step={1} />}
        {!t.easy && <NumberField label="Reportable fringe benefits" value={x.rfb} onChange={(v) => upd({ rfb: Math.max(0, v) })} suffix="AUD" step={500} />}
        {!t.easy && <NumberField label="Days without private hospital cover" value={x.days} onChange={(v) => upd({ days: Math.min(365, Math.max(0, Math.round(v))) })} step={1} />}
        <LaborResult mode={t.mode} headline={r.tier === 0 ? `No Medicare levy surcharge for ${r.year}` : `Medicare levy surcharge for ${r.year}: about ${aud(r.surcharge)}`} sub={r.tier === 0 ? "Your income is in the base tier." : `Tier ${r.tier}, ${(r.rate * 100).toString()} %. Private hospital cover avoids it.`} items={r.items} dates={[]} datesTitle="" note={enNote("the ATO")} />
        <CompareBars title="Surcharge by income (no cover all year)" items={[100_000, 120_000, 140_000, 170_000, 200_000].map((n) => ({ label: `$${n / 1000}k`, value: auMedicareLevySurcharge({ year: x.year, family: false, mlsIncome: n }).surcharge, current: !x.family && Math.abs(n - x.income) < 10_000 }))} format={aud} />
      </div>
    </VizLangProvider>
  );
}

export function CaEiRegular() {
  const t = useTool("canada-ei-regular-benefits-calculator");
  const [x, setX] = useState({ rate: 6.5, annual: 55_000, best: 0, year: String(worldYear()) });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); t.ping(); };
  const r = caEiRegular({ regionalRate: x.rate, annualEarnings: x.annual, bestWeeksEarnings: t.easy || !x.best ? undefined : x.best, year: Number(x.year) });
  return (
    <VizLangProvider value={{ lang: "en", currency: "CAD" }}>
      <div className="space-y-4">
        {t.toggle}
        <ChoiceChips<string> legend="Claim year" value={x.year} options={[{ value: "2026", label: "2026" }, { value: "2027", label: "2027" }]} onChange={(v) => upd({ year: v })} />
        <NumberField label="Regional unemployment rate where you live (%)" value={x.rate} onChange={(v) => upd({ rate: Math.max(0, v) })} step={0.1} />
        <NumberField label="Insurable earnings over the last year" value={x.annual} onChange={(v) => upd({ annual: Math.max(0, v) })} suffix="CAD" step={1000} />
        {!t.easy && <NumberField label={`Total of your ${r.bestWeeks} best weeks (from Records of Employment)`} value={x.best} onChange={(v) => upd({ best: Math.max(0, v) })} suffix="CAD" step={500} />}
        <LaborResult mode={t.mode} headline={`EI regular benefits: about ${cad(r.weekly)} a week`} sub={`Before tax. ${r.year} maximum about ${cad(r.maxWeekly)} a week.`} items={r.items} dates={[]} datesTitle="" note={enNote("canada.ca")} />
        <CompareBars title="Weekly benefit by yearly earnings" items={[30_000, 45_000, 60_000, 75_000, 90_000].map((n) => ({ label: `$${n / 1000}k`, value: caEiRegular({ regionalRate: x.rate, annualEarnings: n, year: Number(x.year) }).weekly, current: Math.abs(n - x.annual) < 7_500 }))} format={cad} />
      </div>
    </VizLangProvider>
  );
}
