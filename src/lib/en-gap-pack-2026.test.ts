import assert from "node:assert/strict";
import test from "node:test";
import { US_NEXUS, ukMtdCheck, usNexusAll, usNexusCheck } from "./en-gap-pack-2026.ts";

test("MTD thresholds and start dates", () => {
  assert.equal(ukMtdCheck({ selfEmployment: 40_000, property: 15_000 }).start, "2026-04-06");
  assert.equal(ukMtdCheck({ selfEmployment: 50_000, property: 0 }).start, "2027-04-06");
  assert.equal(ukMtdCheck({ selfEmployment: 25_000, property: 0 }).start, "2028-04-06");
  assert.equal(ukMtdCheck({ selfEmployment: 20_000, property: 0 }).status, "not-yet");
  assert.equal(ukMtdCheck({ selfEmployment: 90_000, property: 0, partnershipOnly: true }).status, "partnership");
});

test("US nexus: or / and / sales-only states", () => {
  assert.equal(US_NEXUS.length, 52);
  assert.equal(usNexusCheck({ state: "OR", sales: 9e6 }).status, "no-sales-tax");
  assert.equal(usNexusCheck({ state: "GA", sales: 10_000, transactions: 200 }).status, "over");
  assert.equal(usNexusCheck({ state: "NY", sales: 600_000, transactions: 50 }).status, "near");
  assert.equal(usNexusCheck({ state: "NY", sales: 600_000, transactions: 100 }).status, "over");
  assert.equal(usNexusCheck({ state: "CA", sales: 100_001 }).status, "under");
  assert.equal(usNexusCheck({ state: "TX", sales: 450_000 }).status, "near");
  assert.equal(usNexusCheck({ state: "WA", sales: 100_000 }).status, "near");
  assert.ok(!usNexusAll(150_000).includes("CA"));
  assert.ok(usNexusAll(150_000).includes("WA"));
});
