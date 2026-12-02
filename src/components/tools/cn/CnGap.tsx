// 年终奖计税比较、汇算清缴退补税估算、单位社保公积金成本（2026-12-02）。计算：lib/cn-gap-pack-2026.ts
import { useState } from "react";
import { CN_GAP_AS_OF, cnAnnualSettlement, cnBonusCompare, cnEmployerCost } from "../../../lib/cn-gap-pack-2026";
import { CN_TAX_NOTE } from "../../../lib/cn-tax-pack-2026";
import RollNumber from "../../motion/RollNumber";
import { Items } from "../nts/Items";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

const yuan = (n: number) => `${n.toLocaleString("zh-CN", { maximumFractionDigits: 2 })}元`;
const use = <T,>(id: string, init: T) => {
  const [x, setX] = useState(init);
  const upd = (p: Partial<T>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: id }, true); };
  return [x, upd] as const;
};
const Big = ({ label, value, good }: { label: string; value: string; good?: boolean }) => (
  <div className={`rounded-md border px-4 py-3 ${good ? "border-primary bg-card" : "border-border bg-background"}`}>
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
const Note = () => <p className="text-xs leading-5 text-muted-foreground">{CN_TAX_NOTE} 输入内容只保存在你的浏览器中。更新日期：{CN_GAP_AS_OF}。</p>;

export function CnBonus() {
  const [x, upd] = use("china-year-end-bonus-tax-comparison", { salary: 200_000, bonus: 50_000, deductions: 30_000 });
  const r = cnBonusCompare(x);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="全年工资薪金（不含年终奖）" value={x.salary} onChange={(v) => upd({ salary: v })} suffix="元" step={10_000} />
        <NumberField label="全年一次性奖金" value={x.bonus} onChange={(v) => upd({ bonus: v })} suffix="元" step={1_000} />
        <NumberField label="全年专项扣除和专项附加扣除等" value={x.deductions} onChange={(v) => upd({ deductions: v })} suffix="元" step={1_000} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="单独计税：全年税额" value={yuan(r.separate)} good={r.better === "separate"} />
        <Big label="并入综合所得：全年税额" value={yuan(r.merged)} good={r.better === "merged"} />
      </div>
      <Card title={r.better === "same" ? "两种方式税额相同" : `${r.better === "separate" ? "单独计税" : "并入综合所得"}更省，少缴${yuan(r.saving)}`} items={r.items} />
      <Note />
    </div>
  );
}

export function CnSettlement() {
  const [x, upd] = use("china-annual-tax-settlement-refund-estimator", { income: 180_000, special: 25_000, additional: 24_000, other: 0, donation: 0, relief: 0, prepaid: 6_000 });
  const r = cnAnnualSettlement(x);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="全年综合所得收入额" value={x.income} onChange={(v) => upd({ income: v })} suffix="元" step={10_000} />
        <NumberField label="已预缴税额" value={x.prepaid} onChange={(v) => upd({ prepaid: v })} suffix="元" step={100} />
        <NumberField label="“三险一金”等专项扣除" value={x.special} onChange={(v) => upd({ special: v })} suffix="元" step={1_000} />
        <NumberField label="专项附加扣除" value={x.additional} onChange={(v) => upd({ additional: v })} suffix="元" step={1_000} />
        <NumberField label="其他扣除" value={x.other} onChange={(v) => upd({ other: v })} suffix="元" step={1_000} />
        <NumberField label="公益慈善捐赠" value={x.donation} onChange={(v) => upd({ donation: v })} suffix="元" step={1_000} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label={r.status === "refund" ? "预计可退" : r.status === "owe" ? "预计需补" : "应退应补"} value={yuan(Math.abs(r.diff))} good={r.status === "refund"} />
        <Big label="全年应纳税额" value={yuan(r.due)} />
      </div>
      <Card title={r.status === "refund" ? "预缴多了，可以申请退税" : r.status === "owe" ? (r.exempt ? "需补税，但可免予办理" : "需要办理汇算并补税") : "无需办理汇算"} items={r.items} />
      <Note />
    </div>
  );
}

export function CnEmployerCost() {
  const [x, upd] = use("china-employer-social-insurance-housing-fund-cost", { wage: 10_000, base: 10_000, pension: 0, medical: 0, unemployment: 0, injury: 0, housing: 0 });
  const r = cnEmployerCost(x);
  const filled = x.pension + x.medical + x.unemployment + x.injury + x.housing > 0;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="月工资" value={x.wage} onChange={(v) => upd({ wage: v })} suffix="元" step={500} />
        <NumberField label="缴费基数" value={x.base} onChange={(v) => upd({ base: v })} suffix="元" step={500} />
        <NumberField label="养老保险（单位）" value={x.pension} onChange={(v) => upd({ pension: v })} suffix="%" step={0.5} />
        <NumberField label="医疗保险（单位，含生育）" value={x.medical} onChange={(v) => upd({ medical: v })} suffix="%" step={0.5} />
        <NumberField label="失业保险（单位）" value={x.unemployment} onChange={(v) => upd({ unemployment: v })} suffix="%" step={0.1} />
        <NumberField label="工伤保险（单位）" value={x.injury} onChange={(v) => upd({ injury: v })} suffix="%" step={0.1} />
        <NumberField label="住房公积金（单位）" value={x.housing} onChange={(v) => upd({ housing: v })} suffix="%" step={1} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Big label="单位每月总成本" value={yuan(r.cost)} />
        <Big label="单位缴纳部分" value={yuan(r.total)} />
        <Big label="相当于工资的" value={`${r.pct}%`} />
      </div>
      <Card title={filled ? `每年约${yuan(Math.round(r.cost * 12))}` : "请先填写当地的单位缴费比例"} items={r.items} />
      <Note />
    </div>
  );
}
