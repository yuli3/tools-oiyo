// Minimum wage checks: France, Spain, China, Taiwan, Canada (federal), Australia (2026-12-23). Engine: lib/world-minimum-wage-2026.ts
import { useState } from "react";
import { CN_MIN_WAGE_PRESETS, MIN_WAGE_AS_OF, auNationalMinimumWage, caFederalMinimumWage, cnMinimumWage, esSmi, frSmic, twMinimumWage } from "../../../lib/world-minimum-wage-2026";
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
const today = () => new Date().toISOString().slice(0, 10);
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
const DateInput = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <label className="block text-sm font-medium text-foreground">
    {label}
    <input type="date" className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base" value={value} onChange={(e) => onChange((e.target as HTMLInputElement).value)} />
  </label>
);
const Note = ({ text }: { text: string }) => <p className="text-xs leading-5 text-muted-foreground">{text} {MIN_WAGE_AS_OF}</p>;
const eur = (n: number | null) => (n === null ? "—" : `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`);

export function FrSmic() {
  const [x, upd] = use("smic-2026-verifier-salaire-minimum", { date: today(), mayotte: "n", basis: "hourly" as "hourly" | "monthly", pay: 12, hoursPerWeek: 35 });
  const r = frSmic({ date: x.date, mayotte: x.mayotte === "y", hoursPerWeek: x.hoursPerWeek, ...(x.basis === "hourly" ? { hourly: x.pay } : { monthly: x.pay }) });
  return (
    <div className="space-y-4">
      <DateInput label="Date à vérifier" value={x.date} onChange={(v) => upd({ date: v })} />
      <ChoiceChips legend="Lieu" value={x.mayotte} options={[{ value: "n", label: "Métropole et DOM" }, { value: "y", label: "Mayotte" }]} onChange={(v) => upd({ mayotte: v })} />
      <ChoiceChips legend="Je saisis" value={x.basis} options={[{ value: "hourly", label: "Salaire horaire brut" }, { value: "monthly", label: "Salaire mensuel brut" }]} onChange={(v) => upd({ basis: v, pay: v === "hourly" ? 12 : 1800 })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label={x.basis === "hourly" ? "Salaire horaire brut" : "Salaire mensuel brut"} value={x.pay} onChange={(v) => upd({ pay: v })} suffix="€" step={x.basis === "hourly" ? 0.01 : 10} />
        <NumberField label="Heures par semaine" value={x.hoursPerWeek} onChange={(v) => upd({ hoursPerWeek: v })} suffix="h" step={0.5} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="SMIC horaire brut" value={eur(r.minHourly)} />
        <Big label={`Minimum mensuel brut (${x.hoursPerWeek} h)`} value={eur(r.minMonthly)} />
      </div>
      <Result title={r.below === null ? "SMIC applicable" : r.below ? `Il manque ${eur(r.shortfall)} de l'heure` : "Le SMIC est respecté"} items={r.items} />
      <Note text="Information générale d'après service-public.gouv.fr et info.gouv.fr, pas un conseil juridique. Ce que vous saisissez reste dans votre navigateur. Mise à jour :" />
    </div>
  );
}

export function EsSmi() {
  const [x, upd] = use("salario-minimo-2026-2027-comprobar", { year: "2026" as "2026" | "2027", annualGross: 17_000, jornadaPct: 100 });
  const r = esSmi({ year: Number(x.year), annualGross: x.annualGross, jornadaPct: x.jornadaPct });
  const n = (v: number) => `${v.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Año" value={x.year} options={[{ value: "2026", label: "2026" }, { value: "2027", label: "2027" }]} onChange={(v) => upd({ year: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Salario bruto anual (con pagas extra)" value={x.annualGross} onChange={(v) => upd({ annualGross: v })} suffix="€" step={100} quick={[500, 1_000]} />
        <NumberField label="Jornada (% de la completa)" value={x.jornadaPct} onChange={(v) => upd({ jornadaPct: Math.min(100, v) })} suffix="%" step={5} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="SMI en cómputo anual" value={n(r.minAnnual)} />
        <Big label="Al mes en 14 pagas (jornada completa)" value={n(r.minMonthly14)} />
      </div>
      <Result title={r.below ? `Faltan ${n(r.shortfall)} al año` : "Alcanza el salario mínimo"} items={r.items} />
      <Note text="Información general basada en el Real Decreto del SMI; no es asesoramiento laboral. Lo que escribe se queda en su navegador. Actualizado:" />
    </div>
  );
}

export function CnMinWage() {
  const [x, upd] = use("china-minimum-wage-check", { place: "beijing", fullTime: "y", standard: 2_540, wage: 3_000, overtimePay: 0, specialAllowances: 0, welfare: 0, monthsOwed: 1 });
  const pick = (id: string, ft = x.fullTime) => {
    const p = CN_MIN_WAGE_PRESETS.find((q) => q.id === id);
    return p ? (ft === "y" ? p.monthly : p.hourly ?? 0) : x.standard;
  };
  const r = cnMinimumWage({ fullTime: x.fullTime === "y", localStandard: x.standard, wage: x.wage, overtimePay: x.overtimePay, specialAllowances: x.specialAllowances, welfare: x.welfare, monthsOwed: x.monthsOwed });
  const unit = x.fullTime === "y" ? "元/月" : "元/小时";
  return (
    <div className="space-y-4">
      <ChoiceChips legend="用工形式" value={x.fullTime} options={[{ value: "y", label: "全日制（月标准）" }, { value: "n", label: "非全日制（小时标准）" }]} onChange={(v) => upd({ fullTime: v, standard: pick(x.place, v) })} />
      <ChoiceChips legend="当地标准（人社部，截至2026年10月1日）" value={x.place} options={[...CN_MIN_WAGE_PRESETS.map((p) => ({ value: p.id, label: p.name })), { value: "other", label: "其他地区（自己输入）" }]} onChange={(v) => upd({ place: v, standard: pick(v) })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label={`当地最低工资标准（${unit}）`} value={x.standard} onChange={(v) => upd({ standard: v, place: "other" })} step={x.fullTime === "y" ? 10 : 0.1} />
        <NumberField label={x.fullTime === "y" ? "当月应发工资（元）" : "小时工资（元）"} value={x.wage} onChange={(v) => upd({ wage: v })} step={x.fullTime === "y" ? 100 : 0.5} />
        <NumberField label="其中加班工资（元）" value={x.overtimePay} onChange={(v) => upd({ overtimePay: v })} step={50} />
        <NumberField label="其中夜班、高温等特殊津贴（元）" value={x.specialAllowances} onChange={(v) => upd({ specialAllowances: v })} step={50} />
        <NumberField label="其中法定福利待遇（元）" value={x.welfare} onChange={(v) => upd({ welfare: v })} step={50} />
        {x.fullTime === "y" && <NumberField label="差额持续月数" value={x.monthsOwed} onChange={(v) => upd({ monthsOwed: v })} step={1} />}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="剔除后计入的工资" value={`${r.counted.toLocaleString("zh-CN")} 元`} />
        <Big label="低于标准的差额" value={`${r.shortfall.toLocaleString("zh-CN")} 元`} />
      </div>
      <Result title={r.below === null ? "请输入当地标准" : r.below ? "低于当地最低工资标准" : "达到当地最低工资标准"} items={r.items} />
      <Note text="依据《最低工资规定》和人社部公布的各地标准的一般说明，不是法律意见。输入的内容只留在您的浏览器里。更新：" />
    </div>
  );
}

export function TwMinWage() {
  const [x, upd] = use("taiwan-minimum-wage-2027", { date: today(), basis: "monthly" as "monthly" | "hourly", pay: 30_000 });
  const r = twMinimumWage({ date: x.date, ...(x.basis === "monthly" ? { monthly: x.pay } : { hourly: x.pay }) });
  return (
    <div className="space-y-4">
      <DateInput label="要核對的日期" value={x.date} onChange={(v) => upd({ date: v })} />
      <ChoiceChips legend="計薪方式" value={x.basis} options={[{ value: "monthly", label: "月薪" }, { value: "hourly", label: "時薪" }]} onChange={(v) => upd({ basis: v, pay: v === "monthly" ? 30_000 : 200 })} />
      <NumberField label={x.basis === "monthly" ? "月薪（元）" : "時薪（元）"} value={x.pay} onChange={(v) => upd({ pay: v })} step={x.basis === "monthly" ? 100 : 1} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="適用最低工資" value={r.min === null ? "—" : `${r.min.toLocaleString("zh-TW")} 元`} />
        <Big label="差額" value={`${r.shortfall.toLocaleString("zh-TW")} 元`} />
      </div>
      <Result title={r.below === null ? "最低工資" : r.below ? "低於最低工資" : "已達最低工資"} items={r.items} />
      <Note text="依勞動部、行政院公告的一般說明，不是法律意見。輸入內容只留在您的瀏覽器。更新：" />
    </div>
  );
}

export function CaMinWage() {
  const [x, upd] = use("canada-federal-minimum-wage-check", { date: today(), hourly: 18, provincialRate: 0 });
  const r = caFederalMinimumWage({ date: x.date, hourly: x.hourly, provincialRate: x.provincialRate });
  const cad = (n: number | null) => (n === null ? "—" : `$${n.toFixed(2)}`);
  return (
    <div className="space-y-4">
      <DateInput label="Date to check" value={x.date} onChange={(v) => upd({ date: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Your hourly wage" value={x.hourly} onChange={(v) => upd({ hourly: v })} suffix="$" step={0.05} />
        <NumberField label="Province or territory rate (optional)" value={x.provincialRate} onChange={(v) => upd({ provincialRate: v })} suffix="$" step={0.05} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Minimum that applies" value={cad(r.min)} />
        <Big label="Short by, per hour" value={cad(r.shortfall)} />
      </div>
      <Result title={r.below === null ? "Federal minimum wage" : r.below ? "Below the minimum" : "Meets the minimum"} items={r.items} />
      <Note text="General information from canada.ca, not legal advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function AuMinWage() {
  const [x, upd] = use("australia-national-minimum-wage-check", { date: today(), casual: "n", hourly: 26 });
  const r = auNationalMinimumWage({ date: x.date, casual: x.casual === "y", hourly: x.hourly });
  const aud = (n: number | null) => (n === null ? "—" : `$${n.toFixed(2)}`);
  return (
    <div className="space-y-4">
      <DateInput label="Date to check" value={x.date} onChange={(v) => upd({ date: v })} />
      <ChoiceChips legend="Employment" value={x.casual} options={[{ value: "n", label: "Full-time or part-time" }, { value: "y", label: "Casual" }]} onChange={(v) => upd({ casual: v })} />
      <NumberField label="Your hourly rate" value={x.hourly} onChange={(v) => upd({ hourly: v })} suffix="$" step={0.05} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="National Minimum Wage" value={aud(r.min)} />
        <Big label="Short by, per hour" value={aud(r.shortfall)} />
      </div>
      <Result title={r.below === null ? "National Minimum Wage" : r.below ? "Below the minimum" : "Meets the minimum"} items={r.items} />
      <Note text="General information from the Fair Work Ombudsman, not legal advice. What you type stays in your browser. Updated:" />
    </div>
  );
}
