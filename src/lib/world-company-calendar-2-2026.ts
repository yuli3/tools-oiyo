// Company annual calendar, second batch (2026-12-25, 보강계획 묶음 C): CN, TW, SG, CA, AU.
// General information only: not tax or company-law advice, no filing. Weekend shifts only; public holidays are not applied.
// Sources read 2026-12-25:
//   CN 企业信息公示暂行条例（国务院令第654号）第8条（每年1月1日至6月30日报送上一年度年度报告）、第12条、第17条（经营异常名录）;
//      国家税务总局江苏省税务局 企业所得税汇算清缴基本须知（年度终了之日起5个月内; 中途终止经营 60日内）.
//   TW 公司法第二十二條之一資料申報及管理辦法 第6條（每年3月1日至3月31日年度申報; 變動後15日內）、第17條.
//   SG ACRA Deadline & requirements for annual returns（non-listed 7 months after FYE, listed 5 months; +1 month with share capital and an overseas branch register）.
//   CA Corporations Canada Annual return – Business corporations (within 60 days after the anniversary date, $12 online);
//      CRA 2025 tax deadlines for businesses (T2 within 6 months; balance 2 months, 3 months for CCPCs claiming the small business deduction).
//   AU ASIC Company annual review (fee usually due 2 months after the annual review date; update details within 28 days).
// Not computed because not verified here: SG IRAS ECI/Form C-S, SG AGM, TW 營利事業所得稅 dates, AU ATO company return dates, provincial filings in CA.
import { addDays, addMonths, nextWeekday, type CDate, type CItem, type Tone } from "./world-company-calendar-2026.ts";

