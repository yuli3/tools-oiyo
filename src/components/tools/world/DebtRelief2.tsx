// Wage garnishment and debt relief: Japan, US, UK, France, Singapore, Canada, Australia, mainland China (2026-12-23).
// Engine: lib/world-debt-relief-2-2026.ts
import { useState, type CSSProperties } from "react";
import { DEBT2_AS_OF, auDebtRelief, caDebtRelief, cnLoanInterestCap, frGarnishment, jpGarnishment, sgDebtRelief, ukDebtReliefOrder, usGarnishment, type JpPeriod, type UsPeriod } from "../../../lib/world-debt-relief-2-2026";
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
const Note = ({ text }: { text: string }) => <p className="text-xs leading-5 text-muted-foreground">{text} {DEBT2_AS_OF}</p>;
const YN = (yes: string, no: string) => [{ value: "y", label: yes }, { value: "n", label: no }];
/** Pay split into "can be taken" and "you keep", as one bar with two big numbers. */
const Split = ({ take, keep, total, t }: { take: string; keep: string; total: number; t: { take: string; keep: string }; }) => (
  <div className="border-t-2 border-primary bg-muted/50 px-4 py-4" aria-live="polite">
    <div className="grid gap-3 sm:grid-cols-2">
      <div><p className="text-sm text-muted-foreground">{t.take}</p><p className="tabular-nums text-2xl font-bold text-foreground"><RollNumber value={take} /></p></div>
      <div><p className="text-sm text-muted-foreground">{t.keep}</p><p className="tabular-nums text-2xl font-bold text-foreground">{keep}</p></div>
    </div>
    <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-success/30" role="img" aria-label={`${t.take} ${take}, ${t.keep} ${keep}`}>
      <div className="w-(--w) bg-destructive" style={{ "--w": `${Math.min(100, total * 100)}%` } as CSSProperties} />
    </div>
  </div>
);
/** Yes/no checklist with one verdict line on top. */
const Checks = ({ ok, checks, t }: { ok: boolean; checks: { key: string; ok: boolean; text: string }[]; t: { ok: string; no: string } }) => (
  <div className={`border-t-2 px-4 py-4 ${ok ? "border-primary" : "border-destructive"} bg-muted/50`} aria-live="polite">
    <p className="text-2xl font-bold text-foreground">{ok ? t.ok : t.no}</p>
    <ul className="mt-2 space-y-1 text-sm">
      {checks.map((c) => (
        <li key={c.key} className="flex gap-2"><span aria-hidden="true" className={c.ok ? "text-success" : "text-destructive"}>{c.ok ? "✓" : "✕"}</span><span className={c.ok ? "text-muted-foreground" : "font-medium text-foreground"}>{c.text}</span></li>
      ))}
    </ul>
  </div>
);
const EN_NOTE = "General information, not legal or financial advice. What you type stays in your browser. Updated:";

export function JpGarnishment() {
  const [x, upd] = use("kyuryo-sashiosae-calculator", { net: 250_000, period: "monthly" as JpPeriod, support: "n" });
  const r = jpGarnishment({ net: x.net, period: x.period, support: x.support === "y" });
  const yen = (v: number) => `${v.toLocaleString("ja-JP")}円`;
  return (
    <div className="space-y-4">
      <ChoiceChips legend="支払いの種類" value={x.period} options={[{ value: "monthly", label: "月給" }, { value: "semimonthly", label: "半月ごと" }, { value: "tenday", label: "10日ごと" }, { value: "daily", label: "日払い" }, { value: "bonus", label: "賞与" }, { value: "retirement", label: "退職手当" }]} onChange={(v) => upd({ period: v })} />
      <NumberField label="手取り額（税・社会保険料を引いた額）" value={x.net} onChange={(v) => upd({ net: v })} suffix="円" step={10_000} quick={[200_000, 300_000, 500_000]} />
      <ChoiceChips legend="養育費・婚姻費用の差押えですか" value={x.support} options={YN("はい", "いいえ")} onChange={(v) => upd({ support: v })} />
      <Split take={yen(r.seizable)} keep={yen(r.protected)} total={r.net ? r.seizable / r.net : 0} t={{ take: "差し押さえられる額", keep: "手元に残る額" }} />
      <Items items={r.items} />
      <Note text="一般的な法律情報で、法律相談ではありません。入力はブラウザにだけ残ります。更新：" />
    </div>
  );
}

