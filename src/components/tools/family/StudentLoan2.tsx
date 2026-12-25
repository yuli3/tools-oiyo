// Student loans batch 2: China 国家助学贷款, Taiwan 就學貸款, Canada Student Loans. Logic: lib/world-student-loan-2-2026.ts
import { useState } from "react";
import { STUDENT_LOAN2_AS_OF, caStudentLoan, cnStudentAidLoan, frStudentLoan, sgTuitionFeeLoan, twStudentLoan, type FrDeferral } from "../../../lib/world-student-loan-2-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell, { TW_VIZ_TEXT } from "../viz/CurveShell";
import { track } from "../viz/track";

type Country = "cn" | "tw" | "ca" | "fr" | "sg";
type YN = "y" | "n";
const TOOL: Record<Country, string> = { cn: "china-national-student-loan-repayment-calculator", tw: "taiwan-student-loan-repayment-calculator", ca: "canada-student-loan-repayment-calculator", fr: "pret-etudiant-garanti-etat-calcul", sg: "singapore-moe-tuition-fee-loan-calculator" };

export default function StudentLoan2({ country }: { country: Country }) {
  const [x, setX] = useState({ perYear: 20_000, study: 4, lpr: 3.5, grad: "n" as YN, total: 400_000, semesters: 8, income: 45_000, children: 0, bal: 24_000, hh: 55_000, years: 10, frAmount: 15_000, frRate: 3, frYears: 5, frDef: "total" as FrDeferral, frDefMonths: 36, sgFee: 8_250, sgStudy: 4, sgSora: 2.0, sgYears: 10 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL[country] }, true); };

  if (country === "cn") {
    const base = { studyYears: x.study, lpr5y: x.lpr, graduate: x.grad === "y" };
    const r = cnStudentAidLoan({ ...base, perYear: x.perYear });
    return (
      <CurveShell toolId={TOOL.cn} lang="zh" currency="CNY"
        curve={{ title: "每年借款与毕业后月供", caption: "宽限期结束后按月等额还本付息的估算。", xLabel: "每年借款", yLabel: "月供", min: 0, max: base.graduate ? 25_000 : 20_000, step: 500, current: x.perYear, f: (v) => cnStudentAidLoan({ ...base, perYear: v }).monthly, formatX: (n) => `${Math.round(n).toLocaleString("zh-CN")}元`, formatY: (n) => `${Math.round(n).toLocaleString("zh-CN")}元`, onPick: (v) => upd({ perYear: v }) }}
      >
        {(mode) => (
          <>
            <NumberField label="每年借款（元）" value={x.perYear} onChange={(v) => upd({ perYear: v })} step={500} />
            <NumberField label="学制（年）" value={x.study} onChange={(v) => upd({ study: v })} step={1} />
            <NumberField label="5年期LPR（%，签合同时公布值）" value={x.lpr} onChange={(v) => upd({ lpr: v })} step={0.05} />
            {mode === "expert" && <ChoiceChips<YN> legend="学历" value={x.grad} options={[{ value: "n", label: "本专科" }, { value: "y", label: "研究生" }]} onChange={(v) => upd({ grad: v })} />}
            <LaborResult mode={mode} headline={`共借 ${r.principal.toLocaleString("zh-CN")} 元 · 宽限期后月供约 ${r.monthly.toLocaleString("zh-CN")} 元`} items={r.items} dates={[]} datesTitle="" note={`依教育部等通知和生源地信用助学贷款政策整理的一般信息，不是金融建议。更新 ${STUDENT_LOAN2_AS_OF}。输入内容不会离开您的浏览器。`} />
          </>
        )}
      </CurveShell>
    );
  }

  if (country === "sg") {
    const base = { studyYears: x.sgStudy, sora3mPct: x.sgSora, years: x.sgYears };
    const r = sgTuitionFeeLoan({ ...base, yearlySubsidisedFee: x.sgFee });
    const sgd = (n: number) => `S$${Math.round(n).toLocaleString("en-SG")}`;
    return (
      <CurveShell toolId={TOOL.sg} lang="en" currency="SGD"
        curve={{ title: "Yearly subsidised fee and monthly repayment", caption: "Base loan 90% of fees, repaid after graduation.", xLabel: "Subsidised fee a year", yLabel: "Monthly repayment", min: 2_000, max: 40_000, step: 250, current: x.sgFee, f: (v) => sgTuitionFeeLoan({ ...base, yearlySubsidisedFee: v }).monthly, formatX: sgd, formatY: sgd, onPick: (v) => upd({ sgFee: v }) }}
      >
        {(mode) => (
          <>
            <NumberField label="Subsidised tuition fee a year (S$)" value={x.sgFee} onChange={(v) => upd({ sgFee: v })} step={250} />
            <NumberField label="Years of study" value={x.sgStudy} onChange={(v) => upd({ sgStudy: v })} step={1} />
            {mode === "expert" && (
              <>
                <NumberField label="3-month compounded SORA (%)" value={x.sgSora} onChange={(v) => upd({ sgSora: v })} step={0.05} />
                <NumberField label="Years to repay (max 10)" value={x.sgYears} onChange={(v) => upd({ sgYears: v })} step={1} />
              </>
            )}
            <LaborResult mode={mode} headline={`About ${sgd(r.monthly)} a month for ${r.years} years`} items={r.items} dates={[]} datesTitle="" note={`General information from MOE, not financial advice. Updated ${STUDENT_LOAN2_AS_OF}. Your input stays in your browser.`} />
          </>
        )}
      </CurveShell>
    );
  }

  if (country === "fr") {
    const base = { ratePct: x.frRate, years: x.frYears, deferral: x.frDef, deferralMonths: x.frDefMonths };
    const r = frStudentLoan({ ...base, amount: x.frAmount });
    const eur = (n: number) => `${Math.round(n).toLocaleString("fr-FR")} €`;
    return (
      <CurveShell toolId={TOOL.fr} lang="fr" currency="EUR"
        curve={{ title: "Montant emprunté et mensualité", caption: "Après la période de différé, au taux saisi.", xLabel: "Montant", yLabel: "Mensualité", min: 1_000, max: 20_000, step: 500, current: x.frAmount, f: (v) => frStudentLoan({ ...base, amount: v }).monthly, formatX: eur, formatY: eur, onPick: (v) => upd({ frAmount: v }) }}
      >
        {(mode) => (
          <>
            <NumberField label="Montant du prêt (€, 20 000 max.)" value={x.frAmount} onChange={(v) => upd({ frAmount: v })} step={500} />
            <NumberField label="Taux proposé par la banque (%)" value={x.frRate} onChange={(v) => upd({ frRate: v })} step={0.1} />
            <ChoiceChips<FrDeferral> legend="Différé" value={x.frDef} options={[{ value: "total", label: "Total" }, { value: "interest", label: "Partiel (intérêts)" }, { value: "none", label: "Aucun" }]} onChange={(v) => upd({ frDef: v })} />
            {mode === "expert" && (
              <>
                <NumberField label="Durée du différé (mois)" value={x.frDefMonths} onChange={(v) => upd({ frDefMonths: v })} step={1} />
                <NumberField label="Durée de remboursement (années)" value={x.frYears} onChange={(v) => upd({ frYears: v })} step={1} />
              </>
            )}
            <LaborResult mode={mode} headline={`Environ ${eur(r.monthly)} par mois pendant ${r.months} mois`} items={r.items} dates={[]} datesTitle="" note={`Information générale d'après service-public.gouv.fr, pas un conseil financier. Mis à jour le ${STUDENT_LOAN2_AS_OF}. Vos données restent dans votre navigateur.`} />
          </>
        )}
      </CurveShell>
    );
  }

  if (country === "tw") {
    const base = { semesters: x.semesters, monthlyIncome: x.income, children: x.children };
    const r = twStudentLoan({ ...base, total: x.total });
    return (
      <CurveShell toolId={TOOL.tw} lang="zh" currency="TWD" text={TW_VIZ_TEXT}
        curve={{ title: "貸款總額與每月還款", caption: "利率 0.775%，每學期分 1 年攤還。", xLabel: "貸款總額", yLabel: "每月還款", min: 0, max: 1_500_000, step: 10_000, current: x.total, f: (v) => twStudentLoan({ ...base, total: v }).monthly, formatX: (n) => `${Math.round(n / 10_000)}萬`, formatY: (n) => `${Math.round(n).toLocaleString("zh-TW")}元`, onPick: (v) => upd({ total: v }) }}
      >
        {(mode) => (
          <>
            <NumberField label="就學貸款總額（元）" value={x.total} onChange={(v) => upd({ total: v })} step={10_000} />
            <NumberField label="貸款學期數" value={x.semesters} onChange={(v) => upd({ semesters: v })} step={1} />
            {mode === "expert" && (
              <>
                <NumberField label="前一年度每月收入（元）" value={x.income} onChange={(v) => upd({ income: v })} step={1_000} />
                <NumberField label="未成年或就學中子女人數" value={x.children} onChange={(v) => upd({ children: v })} step={1} />
              </>
            )}
            <LaborResult mode={mode} headline={`每月約 ${r.monthly.toLocaleString("zh-TW")} 元，共 ${r.months} 期`} items={r.items} dates={[]} datesTitle="" note={`依教育部圓夢助學網與臺灣銀行就學貸款問答整理的一般資訊，非金融建議。更新 ${STUDENT_LOAN2_AS_OF}。輸入內容不會離開您的瀏覽器。`} />
          </>
        )}
      </CurveShell>
    );
  }

  const base = { federalBalance: x.bal, repaymentYears: x.years };
  const r = caStudentLoan({ ...base, householdIncome: x.hh });
  const usd = (n: number) => `$${Math.round(n).toLocaleString("en-CA")}`;
  return (
    <CurveShell toolId={TOOL.ca} lang="en" currency="CAD"
      curve={{ title: "Household income and monthly payment", caption: "Federal portion only, interest-free, with the Repayment Assistance Plan cap.", xLabel: "Household income a year", yLabel: "Monthly payment", min: 0, max: 150_000, step: 1_000, current: x.hh, f: (v) => caStudentLoan({ ...base, householdIncome: v }).payment, formatX: usd, formatY: usd, onPick: (v) => upd({ hh: v }), marks: [{ at: 40_000, label: "40k" }] }}
    >
      {(mode) => (
        <>
          <NumberField label="Canada Student Loan balance (federal portion, C$)" value={x.bal} onChange={(v) => upd({ bal: v })} step={1_000} />
          <NumberField label="Household income a year (C$)" value={x.hh} onChange={(v) => upd({ hh: v })} step={1_000} />
          {mode === "expert" && <NumberField label="Years to repay" value={x.years} onChange={(v) => upd({ years: v })} step={1} />}
          <LaborResult mode={mode} headline={`About ${usd(r.payment)} a month`} items={r.items} dates={[]} datesTitle="" note={`General information from canada.ca and the NSLSC, not financial advice. Updated ${STUDENT_LOAN2_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
