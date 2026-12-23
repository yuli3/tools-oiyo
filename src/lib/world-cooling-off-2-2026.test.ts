import { test } from "node:test";
import assert from "node:assert/strict";
import { auUnsolicitedCoolingOff, caOntarioCoolingOff, krWithdrawal, sgCancellationPeriod } from "./world-cooling-off-2-2026.ts";

test("KR: 7일, 방문 14일, 광고와 다르면 3개월·30일 중 먼저", () => {
  const a = krWithdrawal({ received: "2027-03-02", today: "2027-03-05" });
  assert.equal(a.last, "2027-03-09");
  assert.equal(a.open, true);
  assert.equal(krWithdrawal({ kind: "door", received: "2027-03-02" }).last, "2027-03-16");
  assert.equal(krWithdrawal({ received: "2027-03-02", notAsAdvertised: true, learned: "2027-04-01" }).last, "2027-05-03"); // 30일 = 5/1(토) → 5/3
  assert.equal(krWithdrawal({ received: "2027-03-02", notAsAdvertised: true }).last, "2027-06-02");
});

test("CA Ontario: 10 days after the copy", () => {
  assert.equal(caOntarioCoolingOff({ copyReceived: "2027-01-05" }).last, "2027-01-15");
});

test("AU: 10 business days, 3 or 6 months if rules broken", () => {
  assert.equal(auUnsolicitedCoolingOff({ signed: "2027-01-08" }).last, "2027-01-22"); // Fri → Mon 11 … Fri 22
  assert.equal(auUnsolicitedCoolingOff({ signed: "2027-01-08", brokeRules: "supplied" }).last, "2027-07-08");
});

test("SG: 5 days excluding weekends, from the later notice", () => {
  assert.equal(sgCancellationPeriod({ entered: "2027-01-08" }).last, "2027-01-15");
  assert.equal(sgCancellationPeriod({ entered: "2027-01-08", noticeGiven: "2027-01-11" }).last, "2027-01-18");
});
