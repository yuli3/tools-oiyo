import { test } from "node:test";
import assert from "node:assert/strict";
import { withholding2 } from "./world-withholding-2-2026.ts";

test("KR 20% and 14% bond interest", () => {
  assert.equal(withholding2({ country: "KR", type: "interest", amount: 1_000_000 }).tax, 200_000);
  assert.equal(withholding2({ country: "KR", type: "interest", amount: 1_000_000, krGovBond: true }).tax, 140_000);
  assert.equal(withholding2({ country: "KR", type: "rent", amount: 1_000_000 }).tax, null);
});
test("UK, CN, SG, CA, AU headline rates", () => {
  assert.equal(withholding2({ country: "UK", type: "rent", amount: 1_000 }).tax, 200);
  assert.equal(withholding2({ country: "CN", type: "dividend", amount: 1_000 }).tax, 100);
  assert.equal(withholding2({ country: "CN", type: "dividend", amount: 1_000, enterprise: false }).tax, null);
  assert.equal(withholding2({ country: "SG", type: "services", amount: 1_000 }).tax, 170);
  assert.equal(withholding2({ country: "SG", type: "director", amount: 1_000 }).tax, 240);
  assert.equal(withholding2({ country: "CA", type: "dividend", amount: 1_000 }).net, 750);
  assert.equal(withholding2({ country: "AU", type: "interest", amount: 1_000 }).tax, 100);
  assert.equal(withholding2({ country: "AU", type: "royalty", amount: 1_000 }).tax, 300);
});
