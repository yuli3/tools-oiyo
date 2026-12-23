// GENERATED from tools-oiyo src/lib/world-tax-calendar-2-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Tax calendars for Canada and Australia (2026-12-23, country × domain fill batch 4; CHOSEUN card 「전부 승인 (원문 읽은 값만)」).
// Read on 2026-12-23:
//  CA  canada.ca "2027 tax deadlines for Canadian businesses and self-employed individuals" (modified 2026-10-16): self-employed
//      file by June 15, 2027 (April 30 with tax shelter expenditures), pay by April 30, 2027; instalments March 15, June 15,
//      September 15, December 15; GST/HST monthly or quarterly: file and pay one month after the period; annual: three months
//      after year end (self-employed Dec 31: pay April 30, file June 15); T4 slips by the last day of February; T2 within six
//      months of year end, balance two months after (three for qualifying CCPCs). canada.ca important dates for individuals
//      (2026-09-17): file and pay by April 30. Instalment due dates (2026-01-20): weekend or CRA holiday → next business day.
//  AU  ATO BAS due dates (17 Sep 2026): quarterly 28 October, 28 February, 28 April, 28 July; monthly 21st of the next month;
//      weekend or public holiday → next business day; agents may have later dates. ATO preparing your tax return (27 Apr 2026):
//      lodge your own return by 31 October.
// Only weekends are moved; public holidays are not stored, so a date on a holiday is flagged as "check".
export const CAL2_AS_OF = "2026-12-23";
                                                                                       

const iso = (d      ) => d.toISOString().slice(0, 10);
const nextBusinessDay = (s        ) => {
  const d = new Date(`${s}T00:00:00Z`);
  let moved = false;
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6) { d.setUTCDate(d.getUTCDate() + 1); moved = true; }
  return { date: iso(d), moved };
};
const lastDay = (y        , m        ) => iso(new Date(Date.UTC(y, m, 0)));
const addMonths = (s        , n        ) => {
  const [y, m, d] = s.split("-").map(Number);
  const end = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  const lastOfMonth = d === new Date(Date.UTC(y, m, 0)).getUTCDate();
  return iso(new Date(Date.UTC(y, m - 1 + n, lastOfMonth ? end : Math.min(d, end))));
};
const ev = (date        , label        , cite        )            => { const n = nextBusinessDay(date); return { date: n.date, label: n.moved ? `${label} (moved from ${date}, a weekend)` : label, cite, ...(n.moved ? { moved: true } : {}) }; };
const sortUp = (a             , today         ) => {
  const s = a.sort((x, y) => x.date.localeCompare(y.date));
  const next = today ? s.find((e) => e.date >= today) ?? null : null;
  const daysLeft = next && today ? Math.round((Date.parse(next.date) - Date.parse(today)) / 86_400_000) : null;
  return { events: s, next, daysLeft };
};

const CA_BIZ = "canada.ca, 2027 tax deadlines for businesses and self-employed (2026-10-16)";
/** Canada, calendar year 2027 (tax year 2026 returns). */
export function caTaxCalendar2027(x                                                                                                                                                                                       ) {
  const out              = [];
  out.push(ev("2027-04-30", "Pay any balance owing on your 2026 income tax", CA_BIZ));
  out.push(ev(x.selfEmployed ? "2027-06-15" : "2027-04-30", x.selfEmployed ? "File your 2026 return (self-employed, or spouse self-employed)" : "File your 2026 income tax and benefit return", x.selfEmployed ? CA_BIZ : "canada.ca, important dates for individuals"));
  if (x.instalments) for (const d of ["2027-03-15", "2027-06-15", "2027-09-15", "2027-12-15"]) out.push(ev(d, "Income tax instalment", CA_BIZ));
  if (x.employer) out.push(ev(lastDay(2027, 2), "T4 and T4A slips and summary for 2026", CA_BIZ));
  if (x.gst === "annual") out.push(ev("2027-04-30", "GST/HST annual: pay (self-employed, December 31 year end)", CA_BIZ), ev("2027-06-15", "GST/HST annual: file (self-employed, December 31 year end)", CA_BIZ));
  if (x.gst === "quarterly") for (const q of [3, 6, 9, 12]) out.push(ev(addMonths(lastDay(2027, q), 1), `GST/HST return and payment for the quarter ending ${lastDay(2027, q)}`, CA_BIZ));
  if (x.gst === "monthly") for (let m = 1; m <= 11; m++) out.push(ev(addMonths(lastDay(2027, m), 1), `GST/HST return and payment for ${lastDay(2027, m).slice(0, 7)}`, CA_BIZ));
  if (x.corpYearEnd && /^\d{4}-\d{2}-\d{2}$/.test(x.corpYearEnd)) {
    out.push(ev(addMonths(x.corpYearEnd, x.ccpc3Months ? 3 : 2), `Corporation balance due (${x.ccpc3Months ? "three" : "two"} months after year end)`, CA_BIZ));
    out.push(ev(addMonths(x.corpYearEnd, 6), "File the T2 return (six months after year end)", CA_BIZ));
  }
  return { country: "CA"         , ...sortUp(out, x.today), note: "Weekends move to the next business day. CRA holidays are not stored: check a date that lands on one." };
}

const AU_BAS = "ATO, due dates for lodging and paying your BAS (17 Sep 2026)";
/** Australia, 2026-27 income year. */
export function auTaxCalendar2026_27(x                                                                                 ) {
  const out              = [];
  if (x.ownReturn !== false) out.push(ev("2027-10-31", "Lodge your own 2026-27 tax return (agents may have a later date if engaged before 31 October)", "ATO, preparing your tax return (27 Apr 2026)"));
  if (x.bas === "quarterly") {
    out.push(ev("2026-10-28", "BAS quarter 1 (July to September 2026)", AU_BAS), ev("2027-02-28", "BAS quarter 2 (October to December 2026)", AU_BAS), ev("2027-04-28", "BAS quarter 3 (January to March 2027)", AU_BAS), ev("2027-07-28", "BAS quarter 4 (April to June 2027)", AU_BAS));
  }
  if (x.bas === "monthly") for (let i = 0; i < 12; i++) {
    const y = i < 6 ? 2026 : 2027, m = ((6 + i) % 12) + 1;
    const due = `${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, "0")}-21`;
    out.push(ev(due, `Monthly BAS for ${y}-${String(m).padStart(2, "0")}`, AU_BAS));
  }
  return { country: "AU"         , ...sortUp(out, x.today), note: "Weekends move to the next business day. Public holidays are not stored: check a date that lands on one. Registered agents may have different dates." };
}
