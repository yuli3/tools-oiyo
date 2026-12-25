// Small claims and limitation periods, Singapore, Ontario, NSW (bundle C, 2026-12-25, 세운 「전부 진행」 승인).
// General information only. Sources read 2026-12-25:
// - SG: Singapore Courts, "Cases eligible for a small claim": Small Claims Tribunals up to $20,000, or $30,000 if both
//   parties sign a Memorandum of Consent; file within 2 years of the event that gives rise to the claim; listed claim types.
// - CA (Ontario): O. Reg. 626/00 s. 1(1): Small Claims Court maximum $50,000; appeal limit $5,000 (s. 2).
//   Limitations Act, 2002 s. 4: 2nd anniversary of the day the claim was discovered; s. 15(2): 15th anniversary of the act.
// - AU (NSW): Local Court civil jurisdiction: Small Claims Division up to $20,000, General Division over $20,000 up to $100,000.
//   Legal Aid NSW: six years to start a case to recover a debt from the latest of when it became owed, the last repayment,
//   or the last written acknowledgement.

export const CLAIMS_AS_OF = "2026-12-25";
export type Tone = "warn" | "info" | "good";
export type CItem = { tone: Tone; text: string; cite: string };
const z = (n: unknown) => (Number.isFinite(Number(n)) ? Math.max(0, Number(n)) : 0);
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Same day N years later (29 Feb → 28 Feb). */
export function anniversary(iso: string, years: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const last = new Date(Date.UTC(y + years, m, 0)).getUTCDate();
  return `${y + years}-${String(m).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const latest = (...xs: (string | undefined)[]) => xs.filter((x): x is string => !!x && ISO.test(x)).sort().at(-1) ?? "";

export const SG_SCT_TYPES = ["goods", "services", "tenancy", "property", "unfair", "vehicleDeposit", "statutory"] as const;
const SG_CITE = "Singapore Courts, Cases eligible for a small claim (Small Claims Tribunals)";
export function sgSmallClaims(x: { amount: number; eventDate: string; consent?: boolean; type?: (typeof SG_SCT_TYPES)[number] | "other"; today: string }) {
  const amount = z(x.amount);
  const cap = x.consent ? 30_000 : 20_000;
  const deadline = anniversary(x.eventDate, 2);
  const left = daysBetween(x.today, deadline);
  const typeOk = x.type !== "other";
  const items: CItem[] = [
    { tone: amount <= cap ? "good" : "warn", text: amount <= cap ? `$${amount.toLocaleString("en-SG")} is within the $${cap.toLocaleString("en-SG")} limit.` : amount <= 30_000 ? "Over $20,000: the Tribunals can hear it only if both sides sign a Memorandum of Consent (up to $30,000)." : "Over $30,000: too large for the Small Claims Tribunals; it goes to the civil courts.", cite: SG_CITE },
    { tone: left >= 0 ? "info" : "warn", text: left >= 0 ? `File by ${deadline}: 2 years from ${x.eventDate} (${left} days left).` : `The 2-year time limit ended on ${deadline}.`, cite: SG_CITE },
    { tone: typeOk ? "info" : "warn", text: typeOk ? "Covered types: sale of goods, services, residential tenancy up to 2 years, property damage (not vehicles or neighbours), unfair practices, vehicle deposits, some statutory claims." : "This kind of claim is not on the Tribunals' list; check another route such as the civil courts.", cite: SG_CITE },
  ];
  return { asOf: CLAIMS_AS_OF, cap, deadline, daysLeft: left, eligible: amount <= cap && left >= 0 && typeOk, items };
}

const ON_CITE = "Ontario: O. Reg. 626/00 (Small Claims Court) and Limitations Act, 2002 ss. 4, 15";
export function onClaims(x: { amount: number; discovered: string; actDate?: string; today: string }) {
  const amount = z(x.amount);
  const basic = anniversary(x.discovered, 2);
  const ultimate = x.actDate && ISO.test(x.actDate) ? anniversary(x.actDate, 15) : "";
  const deadline = ultimate && ultimate < basic ? ultimate : basic;
  const left = daysBetween(x.today, deadline);
  const items: CItem[] = [
    { tone: amount <= 50_000 ? "good" : "warn", text: amount <= 50_000 ? `$${amount.toLocaleString("en-CA")} is within Small Claims Court's $50,000 limit.` : "Over $50,000: Superior Court of Justice, unless you give up the amount over $50,000.", cite: ON_CITE },
    { tone: left >= 0 ? "info" : "warn", text: left >= 0 ? `Start by ${deadline}: 2 years from when you discovered the claim (${x.discovered})${ultimate ? `, and never later than 15 years from the act (${ultimate})` : ""}. ${left} days left.` : `The limitation period ended on ${deadline}.`, cite: ON_CITE },
    { tone: "info", text: "An appeal from Small Claims Court goes to the Divisional Court only for amounts over $5,000.", cite: ON_CITE },
  ];
  return { asOf: CLAIMS_AS_OF, deadline, daysLeft: left, items };
}

const NSW_CITE = "Local Court of NSW civil jurisdiction; Legal Aid NSW, before you make a claim for an unpaid debt";
export function nswDebtClaim(x: { amount: number; owedFrom: string; lastPayment?: string; lastAcknowledged?: string; today: string }) {
  const amount = z(x.amount);
  const start = latest(x.owedFrom, x.lastPayment, x.lastAcknowledged);
  const deadline = start ? anniversary(start, 6) : "";
  const left = deadline ? daysBetween(x.today, deadline) : 0;
  const division = amount <= 20_000 ? "Small Claims Division" : amount <= 100_000 ? "General Division" : "District Court or Supreme Court";
  const items: CItem[] = [
    { tone: "info", text: amount <= 100_000 ? `$${amount.toLocaleString("en-AU")}: ${division} of the Local Court.` : `$${amount.toLocaleString("en-AU")}: over the Local Court's $100,000 limit.`, cite: NSW_CITE },
    { tone: left >= 0 ? "info" : "warn", text: left >= 0 ? `Start by ${deadline}: 6 years from ${start}, the latest of when it became owed, the last repayment and the last written acknowledgement. ${left} days left.` : `The 6-year period ended on ${deadline}.`, cite: NSW_CITE },
    { tone: "warn", text: "Other states and other kinds of claims (personal injury, for example) have different limits.", cite: NSW_CITE },
  ];
  return { asOf: CLAIMS_AS_OF, division, deadline, daysLeft: left, items };
}
