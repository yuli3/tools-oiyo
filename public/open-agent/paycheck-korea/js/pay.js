// Korean pay rules as plain functions. The page, the assistant and other agent sites all
// call these, so every answer comes from the same arithmetic. No DOM, no network.
export const RULES = {
  checkedOn: "2026-12-26",
  minimumWage: { 2026: 10320, 2027: 10700 },
  weeksPerMonth: 365 / 7 / 12,
  articles: {
    minimumWage: { title: "Minimum Wage Act, Art. 6", text: "An employer must pay at least the hourly minimum wage. A contract below it is void for that part.", url: "https://www.law.go.kr/법령/최저임금법/제6조" },
    weeklyHoliday: { title: "Labor Standards Act, Art. 55 and 18(3)", text: "Working 15 or more contracted hours a week earns one paid day off for each week with no unexcused absence.", url: "https://www.law.go.kr/법령/근로기준법/제55조" },
    overtime: { title: "Labor Standards Act, Art. 56 and 11", text: "Hours over 8 a day or 40 a week are paid at 1.5 times. This part does not apply to workplaces with fewer than 5 workers.", url: "https://www.law.go.kr/법령/근로기준법/제56조" },
    severance: { title: "Employee Retirement Benefit Security Act, Art. 4 and 8", text: "After one year or more, averaging 15 or more hours a week, you are owed at least 30 days of average wages for each year worked.", url: "https://www.law.go.kr/법령/근로자퇴직급여보장법/제8조" },
    deadline: { title: "Labor Standards Act, Art. 36", text: "All unpaid wages are due within 14 days of leaving, unless you agree to a later date.", url: "https://www.law.go.kr/법령/근로기준법/제36조" },
    timeLimit: { title: "Labor Standards Act, Art. 49", text: "A wage claim ends 3 years after the pay was due.", url: "https://www.law.go.kr/법령/근로기준법/제49조" },
    equal: { title: "Labor Standards Act, Art. 6", text: "Working conditions may not differ because of nationality.", url: "https://www.law.go.kr/법령/근로기준법/제6조" },
  },
  help: [
    { name: "Ministry of Employment and Labor call center", phone: "1350", note: "Wage questions and how to file a wage petition." },
    { name: "Foreign Workforce Counseling Center", phone: "1577-0071", note: "Free counseling in many languages." },
  ],
};

export const FIELDS = {
  hourlyWage: { label: "Hourly wage", unit: "KRW", min: 1, max: 1000000 },
  daysPerWeek: { label: "Days a week", unit: "days", min: 1, max: 7 },
  hoursPerDay: { label: "Hours a day, without breaks", unit: "hours", min: 0.5, max: 16 },
  fiveOrMoreWorkers: { label: "5 or more people work there", type: "boolean" },
  paidPerMonth: { label: "What you are paid a month, before tax", unit: "KRW", min: 0, max: 100000000 },
  startDate: { label: "First day", type: "date" },
  lastDate: { label: "Last day, or today if you still work there", type: "date" },
};

const DAY = 86400000;
const refuse = (field, reason) => ({ ok: false, field, reason });
const utc = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
  return d.toISOString().slice(0, 10) === iso ? d : null;
};
const iso = (d) => d.toISOString().slice(0, 10);
export const addDays = (date, n) => iso(new Date(utc(date).getTime() + n * DAY));
const monthsBack = (d, n) => {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - n, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d.getUTCDate(), last));
  return t;
};

/** Check a value for one field. Returns null when it is fine, or a refusal. */
export function checkField(name, value) {
  const f = FIELDS[name];
  if (!f) return refuse(name, `Unknown field ${name}.`);
  if (f.type === "boolean") return typeof value === "boolean" ? null : refuse(name, `${f.label}: answer yes or no.`);
  if (f.type === "date") return utc(value) ? null : refuse(name, `${f.label}: use a real date such as 2026-03-02.`);
  if (typeof value !== "number" || !Number.isFinite(value) || value < f.min || value > f.max) {
    return refuse(name, `${f.label} must be between ${f.min} and ${f.max} ${f.unit}.`);
  }
  return null;
}