export function UsGarnishment() {
  const [x, upd] = use("us-wage-garnishment-limit-calculator", { d: 800, period: "weekly" as UsPeriod, support: "none" as "none" | "with_family" | "no_family", arrears: "n" });
  const r = usGarnishment({ disposable: x.d, period: x.period, support: x.support, arrears12w: x.arrears === "y" });
  const usd = (v: number) => `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Pay period" value={x.period} options={[{ value: "weekly", label: "Weekly" }, { value: "biweekly", label: "Every 2 weeks" }, { value: "semimonthly", label: "Twice a month" }, { value: "monthly", label: "Monthly" }]} onChange={(v) => upd({ period: v })} />
      <NumberField label="Disposable earnings (after required deductions)" value={x.d} onChange={(v) => upd({ d: v })} suffix="$" step={50} quick={[400, 800, 1_500]} />
      <ChoiceChips legend="What is the garnishment for?" value={x.support} options={[{ value: "none", label: "Ordinary debt" }, { value: "with_family", label: "Support, I support another family" }, { value: "no_family", label: "Support, no other family" }]} onChange={(v) => upd({ support: v })} />
      {x.support !== "none" && <ChoiceChips legend="Are arrears more than 12 weeks old?" value={x.arrears} options={YN("Yes", "No")} onChange={(v) => upd({ arrears: v })} />}
      <Split take={usd(r.maxGarnish)} keep={usd(r.keep)} total={r.disposable ? r.maxGarnish / r.disposable : 0} t={{ take: "Most that can be garnished", keep: "You keep at least" }} />
      <Items items={r.items} />
      <Note text={EN_NOTE} />
    </div>
  );
}

export function UkDebtReliefOrder() {
  const [x, upd] = use("uk-debt-relief-order-eligibility-check", { debts: 15_000, spare: 40, assets: 500, vehicle: 0, lived: "y" });
  const r = ukDebtReliefOrder({ debts: x.debts, spareIncome: x.spare, assets: x.assets, vehicle: x.vehicle, livedEW3y: x.lived === "y" });
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Total debts" value={x.debts} onChange={(v) => upd({ debts: v })} suffix="£" step={1_000} quick={[10_000, 30_000, 50_000]} />
        <NumberField label="Spare income a month" value={x.spare} onChange={(v) => upd({ spare: v })} suffix="£" step={10} quick={[0, 50, 100]} />
        <NumberField label="Value of your assets" value={x.assets} onChange={(v) => upd({ assets: v })} suffix="£" step={100} quick={[0, 1_000, 3_000]} />
        <NumberField label="Value of your vehicle" value={x.vehicle} onChange={(v) => upd({ vehicle: v })} suffix="£" step={500} quick={[0, 2_000, 5_000]} />
      </div>
      <ChoiceChips legend="Lived, stayed or worked in England or Wales in the last 3 years?" value={x.lived} options={YN("Yes", "No")} onChange={(v) => upd({ lived: v })} />
      <Checks ok={r.eligible} checks={r.checks} t={{ ok: "You may qualify for a DRO", no: "A DRO is not available" }} />
      <Items items={r.items} />
      <Note text={EN_NOTE} />
    </div>
  );
}

export function FrGarnishment() {
  const [x, upd] = use("saisie-sur-salaire-bareme-2026", { net: 1_800, dep: 0, alim: "n" });
  const r = frGarnishment({ monthlyNet: x.net, dependants: x.dep, alimony: x.alim === "y" });
  const eur = (v: number) => `${v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  return (
    <div className="space-y-4">
      <NumberField label="Salaire net mensuel" value={x.net} onChange={(v) => upd({ net: v })} suffix="€" step={50} quick={[1_400, 1_800, 2_500]} />
      <NumberField label="Personnes à charge" value={x.dep} onChange={(v) => upd({ dep: v })} />
      <ChoiceChips legend="Saisie pour une pension alimentaire ?" value={x.alim} options={YN("Oui", "Non")} onChange={(v) => upd({ alim: v })} />
      <Split take={eur(r.seizable)} keep={eur(r.keep)} total={r.net ? r.seizable / r.net : 0} t={{ take: "Part saisissable par mois", keep: "Vous gardez" }} />
      {r.bands.length > 0 && (
        <table className="w-full text-sm">
          <thead><tr className="text-left text-muted-foreground"><th className="py-1 font-medium">Tranche jusqu'à</th><th className="py-1 font-medium">Fraction</th><th className="py-1 text-right font-medium">Saisi</th></tr></thead>
          <tbody>
            {r.bands.map((b, i) => (
              <tr key={i} className="border-t border-border"><td className="py-1 tabular-nums">{b.upTo == null ? "au-delà" : eur(b.upTo)}</td><td className="py-1">{b.rate === 1 ? "totalité" : b.rate > 0.5 ? "2/3" : `1/${Math.round(1 / b.rate)}`}</td><td className="py-1 text-right tabular-nums">{eur(b.amount)}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      <Items items={r.items} />
      <Note text="Information générale, pas un conseil juridique. Vos données restent dans votre navigateur. Mise à jour :" />
    </div>
  );
}

export function SgDebtRelief() {
  const [x, upd] = use("singapore-debt-repayment-scheme-eligibility", { debts: 60_000, employed: "y", history: "n", court: "n", biz: "n" });
  const r = sgDebtRelief({ liabilities: x.debts, employed: x.employed === "y", bankruptOrDrsIn5y: x.history === "y", courtArrangementIn5y: x.court === "y", soleProprietorOrPartner: x.biz === "y" });
  return (
    <div className="space-y-4">
      <NumberField label="Total liabilities" value={x.debts} onChange={(v) => upd({ debts: v })} suffix="S$" step={5_000} quick={[20_000, 80_000, 150_000]} />
      <ChoiceChips legend="Employed with regular income?" value={x.employed} options={YN("Yes", "No")} onChange={(v) => upd({ employed: v })} />
      <ChoiceChips legend="Bankrupt or under the DRS in the last 5 years?" value={x.history} options={YN("Yes", "No")} onChange={(v) => upd({ history: v })} />
      <ChoiceChips legend="Court-based debt arrangement in the last 5 years?" value={x.court} options={YN("Yes", "No")} onChange={(v) => upd({ court: v })} />
      <ChoiceChips legend="Sole proprietor or partner?" value={x.biz} options={YN("Yes", "No")} onChange={(v) => upd({ biz: v })} />
      <Checks ok={r.eligible} checks={r.checks} t={{ ok: "You may be suitable for the DRS", no: "DRS conditions not met" }} />
      <Items items={r.items} />
      <Note text={EN_NOTE} />
    </div>
  );
}

export function CaDebtRelief() {
  const [x, upd] = use("canada-consumer-proposal-eligibility-check", { debts: 60_000 });
  const r = caDebtRelief({ debtsExcludingHomeMortgage: x.debts });
  return (
    <div className="space-y-4">
      <NumberField label="Total debts, not counting the mortgage on your home" value={x.debts} onChange={(v) => upd({ debts: v })} suffix="$" step={5_000} quick={[50_000, 150_000, 250_000]} />
      <Split take={`$${x.debts.toLocaleString("en-CA")}`} keep={`$${r.limit.toLocaleString("en-CA")}`} total={x.debts / r.limit} t={{ take: "Your debts", keep: "Consumer proposal limit" }} />
      <Items items={r.items} />
      <Note text={EN_NOTE} />
    </div>
  );
}

export function AuDebtRelief() {
  const [x, upd] = use("australia-debt-agreement-eligibility-check", { debts: 40_000, property: 10_000, income: 60_000, insolvent: "y", prev: "n" });
  const r = auDebtRelief({ unsecuredDebts: x.debts, divisibleProperty: x.property, afterTaxIncome: x.income, insolvent: x.insolvent === "y", previousIn10y: x.prev === "y" });
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Unsecured debts" value={x.debts} onChange={(v) => upd({ debts: v })} suffix="A$" step={5_000} quick={[20_000, 80_000, 150_000]} />
        <NumberField label="Divisible property" value={x.property} onChange={(v) => upd({ property: v })} suffix="A$" step={5_000} quick={[0, 50_000, 300_000]} />
        <NumberField label="After-tax income for the next 12 months" value={x.income} onChange={(v) => upd({ income: v })} suffix="A$" step={5_000} quick={[50_000, 80_000, 120_000]} />
      </div>
      <ChoiceChips legend="Unable to pay your debts when due?" value={x.insolvent} options={YN("Yes", "No")} onChange={(v) => upd({ insolvent: v })} />
      <ChoiceChips legend="Bankrupt or in a debt or personal insolvency agreement in the last 10 years?" value={x.prev} options={YN("Yes", "No")} onChange={(v) => upd({ prev: v })} />
      <Checks ok={r.eligible} checks={r.checks} t={{ ok: "You may propose a debt agreement", no: "A debt agreement is not available" }} />
      <Items items={r.items} />
      <Note text={EN_NOTE} />
    </div>
  );
}

export function CnLoanInterestCap() {
  const [x, upd] = use("china-private-loan-interest-cap-calculator", { principal: 100_000, rate: 15, lpr: 3, years: 1 });
  const r = cnLoanInterestCap({ principal: x.principal, agreedRatePct: x.rate, lprPct: x.lpr, years: x.years });
  const cny = (v: number) => `¥${v.toLocaleString("zh-CN")}`;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="借款本金" value={x.principal} onChange={(v) => upd({ principal: v })} suffix="元" step={10_000} quick={[50_000, 100_000, 500_000]} />
        <NumberField label="约定年利率" value={x.rate} onChange={(v) => upd({ rate: v })} suffix="%" step={0.5} quick={[6, 12, 24]} />
        <NumberField label="合同成立时一年期LPR" value={x.lpr} onChange={(v) => upd({ lpr: v })} suffix="%" step={0.05} />
        <NumberField label="借款年数" value={x.years} onChange={(v) => upd({ years: v })} suffix="年" quick={[1, 2, 3]} />
      </div>
      <Split take={`${r.capRatePct}%`} keep={cny(r.interestProtected)} total={r.capRatePct ? Math.min(1, x.rate / r.capRatePct) : 0} t={{ take: "法院支持的年利率上限（LPR×4）", keep: "可主张的利息" }} />
      <Items items={r.items} />
      <Note text="一般性法律说明，不构成法律意见。输入只保存在浏览器中。更新：" />
    </div>
  );
}
