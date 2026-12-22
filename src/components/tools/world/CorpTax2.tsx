// Corporate income tax: Canada (federal), Australia, Singapore (YA 2026), Taiwan (2026-12-23). Engine: lib/world-corporate-tax-2-2026.ts
import { useState, type CSSProperties } from "react";
import { CIT2_AS_OF, auCompanyTax, caCorporateTax, sgCorporateTax, twProfitSeekingTax } from "../../../lib/world-corporate-tax-2-2026";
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
/** Income split into parts taxed differently. */
const Split = ({ label, parts }: { label: string; parts: { amount: number; text: string; strong: boolean }[] }) => {
  const total = parts.reduce((a, p) => a + p.amount, 0) || 1;
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="mt-1 flex h-9 w-full overflow-hidden rounded-md" role="img" aria-label={parts.map((p) => `${p.text}: ${p.amount}`).join(", ")}>
        {parts.filter((p) => p.amount > 0).map((p, i) => (
          <div key={i} className={`flex w-(--w) items-center justify-center px-1 text-xs font-medium ${p.strong ? "bg-primary text-primary-foreground" : "bg-primary/25 text-foreground"}`} style={{ "--w": `${(p.amount / total) * 100}%` } as CSSProperties}>
            <span className="truncate">{p.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
const Note = ({ text }: { text: string }) => <p className="text-xs leading-5 text-muted-foreground">{text} {CIT2_AS_OF}</p>;
const usd = (v: number, loc: string) => `$${v.toLocaleString(loc, { maximumFractionDigits: 0 })}`;

export function CaCorporateTax() {
  const [x, upd] = use("canada-corporate-tax-small-business-calculator", { taxableIncome: 600_000, ccpc: "y", taxableCapital: 0, aaii: 0 });
  const r = caCorporateTax({ taxableIncome: x.taxableIncome, ccpc: x.ccpc === "y", taxableCapital: x.taxableCapital, aaii: x.aaii });
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Corporation" value={x.ccpc} options={[{ value: "y", label: "Canadian-controlled private (CCPC)" }, { value: "n", label: "Other" }]} onChange={(v) => upd({ ccpc: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Taxable income (active business)" value={x.taxableIncome} onChange={(v) => upd({ taxableIncome: v })} suffix="$" step={10_000} />
        {x.ccpc === "y" && <NumberField label="Taxable capital employed in Canada" value={x.taxableCapital} onChange={(v) => upd({ taxableCapital: v })} suffix="$" step={500_000} />}
        {x.ccpc === "y" && <NumberField label="Adjusted aggregate investment income, prior year" value={x.aaii} onChange={(v) => upd({ aaii: v })} suffix="$" step={5_000} />}
      </div>
      <Split label="Income by federal rate" parts={[{ amount: r.smallBase, text: "9%", strong: false }, { amount: r.generalBase, text: "15%", strong: true }]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Federal corporate tax" value={usd(r.tax, "en-CA")} />
        <Big label="Effective federal rate" value={`${r.effectiveRate}%`} />
      </div>
      <Result title={`Small business limit: ${usd(r.smallBusinessLimit, "en-CA")}`} items={r.items} />
      <Note text="General information from canada.ca and the Income Tax Act, not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function AuCompanyTax() {
  const [x, upd] = use("australia-company-tax-rate-calculator", { taxableIncome: 200_000, turnover: 2_000_000, passivePct: 0 });
  const r = auCompanyTax(x);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Taxable income" value={x.taxableIncome} onChange={(v) => upd({ taxableIncome: v })} suffix="$" step={10_000} />
        <NumberField label="Aggregated turnover" value={x.turnover} onChange={(v) => upd({ turnover: v })} suffix="$" step={1_000_000} />
        <NumberField label="Base rate entity passive income (% of assessable income)" value={x.passivePct} onChange={(v) => upd({ passivePct: Math.min(100, v) })} suffix="%" step={5} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Company tax rate" value={`${r.rate}%`} />
        <Big label="Company tax" value={usd(r.tax, "en-AU")} />
      </div>
      <Result title={r.baseRateEntity ? "Base rate entity: 25%" : "Full company rate: 30%"} items={r.items} />
      <Note text="General information from the ATO, not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function SgCorporateTax() {
  const [x, upd] = use("singapore-corporate-tax-ya2026-calculator", { chargeableIncome: 300_000, startUp: "n", localEmployee: "y" });
  const r = sgCorporateTax({ chargeableIncome: x.chargeableIncome, startUp: x.startUp === "y", localEmployee: x.localEmployee === "y" });
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Exemption" value={x.startUp} options={[{ value: "n", label: "Partial tax exemption" }, { value: "y", label: "New start-up (first 3 YAs)" }]} onChange={(v) => upd({ startUp: v })} />
      <ChoiceChips legend="Employed at least one local employee in 2025" value={x.localEmployee} options={[{ value: "y", label: "Yes" }, { value: "n", label: "No" }]} onChange={(v) => upd({ localEmployee: v })} />
      <NumberField label="Chargeable income (normal, taxed at 17%)" value={x.chargeableIncome} onChange={(v) => upd({ chargeableIncome: v })} suffix="$" step={10_000} />
      <Split label="Chargeable income" parts={[{ amount: r.exempt, text: "Exempt", strong: false }, { amount: r.taxable, text: "Taxed at 17%", strong: true }]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Tax before rebate" value={usd(r.gross, "en-SG")} />
        <Big label="YA 2026 rebate and cash grant" value={usd(r.rebate, "en-SG")} />
      </div>
      <Result title={`Tax less benefit: about ${usd(r.net, "en-SG")}`} items={r.items} />
      <Note text="General information from IRAS, not advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function TwProfitSeekingTax() {
  const [x, upd] = use("taiwan-profit-seeking-enterprise-income-tax", { taxableIncome: 500_000 });
  const r = twProfitSeekingTax(x);
  return (
    <div className="space-y-4">
      <NumberField label="全年課稅所得額（元）" value={x.taxableIncome} onChange={(v) => upd({ taxableIncome: v })} step={10_000} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="應納營利事業所得稅" value={`${r.tax.toLocaleString("zh-TW")} 元`} />
        <Big label="有效稅率" value={`${r.effectiveRate}%`} />
      </div>
      <Result title="營利事業所得稅" items={r.items} />
      <Note text="依所得稅法第5條的一般說明，不是稅務意見。輸入內容只留在您的瀏覽器。更新：" />
    </div>
  );
}
