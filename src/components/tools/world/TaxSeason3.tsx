// Filing-season depth: US EITC, US tips/overtime/senior deductions, UK dividend + CGT, JP 確定申告が必要か. Logic: lib/world-tax-season-3-2026.ts
import { useState } from "react";
import { TAX_SEASON_3_AS_OF, jpFilingRequired, ukDividendCgt, usEitc, usNewDeductions, type UkYear } from "../../../lib/world-tax-season-3-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import { VizLangProvider } from "../viz/i18n";
import { track } from "../viz/track";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";

const money = (cur: string, loc: string) => (n: number) => new Intl.NumberFormat(loc, { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(n);
const usd = money("USD", "en-US"), gbp = money("GBP", "en-GB"), jpy = (n: number) => `${Math.round(n).toLocaleString("ja-JP")}円`;
const check = (label: string, v: boolean, set: (x: boolean) => void) => (
  <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v} onChange={(e) => set(e.target.checked)} />{label}</label>
);
const enNote = (src: string) => `General information from ${src}, not tax advice. Checked ${TAX_SEASON_3_AS_OF}. Nothing you type leaves your browser.`;

function useTool(id: string) {
  const [mode, setMode] = useAdvisoryMode(id);
  const ping = () => track("tool_calculate", { tool_id: id }, true);
  return { mode, easy: mode === "easy", toggle: <ModeToggle mode={mode} onChange={setMode} />, ping };
}

export function UsEitc() {
  const t = useTool("us-earned-income-tax-credit-calculator-2026");
  const [x, setX] = useState({ children: 1, earned: 30_000, agi: 30_000, joint: false, inv: 0 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); t.ping(); };
  const r = usEitc({ children: x.children, earnedIncome: x.earned, agi: t.easy ? x.earned : x.agi, joint: x.joint, investmentIncome: t.easy ? 0 : x.inv });
  return (
    <VizLangProvider value={{ lang: "en", currency: "USD" }}>
      <div className="space-y-4">
        {t.toggle}
        <ChoiceChips<string> legend="Qualifying children" value={String(x.children)} options={[{ value: "0", label: "None" }, { value: "1", label: "1" }, { value: "2", label: "2" }, { value: "3", label: "3 or more" }]} onChange={(v) => upd({ children: Number(v) })} />
        <NumberField label="Earned income in 2026 (wages, self-employment)" value={x.earned} onChange={(v) => upd({ earned: Math.max(0, v), agi: t.easy ? Math.max(0, v) : x.agi })} suffix="USD" step={1000} />
        {check("Married filing jointly", x.joint, (v) => upd({ joint: v }))}
        {!t.easy && <NumberField label="Adjusted gross income (AGI)" value={x.agi} onChange={(v) => upd({ agi: Math.max(0, v) })} suffix="USD" step={1000} />}
        {!t.easy && <NumberField label="Investment income (interest, dividends, capital gains)" value={x.inv} onChange={(v) => upd({ inv: Math.max(0, v) })} suffix="USD" step={500} />}
        <LaborResult mode={t.mode} headline={`Earned Income Tax Credit for 2026: about ${usd(r.credit)}`} sub={`Maximum with ${r.children === 3 ? "3 or more" : r.children} children: ${usd(r.maxCredit)}. It reaches zero at ${usd(r.phaseoutEnd)}.`} items={r.items} dates={[]} datesTitle="" note={enNote("Rev. Proc. 2025-32 and 26 U.S.C. §32")} />
        <CompareBars title="Credit by earned income" items={[10_000, 20_000, 30_000, 40_000, 50_000].map((e) => ({ label: `$${e / 1000}k`, value: usEitc({ children: x.children, earnedIncome: e, joint: x.joint }).credit, current: Math.abs(e - x.earned) < 5_000 }))} format={usd} />
      </div>
    </VizLangProvider>
  );
}

export function UsNewDeductions() {
  const t = useTool("us-tips-overtime-senior-deduction-calculator");
  const [x, setX] = useState({ magi: 60_000, joint: false, tips: 8_000, ot: 0, seniors: 0 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); t.ping(); };
  const r = usNewDeductions({ magi: x.magi, joint: x.joint, tips: x.tips, overtimePremium: x.ot, seniors: x.seniors });
  return (
    <VizLangProvider value={{ lang: "en", currency: "USD" }}>
      <div className="space-y-4">
        {t.toggle}
        <NumberField label="Modified AGI for 2026" value={x.magi} onChange={(v) => upd({ magi: Math.max(0, v) })} suffix="USD" step={1000} />
        {check("Married filing jointly", x.joint, (v) => upd({ joint: v, seniors: v ? x.seniors : Math.min(1, x.seniors) }))}
        <NumberField label="Qualified tips received" value={x.tips} onChange={(v) => upd({ tips: Math.max(0, v) })} suffix="USD" step={500} />
        <NumberField label="Overtime premium (the extra half of time-and-a-half)" value={x.ot} onChange={(v) => upd({ ot: Math.max(0, v) })} suffix="USD" step={500} />
        <ChoiceChips<string> legend="People aged 65 or older at the end of 2026" value={String(x.seniors)} options={(x.joint ? ["0", "1", "2"] : ["0", "1"]).map((v) => ({ value: v, label: v }))} onChange={(v) => upd({ seniors: Number(v) })} />
        <LaborResult mode={t.mode} headline={`New deductions for 2026: ${usd(r.total)}`} sub="Subtracted from taxable income on Schedule 1-A, whether or not you itemize." items={r.items} dates={[]} datesTitle="" note={enNote("26 U.S.C. §224, §225 and §151(d)(5)(C)")} />
        <CompareBars title="Your deductions" items={[{ label: "Tips", value: r.tips }, { label: "Overtime", value: r.overtime }, { label: "Senior", value: r.senior }, { label: "Total", value: r.total, current: true }]} format={usd} />
      </div>
    </VizLangProvider>
  );
}

export function UkDividendCgt() {
  const t = useTool("uk-dividend-capital-gains-tax-calculator");
  const [x, setX] = useState({ year: "2025-26" as UkYear, other: 40_000, div: 6_000, gains: 0, ext: 0, last: 0 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); t.ping(); };
  const r = ukDividendCgt({ year: x.year, otherIncome: x.other, dividends: x.div, gains: x.gains, bandExtension: t.easy ? 0 : x.ext, lastYearTax: t.easy || !x.last ? undefined : x.last });
  return (
    <VizLangProvider value={{ lang: "en", currency: "GBP" }}>
      <div className="space-y-4">
        {t.toggle}
        <ChoiceChips<UkYear> legend="Tax year" value={x.year} options={[{ value: "2025-26", label: "2025-26 (return due 31 Jan 2027)" }, { value: "2026-27", label: "2026-27" }]} onChange={(v) => upd({ year: v })} />
        <NumberField label="Salary, pension and other income (before tax)" value={x.other} onChange={(v) => upd({ other: Math.max(0, v) })} suffix="GBP" step={1000} />
        <NumberField label="Dividends" value={x.div} onChange={(v) => upd({ div: Math.max(0, v) })} suffix="GBP" step={500} />
        <NumberField label="Capital gains (after losses)" value={x.gains} onChange={(v) => upd({ gains: Math.max(0, v) })} suffix="GBP" step={1000} />
        {!t.easy && <NumberField label="Gross pension contributions and Gift Aid (extend the basic band)" value={x.ext} onChange={(v) => upd({ ext: Math.max(0, v) })} suffix="GBP" step={500} />}
        {!t.easy && <NumberField label="Last year's Self Assessment bill (for payments on account)" value={x.last} onChange={(v) => upd({ last: Math.max(0, v) })} suffix="GBP" step={100} />}
        <LaborResult mode={t.mode} headline={`Dividend tax ${gbp(r.dividendTax)} + Capital Gains Tax ${gbp(r.cgt)}`} sub={`${x.year}: ${gbp(r.total)} in total on top of tax on your other income.`} items={r.items} dates={[]} datesTitle="" note={enNote("GOV.UK Budget 2025 rates and allowances")} />
        <CompareBars title="Dividend tax by amount of dividends" items={[2_000, 5_000, 10_000, 20_000].map((d) => ({ label: `£${d / 1000}k`, value: ukDividendCgt({ year: x.year, otherIncome: x.other, dividends: d }).dividendTax, current: d === x.div }))} format={gbp} />
      </div>
    </VizLangProvider>
  );
}

export function JpFilingRequired() {
  const t = useTool("kakutei-shinkoku-hitsuyo-hantei");
  const [x, setX] = useState({ salary: 5_000_000, employers: 1, other: 100_000, sub: 0, pension: 0, foreign: false, officer: false });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); t.ping(); };
  const r = jpFilingRequired({ salary: x.salary, employers: x.employers, otherIncome: x.other, unadjustedSalary: x.sub, pension: x.pension, foreignPension: x.foreign, familyCompanyOfficerPayments: x.officer });
  return (
    <VizLangProvider value={{ lang: "ja", currency: "JPY" }}>
      <div className="space-y-4">
        {t.toggle}
        <NumberField label="給与の年間収入（源泉徴収票の支払金額。年金だけなら0）" value={x.salary} onChange={(v) => upd({ salary: Math.max(0, v) })} suffix="円" step={100_000} />
        <ChoiceChips<string> legend="給与をもらった勤務先の数" value={String(x.employers)} options={[{ value: "0", label: "なし" }, { value: "1", label: "1か所" }, { value: "2", label: "2か所以上" }]} onChange={(v) => upd({ employers: Number(v) })} />
        {x.employers >= 2 && <NumberField label="年末調整されなかった給与（副業先の給与）" value={x.sub} onChange={(v) => upd({ sub: Math.max(0, v) })} suffix="円" step={10_000} />}
        <NumberField label="給与・退職以外の所得（副業・FX・不動産など。収入−経費）" value={x.other} onChange={(v) => upd({ other: Math.max(0, v) })} suffix="円" step={10_000} />
        <NumberField label="公的年金等の年間収入" value={x.pension} onChange={(v) => upd({ pension: Math.max(0, v) })} suffix="円" step={100_000} />
        {!t.easy && check("外国の制度の年金を受け取っている", x.foreign, (v) => upd({ foreign: v }))}
        {!t.easy && check("同族会社の役員で、会社から利子・賃貸料を受け取っている", x.officer, (v) => upd({ officer: v }))}
        <LaborResult mode={t.mode} headline={r.required ? "確定申告が必要です" : "所得税の確定申告は不要です"} sub={r.required ? `${r.reasons}つの条件に当てはまります。` : "還付を受けたいときは申告できます。"} items={r.items} dates={[]} datesTitle="" note={`国税庁タックスアンサー No.1900・No.1600に基づく一般的な情報です。${TAX_SEASON_3_AS_OF}確認。入力内容はブラウザの外に送られません。`} />
        <CompareBars title="副業所得と20万円の線" items={[{ label: "あなたの所得", value: x.other, current: true }, { label: "申告ライン", value: 200_000 }]} format={jpy} />
      </div>
    </VizLangProvider>
  );
}
