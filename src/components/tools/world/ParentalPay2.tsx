// Parental pay: France, Spain, Taiwan, Canada (EI), Australia (PLP), Singapore (GPML) (2026-12-23). Engine: lib/world-parental-pay-2-2026.ts
import { useState, type CSSProperties } from "react";
import { PARENTAL2_AS_OF, auParentalLeavePay, caEiParental, esBirthLeave, frMaternity, sgMaternity, twParental } from "../../../lib/world-parental-pay-2-2026";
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
/** Leave weeks as one bar: who pays which part. */
const Bar = ({ parts, label }: { parts: { weeks: number; text: string; tone: "a" | "b" }[]; label: string }) => {
  const total = parts.reduce((a, p) => a + p.weeks, 0) || 1;
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="mt-1 flex h-9 w-full overflow-hidden rounded-md" role="img" aria-label={parts.map((p) => `${p.text}: ${p.weeks}`).join(", ")}>
        {parts.filter((p) => p.weeks > 0).map((p, i) => (
          <div key={i} className={`flex w-(--w) items-center justify-center px-1 text-xs font-medium ${p.tone === "a" ? "bg-primary text-primary-foreground" : "bg-primary/25 text-foreground"}`} style={{ "--w": `${(p.weeks / total) * 100}%` } as CSSProperties}>
            <span className="truncate">{p.text} · {p.weeks}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
const Note = ({ text }: { text: string }) => <p className="text-xs leading-5 text-muted-foreground">{text} {PARENTAL2_AS_OF}</p>;

export function FrMaternity() {
  const [x, upd] = use("conge-maternite-indemnites-2026", { monthlyGross: 2500, situation: "1" as "1" | "3" | "twins" | "triplets" });
  const r = frMaternity(x);
  const e = (n: number) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Situation" value={x.situation} options={[{ value: "1", label: "1er ou 2e enfant" }, { value: "3", label: "3e enfant ou plus" }, { value: "twins", label: "Jumeaux" }, { value: "triplets", label: "Triplés ou plus" }]} onChange={(v) => upd({ situation: v })} />
      <NumberField label="Salaire mensuel brut (moyenne des 3 derniers mois)" value={x.monthlyGross} onChange={(v) => upd({ monthlyGross: v })} suffix="€" step={50} quick={[100, 500]} />
      <Bar label="Semaines de congé" parts={[{ weeks: r.prenatal, text: "Avant", tone: "b" }, { weeks: r.postnatal, text: "Après", tone: "a" }]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Indemnité journalière" value={e(r.daily)} />
        <Big label={`Total sur ${r.weeks} semaines`} value={e(r.total)} />
      </div>
      <Result title={`${r.weeks} semaines indemnisées par l'Assurance Maladie`} items={r.items} />
      <Note text="Information générale d'après code.travail.gouv.fr et service-public.gouv.fr, pas un conseil juridique. Ce que vous saisissez reste dans votre navigateur. Mise à jour :" />
    </div>
  );
}

export function EsBirthLeave() {
  const [x, upd] = use("permiso-nacimiento-20-semanas-calcular", { monthlyBase: 2000, single: "n", when: "new" });
  const r = esBirthLeave({ monthlyBase: x.monthlyBase, singleParent: x.single === "y", birthDate: x.when === "new" ? "2026-11-26" : "2026-11-25" });
  const e = (n: number) => `${n.toLocaleString("es-ES", { maximumFractionDigits: 0 })} €`;
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Fecha de nacimiento" value={x.when} options={[{ value: "new", label: "Desde el 26/11/2026" }, { value: "old", label: "Antes del 26/11/2026" }]} onChange={(v) => upd({ when: v })} />
      <ChoiceChips legend="Familia" value={x.single} options={[{ value: "n", label: "Dos progenitores" }, { value: "y", label: "Monoparental" }]} onChange={(v) => upd({ single: v })} />
      <NumberField label="Base de cotización del mes anterior" value={x.monthlyBase} onChange={(v) => upd({ monthlyBase: v })} suffix="€" step={50} quick={[100, 500]} />
      <Bar label="Semanas de permiso" parts={[{ weeks: r.firstYearWeeks, text: "Primer año", tone: "a" }, { weeks: r.until8Weeks, text: "Hasta los 8 años", tone: "b" }]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Por semana (aprox.)" value={e(r.weekly)} />
        <Big label={`Total ${r.weeks} semanas (aprox.)`} value={e(r.total)} />
      </div>
      <Result title={`${r.weeks} semanas al 100 %`} items={r.items} />
      <Note text="Información general basada en La Moncloa; no es asesoramiento. Lo que escribe se queda en su navegador. Actualizado:" />
    </div>
  );
}

export function TwParental() {
  const [x, upd] = use("taiwan-parental-leave-allowance-2026", { insuredMonthly: 45_800, months: 6, birth: "y" });
  const r = twParental({ insuredMonthly: x.insuredMonthly, months: x.months, birth: x.birth === "y" });
  const n = (v: number) => `${v.toLocaleString("zh-TW")} 元`;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="前 6 個月平均月投保薪資（元）" value={x.insuredMonthly} onChange={(v) => upd({ insuredMonthly: v })} step={100} />
        <NumberField label="育嬰留停月數（最多 6）" value={x.months} onChange={(v) => upd({ months: Math.min(6, v) })} step={1} />
      </div>
      <ChoiceChips legend="同時計算生育給付" value={x.birth} options={[{ value: "y", label: "是" }, { value: "n", label: "否" }]} onChange={(v) => upd({ birth: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="每月育嬰津貼（80%）" value={n(r.monthly)} />
        <Big label={`${r.months} 個月合計`} value={n(r.leaveTotal)} />
      </div>
      {x.birth === "y" && <Big label="生育給付＋補助（每胎）" value={n(r.birthTotal)} />}
      <Result title="育嬰留職停薪津貼" items={r.items} />
      <Note text="依勞動部公告的一般說明，不是法律意見。輸入內容只留在您的瀏覽器。更新：" />
    </div>
  );
}

export function CaEiParental() {
  const [x, upd] = use("canada-ei-maternity-parental-calculator", { weeklyEarnings: 1200, maternity: "y", plan: "standard" as "standard" | "extended", parentalWeeks: 35 });
  const r = caEiParental({ weeklyEarnings: x.weeklyEarnings, maternity: x.maternity === "y", plan: x.plan, parentalWeeks: x.parentalWeeks });
  const d = (v: number) => `$${v.toLocaleString("en-CA")}`;
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Parental option" value={x.plan} options={[{ value: "standard", label: "Standard (55%)" }, { value: "extended", label: "Extended (33%)" }]} onChange={(v) => upd({ plan: v, parentalWeeks: v === "extended" ? 61 : 35 })} />
      <ChoiceChips legend="Also claiming maternity (15 weeks)" value={x.maternity} options={[{ value: "y", label: "Yes" }, { value: "n", label: "No" }]} onChange={(v) => upd({ maternity: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Average weekly insurable earnings" value={x.weeklyEarnings} onChange={(v) => upd({ weeklyEarnings: v })} suffix="$" step={25} />
        <NumberField label="Parental weeks you take" value={x.parentalWeeks} onChange={(v) => upd({ parentalWeeks: v })} step={1} />
      </div>
      <Bar label="Weeks of benefits" parts={[{ weeks: x.maternity === "y" ? 15 : 0, text: "Maternity", tone: "a" }, { weeks: r.weeks, text: "Parental", tone: "b" }]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Parental, per week" value={d(r.parentalWeekly)} />
        <Big label="Total before tax" value={d(r.total)} />
      </div>
      <Result title="EI maternity and parental benefits" items={r.items} />
      <Note text="General information from canada.ca, not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function AuParentalLeavePay() {
  const [x, upd] = use("australia-parental-leave-pay-calculator", { days: 130 });
  const r = auParentalLeavePay({ days: x.days });
  return (
    <div className="space-y-4">
      <NumberField label="Days of Parental Leave Pay you claim (up to 130)" value={x.days} onChange={(v) => upd({ days: Math.min(130, v) })} step={5} />
      <Bar label="Days for the family" parts={[{ weeks: Math.min(110, r.days), text: "Either parent", tone: "a" }, { weeks: 20, text: "Reserved for partner", tone: "b" }]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Per day" value="$200.94" />
        <Big label="Total before tax" value={r.total === null ? "—" : `$${r.total.toLocaleString("en-AU")}`} />
      </div>
      <Result title="Parental Leave Pay (child born or adopted from 1 July 2026)" items={r.items} />
      <Note text="General information from Services Australia, not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function SgMaternity() {
  const [x, upd] = use("singapore-maternity-leave-pay-calculator", { monthlyGross: 5000, childOrder: "1", self: "n" });
  const third = x.childOrder === "3";
  const r = sgMaternity({ monthlyGross: x.monthlyGross, childOrder: third ? 3 : 1, selfEmployed: x.self === "y" });
  const d = (v: number) => `$${v.toLocaleString("en-SG")}`;
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Child" value={x.childOrder} options={[{ value: "1", label: "1st or 2nd" }, { value: "3", label: "3rd or later" }]} onChange={(v) => upd({ childOrder: v })} />
      <ChoiceChips legend="Work" value={x.self} options={[{ value: "n", label: "Employee" }, { value: "y", label: "Self-employed" }]} onChange={(v) => upd({ self: v })} />
      <NumberField label="Monthly gross pay" value={x.monthlyGross} onChange={(v) => upd({ monthlyGross: v })} suffix="$" step={100} />
      <Bar label="16 weeks: who pays" parts={third ? [{ weeks: 16, text: "Government", tone: "a" }] : [{ weeks: 8, text: x.self === "y" ? "Not reimbursed" : "Employer", tone: "b" }, { weeks: 8, text: "Government", tone: "a" }]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Government-paid part" value={d(r.governmentPaid)} />
        <Big label="Employer-paid part" value={d(r.employerPaid)} />
      </div>
      <Result title="Government-Paid Maternity Leave" items={r.items} />
      <Note text="General information from the Ministry of Social and Family Development, not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}
