// Student loans batch 2: China 国家助学贷款, Taiwan 就學貸款, Canada Student Loans. Logic: lib/world-student-loan-2-2026.ts
import { useState } from "react";
import { STUDENT_LOAN2_AS_OF, caStudentLoan, cnStudentAidLoan, twStudentLoan } from "../../../lib/world-student-loan-2-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell, { TW_VIZ_TEXT } from "../viz/CurveShell";
import { track } from "../viz/track";

type Country = "cn" | "tw" | "ca";
type YN = "y" | "n";
const TOOL: Record<Country, string> = { cn: "china-national-student-loan-repayment-calculator", tw: "taiwan-student-loan-repayment-calculator", ca: "canada-student-loan-repayment-calculator" };

export default function StudentLoan2({ country }: { country: Country }) {
  const [x, setX] = useState({ perYear: 20_000, study: 4, lpr: 3.5, grad: "n" as YN, total: 400_000, semesters: 8, income: 45_000, children: 0, bal: 24_000, hh: 55_000, years: 10 });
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
