// Cooling-off deadlines: Korea, Canada (Ontario), Australia, Singapore (2026-12-23). Engine: lib/world-cooling-off-2-2026.ts
import { useState } from "react";
import { COOL2_AS_OF, auUnsolicitedCoolingOff, caOntarioCoolingOff, krWithdrawal, sgCancellationPeriod, type KrSale } from "../../../lib/world-cooling-off-2-2026";
import { Items } from "../nts/Items";
import ChoiceChips from "../payroll/ChoiceChips";
import { track } from "../viz/track";

const use = <T,>(id: string, init: T) => {
  const [x, setX] = useState(init);
  const upd = (p: Partial<T>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: id }, true); };
  return [x, upd] as const;
};
const today = () => new Date().toISOString().slice(0, 10);
const DateInput = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <label className="block text-sm font-medium text-foreground">
    {label}
    <input type="date" className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base" value={value} onChange={(e) => onChange((e.target as HTMLInputElement).value)} />
  </label>
);
/** One big answer: the last day and whether there is still time. */
const Answer = ({ last, open, daysLeft, t }: { last: string | null; open: boolean | null; daysLeft: number | null; t: { last: string; left: (n: number) => string; closed: string } }) => (
  <div className={`border-t-2 px-4 py-4 ${open === false ? "border-destructive" : "border-primary"} bg-muted/50`} aria-live="polite">
    <p className="text-sm text-muted-foreground">{t.last}</p>
    <p className="mt-1 tabular-nums text-3xl font-bold text-foreground">{last ?? "—"}</p>
    {open !== null && <p className="mt-1 text-base font-semibold text-foreground">{open ? t.left(daysLeft ?? 0) : t.closed}</p>}
  </div>
);
const Note = ({ text }: { text: string }) => <p className="text-xs leading-5 text-muted-foreground">{text} {COOL2_AS_OF}</p>;
const EN = { last: "Last day to cancel", left: (n: number) => (n === 0 ? "Today is the last day." : `${n} days left.`), closed: "The period has ended." };

export function KrWithdrawal() {
  const [x, upd] = use("cheongyak-cheolhoe-deadline-calculator", { kind: "online" as KrSale, received: today(), wrong: "n", learned: "" });
  const r = krWithdrawal({ kind: x.kind, received: x.received, notAsAdvertised: x.wrong === "y", learned: x.learned || undefined, today: today() });
  return (
    <div className="space-y-4">
      <ChoiceChips legend="어떻게 샀나요" value={x.kind} options={[{ value: "online", label: "온라인·홈쇼핑" }, { value: "door", label: "방문·전화권유" }, { value: "installment", label: "할부" }]} onChange={(v) => upd({ kind: v })} />
      <DateInput label="계약서나 물건을 받은 날(늦은 쪽)" value={x.received} onChange={(v) => upd({ received: v })} />
      {x.kind === "online" && <ChoiceChips legend="광고·계약 내용과 달랐나요" value={x.wrong} options={[{ value: "n", label: "아니요(단순변심)" }, { value: "y", label: "네" }]} onChange={(v) => upd({ wrong: v })} />}
      {x.kind === "online" && x.wrong === "y" && <DateInput label="다르다는 걸 안 날" value={x.learned} onChange={(v) => upd({ learned: v })} />}
      <Answer last={r.last} open={r.open} daysLeft={r.daysLeft} t={{ last: "철회할 수 있는 마지막 날", left: (n) => (n === 0 ? "오늘이 마지막 날이에요." : `${n}일 남았어요.`), closed: "기간이 지났어요." }} />
      <Items items={r.items} />
      <Note text="법률 일반 안내이고 법률 자문이 아니에요. 입력한 날짜는 브라우저에만 남아요. 기준:" />
    </div>
  );
}

export function CaOntarioCoolingOff() {
  const [x, upd] = use("ontario-contract-cooling-off-calculator", { copy: today() });
  const r = caOntarioCoolingOff({ copyReceived: x.copy, today: today() });
  return (
    <div className="space-y-4">
      <DateInput label="Day you received the written copy" value={x.copy} onChange={(v) => upd({ copy: v })} />
      <Answer last={r.last} open={r.open} daysLeft={r.daysLeft} t={EN} />
      <Items items={r.items} />
      <Note text="General information from ontario.ca, not legal advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function AuUnsolicitedCoolingOff() {
  const [x, upd] = use("australia-unsolicited-sale-cooling-off", { signed: today(), broke: "none" as "none" | "hours" | "supplied" });
  const r = auUnsolicitedCoolingOff({ signed: x.signed, brokeRules: x.broke, today: today() });
  return (
    <div className="space-y-4">
      <DateInput label="Day you signed or got the agreement" value={x.signed} onChange={(v) => upd({ signed: v })} />
      <ChoiceChips legend="Did the seller break the rules?" value={x.broke} options={[{ value: "none", label: "No" }, { value: "hours", label: "Came or called outside allowed hours" }, { value: "supplied", label: "Supplied or took payment early" }]} onChange={(v) => upd({ broke: v })} />
      <Answer last={r.last} open={r.open} daysLeft={r.daysLeft} t={EN} />
      <Items items={r.items} />
      <Note text="General information from the ACCC, not legal advice. What you type stays in your browser. Updated:" />
    </div>
  );
}

export function SgCancellationPeriod() {
  const [x, upd] = use("singapore-direct-sales-cooling-off", { entered: today(), notice: "" });
  const r = sgCancellationPeriod({ entered: x.entered, noticeGiven: x.notice || undefined, today: today() });
  return (
    <div className="space-y-4">
      <DateInput label="Day the contract was entered into" value={x.entered} onChange={(v) => upd({ entered: v })} />
      <DateInput label="Day you got the consumer information notice, if later" value={x.notice} onChange={(v) => upd({ notice: v })} />
      <Answer last={r.last} open={r.open} daysLeft={r.daysLeft} t={EN} />
      <Items items={r.items} />
      <Note text="General information from Singapore Statutes Online, not legal advice. What you type stays in your browser. Updated:" />
    </div>
  );
}
