// Tax calendars: Canada 2027, Australia 2026-27 (2026-12-23). Engine: lib/world-tax-calendar-2-2026.ts
import { useState } from "react";
import { CAL2_AS_OF, auTaxCalendar2026_27, caTaxCalendar2027, type Cal2Event } from "../../../lib/world-tax-calendar-2-2026";
import ChoiceChips from "../payroll/ChoiceChips";
import { track } from "../viz/track";

const use = <T,>(id: string, init: T) => {
  const [x, setX] = useState(init);
  const upd = (p: Partial<T>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: id }, true); };
  return [x, upd] as const;
};
const today = () => new Date().toISOString().slice(0, 10);
const yn = [{ value: "y", label: "Yes" }, { value: "n", label: "No" }];

/** Dates as a timeline grouped by month; past dates are dimmed, the next one is marked. */
const Timeline = ({ events, next, daysLeft, loc }: { events: Cal2Event[]; next: Cal2Event | null; daysLeft: number | null; loc: string }) => {
  const t = today();
  const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  return (
    <div className="space-y-3" aria-live="polite">
      {next && (
        <p className="border-t-2 border-primary bg-muted/50 px-4 py-3 text-lg font-semibold text-foreground">
          Next: {next.label} · {fmt(next.date)}{daysLeft !== null ? ` · ${daysLeft} days left` : ""}
        </p>
      )}
      <ol className="border-l-2 border-border">
        {events.map((e, i) => (
          <li key={`${e.date}-${i}`} className={`relative py-2 pl-4 text-sm ${e.date < t ? "text-muted-foreground" : "text-foreground"}`}>
            <span className={`absolute -left-1.5 top-3 size-2.5 rounded-full ${next && e === next ? "bg-primary" : "bg-border"}`} aria-hidden="true" />
            <span className="tabular-nums font-semibold">{fmt(e.date)}</span> · {e.label}
            <span className="block text-xs text-muted-foreground">{e.cite}</span>
          </li>
        ))}
      </ol>
    </div>
  );
};

export function CaTaxCalendar() {
  const [x, upd] = use("canada-tax-deadlines-2027", { self: "n", inst: "n", gst: "none" as "none" | "monthly" | "quarterly" | "annual", emp: "n" });
  const r = caTaxCalendar2027({ selfEmployed: x.self === "y", instalments: x.inst === "y", gst: x.gst, employer: x.emp === "y", today: today() });
  return (
    <div className="space-y-4">
      <ChoiceChips legend="Self-employed (you or your spouse)" value={x.self} options={yn} onChange={(v) => upd({ self: v })} />
      <ChoiceChips legend="You pay instalments" value={x.inst} options={yn} onChange={(v) => upd({ inst: v })} />
      <ChoiceChips legend="GST/HST filing" value={x.gst} options={[{ value: "none", label: "Not registered" }, { value: "monthly", label: "Monthly" }, { value: "quarterly", label: "Quarterly" }, { value: "annual", label: "Annual" }]} onChange={(v) => upd({ gst: v })} />
      <ChoiceChips legend="You have employees (T4 slips)" value={x.emp} options={yn} onChange={(v) => upd({ emp: v })} />
      <Timeline events={r.events} next={r.next} daysLeft={r.daysLeft} loc="en-CA" />
      <p className="text-xs leading-5 text-muted-foreground">{r.note} General information from canada.ca, not advice. Updated: {CAL2_AS_OF}</p>
    </div>
  );
}

export function AuTaxCalendar() {
  const [x, upd] = use("australia-tax-due-dates-2026-27", { bas: "quarterly" as "none" | "quarterly" | "monthly", own: "y" });
  const r = auTaxCalendar2026_27({ bas: x.bas, ownReturn: x.own === "y", today: today() });
  return (
    <div className="space-y-4">
      <ChoiceChips legend="BAS" value={x.bas} options={[{ value: "none", label: "No BAS" }, { value: "quarterly", label: "Quarterly" }, { value: "monthly", label: "Monthly" }]} onChange={(v) => upd({ bas: v })} />
      <ChoiceChips legend="You lodge your own tax return" value={x.own} options={yn} onChange={(v) => upd({ own: v })} />
      <Timeline events={r.events} next={r.next} daysLeft={r.daysLeft} loc="en-AU" />
      <p className="text-xs leading-5 text-muted-foreground">{r.note} General information from the ATO, not advice. Updated: {CAL2_AS_OF}</p>
    </div>
  );
}
