// Work rights (Singapore annual leave) and tenancy (Ontario rent deposit and increase), 2026-12-25.
// General information only: not legal advice.
// Sources: MOM "Annual leave: eligibility and entitlement" (3 months' service; 7 days in year 1 rising 1 a year to 14 from year 8;
// pro-rating completed months / 12, under one-half rounds down); Landlord and Tenant Board "A Guide to the Residential Tenancies Act"
// (deposit at most one month's rent, only for the last month, yearly interest at the guideline); ontario.ca "Residential rent increases"
// (12 months between increases, 90 days' written notice, units first occupied after 15 Nov 2018 exempt); guideline 2026 2.1 %
// (Durham Region directive INF 05-03 for 2026) and 2027 1.9 % (Durham Region directive INF 05-03 for 2027, Aug 2026).

export const WORK_TENANCY_AS_OF = "2026-12-25";
export type Tone = "warn" | "info" | "good";
export type WItem = { tone: Tone; text: string; cite: string };
const money = (n: unknown) => Math.max(0, Number(n) || 0);

// ── Singapore annual leave ─────────────────────────────────────────
export const SG_LEAVE = { minMonths: 3, firstYear: 7, maxDays: 14 } as const;
/** Days for a given year of service (1-based): 7 in year 1, +1 a year, 14 from year 8. */
export const sgLeaveForYear = (year: number) => Math.min(SG_LEAVE.maxDays, SG_LEAVE.firstYear + Math.max(0, Math.floor(year) - 1));
/** MOM rounding: fraction under one-half rounds down, one-half or more rounds up. */
const momRound = (x: number) => (x - Math.floor(x) < 0.5 ? Math.floor(x) : Math.ceil(x));

export function sgAnnualLeave(x: { monthsOfService: number; monthsInThisYear?: number }) {
  const total = Math.max(0, Math.floor(Number(x.monthsOfService) || 0));
  const year = Math.floor(total / 12) + 1;
  const full = sgLeaveForYear(year);
  const inYear = x.monthsInThisYear === undefined ? 12 : Math.max(0, Math.min(12, Math.floor(Number(x.monthsInThisYear) || 0)));
  const eligible = total >= SG_LEAVE.minMonths;
  const days = eligible ? (inYear >= 12 ? full : momRound((inYear / 12) * full)) : 0;
  const items: WItem[] = [
    eligible
      ? { tone: "good", text: `After ${total} months of service you are in year ${year}, worth ${full} days of paid annual leave a year.`, cite: "MOM — Annual leave: eligibility and entitlement" }
      : { tone: "warn", text: `Paid annual leave starts after 3 months with the employer. You have ${total} month${total === 1 ? "" : "s"}.`, cite: "MOM — Annual leave: eligibility and entitlement" },
    { tone: "info", text: "Leave rises by one day for each year of service, from 7 days in year 1 to 14 days from year 8.", cite: "MOM — Annual leave: eligibility and entitlement" },
    ...(eligible && inYear < 12 ? [{ tone: "info" as Tone, text: `For ${inYear} completed month${inYear === 1 ? "" : "s"} of this year: ${inYear}/12 × ${full} = ${((inYear / 12) * full).toFixed(2)}, rounded to ${days} day${days === 1 ? "" : "s"} (under one-half rounds down).`, cite: "MOM — pro-rated leave" }] : []),
    { tone: "warn", text: "This is the Employment Act minimum. Your contract can give more; part-timers and some roles follow other rules.", cite: "—" },
  ];
  return { asOf: WORK_TENANCY_AS_OF, eligible, yearOfService: year, fullYearDays: full, days, items };
}

// ── Ontario rent deposit and increase ──────────────────────────────
export const ON_GUIDELINE: Record<number, number> = { 2026: 2.1, 2027: 1.9 };
export const ON_EXEMPT_AFTER = "2018-11-15";

export function onRentRules(x: { monthlyRent: number; deposit?: number; year?: number; firstOccupiedAfter2018?: boolean }) {
  const rent = money(x.monthlyRent);
  const year = x.year && ON_GUIDELINE[x.year] !== undefined ? x.year : 2027;
  const g = ON_GUIDELINE[year];
  const deposit = x.deposit === undefined ? rent : money(x.deposit);
  const maxDeposit = rent;
  const overDeposit = Math.max(0, deposit - maxDeposit);
  const interest = Math.round(Math.min(deposit, maxDeposit) * g) / 100;
  const exempt = x.firstOccupiedAfter2018 === true;
  const maxIncrease = exempt ? null : Math.round(rent * g) / 100;
  const items: WItem[] = [
    overDeposit > 0
      ? { tone: "warn", text: `A rent deposit can be at most one month's rent ($${maxDeposit.toLocaleString("en-CA")}). $${overDeposit.toLocaleString("en-CA")} is above the limit.`, cite: "Landlord and Tenant Board — Guide to the RTA" }
      : { tone: "good", text: `Deposit $${deposit.toLocaleString("en-CA")} is within the one-month limit. It can only be used for the last month's rent, not for damage.`, cite: "Landlord and Tenant Board — Guide to the RTA" },
    { tone: "info", text: `Each year the landlord pays interest on the deposit at the guideline rate: ${g}% in ${year}, about $${interest.toLocaleString("en-CA")}.`, cite: "Landlord and Tenant Board — Guide to the RTA" },
    exempt
      ? { tone: "warn", text: "Units first occupied as a home after 15 November 2018 are exempt from the guideline cap. The 12-month gap and 90 days' written notice still apply.", cite: "ontario.ca — Residential rent increases" }
      : { tone: "info", text: `The ${year} guideline is ${g}%: the rent can rise by at most about $${(maxIncrease ?? 0).toLocaleString("en-CA")} a month, at least 12 months after the last increase, with 90 days' written notice.`, cite: "ontario.ca — Residential rent increases" },
    { tone: "warn", text: "Above-guideline increases approved by the Landlord and Tenant Board and agreed increases for added services are not included.", cite: "—" },
  ];
  return { asOf: WORK_TENANCY_AS_OF, year, guidelinePct: g, maxDeposit, overDeposit, yearlyInterest: interest, maxMonthlyIncrease: maxIncrease, items };
}

export const WORK_TENANCY_SOURCES = {
  sg: ["https://www.mom.gov.sg/employment-practices/leave/annual-leave/eligibility-and-entitlement"],
  on: ["https://tribunalsontario.ca/documents/ltb/Brochures/Guide to RTA (English).html", "https://www.ontario.ca/page/rent-increase-guideline", "https://www.durham.ca/en/doing-business/resources/Documents/HousingDevelopment/Directives/INF-05-03-Rent-Increase-Guideline-for-2026.pdf", "https://tourismdirectory2.durham.ca/media/osspp10q/inf-05-03-rent-increase-guideline-for-2027.pdf"],
} as const;
