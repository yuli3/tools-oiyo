// Withholding on payments to non-residents: Korea, UK, mainland China, Singapore, Canada, Australia (2026-12-23).
// Engine: lib/world-withholding-2-2026.ts
import { useState, type CSSProperties } from "react";
import { WHT2_AS_OF, WHT2_RULES, withholding2, type Wht2Country, type Wht2Type } from "../../../lib/world-withholding-2-2026";
import RollNumber from "../../motion/RollNumber";
import { Items } from "../nts/Items";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

type Lang = "ko" | "en" | "zh";
const TYPES: Record<Lang, Record<Wht2Type, string>> = {
  ko: { interest: "이자", dividend: "배당", royalty: "사용료", services: "인적용역", salary: "근로소득", director: "임원 보수", rent: "임대료" },
  en: { interest: "Interest", dividend: "Dividends", royalty: "Royalties", services: "Service or management fees", salary: "Salary", director: "Director fees", rent: "Rent" },
  zh: { interest: "利息", dividend: "股息红利", royalty: "特许权使用费", services: "劳务", salary: "工资薪金", director: "董事费", rent: "租金" },
};
const T = {
  ko: { type: "무슨 돈인가요", amount: "지급액", tax: "떼는 세금", net: "받는 사람이 받는 돈", rate: "세율", none: "이 종류는 원문에 세율이 없어 계산하지 않아요.", bond: "국가·지방자치단체·내국법인이 발행한 채권 이자", note: "법률 일반 안내예요. 입력값은 브라우저에만 남아요. 기준일:", yes: "네", no: "아니요" },
  en: { type: "What is the payment?", amount: "Gross payment", tax: "Tax to withhold", net: "Paid to the non-resident", rate: "Rate", none: "No rate for this payment on the page read, so it is not calculated.", bond: "", note: "General information, not tax advice. What you type stays in your browser. Updated:", yes: "Yes", no: "No" },
  zh: { type: "支付的是什么", amount: "支付金额", tax: "扣缴税额", net: "对方实收", rate: "税率", none: "此类支付不在本工具计算范围内。", bond: "", note: "一般性说明，不构成税务意见。输入只保存在浏览器中。更新：", yes: "是", no: "否" },
};
const LOC: Record<Wht2Country, string> = { KR: "ko-KR", UK: "en-GB", CN: "zh-CN", SG: "en-SG", CA: "en-CA", AU: "en-AU" };
const SYM: Record<Wht2Country, [string, string]> = { KR: ["", "원"], UK: ["£", ""], CN: ["¥", ""], SG: ["S$", ""], CA: ["$", ""], AU: ["A$", ""] };
const fmt = (c: Wht2Country, v: number) => `${SYM[c][0]}${v.toLocaleString(LOC[c], { maximumFractionDigits: 2 })}${SYM[c][1]}`;
const QUICK: Record<Wht2Country, number[]> = { KR: [1_000_000, 10_000_000, 100_000_000], UK: [1_000, 10_000, 100_000], CN: [10_000, 100_000, 1_000_000], SG: [1_000, 10_000, 100_000], CA: [1_000, 10_000, 100_000], AU: [1_000, 10_000, 100_000] };

function Wht({ c, lang, slug }: { c: Wht2Country; lang: Lang; slug: string }) {
  const t = T[lang];
  const types = (Object.keys(WHT2_RULES[c]) as Wht2Type[]).filter((k) => WHT2_RULES[c][k].rate != null);
  const [x, setX] = useState({ type: types[0], amount: QUICK[c][1], bond: "n", enterprise: "y" });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: slug }, true); };
  const r = withholding2({ country: c, type: x.type, amount: x.amount, krGovBond: x.bond === "y", enterprise: x.enterprise === "y" });
  const share = r.tax != null && r.amount ? (r.tax / r.amount) * 100 : 0;
  return (
    <div className="space-y-4">
      <ChoiceChips legend={t.type} value={x.type} options={types.map((k) => ({ value: k, label: TYPES[lang][k] }))} onChange={(v) => upd({ type: v })} />
      {c === "KR" && x.type === "interest" && <ChoiceChips legend={t.bond} value={x.bond} options={[{ value: "n", label: t.no }, { value: "y", label: t.yes }]} onChange={(v) => upd({ bond: v })} />}
      {c === "CN" && <ChoiceChips legend="收款方是企业吗" value={x.enterprise} options={[{ value: "y", label: "企业" }, { value: "n", label: "个人" }]} onChange={(v) => upd({ enterprise: v })} />}
      <NumberField label={t.amount} value={x.amount} onChange={(v) => upd({ amount: v })} suffix={SYM[c][0] || SYM[c][1]} step={QUICK[c][0]} quick={QUICK[c]} />
      <div className="border-t-2 border-primary bg-muted/50 px-4 py-4" aria-live="polite">
        {r.tax == null ? <p className="text-base font-semibold text-foreground">{t.none}</p> : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <div><p className="text-sm text-muted-foreground">{t.tax}</p><p className="tabular-nums text-2xl font-bold text-foreground"><RollNumber value={fmt(c, r.tax)} /></p></div>
              <div><p className="text-sm text-muted-foreground">{t.net}</p><p className="tabular-nums text-2xl font-bold text-foreground">{fmt(c, r.net ?? 0)}</p></div>
              <div><p className="text-sm text-muted-foreground">{t.rate}</p><p className="tabular-nums text-2xl font-bold text-foreground">{r.rate}%</p></div>
            </div>
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-primary/20" role="img" aria-label={`${t.tax} ${r.rate}%`}>
              <div className="w-(--w) bg-primary" style={{ "--w": `${share}%` } as CSSProperties} />
            </div>
          </>
        )}
      </div>
      <Items items={r.items} />
      <p className="text-xs leading-5 text-muted-foreground">{t.note} {WHT2_AS_OF}</p>
    </div>
  );
}

export const KrWithholding = () => <Wht c="KR" lang="ko" slug="nonresident-withholding-tax-calculator" />;
export const UkWithholding = () => <Wht c="UK" lang="en" slug="uk-non-resident-withholding-tax-calculator" />;
export const CnWithholding = () => <Wht c="CN" lang="zh" slug="china-non-resident-enterprise-withholding-tax" />;
export const SgWithholding = () => <Wht c="SG" lang="en" slug="singapore-non-resident-withholding-tax-calculator" />;
export const CaWithholding = () => <Wht c="CA" lang="en" slug="canada-part-xiii-non-resident-tax-calculator" />;
export const AuWithholding = () => <Wht c="AU" lang="en" slug="australia-non-resident-withholding-tax-calculator" />;
