import { test } from "node:test";
import assert from "node:assert/strict";
import { auCompanyCalendar, caCompanyCalendar, cnCompanyCalendar, sgCompanyCalendar, twCompanyCalendar } from "./world-company-calendar-2-2026.ts";

const d = (r: { dates: { id: string; date: string }[] }, id: string) => r.dates.find((x) => x.id === id)?.date;

test("CN annual report by 30 June, CIT within 5 months, 60 days after closing", () => {
  const r = cnCompanyCalendar({ yearEnd: "2026-12-31", today: "2027-01-10" });
  assert.equal(d(r, "annual-report"), "2027-06-30");
  assert.equal(d(r, "cit"), "2027-05-31");
  assert.equal(r.next?.id, "cit");
  assert.equal(d(cnCompanyCalendar({ yearEnd: "2026-12-31", closedOn: "2026-08-31" }), "cit-close"), "2026-10-30");
});

test("TW 22-1 annual filing in March; change within 15 days", () => {
  assert.equal(d(twCompanyCalendar({ today: "2026-12-25" }), "annual"), "2027-03-31");
  assert.equal(d(twCompanyCalendar({ today: "2027-03-10" }), "annual"), "2027-03-31");
  assert.equal(d(twCompanyCalendar({ today: "2027-01-02", changedOn: "2027-01-05" }), "change"), "2027-01-20");
});

test("SG annual return 7 months (non-listed), 5 listed, +1 overseas branch register", () => {
  assert.equal(d(sgCompanyCalendar({ yearEnd: "2026-12-31" }), "ar"), "2027-07-31");
  assert.equal(d(sgCompanyCalendar({ yearEnd: "2026-12-31", listed: true }), "ar"), "2027-05-31");
  assert.equal(d(sgCompanyCalendar({ yearEnd: "2026-06-30", overseasBranchRegister: true }), "ar"), "2027-02-28");
});

test("CA T2 6 months, balance 2 or 3 months, annual return 60 days after anniversary", () => {
  const r = caCompanyCalendar({ yearEnd: "2026-12-31", incorporated: "2020-03-15", today: "2027-01-05" });
  assert.equal(d(r, "t2"), "2027-06-30");
  assert.equal(d(r, "balance"), "2027-03-01"); // 28 Feb 2027 is a Sunday
  assert.equal(d(caCompanyCalendar({ yearEnd: "2026-12-31", ccpcSmallBusiness: true }), "balance"), "2027-03-31");
  assert.equal(d(r, "annual-return"), "2027-05-14");
});

test("AU annual review: fix in 28 days, fee 2 months", () => {
  const r = auCompanyCalendar({ registered: "2019-04-10", today: "2027-01-05" });
  assert.equal(d(r, "review"), "2027-04-10");
  assert.equal(d(r, "fix"), "2027-05-08");
  assert.equal(d(r, "fee"), "2027-06-10");
});

test("missing inputs give a warning, not dates", () => {
  assert.equal(sgCompanyCalendar({}).dates.length, 0);
  assert.equal(auCompanyCalendar({}).dates.length, 0);
});
