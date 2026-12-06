import assert from "node:assert/strict";
import test from "node:test";
import { caCppEi, caFederalTermination, caFhsaRoom, caGstRegistration, caRrspRoom, caSelfEmployed, caTfsaRoom } from "./ca-gap-pack-2026.ts";

test("RRSP, TFSA, FHSA room", () => {
  assert.equal(caRrspRoom({ year: 2026, earnedIncomePrev: 100_000 }).created, 18_000);
  assert.equal(caRrspRoom({ year: 2026, earnedIncomePrev: 300_000, pensionAdjustment: 5_000, unusedRoom: 1_000 }).total, 29_810);
  assert.equal(caTfsaRoom({ birthYear: 1980, year: 2026 }).total, 109_000);
  assert.equal(caTfsaRoom({ birthYear: 2006, year: 2027 }).total, 28_500);
  assert.equal(caFhsaRoom({ prior: [] }).room, 8_000);
  assert.equal(caFhsaRoom({ prior: [0] }).room, 16_000);
  assert.equal(caFhsaRoom({ prior: [0, 0] }).room, 16_000);
  assert.equal(caFhsaRoom({ prior: [8_000, 8_000, 8_000, 8_000, 5_000] }).room, 3_000);
});

test("CPP, CPP2, EI", () => {
  const e = caCppEi({ earnings: 100_000, year: 2026 });
  assert.deepEqual([e.cpp, e.cpp2, e.ei, e.employerEi], [4_230.45, 416, 1_123.07, 1_572.3]);
  const s = caCppEi({ earnings: 100_000, worker: "self", year: 2026 });
  assert.equal(s.worker, 9_292.9);
  assert.equal(caCppEi({ earnings: 100_000, year: 2027 }).cpp, 4_209);
  assert.equal(caCppEi({ earnings: 100_000, year: 2027 }).ei, 1_161.12);
  assert.ok(caSelfEmployed({ netIncome: 60_000 }).setAside > 0);
});

test("GST/HST small supplier", () => {
  assert.equal(caGstRegistration({ quarters: [5_000, 5_000, 5_000, 5_000] }).status, "small");
  assert.equal(caGstRegistration({ quarters: [10_000, 10_000, 10_000, 5_000] }).status, "after-month");
  assert.equal(caGstRegistration({ quarters: [0, 0, 0, 31_000] }).status, "now");
  assert.equal(caGstRegistration({ quarters: [10_000, 10_000, 10_000, 5_000], publicServiceBody: true }).status, "small");
  assert.equal(caGstRegistration({ quarters: [1], taxiOrRideShare: true }).status, "taxi");
});

test("Federal termination", () => {
  assert.equal(caFederalTermination({ years: 0, months: 2, weeklyWage: 1_000 }).noticeWeeks, 0);
  assert.equal(caFederalTermination({ years: 2, weeklyWage: 1_000 }).noticeWeeks, 2);
  const r = caFederalTermination({ years: 5, weeklyWage: 1_000 });
  assert.deepEqual([r.noticeWeeks, r.severanceDays, r.payInLieu, r.severance], [5, 10, 5_000, 2_000]);
  assert.equal(caFederalTermination({ years: 12, weeklyWage: 1_000 }).noticeWeeks, 8);
  assert.equal(caFederalTermination({ years: 1, weeklyWage: 1_000 }).severanceDays, 5);
  assert.equal(caFederalTermination({ years: 5, weeklyWage: 1_000, justCause: true }).total, 0);
});
