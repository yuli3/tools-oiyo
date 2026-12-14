import test from "node:test";
import assert from "node:assert/strict";
import { KR_LEDGER, ledgerJson, ledgerState } from "./kr-value-ledger.ts";
import { KR_RATES_2026 } from "../lib/kr-rates-2026.mjs";
import { krMinWage } from "../lib/kr-min-wage.ts";

test("every ledger value has a source address, a checked date and a unique id", () => {
  const ids = new Set<string>();
  for (const e of KR_LEDGER) {
    assert.ok(!ids.has(e.id), e.id);
    ids.add(e.id);
    assert.match(e.url, /^https:\/\//, e.id);
    assert.match(e.checked, /^\d{4}-\d{2}-\d{2}$/, e.id);
    assert.match(e.from, /^\d{4}-\d{2}-\d{2}$/, e.id);
    assert.ok(e.basis.length > 4 && Number.isFinite(e.number), e.id);
    for (const t of e.tools) assert.match(t.href, /^\/ko\/[a-z0-9-]+\/$/, e.id);
  }
});

test("ledger numbers are the same numbers the calculators use", () => {
  const by = (id: string) => KR_LEDGER.find((e) => e.id === id)!;
  assert.equal(by("min-wage-2026").number, krMinWage("2026-12-31").hourly);
  assert.equal(by("min-wage-2027").number, krMinWage("2027-01-01").hourly);
  assert.equal(by("health-rate-2026").number, KR_RATES_2026.health.total);
  assert.equal(by("employment-rate-2026").number, KR_RATES_2026.employment.total);
  assert.equal(by("pension-rate-2026").value, "9.5% (근로자 4.75%)");
  assert.equal(by("health-rate-2026").value, "7.19% (근로자 3.595%)");
});

test("values that only have an announcement are never shown as enacted", () => {
  for (const id of ["pension-rate-2027", "health-rate-2027", "ltc-rate-2027", "employment-rate-2027"]) {
    assert.equal(KR_LEDGER.find((e) => e.id === id)!.status, "announced", id);
  }
});

test("state follows the date, and the JSON carries a cite address per value", () => {
  const mw27 = KR_LEDGER.find((e) => e.id === "min-wage-2027")!;
  assert.equal(ledgerState(mw27, "2026-12-31"), "upcoming");
  assert.equal(ledgerState(mw27, "2027-01-01"), "current");
  assert.equal(ledgerState(KR_LEDGER.find((e) => e.id === "min-wage-2026")!, "2027-01-01"), "past");
  const j = ledgerJson();
  assert.equal(j.values.length, KR_LEDGER.length);
  assert.ok(j.values.every((v) => v.cite.endsWith(`#${v.id}`)));
});
