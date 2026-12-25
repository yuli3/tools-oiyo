import { test } from "node:test";
import assert from "node:assert/strict";
import { anniversary, nswDebtClaim, onClaims, sgSmallClaims } from "./world-claims-2026.ts";

test("anniversary handles 29 February", () => {
  assert.equal(anniversary("2024-02-29", 2), "2026-02-28");
  assert.equal(anniversary("2026-12-25", 6), "2032-12-25");
});

test("Singapore SCT: $20,000 / $30,000 with consent, 2 years", () => {
  assert.equal(sgSmallClaims({ amount: 25_000, eventDate: "2025-06-01", today: "2026-12-25" }).eligible, false);
  const b = sgSmallClaims({ amount: 25_000, eventDate: "2025-06-01", consent: true, today: "2026-12-25" });
  assert.equal(b.eligible, true);
  assert.equal(b.deadline, "2027-06-01");
  assert.equal(sgSmallClaims({ amount: 5_000, eventDate: "2024-01-01", today: "2026-12-25" }).eligible, false);
});

test("Ontario: $50,000, 2 years from discovery capped by 15 years from the act", () => {
  assert.equal(onClaims({ amount: 40_000, discovered: "2026-03-10", today: "2026-12-25" }).deadline, "2028-03-10");
  assert.equal(onClaims({ amount: 40_000, discovered: "2026-03-10", actDate: "2012-01-01", today: "2026-12-25" }).deadline, "2027-01-01");
});

test("NSW: division by amount, 6 years from the latest event", () => {
  const r = nswDebtClaim({ amount: 15_000, owedFrom: "2020-05-01", lastPayment: "2022-08-15", today: "2026-12-25" });
  assert.equal(r.division, "Small Claims Division");
  assert.equal(r.deadline, "2028-08-15");
  assert.equal(nswDebtClaim({ amount: 50_000, owedFrom: "2020-05-01", today: "2026-12-25" }).division, "General Division");
});
