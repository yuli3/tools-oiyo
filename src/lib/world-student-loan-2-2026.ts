// Student loans batch 2 (2026-12-25): China 国家助学贷款 (生源地信用助学贷款), Taiwan 就學貸款, Canada Student Loans.
// General information only: not financial advice.
// Sources: 财教〔2024〕188号 (2024-10-31, caps and LPR-70bp); 新华网 2026-07-21 (term, grace, subsidy); 深圳市教育局 2026 notice (min term);
// 教育部圓夢助學網 寬緩協助措施 (115年8月1日起); 臺灣銀行就學貸款問答 Q24 (1 semester = 1 year, annuity monthly);
// canada.ca interest-free Canada Student Loans from 2023-04-01; canada.ca Repayment Assistance Plan ($40,000, 10 % of household income).
// Not computed because not verified here: the current LPR (the user enters it), provincial loan portions in Canada and the exact RAP formula
// by family size, Taiwan 中低收入戶 extensions after 12 deferrals.

export const STUDENT_LOAN2_AS_OF = "2026-12-25";
export type Tone = "warn" | "info" | "good";
export type LItem = { tone: Tone; text: string; cite: string };

const money = (n: unknown) => Math.max(0, Number(n) || 0);
const r0 = (n: number) => Math.round(n);
/** Level monthly payment for principal p, annual rate r (decimal), n months. */
export function annuity(p: number, r: number, n: number) {
  if (n <= 0) return 0;
  if (r <= 0) return p / n;
  const i = r / 12;
  return (p * i) / (1 - Math.pow(1 + i, -n));
}

// ── China ───────────────────────────────────────────────────────────
export const CN_AID = { capUndergrad: 20_000, capGraduate: 25_000, lprMinus: 0.7, plusYears: 15, maxYears: 22, minYears: 6, graceYears: 5 } as const;
export function cnStudentAidLoan(x: { perYear: number; studyYears: number; lpr5y: number; graduate?: boolean }) {
  const cap = x.graduate ? CN_AID.capGraduate : CN_AID.capUndergrad;
  const perYear = Math.min(money(x.perYear), cap);
  const study = Math.max(1, Math.min(8, Math.round(Number(x.studyYears) || 4)));
  const principal = perYear * study;
  const ratePct = Math.max(0, (Number(x.lpr5y) || 0) - CN_AID.lprMinus);
  const termYears = Math.max(CN_AID.minYears, Math.min(CN_AID.maxYears, study + CN_AID.plusYears));
  const afterStudy = termYears - study;
  const grace = Math.min(CN_AID.graceYears, afterStudy);
  const amortYears = Math.max(0, afterStudy - grace);
  const yearlyInterest = r0(principal * ratePct / 100);
  const monthly = r0(annuity(principal, ratePct / 100, amortYears * 12));
  const totalInterest = r0(yearlyInterest * grace + monthly * amortYears * 12 - principal);
  const items: LItem[] = [
    { tone: "info", text: `每年最多 ${cap.toLocaleString("zh-CN")} 元（本专科 2 万、研究生 2.5 万），共借 ${principal.toLocaleString("zh-CN")} 元。利率 = 5年期LPR 减 0.7 个百分点 = ${ratePct.toFixed(2)}%。`, cite: "教育部等 关于调整完善国家助学贷款有关政策的通知" },
    { tone: "good", text: "在读期间的利息由财政全额补贴，学生不用付。", cite: "生源地信用助学贷款政策" },
    { tone: "info", text: `还款期限 = 学制 + 15 年，最长 22 年、最短 6 年：${termYears} 年。毕业后有 ${grace} 年还本宽限期，只付利息（每年约 ${yearlyInterest.toLocaleString("zh-CN")} 元），之后 ${amortYears} 年按月等额还本付息约 ${monthly.toLocaleString("zh-CN")} 元。`, cite: "生源地信用助学贷款政策" },
    { tone: "warn", text: "LPR 每月公布，请输入签合同时的数值。实际还款方式（按月或按年）以经办银行合同为准，这里按月等额估算。", cite: "—" },
  ];
  return { asOf: STUDENT_LOAN2_AS_OF, principal, ratePct, termYears, graceYears: grace, amortYears, yearlyInterestInGrace: yearlyInterest, monthly, totalInterest: Math.max(0, totalInterest), items };
}

