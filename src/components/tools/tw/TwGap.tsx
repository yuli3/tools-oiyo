// 二代健保補充保費、雇主勞健保與勞退成本、房地合一稅 2.0（2026-12-02）。計算：lib/tw-gap-pack-2026.ts
import { useState } from "react";
import { TW_GAP_AS_OF, twEmployerCost, twEmployerSupplement, twHouseLandTax, twSupplementPremium, type TwSuppKind } from "../../../lib/tw-gap-pack-2026";
import { TW_TAX_NOTE } from "../../../lib/tw-tax-pack-2026";
import RollNumber from "../../motion/RollNumber";
import { Items } from "../nts/Items";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

type YN = "y" | "n";
const YES_NO = [{ value: "n", label: "否" }, { value: "y", label: "是" }] as const;
const nt = (n: number) => `${Math.round(n).toLocaleString("zh-TW")} 元`;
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
const Note = () => <p className="text-xs leading-5 text-muted-foreground">{TW_TAX_NOTE} 輸入的內容只留在您的瀏覽器。更新日期：{TW_GAP_AS_OF}。</p>;

export function TwSupplement() {
  const [x, upd] = use("taiwan-nhi-supplementary-premium-calculator", { kind: "bonus" as TwSuppKind, amount: 200_000, insured: 45_800, bonusBefore: 0, totalSalary: 1_200_000, totalInsured: 1_000_000 });
  const r = twSupplementPremium(x);
  const e = twEmployerSupplement(x);
  return (
    <div className="space-y-4">
      <ChoiceChips<TwSuppKind> legend="所得類別" value={x.kind} options={[{ value: "bonus", label: "獎金" }, { value: "partTime", label: "兼職薪資" }, { value: "professional", label: "執行業務收入" }, { value: "dividend", label: "股利" }, { value: "interest", label: "利息" }, { value: "rent", label: "租金" }]} onChange={(v) => upd({ kind: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="本次給付金額" value={x.amount} onChange={(v) => upd({ amount: v })} suffix="元" step={1_000} />
        {x.kind === "bonus" && <NumberField label="當月投保金額" value={x.insured} onChange={(v) => upd({ insured: v })} suffix="元" step={1_000} />}
        {x.kind === "bonus" && <NumberField label="今年已領的獎金累計" value={x.bonusBefore} onChange={(v) => upd({ bonusBefore: v })} suffix="元" step={10_000} />}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="本次要扣的補充保險費" value={nt(r.premium)} />
        <Big label="計費金額" value={nt(r.base)} />
      </div>
      <Card title={r.premium > 0 ? `要扣 ${nt(r.premium)}` : "這次不用扣"} items={r.items} />
      <section className="space-y-3 rounded-md border border-border bg-card px-4 py-4 text-sm">
        <h3 className="font-semibold">雇主（投保單位）每月的補充保險費</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField label="當月支付薪資總額" value={x.totalSalary} onChange={(v) => upd({ totalSalary: v })} suffix="元" step={10_000} />
          <NumberField label="受僱者當月投保金額總額" value={x.totalInsured} onChange={(v) => upd({ totalInsured: v })} suffix="元" step={10_000} />
        </div>
        <p>（{nt(x.totalSalary)} − {nt(x.totalInsured)}）× 2.11% ＝ <span className="font-mono font-semibold">{nt(e.premium)}</span></p>
      </section>
      <Note />
    </div>
  );
}

export function TwEmployerCost() {
  const [x, upd] = use("taiwan-employer-labor-health-insurance-cost", { wage: 40_000, pensionRate: 6, injuryRate: 0 });
  const r = twEmployerCost(x);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="每月工資" value={x.wage} onChange={(v) => upd({ wage: v })} suffix="元" step={1_000} />
        <NumberField label="勞退提繳率" value={x.pensionRate} onChange={(v) => upd({ pensionRate: v })} suffix="%" step={1} />
        <NumberField label="職災保險費率（依行業別）" value={x.injuryRate} onChange={(v) => upd({ injuryRate: v })} suffix="%" step={0.01} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Big label="雇主每月總成本" value={nt(r.cost)} />
        <Big label="雇主負擔的部分" value={nt(r.total)} />
        <Big label="相當於工資的" value={`${r.pct}%`} />
      </div>
      <dl className="grid gap-x-4 gap-y-1 rounded-md border border-border bg-card px-4 py-3 text-sm sm:grid-cols-2">
        {([["勞保與就業保險", r.parts.labor], ["健保", r.parts.health], ["勞工退休金", r.parts.pension], ["職災保險", r.parts.injury]] as const).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-mono">{nt(v)}</dd></div>
        ))}
      </dl>
      <Card title={`一年大約 ${nt(r.cost * 12)}`} items={r.items} />
      <Note />
    </div>
  );
}

export function TwHouseLand() {
  const [x, upd] = use("taiwan-house-land-income-tax-2-calculator", { price: 20_000_000, cost: 15_000_000, expenses: 0, landIncrease: 300_000, years: 3, resident: "y" as YN, selfUse: "n" as YN, special20: "n" as YN });
  const r = twHouseLandTax({ ...x, resident: x.resident === "y", selfUse: x.selfUse === "y", special20: x.special20 === "y" });
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="成交價額" value={x.price} onChange={(v) => upd({ price: v })} suffix="元" step={100_000} />
        <NumberField label="取得成本" value={x.cost} onChange={(v) => upd({ cost: v })} suffix="元" step={100_000} />
        <NumberField label="可提出證明的費用（沒有就填 0）" value={x.expenses} onChange={(v) => upd({ expenses: v })} suffix="元" step={10_000} />
        <NumberField label="土地漲價總數額" value={x.landIncrease} onChange={(v) => upd({ landIncrease: v })} suffix="元" step={10_000} />
        <NumberField label="持有期間" value={x.years} onChange={(v) => upd({ years: v })} suffix="年" step={1} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <ChoiceChips<YN> legend="境內居住者？" value={x.resident} options={YES_NO} onChange={(v) => upd({ resident: v })} />
        <ChoiceChips<YN> legend="自住並設籍滿 6 年？" value={x.selfUse} options={YES_NO} onChange={(v) => upd({ selfUse: v })} />
        <ChoiceChips<YN> legend="調職、非自願離職等情形？" value={x.special20} options={YES_NO} onChange={(v) => upd({ special20: v })} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Big label="應納稅額" value={nt(r.tax)} />
        <Big label="課稅所得" value={nt(r.taxable)} />
        <Big label="稅率" value={`${Math.round(r.rate * 100)}%`} />
      </div>
      <Card title={r.tax > 0 ? `大約要繳 ${nt(r.tax)}` : "沒有應納稅額，但仍要申報"} items={r.items} />
      <Note />
    </div>
  );
}
