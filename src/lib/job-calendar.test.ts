import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addMonth,
  byDeadline,
  jobsIcs,
  monthGrid,
  startMonth,
} from "./job-calendar.ts";

test("monthGrid: 2026년 12월은 화요일 시작, 5주", () => {
  const g = monthGrid({ y: 2026, m: 12 });
  assert.equal(g.length, 5);
  assert.deepEqual(g[0].slice(0, 3), [null, null, "2026-12-01"]);
  assert.equal(g.flat().filter(Boolean).length, 31);
  assert.equal(g.at(-1)?.filter(Boolean).at(-1), "2026-12-31");
  assert.equal(monthGrid({ y: 2027, m: 2 }).flat().filter(Boolean).length, 28);
});

test("addMonth 해 넘김", () => {
  assert.deepEqual(addMonth({ y: 2026, m: 12 }, 1), { y: 2027, m: 1 });
  assert.deepEqual(addMonth({ y: 2027, m: 1 }, -1), { y: 2026, m: 12 });
});

test("byDeadline: 마감일 없는 공고는 따로, 빠지지 않음", () => {
  const jobs = [
    { applyEnd: "2026-12-26" },
    { applyEnd: undefined },
    { applyEnd: "2026-12-26" },
    { applyEnd: "2027-01-05" },
  ];
  const { days, none } = byDeadline(jobs);
  assert.equal(days.get("2026-12-26")?.length, 2);
  assert.equal(none.length, 1);
  assert.equal([...days.values()].flat().length + none.length, jobs.length);
  assert.deepEqual(startMonth(days, "2026-12-27"), { y: 2027, m: 1 });
  assert.deepEqual(startMonth(new Map(), "2026-12-24"), { y: 2026, m: 12 });
});

test("jobsIcs: 마감일 있는 공고만, 하루짜리, 쉼표 이스케이프", () => {
  const ics = jobsIcs(
    [
      {
        id: "alio:1",
        org: "한국수자원공사",
        title: "기간제, 채용",
        url: "https://x/1",
        applyEnd: "2026-12-31",
      },
      { id: "dj:2", org: "중구", title: "채용", url: "https://x/2" },
    ],
    "2026-12-24T06:30:00.000Z",
  );
  assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 1);
  assert.match(ics, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
  assert.match(ics, /기간제\\, 채용/);
  assert.match(ics, /DTSTAMP:20261224T063000Z/);
});
