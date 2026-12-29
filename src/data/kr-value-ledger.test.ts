import test from "node:test";
import assert from "node:assert/strict";
import { KR_LEDGER, ledgerJson, ledgerState } from "./kr-value-ledger.ts";
import { KR_RATES_2026 } from "../lib/kr-rates-2026.mjs";
import { krMinWage } from "../lib/kr-min-wage.ts";
import { existsSync } from "node:fs";

test("every ledger value has a source address, a checked date and a unique id", () => {
  const ids = new Set<string>();
  for (const e of KR_LEDGER) {
    assert.ok(!ids.has(e.id), e.id);
    ids.add(e.id);
    assert.match(e.url, /^https:\/\//, e.id);
    assert.match(e.checked, /^\d{4}-\d{2}-\d{2}$/, e.id);
    assert.match(e.from, /^\d{4}-\d{2}-\d{2}$/, e.id);
    assert.ok(e.basis.length > 4 && Number.isFinite(e.number), e.id);
    for (const t of e.tools) {
      assert.match(t.href, /^\/ko\/[a-z0-9-]+\/$/, e.id);
      assert.ok(existsSync(new URL(`../pages${t.href.slice(0, -1)}.astro`, import.meta.url)), `${e.id}: ${t.href} has no page`);
    }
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
  // 2026-12-29: 고용보험 2.0%는 시행령 제12조가 아직 1천분의 18이라 발표로 둔다.
  assert.equal(KR_LEDGER.find((e) => e.id === "employment-rate-2027")!.status, "announced");
  // 2026-12-29 원문 확인: 건강(시행령 제44조 1만분의 719), 장기요양(대통령령 제37003호 제4조 100만분의 9,994).
  for (const id of ["health-rate-2027", "ltc-rate-2027"]) {
    const e = KR_LEDGER.find((x) => x.id === id)!;
    assert.equal(e.status, "enacted", id);
    assert.match(e.url, /law\.go\.kr/, id);
    assert.equal(e.checked, "2026-12-29", id);
  }
  // 2026-12-27 원문 확인: 국민연금법 부칙(법률 제20903호) 제4조라 확정.
  const p27 = KR_LEDGER.find((e) => e.id === "pension-rate-2027")!;
  assert.equal(p27.status, "enacted");
  assert.match(p27.basis, /법률 제20903호/);
  assert.match(p27.url, /law\.go\.kr/);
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

test("tax rows read their numbers from the rates file and say when the start date was not checked", () => {
  const by = (id: string) => KR_LEDGER.find((e) => e.id === id)!;
  assert.equal(by("income-tax-brackets").value, "1,400만 원 이하 6% · 5,000만 원 이하 15% · 8,800만 원 이하 24% · 1.5억 원 이하 35% · 3억 원 이하 38% · 5억 원 이하 40% · 10억 원 이하 42% · 10억 원 초과 45%");
  assert.equal(by("inheritance-gift-brackets").value, "1억 원 이하 10% · 5억 원 이하 20% · 10억 원 이하 30% · 30억 원 이하 40% · 30억 원 초과 50%");
  assert.equal(by("gift-deduction-adult-child").number, KR_RATES_2026.inheritanceGift.giftDeductions.child_adult);
  assert.ok(by("inheritance-lump-sum").note);
  assert.equal(by("income-tax-brackets").note, undefined);
});

test("VAT rows come out of the calculator functions", () => {
  const by = (id: string) => KR_LEDGER.find((e) => e.id === id)!;
  assert.equal(by("vat-card-sales-credit").value, "발행금액의 1.3%, 연 10,000,000원 한도");
  assert.equal(by("vat-deemed-input-restaurant").value, "9/109");
  assert.equal(by("card-deduction-rates").value, "신용카드 15% · 체크카드·현금영수증 30% · 전통시장·대중교통 40%");
  assert.equal(by("vat-card-sales-credit").to, "2026-12-31");
  assert.equal(KR_LEDGER.length, 34);
});
