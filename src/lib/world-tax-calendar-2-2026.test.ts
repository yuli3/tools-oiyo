import { test } from "node:test";
import assert from "node:assert/strict";
import { auTaxCalendar2026_27, caTaxCalendar2027 } from "./world-tax-calendar-2-2026.ts";

test("CA 2027: April 30 / June 15, instalments, GST quarterly, T2", () => {
  const a = caTaxCalendar2027({ selfEmployed: true, instalments: true, gst: "quarterly", employer: true, corpYearEnd: "2026-12-31", ccpc3Months: true, today: "2027-01-10" });
  const d = a.events.map((e) => e.date);
  assert.ok(d.includes("2027-04-30") && d.includes("2027-06-15"));
  assert.ok(d.includes("2027-03-15") && d.includes("2027-09-15") && d.includes("2027-12-15"));
  assert.ok(d.includes("2027-03-01")); // Feb 28 2027 is a Sunday → March 1
  assert.ok(d.includes("2027-04-30")); // quarter ending March 31 → April 30
  assert.ok(d.includes("2027-03-31")); // CCPC balance 3 months after Dec 31
  assert.ok(d.includes("2027-06-30")); // T2 six months after
  assert.equal(a.next?.date, "2027-03-01");
  assert.equal(a.daysLeft, 50);
});

test("AU 2026-27: quarterly BAS, 31 October, weekend shift", () => {
  const a = auTaxCalendar2026_27({ bas: "quarterly" });
  const d = a.events.map((e) => e.date);
  assert.deepEqual(d, ["2026-10-28", "2027-03-01", "2027-04-28", "2027-07-28", "2027-11-01"]);
  assert.equal(auTaxCalendar2026_27({ bas: "monthly", ownReturn: false }).events.length, 12);
});
