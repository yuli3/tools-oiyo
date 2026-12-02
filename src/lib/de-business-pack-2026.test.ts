import test from "node:test";
import assert from "node:assert/strict";
import { DE_LAENDER, DE_MINIJOB_RATES, deEmployerCost, deGrunderwerbsteuer, deMinijob, deTaxCalendar } from "./de-business-pack-2026.ts";

test("Steuerkalender 2026: shifted dates and what is next", () => {
  const r = deTaxCalendar({ today: "2026-01-01", vat: "monthly", prepayments: true, tradeTax: true });
  assert.equal(r.next?.date, "2026-01-12");
  assert.ok(r.all.some((d) => d.date === "2026-05-11" && d.label.includes("April")));
  assert.ok(r.all.some((d) => d.date === "2026-08-17" && d.label.includes("Gewerbesteuer")));
  const q = deTaxCalendar({ today: "2026-12-02", vat: "quarterly", advised: true });
  assert.equal(q.all.filter((d) => d.id.startsWith("ustq")).length, 4);
  assert.equal(q.next?.date, "2027-03-01");
  const late = deTaxCalendar({ today: "2026-12-02", vat: "none" });
  assert.equal(late.upcoming.length, 0);
  assert.match(late.items[0].text, /abgelaufen/);
});

test("Grunderwerbsteuer: 16 Länder, Bremen 5,5 %, Bayern 3,5 %", () => {
  assert.equal(DE_LAENDER.length, 16);
  assert.equal(deGrunderwerbsteuer({ price: 400_000, land: "HB" }).tax, 22_000);
  assert.equal(deGrunderwerbsteuer({ price: 400_000, land: "BY" }).tax, 14_000);
  const r = deGrunderwerbsteuer({ price: 400_000, land: "NW", inventory: 20_000 });
  assert.equal(r.ok && r.base, 380_000);
  assert.equal(r.ok && r.tax, 24_700);
});

test("Minijob 2026: Pauschalen 31,17 % gewerblich und 14,62 % im Haushalt", () => {
  const sum = (o: Record<string, number>) => Math.round((o.kv + o.rv + o.tax + o.u1 + o.u2 + o.insolvency + o.accident) * 100) / 100;
  assert.equal(sum(DE_MINIJOB_RATES.business), 31.17);
  assert.equal(sum(DE_MINIJOB_RATES.household), 14.62);
  const r = deMinijob({ monthlyPay: 603, hours: 43, kind: "business" });
  assert.equal(r.zone, "minijob");
  assert.equal(r.employer?.total, 187.95);
  assert.equal(r.employeeRv, 21.71);
  assert.equal(r.net, 581.29);
  assert.equal(deMinijob({ monthlyPay: 603, hours: 50, kind: "business" }).items[0].tone, "warn");
  const mid = deMinijob({ monthlyPay: 900, kind: "business" });
  assert.equal(mid.zone, "midijob");
  assert.equal(mid.employer, null);
  assert.equal(deMinijob({ monthlyPay: 2_500, kind: "business" }).zone, "regular");
  assert.equal(deMinijob({ monthlyPay: 500, kind: "household", rvExempt: true }).employeeRv, 0);
});

test("Arbeitgeberkosten 2026: Beitragsbemessungsgrenzen greifen", () => {
  const r = deEmployerCost({ monthlyGross: 4_000 });
  assert.equal(r.parts.kv, 350);
  assert.equal(r.parts.rv, 372);
  assert.equal(r.parts.alv, 52);
  assert.equal(r.parts.pv, 72);
  assert.equal(r.parts.insolvency, 6);
  assert.equal(r.total, 852);
  const high = deEmployerCost({ monthlyGross: 10_000 });
  assert.equal(high.parts.kv, 508.59);
  assert.equal(high.parts.rv, 785.85);
  assert.match(deEmployerCost({ monthlyGross: 500 }).items[0].text, /Minijob/);
});

test("AfA: linear, degressive with switch, electric vehicle", async () => {
  const { deAfa } = await import("./de-business-pack-2026.ts");
  const lin = deAfa({ cost: 12_000, life: 5, purchase: "2026-07-10", method: "linear" });
  assert.deepEqual(lin.rows.map((r) => r.amount), [1200, 2400, 2400, 2400, 2400, 1200]);
  const deg = deAfa({ cost: 10_000, life: 5, purchase: "2026-01-15", method: "degressive" });
  assert.equal(deg.rate, 30);
  assert.equal(deg.rows[0].amount, 3000);
  assert.equal(deg.rows[1].amount, 2100);
  assert.equal(deg.rows.at(-1)!.rest, 0);
  assert.equal(r2sum(deg.rows.map((r) => r.amount)), 10_000);
  assert.equal(deg.rows.length, 5);
  const old = deAfa({ cost: 10_000, life: 5, purchase: "2025-06-30", method: "degressive" });
  assert.equal(old.method, "linear");
  const ev = deAfa({ cost: 40_000, life: 6, purchase: "2026-11-01", method: "ev" });
  assert.deepEqual(ev.rows.map((r) => r.amount), [30000, 4000, 2000, 2000, 1200, 800]);
  const long = deAfa({ cost: 9_000, life: 13, purchase: "2026-04-01", method: "degressive" });
  assert.equal(long.rate, 23.08);
  assert.equal(r2sum(long.rows.map((r) => r.amount)), 9_000);
});
function r2sum(a: number[]) { return Math.round(a.reduce((s, n) => s + n, 0) * 100) / 100; }