/** Minimum hourly wage on a date. Only years with an official figure are answered. */
export function minimumWageOn(date) {
  const year = Number(String(date).slice(0, 4));
  return { year, hourly: RULES.minimumWage[year] ?? null };
}

/** What one month of this work must pay at least, before tax. */
export function monthlyDue({ hourlyWage, daysPerWeek, hoursPerDay, fiveOrMoreWorkers, date }) {
  for (const [k, v] of Object.entries({ hourlyWage, daysPerWeek, hoursPerDay, fiveOrMoreWorkers })) {
    const bad = checkField(k, v);
    if (bad) return bad;
  }
  if (!utc(date)) return refuse("date", "Use a real date such as 2027-01-15.");
  const min = minimumWageOn(date);
  if (min.hourly === null) return refuse("date", `This site has the minimum wage only for ${Object.keys(RULES.minimumWage).join(" and ")}.`);
  const weeklyHours = daysPerWeek * hoursPerDay;
  const legalWage = Math.max(hourlyWage, min.hourly);
  const overtimeHours = Math.max(0, Math.max(weeklyHours - 40, daysPerWeek * Math.max(0, hoursPerDay - 8)));
  const contracted = weeklyHours - overtimeHours;
  const holidayHours = weeklyHours >= 15 ? (Math.min(contracted, 40) / 40) * 8 : 0;
  const month = (hours) => Math.round(hours * RULES.weeksPerMonth * legalWage);
  const lines = [
    { id: "base", label: "Hours worked", ko: "기본 근로", hoursPerWeek: weeklyHours, amount: month(weeklyHours), article: "minimumWage" },
    { id: "holiday", label: "Weekly paid day off", ko: "주휴수당", hoursPerWeek: holidayHours, amount: month(holidayHours), article: "weeklyHoliday" },
    { id: "overtime", label: "Overtime premium (extra half)", ko: "연장근로 가산", hoursPerWeek: overtimeHours, amount: fiveOrMoreWorkers ? month(overtimeHours * 0.5) : 0, article: "overtime" },
  ];
  return {
    ok: true,
    minimumWage: min.hourly,
    minimumWageYear: min.year,
    belowMinimumWage: hourlyWage < min.hourly,
    wageUsed: legalWage,
    weeklyHours,
    overWeeklyLimit: fiveOrMoreWorkers && weeklyHours > 52,
    lines,
    monthlyDue: lines.reduce((s, l) => s + l.amount, 0),
    notes: [
      weeklyHours < 15 ? "Under 15 hours a week, the weekly paid day off does not apply." : null,
      !fiveOrMoreWorkers && overtimeHours > 0 ? "With fewer than 5 workers, the overtime premium is not required." : null,
      "A month is counted as 4.345 weeks, and every week as fully worked. Night and holiday work are not included.",
    ].filter(Boolean),
  };
}

/** Severance estimate from the pay that was due. */
export function severance(input) {
  const start = utc(input.startDate), last = utc(input.lastDate);
  if (!start) return checkField("startDate", input.startDate);
  if (!last) return checkField("lastDate", input.lastDate);
  if (last < start) return refuse("lastDate", "The last day is before the first day.");
  const due = monthlyDue({ ...input, date: input.lastDate });
  if (!due.ok) return due;
  const serviceDays = Math.round((last - start) / DAY) + 1;
  const base = { ok: true, serviceDays, payBy: addDays(input.lastDate, 14), article: "severance" };
  const oneYear = new Date(start); oneYear.setUTCFullYear(oneYear.getUTCFullYear() + 1);
  if (last.getTime() + DAY < oneYear.getTime()) return { ...base, eligible: false, amount: 0, reason: "Severance starts after one full year at the same employer." };
  if (due.weeklyHours < 15) return { ...base, eligible: false, amount: 0, reason: "Severance needs an average of 15 or more hours a week." };
  const end = new Date(last.getTime() + DAY);
  const windowDays = Math.round((end - monthsBack(end, 3)) / DAY);
  const averageDaily = (due.monthlyDue * 3) / windowDays;
  const ordinaryDaily = due.wageUsed * Math.min(input.hoursPerDay, 8);
  const daily = Math.max(averageDaily, ordinaryDaily);
  return { ...base, eligible: true, averageDaily: Math.round(averageDaily), ordinaryDaily: Math.round(ordinaryDaily), windowDays, amount: Math.round((daily * 30 * serviceDays) / 365), reason: "30 days of average wages for each year worked. Bonuses and unused leave pay can raise it." };
}

