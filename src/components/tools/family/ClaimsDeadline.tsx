// Small claims limits and limitation deadlines, Singapore / Ontario / NSW, bundle C (2026-12-25). Logic: lib/world-claims-2026.ts
import { useState } from "react";
import { CLAIMS_AS_OF, nswDebtClaim, onClaims, sgSmallClaims } from "../../../lib/world-claims-2026";
import LaborResult from "../labor/LaborResult";
import DateField from "../payroll/DateField";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import { VizLangProvider } from "../viz/i18n";
import { track } from "../viz/track";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";

export type ClaimsTool = "sg" | "on" | "nsw";
export const CLAIMS_TOOL_ID: Record<ClaimsTool, string> = {
  sg: "singapore-small-claims-tribunal-limit-deadline", on: "ontario-small-claims-limitation-deadline", nsw: "nsw-debt-claim-time-limit-small-claims",
};
const CUR: Record<ClaimsTool, [string, string]> = { sg: ["SGD", "en-SG"], on: ["CAD", "en-CA"], nsw: ["AUD", "en-AU"] };
const today = () => new Date().toISOString().slice(0, 10);

export default function ClaimsDeadline({ tool }: { tool: ClaimsTool }) {
  const id = CLAIMS_TOOL_ID[tool];
  const [mode, setMode] = useAdvisoryMode(id);
  const easy = mode === "easy";
  const [amount, setAmount] = useState(tool === "on" ? 12_000 : 8_000);
  const [d1, setD1] = useState("2025-06-01");
  const [d2, setD2] = useState("");
  const [d3, setD3] = useState("");
  const [consent, setConsent] = useState(false);
  const [listed, setListed] = useState(true);
  const upd = <T,>(set: (v: T) => void) => (v: T) => { set(v); track("tool_calculate", { tool_id: id }, true); };
  const [cur, loc] = CUR[tool];
  const f = (n: number) => new Intl.NumberFormat(loc, { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(n);
  const now = today();
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(d1);
  const check = (label: string, v: boolean, set: (x: boolean) => void) => (
    <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={v} onChange={(ev) => upd(set)(ev.target.checked)} />{label}</label>
  );

  let headline = "Enter the date", sub = "", items: ReturnType<typeof sgSmallClaims>["items"] = [], deadline = "", cap = 0, src = "";
  if (valid && tool === "sg") {
    const r = sgSmallClaims({ amount, eventDate: d1, consent, type: listed ? "goods" : "other", today: now });
    headline = r.eligible ? `Small Claims Tribunals: file by ${r.deadline}` : `Not for the Small Claims Tribunals as entered`;
    sub = `${r.daysLeft >= 0 ? `${r.daysLeft} days left` : "Time limit passed"} · limit ${f(r.cap)}`;
    ({ items, deadline, cap } = r); src = "Singapore Courts";
  } else if (valid && tool === "on") {
    const r = onClaims({ amount, discovered: d1, actDate: easy ? undefined : d2 || undefined, today: now });
    headline = r.daysLeft >= 0 ? `Start your claim by ${r.deadline}` : `The limitation period ended on ${r.deadline}`;
    sub = `${amount <= 50_000 ? "Small Claims Court" : "Superior Court of Justice"} · ${Math.max(0, r.daysLeft)} days left`;
    ({ items, deadline } = r); cap = 50_000; src = "Ontario's Small Claims Court regulation and Limitations Act, 2002";
  } else if (valid && tool === "nsw") {
    const r = nswDebtClaim({ amount, owedFrom: d1, lastPayment: easy ? undefined : d2 || undefined, lastAcknowledged: easy ? undefined : d3 || undefined, today: now });
    headline = r.daysLeft >= 0 ? `Start by ${r.deadline}` : `The 6-year period ended on ${r.deadline}`;
    sub = `${r.division} · ${Math.max(0, r.daysLeft)} days left`;
    ({ items, deadline } = r); cap = amount <= 20_000 ? 20_000 : 100_000; src = "the Local Court of NSW and Legal Aid NSW";
  }
  const dates = deadline ? [{ id: "deadline", date: deadline, label: "last day to start", cite: items[1]?.cite ?? "" }] : [];

  return (
    <VizLangProvider value={{ lang: "en", currency: cur }}>
      <div className="space-y-4">
        <ModeToggle mode={mode} onChange={setMode} />
        <NumberField label="Amount you are claiming" value={amount} onChange={upd((x: number) => setAmount(Math.max(0, x)))} suffix={cur} step={500} />
        <DateField label={tool === "sg" ? "Date of the event the claim is about" : tool === "on" ? "Date you discovered the claim" : "Date the money became owed"} value={d1} onChange={upd(setD1)} />
        {tool === "sg" && check("Both sides will sign a Memorandum of Consent (limit $30,000)", consent, setConsent)}
        {tool === "sg" && check("Goods, services, tenancy up to 2 years, property damage or another listed claim", listed, setListed)}
        {tool === "on" && !easy && <DateField label="Date of the act or omission (for the 15-year limit)" value={d2} onChange={upd(setD2)} />}
        {tool === "nsw" && !easy && <DateField label="Date of the last repayment" value={d2} onChange={upd(setD2)} />}
        {tool === "nsw" && !easy && <DateField label="Date the debt was last acknowledged in writing" value={d3} onChange={upd(setD3)} />}
        <LaborResult mode={mode} headline={headline} sub={sub} items={items} dates={dates} datesTitle="Deadline"
          note={`General information from ${src || "official court pages"}, not legal advice. Checked ${CLAIMS_AS_OF}. Nothing you type leaves your browser.`} />
        {cap > 0 && <CompareBars title="Your claim and the court's limit" items={[{ label: "Your claim", value: amount, current: true }, { label: "Limit", value: cap }]} format={f} />}
      </div>
    </VizLangProvider>
  );
}
