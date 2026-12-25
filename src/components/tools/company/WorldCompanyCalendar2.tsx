// Company annual calendar, second batch: CN 年度报告·汇算清缴, TW 公司法22-1 申報, SG ACRA annual return, CA T2 + annual return, AU ASIC annual review.
// Logic: lib/world-company-calendar-2-2026.ts
import { useState } from "react";
import { auCompanyCalendar, caCompanyCalendar, CALENDAR2_AS_OF, cnCompanyCalendar, sgCompanyCalendar, twCompanyCalendar } from "../../../lib/world-company-calendar-2-2026";
import LaborResult from "../labor/LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import DateField from "../payroll/DateField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";
import { calCurve } from "./CalCurve";

type Country = "cn" | "tw" | "sg" | "ca" | "au";
const TOOL: Record<Country, string> = {
  cn: "china-annual-report-cit-deadline-calendar",
  tw: "taiwan-company-act-22-1-filing-deadline",
  sg: "singapore-acra-annual-return-deadline",
  ca: "canada-corporation-t2-annual-return-deadlines",
  au: "australia-asic-annual-review-deadlines",
};
const ZH = (c: Country) => c === "cn" || c === "tw";
type YN = "y" | "n";

export default function WorldCompanyCalendar2({ country }: { country: Country }) {
  const [x, setX] = useState({ yearEnd: "2026-12-31", registered: "", changedOn: "", closedOn: "", listed: "n" as YN, branch: "n" as YN, ccpc: "y" as YN, today: "2026-12-25", day: 60 });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL[country] }, true); };
  const u = (s: string) => s || undefined;
  const r =
    country === "cn" ? cnCompanyCalendar({ yearEnd: x.yearEnd, registered: u(x.registered), closedOn: u(x.closedOn), today: x.today })
    : country === "tw" ? twCompanyCalendar({ changedOn: u(x.changedOn), today: x.today })
    : country === "sg" ? sgCompanyCalendar({ yearEnd: x.yearEnd, listed: x.listed === "y", overseasBranchRegister: x.branch === "y", today: x.today })
    : country === "ca" ? caCompanyCalendar({ yearEnd: u(x.yearEnd), incorporated: u(x.registered), ccpcSmallBusiness: x.ccpc === "y", today: x.today })
    : auCompanyCalendar({ registered: x.registered || "2020-03-01", changedOn: u(x.changedOn), today: x.today });
  const zh = ZH(country);
  const tw = country === "tw";
  const Z = (s: string, tr: string) => (tw ? tr : s);
  const origin = country === "tw" || country === "au" ? x.today : x.yearEnd;
  const yes = zh ? "是" : "Yes", no = zh ? "否" : "No";
  const yn = (legend: string, v: YN, k: "listed" | "branch" | "ccpc") => <ChoiceChips<YN> legend={legend} value={v} options={[{ value: "n", label: no }, { value: "y", label: yes }]} onChange={(val) => upd({ [k]: val } as Partial<typeof x>)} />;
  return (
    <CurveShell toolId={TOOL[country]} lang={zh ? "zh" : "en"} currency={{ cn: "CNY", tw: "TWD", sg: "SGD", ca: "CAD", au: "AUD" }[country]}
      curve={calCurve({ yearEnd: origin, dates: r.dates, title: zh ? Z("还剩几个期限", "還剩幾個期限") : "Deadlines still ahead", caption: zh ? Z("从起算日往后，还没到的申报期限有几个。", "從起算日往後，還沒到的申報期限有幾個。") : "How many filings are still to come, by days after the start date.", xLabel: zh ? Z("起算日后的天数", "起算日後的天數") : "Days after the start date", yLabel: zh ? Z("剩余期限", "剩餘期限") : "Deadlines left", day: (n) => (zh ? `${Math.round(n)}天` : `${Math.round(n)} days`), current: x.day, onPick: (v) => upd({ day: v }) })}
    >
      {(mode) => (
        <>
          {country === "sg" && yn("Listed company?", x.listed, "listed")}
          {country === "sg" && yn("Share capital with a branch register outside Singapore?", x.branch, "branch")}
          {country === "ca" && yn("CCPC claiming the small business deduction?", x.ccpc, "ccpc")}
          <div className="grid gap-3 sm:grid-cols-2">
            {(country === "cn" || country === "sg" || country === "ca") && <DateField label={zh ? "纳税年度终了日" : country === "ca" ? "Tax year end" : "Financial year end (FYE)"} value={x.yearEnd} onChange={(v) => upd({ yearEnd: v })} />}
            {country === "ca" && <DateField label="Date of incorporation (for the annual return)" value={x.registered} onChange={(v) => upd({ registered: v })} />}
            {country === "au" && <DateField label="Date the company was registered" value={x.registered} onChange={(v) => upd({ registered: v })} />}
            {country === "tw" && <DateField label="資料變動日（沒有可留空）" value={x.changedOn} onChange={(v) => upd({ changedOn: v })} />}
            {country === "au" && mode === "expert" && <DateField label="Date company details changed (optional)" value={x.changedOn} onChange={(v) => upd({ changedOn: v })} />}
            {country === "cn" && mode === "expert" && <DateField label="中途终止经营日（没有可留空）" value={x.closedOn} onChange={(v) => upd({ closedOn: v })} />}
            {country === "cn" && mode === "expert" && <DateField label="设立登记日（可留空）" value={x.registered} onChange={(v) => upd({ registered: v })} />}
            <DateField label={zh ? Z("今天", "今天") : "Today's date"} value={x.today} onChange={(v) => upd({ today: v })} />
          </div>
          <LaborResult mode={mode}
            headline={r.next ? (zh ? `${Z("下一个：", "下一個：")}${r.next.label}，${r.next.date}` : `Next: ${r.next.label} by ${r.next.date}`) : r.dates.length ? (zh ? Z("这些期限都已过去", "這些期限都已過去") : "All these deadlines have passed") : r.items[0]?.text ?? ""}
            items={r.items} dates={r.dates} datesTitle={zh ? "期限" : "Deadlines"}
            note={zh ? Z(`依官方规定计算的一般信息，不是税务或公司法意见，也不代为申报。更新 ${CALENDAR2_AS_OF}。输入内容只留在浏览器里。`, `依官方規定計算的一般資訊，不是稅務或公司法意見，也不代為申報。更新 ${CALENDAR2_AS_OF}。輸入內容只留在瀏覽器裡。`) : `General information from official guidance, not tax or company-law advice, no filing. Updated ${CALENDAR2_AS_OF}. What you type stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