// ── Taiwan ──────────────────────────────────────────────────────────
export const TW_LOAN = { rate: 0.775, graceYears: 2, deferIncome: 50_000, perChild: 10_000, maxDeferrals: 12 } as const;
export function twStudentLoan(x: { total: number; semesters: number; monthlyIncome?: number; children?: number; rate?: number }) {
  const total = money(x.total);
  const semesters = Math.max(1, Math.min(24, Math.round(Number(x.semesters) || 8)));
  const months = semesters * 12;
  const rate = x.rate !== undefined && Number(x.rate) >= 0 ? Number(x.rate) : TW_LOAN.rate;
  const monthly = r0(annuity(total, rate / 100, months));
  const totalInterest = r0(monthly * months - total);
  const threshold = TW_LOAN.deferIncome + TW_LOAN.perChild * Math.max(0, Math.floor(Number(x.children) || 0));
  const income = x.monthlyIncome === undefined ? undefined : money(x.monthlyIncome);
  const canDefer = income !== undefined && income < threshold;
  const items: LItem[] = [
    { tone: "info", text: `貸款 ${semesters} 個學期，每學期分 1 年攤還，共 ${months} 期。利率 ${rate}%，依年金法每月約 ${monthly.toLocaleString("zh-TW")} 元，利息合計約 ${totalInterest.toLocaleString("zh-TW")} 元。`, cite: "臺灣銀行就學貸款問答 Q24" },
    { tone: "good", text: "115年8月1日起：在學期間免息；畢業（含服義務役、教育實習）後寬限期 2 年；還款利率由 1.775% 調降為 0.775%，差額由政府負擔。", cite: "教育部圓夢助學網 寬緩協助措施" },
    canDefer
      ? { tone: "good", text: `前一年度每月收入 ${(income ?? 0).toLocaleString("zh-TW")} 元未達 ${threshold.toLocaleString("zh-TW")} 元，可申請緩繳本金（每次 1 年、最多 12 次），緩繳期間利息由政府負擔。`, cite: "教育部圓夢助學網" }
      : { tone: "info", text: `緩繳本金門檻：前一年度每月收入未達 ${threshold.toLocaleString("zh-TW")} 元（5 萬元，每名子女加 1 萬元），或低收入、中低收入戶。也可申請最長 12 年只繳息。`, cite: "教育部圓夢助學網" },
    { tone: "warn", text: "實際期數與金額以承貸銀行通知為準。", cite: "—" },
  ];
  return { asOf: STUDENT_LOAN2_AS_OF, months, rate, monthly, totalInterest, deferThreshold: threshold, canDefer, items };
}

// ── Canada ──────────────────────────────────────────────────────────
export const CA_LOAN = { rapIncome: 40_000, rapCapShare: 0.10, nonRepaymentMonths: 6 } as const;
export function caStudentLoan(x: { federalBalance: number; householdIncome: number; repaymentYears?: number }) {
  const bal = money(x.federalBalance);
  const income = money(x.householdIncome);
  const years = Math.max(1, Math.min(15, Number(x.repaymentYears) || 10));
  const standard = r0(bal / (years * 12));
  const rapCap = income < CA_LOAN.rapIncome ? 0 : r0(income * CA_LOAN.rapCapShare / 12);
  const payment = Math.min(standard, rapCap);
  const items: LItem[] = [
    { tone: "good", text: "Canada Student Loans charge no interest since 1 April 2023, so the federal portion is repaid at face value.", cite: "canada.ca — interest-free loans for students" },
    { tone: "info", text: `No payments for the first ${CA_LOAN.nonRepaymentMonths} months after your studies end. Spread over ${years} years, the federal balance is about $${standard.toLocaleString("en-CA")} a month.`, cite: "NSLSC — First steps in repayment" },
    income < CA_LOAN.rapIncome
      ? { tone: "good", text: "Household income under $40,000: under the Repayment Assistance Plan you would not have to make payments (the threshold rises with family size).", cite: "canada.ca — The Repayment Assistance Plan" }
      : { tone: "info", text: `Under the Repayment Assistance Plan the affordable payment is capped at 10% of household income: at most $${rapCap.toLocaleString("en-CA")} a month. You apply every 6 months.`, cite: "canada.ca — The Repayment Assistance Plan" },
    { tone: "warn", text: "Provincial loan portions, interest accrued before April 2023 and the exact RAP formula by family size are not included.", cite: "—" },
  ];
  return { asOf: STUDENT_LOAN2_AS_OF, standard, rapCap, payment, items };
}

export const STUDENT_LOAN2_SOURCES = {
  cn: ["https://www.news.cn/politics/20260721/7e9c46cfccc040eda2da39e3c73df08c/c.html", "https://osa.sustech.edu.cn/uploads/files/2026/07/08155930_59750.pdf", "https://szeb.sz.gov.cn/attachment/1/1719/1719615/12821913.docx"],
  tw: ["https://www.edu.tw/helpdreams/cp.aspx?n=D862A99E08414877"],
  ca: ["https://www.canada.ca/en/employment-social-development/news/2023/03/government-of-canada-provides-interest-free-loans-for-students-effective-april1.html", "https://www.canada.ca/en/employment-social-development/news/2022/11/the-repayment-assistance-plan.html", "https://www.csnpe-nslsc.canada.ca/en/first-steps-in-repayment"],
} as const;
