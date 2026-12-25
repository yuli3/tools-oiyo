import { test } from "node:test";
import assert from "node:assert/strict";
import { auParcel, euParcel, sgParcel, cnCrossBorder } from "./world-parcel-import-2-2026.ts";

test("EU: €3 per kind of goods up to €150 from 1 July 2026, VAT on value + shipping + duty", () => {
  const r = euParcel({ country: "de", value: 40, shipping: 5, lines: 2 });
  assert.equal(r.flatDuty, 6);
  assert.equal(r.vat, Math.round((40 + 5 + 6) * 0.19 * 100) / 100);
  assert.equal(euParcel({ country: "fr", value: 40, lines: 1 }).vatRate, 0.2);
  assert.equal(euParcel({ country: "es", value: 40, lines: 1 }).vatRate, 0.21);
  assert.equal(euParcel({ country: "de", value: 40, date: "2026-06-30" }).flatDuty, 0);
  assert.equal(euParcel({ country: "de", value: 40, date: "2028-07-01" }).flatDuty, 0);
  const over = euParcel({ country: "es", value: 151 });
  assert.equal(over.low, false);
  assert.equal(over.flatDuty, 0);
});

test("Australia: A$1,000 splits checkout GST from border GST", () => {
  assert.equal(auParcel({ value: 1000 }).where, "checkout");
  assert.equal(auParcel({ value: 200, sellerRegistered: false }).gst, 0);
  const b = auParcel({ value: 1200 });
  assert.equal(b.where, "border");
  assert.equal(b.gst, 120);
});

test("Singapore: S$400 low-value rules", () => {
  assert.equal(sgParcel({ value: 300 }).where, "checkout");
  assert.equal(sgParcel({ value: 300, sellerRegistered: false }).where, "relief");
  assert.equal(sgParcel({ value: 300, sellerRegistered: false, liquorOrTobacco: true }).where, "import");
  assert.equal(sgParcel({ value: 380, cif: 420, sellerRegistered: false }).gst, 37.8);
  assert.equal(sgParcel({ value: 300, airOrPost: false, sellerRegistered: false }).where, "import");
});

test("China cross-border retail: 0% duty, 70% of VAT, ¥5,000 / ¥26,000", () => {
  const a = cnCrossBorder({ value: 1000 });
  assert.equal(a.where, "limit");
  assert.equal(a.tax, 91);
  assert.equal(a.yearRemaining, 25000);
  assert.equal(cnCrossBorder({ value: 1000, consumptionRate: 0.15 }).tax, Math.round((1000 / 0.85 * 0.15 + (1000 + 1000 / 0.85 * 0.15) * 0.13) * 0.7 * 100) / 100);
  assert.equal(cnCrossBorder({ value: 6000 }).where, "full");
  assert.equal(cnCrossBorder({ value: 3000, boughtThisYear: 24000 }).where, "general");
});
