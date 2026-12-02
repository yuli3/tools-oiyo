import assert from "node:assert/strict";
import test from "node:test";
import { esParo, esPlusvalia, esRentaEstimate } from "./es-gap-pack-2026.ts";

test("paro: 70 % then 60 %, duration table, typed-in caps", () => {
  const r = esParo({ base: 2_000, contributedDays: 800 });
  assert.equal(r.first, 1_400);
  assert.equal(r.after, 1_200);
  assert.equal(r.days, 240);
  assert.equal(esParo({ base: 3_000, max: 1_500 }).first, 1_500);
  assert.equal(esParo({ base: 1_000, contributedDays: 300 }).days, 0);
});

test("plusvalía: lower of the two methods, no gain, months proration", () => {
  const r = esPlusvalia({ landValue: 100_000, coefficient: 0.1, years: 8, salePrice: 300_000, purchasePrice: 280_000, landShare: 40, rate: 25 });
  assert.equal(r.objective, 10_000);
  assert.equal(r.real, 8_000);
  assert.equal(r.method, "real");
  assert.equal(r.tax, 2_000);
  assert.equal(esPlusvalia({ landValue: 100_000, coefficient: 0.1, years: 8, salePrice: 200_000, purchasePrice: 250_000, rate: 30 }).tax, 0);
  assert.equal(esPlusvalia({ landValue: 120_000, coefficient: 0.12, years: 0, months: 6, rate: 30 }).objective, 7_200);
  assert.equal(esPlusvalia({ landValue: 100_000, coefficient: 0.1, years: 3, reduction: 15, rate: 30 }).objective, 8_500);
});

test("renta estimate: refund or payment", () => {
  const r = esRentaEstimate({ base: 30_000, withheld: 6_000 });
  assert.equal(r.cuota, r.estatal + r.autonomica);
  assert.equal(r.status, r.cuota > 6_000 ? "pagar" : "devolver");
  assert.equal(esRentaEstimate({ base: 5_000, withheld: 100 }).status, "devolver");
});
