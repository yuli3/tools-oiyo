import { test } from "node:test";
import assert from "node:assert/strict";
import { sicknessBenefit } from "./kr-sickness-benefit.ts";

const base = { region: "anyang" as const, age: 45, incomeUnder120: true, employee: false, wage3m: 0, days3m: 92, daysOff: 20, usedDays: 0, exclusions: [] };

test("리플릿 예: 20일 못 일하면 13일 × 49,540원 = 644,020원", () => {
  const r = sicknessBenefit(base);
  assert.equal(r.payDays, 13);
  assert.equal(r.total, 644_020);
});

test("3단계 정률제: 평균임금 60%, 상·하한", () => {
  const hi = sicknessBenefit({ ...base, region: "wonju", incomeUnder120: false, employee: true, wage3m: 15_000_000, days3m: 92 });
  assert.equal(hi.daily, 68_100);
  const mid = sicknessBenefit({ ...base, region: "jeonju", employee: true, wage3m: 9_200_000, days3m: 92 });
  assert.equal(mid.daily, 60_000);
  const self = sicknessBenefit({ ...base, region: "jeonju", employee: false });
  assert.equal(self.daily, 49_540);
});

test("자격·대기기간·150일 한도", () => {
  assert.equal(sicknessBenefit({ ...base, region: "other" }).eligible, false);
  assert.equal(sicknessBenefit({ ...base, incomeUnder120: false }).eligible, false);
  assert.equal(sicknessBenefit({ ...base, region: "wonju", incomeUnder120: false }).eligible, true);
  assert.equal(sicknessBenefit({ ...base, daysOff: 7 }).eligible, false);
  assert.equal(sicknessBenefit({ ...base, daysOff: 200, usedDays: 100 }).payDays, 50);
  assert.equal(sicknessBenefit({ ...base, exclusions: ["carInsurance"] }).eligible, false);
});
