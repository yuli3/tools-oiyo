import { test } from "node:test";
import assert from "node:assert/strict";
import { quitCalendar } from "./kr-quit-calendar-2026.ts";

const day = (r: ReturnType<typeof quitCalendar>, id: string) => r.events.find((e) => e.id === id)?.date;

test("퇴직금 지급 기한은 마지막 근무일 + 14일, 구직급여는 이직 다음 날부터 12개월", () => {
  const r = quitCalendar({ start: "2023-01-01", last: "2026-12-31", monthlyWage: 3_500_000, involuntary: true });
  assert.equal(r.quitDay, "2027-01-01");
  assert.equal(day(r, "pay"), "2027-01-14");
  assert.equal(day(r, "benefit-end"), "2027-12-31");
  assert.equal(r.unemployment.days, 180); // 피보험 3~5년, 50세 미만
  assert.equal(day(r, "report"), "2027-06-28"); // 12-31 - (180 + 7) + 1
  assert.equal(day(r, "may"), "2027-05-31");
  assert.equal(day(r, "severance-limit"), "2029-12-31");
  // 1일 상실 → 그 달부터 지역 → 2월 10일 납부기한 → 4월 10일까지
  assert.equal(r.continueInsurance.deadline, "2027-04-10");
});

test("딱 1년이면 퇴직금은 생기지만 연차 15일은 하루 차이로 안 생겨요", () => {
  const r = quitCalendar({ start: "2025-01-02", last: "2026-01-01", monthlyWage: 3_000_000, involuntary: true });
  assert.equal(r.severanceEligible, true);
  assert.equal(r.severance.gross, 2_967_032);
  assert.ok(r.tips.some((t) => t.id === "leave-next" && t.title.includes("하루만") && t.title.includes("15일")));
  assert.ok(r.tips.some((t) => t.id === "month-start"));
});

test("1년 하루 전이면 퇴직금 0원, 하루 더 다니라는 안내와 구직급여 구간 안내", () => {
  const r = quitCalendar({ start: "2025-03-02", last: "2026-02-28", monthlyWage: 3_000_000, involuntary: true });
  assert.equal(r.severanceEligible, false);
  assert.equal(r.severance.gross, 0);
  assert.equal(r.oneYearLast, "2026-03-01");
  assert.ok(r.tips.some((t) => t.id === "severance-1y" && t.title.startsWith("1일")));
  assert.ok(r.tips.some((t) => t.id === "insured-band" && t.title.includes("30일")));
  assert.equal(day(r, "severance-limit"), undefined);
});

test("자진 퇴사면 구직급여 날짜를 넣지 않고, 월 중간 상실은 다음 달부터 지역보험료", () => {
  const r = quitCalendar({ start: "2024-02-01", last: "2027-01-15", monthlyWage: 3_000_000, involuntary: false });
  assert.equal(day(r, "report"), undefined);
  assert.equal(r.unemployment.total, 0);
  assert.equal(r.continueInsurance.firstDue, "2027-03-10");
  assert.equal(r.continueInsurance.deadline, "2027-05-10");
});

test("잘못된 입력은 막아요", () => {
  assert.throws(() => quitCalendar({ start: "2026-05-01", last: "2026-04-01", monthlyWage: 3e6, involuntary: true }));
  assert.throws(() => quitCalendar({ start: "2025-01-01", last: "2026-02-30", monthlyWage: 3e6, involuntary: true }), /date/);
  assert.throws(() => quitCalendar({ start: "2026-5-1", last: "2026-06-01", monthlyWage: 3e6, involuntary: true }));
});

test("이전 직장을 합쳐 1년이 넘으면 임의계속가입 마감도 보여 줘요", () => {
  const r = quitCalendar({ start: "2026-06-01", last: "2026-12-31", monthlyWage: 3e6, involuntary: true, insuredYears: 1.5 });
  assert.equal(r.continueInsurance.eligible, true);
  assert.equal(day(r, "continue"), "2027-04-10");
});