/** Everything the page shows for one worker. */
export function checkCase(input) {
  const due = monthlyDue({ ...input, date: input.lastDate });
  if (!due.ok) return due;
  const bad = checkField("paidPerMonth", input.paidPerMonth);
  if (bad) return bad;
  const sev = severance(input);
  if (!sev.ok) return sev;
  const gapPerMonth = Math.max(0, due.monthlyDue - input.paidPerMonth);
  return { ok: true, ...due, paidPerMonth: input.paidPerMonth, gapPerMonth, looksShort: gapPerMonth > 0, severance: sev };
}

const won = (n) => `KRW ${n.toLocaleString("en-US")}`;
const wonKo = (n) => `${n.toLocaleString("ko-KR")}원`;

/** A bilingual note a worker can take to a counselor. It holds no name or company. */
export function claimNote(input) {
  const r = checkCase(input);
  if (!r.ok) return r;
  const s = r.severance;
  const pairs = [
    [`Work period: ${input.startDate} to ${input.lastDate}`, `근무 기간: ${input.startDate} ~ ${input.lastDate}`],
    [`Hours: ${input.daysPerWeek} days a week, ${input.hoursPerDay} hours a day`, `근로 시간: 주 ${input.daysPerWeek}일, 하루 ${input.hoursPerDay}시간 (휴게시간 제외)`],
    [`Agreed hourly wage: ${won(input.hourlyWage)}`, `약정 시급: ${wonKo(input.hourlyWage)}`],
    ...(r.belowMinimumWage ? [[`This is below the ${r.minimumWageYear} minimum wage of ${won(r.minimumWage)}.`, `${r.minimumWageYear}년 최저임금 ${wonKo(r.minimumWage)}보다 낮습니다.`]] : []),
    [`Paid a month, before tax: ${won(input.paidPerMonth)}`, `실제 받은 월급(세전): ${wonKo(input.paidPerMonth)}`],
    [`Due a month by this estimate: ${won(r.monthlyDue)}`, `계산상 받아야 할 월급: ${wonKo(r.monthlyDue)}`],
    [`Possible shortfall a month: ${won(r.gapPerMonth)}`, `한 달 차액(추정): ${wonKo(r.gapPerMonth)}`],
    s.eligible
      ? [`Severance estimate: ${won(s.amount)}, due by ${s.payBy} if the last day above is final`, `퇴직금 추정: ${wonKo(s.amount)}, 위 마지막 날에 퇴사했다면 지급 기한 ${s.payBy}`]
      : [`Severance: ${s.reason}`, s.serviceDays < 365 ? "퇴직금: 계속 근로 1년 미만" : "퇴직금: 주 15시간 미만"],
  ];
  const ask = ["Please check my contract, pay slips and work records, and tell me what I can claim.", "근로계약서, 급여명세서, 출퇴근 기록을 보고 청구할 수 있는 금액을 확인해 주세요."];
  return {
    ok: true,
    english: [...pairs.map((p) => p[0]), ask[0]].join("\n"),
    korean: [...pairs.map((p) => p[1]), ask[1]].join("\n"),
    bring: ["Contract, or messages about the wage", "Pay slips and bank records", "Work times: photos, bus card, chat, a diary"],
  };
}
