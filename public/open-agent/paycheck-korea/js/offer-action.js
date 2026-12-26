// A stateless read: does a job offer meet Korea's legal minimum? The page's assistant uses
// it, and so can any other agent site, such as a job board, through the action bridge.
import { FIELDS, RULES, monthlyDue } from "./pay.js";
const num = (k) => ({ type: "number", minimum: FIELDS[k].min, maximum: FIELDS[k].max, description: `${FIELDS[k].label} (${FIELDS[k].unit})` });
export function checkOffer(args) {
  const { offeredPerMonth, ...job } = args;
  const r = monthlyDue(job);
  if (!r.ok) return r;
  const problems = [];
  if (r.belowMinimumWage) problems.push(`The hourly wage is below the ${r.minimumWageYear} minimum of KRW ${r.minimumWage}.`);
  if (offeredPerMonth !== undefined && offeredPerMonth < r.monthlyDue) problems.push(`The monthly pay is KRW ${r.monthlyDue - offeredPerMonth} less than these hours require.`);
  if (r.overWeeklyLimit) problems.push("The hours are over 52 a week.");
  return { ...r, meetsLegalMinimum: problems.length === 0, problems, articles: ["minimumWage", "weeklyHoliday", "overtime"].map((a) => RULES.articles[a]), estimateOnly: true };
}
export function checkOfferAction(extra = {}) {
  return {
    name: "check_job_offer", effect: "read", ...extra,
    description: "Check whether a job offer in Korea meets the legal minimum: hourly minimum wage, weekly paid day off and overtime premium, with the lowest legal monthly pay before tax. It changes nothing and does not use the form. Ask for any missing value; do not assume one. date is a day on which the job is worked, because the minimum wage changes each January 1.",
    inputSchema: {
      type: "object", additionalProperties: false, required: ["hourlyWage", "daysPerWeek", "hoursPerDay", "fiveOrMoreWorkers", "date"],
      properties: {
        hourlyWage: num("hourlyWage"), daysPerWeek: num("daysPerWeek"), hoursPerDay: num("hoursPerDay"),
        fiveOrMoreWorkers: { type: "boolean", description: "Whether 5 or more people work there." },
        date: { type: "string", description: "A working day, as YYYY-MM-DD." },
        offeredPerMonth: { type: "number", minimum: 0, maximum: 100000000, description: "The monthly pay offered before tax, if one was stated (KRW)." },
      },
    },
    execute: checkOffer,
  };
}
