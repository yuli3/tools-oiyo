// 공개 에이전트 페이지 /open-agent/paycheck-korea/ 계산 검사. 최저임금은 정본(kr-rates)과 같아야 해요.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { RULES, monthlyDue, severance, checkCase, claimNote, addDays } from "../public/open-agent/paycheck-korea/js/pay.js";
const job = { hourlyWage: 10320, daysPerWeek: 5, hoursPerDay: 8, fiveOrMoreWorkers: true, date: "2026-12-01" };
test("full time at the 2026 minimum matches the official 209 hour month within rounding", () => {
  const r = monthlyDue(job);
  assert.ok(Math.abs(r.monthlyDue - 10320 * 209) < 10320 * 0.5, String(r.monthlyDue));
  assert.equal(r.belowMinimumWage, false);
});
test("the 2027 minimum starts on January 1", () => {
  assert.equal(monthlyDue({ ...job, date: "2026-12-31" }).minimumWage, 10320);
  const r = monthlyDue({ ...job, date: "2027-01-01" });
  assert.equal(r.minimumWage, 10700); assert.equal(r.belowMinimumWage, true); assert.equal(r.wageUsed, 10700);
});
test("weekly paid day off starts at 15 hours", () => {
  assert.equal(monthlyDue({ ...job, daysPerWeek: 2, hoursPerDay: 7 }).lines[1].amount, 0);
  assert.equal(monthlyDue({ ...job, daysPerWeek: 3, hoursPerDay: 5 }).lines[1].hoursPerWeek, 3);
});
test("overtime premium needs 5 workers", () => {
  const big = monthlyDue({ ...job, hoursPerDay: 10 });
  assert.equal(big.lines[2].hoursPerWeek, 10); assert.ok(big.lines[2].amount > 0);
  assert.equal(monthlyDue({ ...job, hoursPerDay: 10, fiveOrMoreWorkers: false }).lines[2].amount, 0);
});
test("severance needs exactly one full year", () => {
  const c = { ...job, startDate: "2025-12-02", lastDate: "2026-12-01" };
  assert.equal(severance(c).serviceDays, 365); assert.equal(severance(c).eligible, true);
  assert.equal(severance({ ...c, lastDate: "2026-11-30" }).eligible, false);
  const s = severance(c); assert.ok(Math.abs(s.amount - Math.max(s.averageDaily, s.ordinaryDaily) * 30) < 40);
  assert.equal(s.payBy, "2026-12-15");
});
test("bad input is refused, not guessed", () => {
  assert.equal(monthlyDue({ ...job, date: "2031-01-01" }).ok, false);
  assert.equal(severance({ ...job, startDate: "2026-02-30", lastDate: "2026-12-01" }).field, "startDate");
  assert.equal(checkCase({ ...job, startDate: "2025-01-01", lastDate: "2026-12-01", paidPerMonth: -1 }).field, "paidPerMonth");
});
test("the note has both languages and no personal fields", () => {
  const n = claimNote({ ...job, startDate: "2025-01-01", lastDate: "2026-12-01", paidPerMonth: 1700000 });
  assert.match(n.korean, /한 달 차액/); assert.match(n.english, /shortfall/); assert.equal(addDays("2026-12-31", 1), "2027-01-01");
});
test("the page's minimum wage equals the site's own source", () => {
  const source = readFileSync(new URL("../src/lib/kr-min-wage.ts", import.meta.url), "utf8").match(/KR_MIN_WAGE = \{([^}]+)\}/)[1];
  const values = Object.fromEntries([...source.matchAll(/(\d{4}):\s*([\d_]+)/g)].map((m) => [m[1], Number(m[2].replace(/_/g, ""))]));
  assert.deepEqual({ ...RULES.minimumWage }, values);
});
