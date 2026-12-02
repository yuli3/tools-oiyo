import assert from "node:assert/strict";
import test from "node:test";
import { SG_DUE_2026, sgBsd, sgDueDates, sgStampDuty, sgTdsr } from "./sg-gap-pack-2026.ts";

test("BSD tiers and ABSD rates", () => {
  assert.equal(sgBsd(180_000), 1_800);
  assert.equal(sgBsd(1_000_000), 24_600);
  assert.equal(sgBsd(1_500_000), 44_600);
  assert.equal(sgBsd(3_000_000), 119_600);
  assert.equal(sgBsd(4_000_000), 179_600);
  assert.equal(sgBsd(4_000_000, false), 169_600);
  assert.equal(sgStampDuty({ value: 1_000_000, buyer: "sc", propertyCount: 1 }).absd, 0);
  assert.equal(sgStampDuty({ value: 1_000_000, buyer: "sc", propertyCount: 2 }).absd, 200_000);
  assert.equal(sgStampDuty({ value: 1_000_000, buyer: "spr", propertyCount: 1 }).absd, 50_000);
  assert.equal(sgStampDuty({ value: 1_000_000, buyer: "foreigner" }).total, 624_600);
  assert.equal(sgStampDuty({ value: 1_000_000, buyer: "foreigner", residential: false }).absd, 0);
});

test("IRAS due dates 2026", () => {
  assert.equal(SG_DUE_2026.length, 16);
  const r = sgDueDates({ type: "all", today: "2026-12-02" });
  assert.equal(r.next?.date, "2026-12-31");
  assert.equal(r.days, 29);
  assert.equal(sgDueDates({ type: "gst", today: "2026-12-02" }).next, null);
  assert.equal(sgDueDates({ type: "individual", today: "2026-01-01" }).next?.date, "2026-04-18");
});

test("TDSR and MSR", () => {
  const r = sgTdsr({ fixedIncome: 10_000, otherDebts: 500, years: 25, ratePct: 2 });
  assert.equal(r.rate, 0.04);
  assert.equal(r.room, 5_000);
  assert.ok(r.maxLoan > 940_000 && r.maxLoan < 950_000);
  assert.equal(sgTdsr({ fixedIncome: 5_000, variableIncome: 1_000, years: 25 }).income, 5_700);
  assert.equal(sgTdsr({ fixedIncome: 10_000, years: 25, msrApplies: true }).room, 3_000);
  assert.equal(sgTdsr({ fixedIncome: 10_000, years: 25, loan: 2_000_000 }).pass, false);
  assert.equal(sgTdsr({ fixedIncome: 10_000, years: 25, loan: 500_000 }).pass, true);
});
