// Singapore annual leave entitlement and Ontario rent deposit/increase. Logic: lib/world-work-tenancy-2026.ts
import { useState } from "react";
import { WORK_TENANCY_AS_OF, onRentRules, sgAnnualLeave } from "../../../lib/world-work-tenancy-2026";
import LaborResult from "./LaborResult";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CurveShell from "../viz/CurveShell";
import { track } from "../viz/track";

type Kind = "sg-leave" | "on-rent";
type YN = "y" | "n";
const TOOL: Record<Kind, string> = { "sg-leave": "singapore-annual-leave-entitlement-calculator", "on-rent": "ontario-rent-deposit-interest-increase-calculator" };

export default function WorkTenancy({ kind }: { kind: Kind }) {
  const [x, setX] = useState({ months: 30, inYear: 12, rent: 2000, deposit: 2000, year: 2027 as 2026 | 2027, exempt: "n" as YN });
  const upd = (p: Partial<typeof x>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: TOOL[kind] }, true); };

  if (kind === "sg-leave") {
    const r = sgAnnualLeave({ monthsOfService: x.months, monthsInThisYear: x.inYear });
    return (
      <CurveShell toolId={TOOL[kind]} lang="en" currency="SGD"
        curve={{ title: "Months of service and leave days", caption: "Employment Act minimum for a full year of service.", xLabel: "Months of service", yLabel: "Days a year", min: 0, max: 120, step: 1, current: x.months, f: (v) => sgAnnualLeave({ monthsOfService: v }).days, formatX: (n) => `${Math.round(n)} mo`, formatY: (n) => `${Math.round(n)} days`, onPick: (v) => upd({ months: v }) }}
      >
        {(mode) => (
          <>
            <NumberField label="Months with this employer" value={x.months} onChange={(v) => upd({ months: v })} step={1} />
            {mode === "expert" && <NumberField label="Completed months in the current leave year (12 = full year)" value={x.inYear} onChange={(v) => upd({ inYear: v })} step={1} />}
            <LaborResult mode={mode} headline={r.eligible ? `${r.days} days of paid annual leave` : "Not yet entitled (under 3 months)"} items={r.items} dates={[]} datesTitle="" note={`General information from MOM, not legal advice. Updated ${WORK_TENANCY_AS_OF}. Your input stays in your browser.`} />
          </>
        )}
      </CurveShell>
    );
  }

  const base = { deposit: x.deposit, year: x.year, firstOccupiedAfter2018: x.exempt === "y" };
  const r = onRentRules({ ...base, monthlyRent: x.rent });
  const cad = (n: number) => `$${Math.round(n).toLocaleString("en-CA")}`;
  return (
    <CurveShell toolId={TOOL[kind]} lang="en" currency="CAD"
      curve={{ title: "Monthly rent and the largest guideline increase", caption: `${x.year} guideline ${r.guidelinePct}%.`, xLabel: "Monthly rent", yLabel: "Largest increase a month", min: 500, max: 6000, step: 50, current: x.rent, f: (v) => onRentRules({ ...base, monthlyRent: v }).maxMonthlyIncrease ?? 0, formatX: cad, formatY: cad, onPick: (v) => upd({ rent: v }) }}
    >
      {(mode) => (
        <>
          <NumberField label="Monthly rent (C$)" value={x.rent} onChange={(v) => upd({ rent: v })} step={50} />
          <NumberField label="Rent deposit paid (C$)" value={x.deposit} onChange={(v) => upd({ deposit: v })} step={50} />
          <ChoiceChips<"2026" | "2027"> legend="Year" value={String(x.year) as "2026" | "2027"} options={[{ value: "2026", label: "2026 (2.1%)" }, { value: "2027", label: "2027 (1.9%)" }]} onChange={(v) => upd({ year: Number(v) as 2026 | 2027 })} />
          {mode === "expert" && <ChoiceChips<YN> legend="First lived in after 15 Nov 2018?" value={x.exempt} options={[{ value: "n", label: "No" }, { value: "y", label: "Yes (exempt)" }]} onChange={(v) => upd({ exempt: v })} />}
          <LaborResult mode={mode} headline={r.maxMonthlyIncrease === null ? `Deposit interest about ${cad(r.yearlyInterest)} a year · increase not capped` : `Rent can rise by at most ${cad(r.maxMonthlyIncrease)} a month`} items={r.items} dates={[]} datesTitle="" note={`General information from the Landlord and Tenant Board and ontario.ca, not legal advice. Updated ${WORK_TENANCY_AS_OF}. Your input stays in your browser.`} />
        </>
      )}
    </CurveShell>
  );
}
