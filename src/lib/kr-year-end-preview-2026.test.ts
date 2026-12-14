import { test } from "node:test";
import assert from "node:assert/strict";
import { yearEndTimeline, tipsFor, YE_TIPS } from "./kr-year-end-preview-2026.ts";

test("year-end preview timeline", () => {
  const t = yearEndTimeline("2026-11-22");
  const by = Object.fromEntries(t.map((e) => [e.id, e]));
  assert.equal(by["preview-close"].daysLeft, 26);
  assert.equal(by["year-close"].daysLeft, 39);
  assert.equal(by["simplified"].date, null);
  assert.equal(by["simplified"].daysLeft, null);
  assert.equal(by["statement"].date, "2027-03-10");
  // 국세청 2026-12-02 일괄제공 안내의 1월 일정
  assert.equal(by["bulk-roster"].date, "2027-01-14");
  assert.equal(by["bulk-consent"].date, "2027-01-19");
  assert.equal(new Date("2027-01-19T00:00:00Z").getUTCDay(), 2);
  assert.equal(by["bulk-send"].date, "2027-01-20");
  const dec = yearEndTimeline("2026-12-26").filter((e) => e.daysLeft != null && e.daysLeft >= 0).sort((a, b) => a.daysLeft! - b.daysLeft!);
  assert.equal(dec[0].id, "year-close");
  assert.equal(dec[1].id, "bulk-roster");
  assert.equal(new Date("2027-05-31T00:00:00Z").getUTCDay(), 1);
  assert.equal(tipsFor("renter").some((x) => x.id === "rent"), true);
  assert.equal(tipsFor("single").some((x) => x.id === "rent"), false);
  assert.equal(tipsFor("all").length, YE_TIPS.length);
  assert.equal(tipsFor("parent").some((x) => x.id === "child"), true);
  assert.equal(tipsFor("renter").some((x) => x.id === "child"), false);
  assert.equal(new Set(YE_TIPS.map((x) => x.id)).size, YE_TIPS.length);
});
