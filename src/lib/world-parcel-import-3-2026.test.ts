import test from "node:test";
import assert from "node:assert/strict";
import { twParcel } from "./world-parcel-import-3-2026.ts";

test("TW: NT$2,000 or less is exempt", () => {
  const r = twParcel({ value: 2000, dutyRatePct: 10 });
  assert.equal(r.exempt, true);
  assert.equal(r.total, 0);
});
test("TW: over NT$2,000 pays duty and 5% business tax on value + duty", () => {
  const r = twParcel({ value: 3000, dutyRatePct: 10 });
  assert.equal(r.duty, 300);
  assert.equal(r.businessTax, 165);
  assert.equal(r.total, 465);
});
test("TW: 7th import in a half-year loses the exemption", () => {
  assert.equal(twParcel({ value: 1000, dutyRatePct: 0, importsThisHalfYear: 6 }).exempt, true);
  const r = twParcel({ value: 1000, dutyRatePct: 0, importsThisHalfYear: 7 });
  assert.equal(r.exempt, false);
  assert.equal(r.businessTax, 50);
});