export const CALENDAR2_AS_OF = "2026-12-25";
const ok = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const sort = (d: CDate[]) => d.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
const nextAfter = (d: CDate[], today?: string) => (ok(today) ? d.find((x) => x.date >= today!) ?? null : null);
const empty = (text: string) => ({ asOf: CALENDAR2_AS_OF, dates: [] as CDate[], next: null as CDate | null, items: [{ tone: "warn" as Tone, text, cite: "—" }] });
const year = (s: string) => Number(s.slice(0, 4));
/** The anniversary of `iso` in `y` (29 Feb becomes 28 Feb). */
const anniversaryIn = (iso: string, y: number) => {
  const m = Number(iso.slice(5, 7)), d = Number(iso.slice(8, 10));
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${y}-${String(m).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
};
/** The first anniversary of `iso` on or after `from` (and at least one year after `iso`). */
const nextAnniversary = (iso: string, from?: string) => {
  let y = year(iso) + 1;
  if (ok(from)) while (anniversaryIn(iso, y) < from!) y++;
  return anniversaryIn(iso, y);
};

// ── China ───────────────────────────────────────────────────────────
export function cnCompanyCalendar(x: { yearEnd?: string; registered?: string; closedOn?: string; today?: string }) {
  const fy = ok(x.yearEnd) ? x.yearEnd! : ok(x.today) ? `${year(x.today!) - 1}-12-31` : "";
  if (!fy) return empty("请输入纳税年度的终了日（一般为12月31日）。");
  const reportYear = year(fy) + 1;
  const dates: CDate[] = [
    { id: "annual-report", label: `企业年度报告（${year(fy)}年度）报送并公示的最后一天（${reportYear}年1月1日至6月30日）`, date: `${reportYear}-06-30`, cite: "企业信息公示暂行条例 第8条" },
  ];
  if (ok(x.closedOn)) dates.push({ id: "cit-close", label: "企业所得税汇算清缴（中途终止经营：实际终止之日起60日内）", date: nextWeekday(addDays(x.closedOn!, 60)), cite: "国家税务总局 企业所得税汇算清缴基本须知" });
  else dates.push({ id: "cit", label: "企业所得税年度汇算清缴（纳税年度终了之日起5个月内）", date: nextWeekday(addMonths(fy, 5)), cite: "国家税务总局 企业所得税汇算清缴基本须知" });
  sort(dates);
  const items: CItem[] = [
    { tone: "warn", text: "未在期限内公示年度报告的，由县级以上市场监管部门列入经营异常名录；满3年仍未履行的，列入严重违法企业名单，法定代表人3年内不得担任其他企业的法定代表人。", cite: "企业信息公示暂行条例 第17条" },
    { tone: "info", text: "年度报告内容有误的，应在每年6月30日前更正，更正前后的信息同时公示。", cite: "企业信息公示暂行条例 第12条" },
    { tone: "info", text: "期限遇周末顺延到周一；法定节假日的顺延没有反映，请以税务机关公布的申报日历为准。", cite: "—" },
  ];
  if (ok(x.registered) && year(x.registered!) > year(fy)) items.push({ tone: "info", text: "当年设立登记的企业，从次年起报送年度报告。", cite: "企业信息公示暂行条例 第8条" });
  return { asOf: CALENDAR2_AS_OF, dates, next: nextAfter(dates, x.today), items };
}

// ── Taiwan ──────────────────────────────────────────────────────────
export function twCompanyCalendar(x: { changedOn?: string; today?: string }) {
  if (!ok(x.today) && !ok(x.changedOn)) return empty("請輸入今天的日期。");
  const base = ok(x.today) ? x.today! : x.changedOn!;
  let y = year(base);
  if (base > `${y}-03-31`) y++;
  const dates: CDate[] = [
    { id: "annual", label: `公司法第22條之1 年度申報（${y}年3月1日至3月31日，申報截至前一年12月31日的資料）`, date: `${y}-03-31`, cite: "公司法第二十二條之一資料申報及管理辦法 第6條第4項" },
  ];
  if (ok(x.changedOn)) dates.push({ id: "change", label: "董事、監察人、經理人或持股10%以上股東等資料變動申報（變動後15日內）", date: addDays(x.changedOn!, 15), cite: "同辦法 第6條第3項" });
  sort(dates);
  const items: CItem[] = [
    { tone: "info", text: "同一年1月1日至3月31日間已辦過變動申報的，當年度的年度申報可以免辦。", cite: "同辦法 第6條第4項" },
    { tone: "warn", text: "未依規定申報或申報不實，依公司法第22條之1第4項處罰，並在資訊平臺上註記。", cite: "同辦法 第17條" },
    { tone: "info", text: "營利事業所得稅結算申報日期在這裡沒有計算。", cite: "—" },
  ];
  return { asOf: CALENDAR2_AS_OF, dates, next: nextAfter(dates, x.today), items };
}

// ── Singapore ───────────────────────────────────────────────────────
export function sgCompanyCalendar(x: { yearEnd?: string; listed?: boolean; overseasBranchRegister?: boolean; today?: string }) {
  if (!ok(x.yearEnd)) return empty("Enter the financial year end (FYE).");
  const months = (x.listed ? 5 : 7) + (x.overseasBranchRegister ? 1 : 0);
  const dates: CDate[] = [
    { id: "ar", label: `Annual return to ACRA (${x.listed ? "listed" : "non-listed"} company: ${months} months after FYE)`, date: addMonths(x.yearEnd!, months), cite: "ACRA deadline & requirements for annual returns" },
  ];
  const items: CItem[] = [
    { tone: "info", text: "The extra month applies to a company with a share capital that keeps a branch register outside Singapore.", cite: "ACRA" },
    { tone: "warn", text: "The FYE cannot be changed after the filing deadline has passed. Late filing leads to late lodgement penalties and enforcement action.", cite: "ACRA" },
    { tone: "info", text: "IRAS Estimated Chargeable Income and Form C-S/C dates are not computed here.", cite: "—" },
  ];
  return { asOf: CALENDAR2_AS_OF, dates, next: nextAfter(dates, x.today), items };
}

// ── Canada (federal) ────────────────────────────────────────────────
export function caCompanyCalendar(x: { yearEnd?: string; incorporated?: string; ccpcSmallBusiness?: boolean; today?: string }) {
  if (!ok(x.yearEnd) && !ok(x.incorporated)) return empty("Enter the tax year end, the incorporation date, or both.");
  const dates: CDate[] = [];
  if (ok(x.yearEnd)) {
    dates.push({ id: "t2", label: "T2 corporation income tax return (6 months after the tax year end)", date: nextWeekday(addMonths(x.yearEnd!, 6)), cite: "CRA tax deadlines for businesses" });
    dates.push({ id: "balance", label: `Balance of corporate tax owing (${x.ccpcSmallBusiness ? "3 months: CCPC claiming the small business deduction" : "2 months"})`, date: nextWeekday(addMonths(x.yearEnd!, x.ccpcSmallBusiness ? 3 : 2)), cite: "CRA tax deadlines for businesses" });
  }
  if (ok(x.incorporated)) {
    const ann = nextAnniversary(x.incorporated!, ok(x.today) ? addDays(x.today!, -60) : undefined);
    dates.push({ id: "annual-return", label: `Corporations Canada annual return (within 60 days after the ${ann} anniversary)`, date: addDays(ann, 60), cite: "Corporations Canada annual return" });
  }
  sort(dates);
  const items: CItem[] = [
    { tone: "info", text: "The annual return costs $12 online and is filed every year with the individuals with significant control information. Not filing can lead to the corporation being dissolved.", cite: "Corporations Canada" },
    { tone: "warn", text: "This covers federal (CBCA) corporations only. Provincial annual returns and provincial tax are not included. The 3-month balance date has conditions on the CRA balance-due-day page.", cite: "CRA" },
  ];
  return { asOf: CALENDAR2_AS_OF, dates, next: nextAfter(dates, x.today), items };
}

// ── Australia ───────────────────────────────────────────────────────
export function auCompanyCalendar(x: { registered?: string; reviewDate?: string; changedOn?: string; today?: string }) {
  if (!ok(x.reviewDate) && !ok(x.registered)) return empty("Enter the company's registration date or its annual review date.");
  const review = ok(x.reviewDate) ? x.reviewDate! : nextAnniversary(x.registered!, ok(x.today) ? addMonths(x.today!, -2) : undefined);
  const dates: CDate[] = [
    { id: "review", label: "Annual review date (annual statement issued around now)", date: review, cite: "ASIC company annual review" },
    { id: "fix", label: "Fix any wrong details on the annual statement (28 days after the review date)", date: addDays(review, 28), cite: "ASIC company annual review" },
    { id: "fee", label: "Pay the annual review fee (usually 2 months after the review date)", date: addMonths(review, 2), cite: "ASIC company annual review" },
  ];
  if (ok(x.changedOn)) dates.push({ id: "change", label: "Update ASIC about a change in company details (within 28 days)", date: addDays(x.changedOn!, 28), cite: "ASIC company annual review" });
  sort(dates);
  const items: CItem[] = [
    { tone: "info", text: "The annual review date is usually the anniversary of registration; the exact fee due date is printed on the annual statement.", cite: "ASIC" },
    { tone: "warn", text: "Late review fees apply after the due date. ATO company tax return dates are not computed here.", cite: "ASIC" },
  ];
  return { asOf: CALENDAR2_AS_OF, dates, next: nextAfter(dates, x.today), items };
}

export const CALENDAR2_SOURCES = {
  cn: "https://www.gov.cn/zhengce/2014-08/23/content_2739774.htm",
  tw: "https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=J0080057",
  sg: "https://www.acra.gov.sg/manage/companies/legal-requirements-common-offences/filing-annual-returns-companies/deadline-requirements/",
  ca: "https://ised-isde.canada.ca/site/corporations-canada/en/node/337",
  au: "https://www.asic.gov.au/for-business-and-companies/companies/company-annual-review",
} as const;
