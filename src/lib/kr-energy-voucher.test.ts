import { test } from "node:test";
import assert from "node:assert/strict";
import { checkVoucher, monthsUntilUseEnd } from "./kr-energy-voucher.ts";

const base = { benefit: "livelihood" as const, traits: ["elderly" as const], householdSize: 2, otherWinterAid: false, used: 0, today: "2026-12-17" };

test("2026년도 세대원 수별 총액", () => {
  assert.equal(checkVoucher({ ...base, householdSize: 1 }).amount, 295_200);
  assert.equal(checkVoucher(base).amount, 407_500);
  assert.equal(checkVoucher({ ...base, householdSize: 3 }).amount, 532_700);
  assert.equal(checkVoucher({ ...base, householdSize: 6 }).amount, 701_300);
  assert.equal(checkVoucher({ ...base, otherWinterAid: true }).amount, 58_800);
});

test("소득·특성 기준을 둘 다 맞아야 해요", () => {
  assert.equal(checkVoucher({ ...base, benefit: "none" }).eligible, false);
  assert.equal(checkVoucher({ ...base, traits: [] }).eligible, false);
  assert.equal(checkVoucher({ ...base, traits: [] }).amount, 0);
});

test("남은 금액과 남은 달", () => {
  assert.equal(monthsUntilUseEnd("2026-12-17"), 6);
  const r = checkVoucher({ ...base, used: 100_000 });
  assert.equal(r.remaining, 307_500);
  assert.equal(r.perMonthLeft, 51_250);
  assert.equal(r.applyDaysLeft, 14);
});
