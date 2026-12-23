import { test } from "node:test";
import assert from "node:assert/strict";
import { printCost, swings, gramsFromVolume, krMarginalKwh, EXAMPLE_PRICES, type PrintJob } from "./print-cost.ts";

const job: PrintJob = { material: "pla", printer: "basic", grams: 150, hours: 0, pricePerKg: 25_000, kwhPrice: 250, waste: 0.1, printerPrice: 500_000, printerLifeHours: 5000, laborRate: 10_000, laborMinutes: 15, failRate: 0, markup: 1 };

test("시간을 비우면 무게÷속도로 어림", () => {
  const c = printCost(job);
  assert.equal(c.hoursEstimated, true);
  assert.equal(c.hours, 10);
  assert.equal(c.material, 150 * 1.1 / 1000 * 25_000); // 4125
  assert.equal(c.kwh, 1.2);
  assert.equal(c.electricity, 300);
  assert.equal(c.wear, 1000);
  assert.equal(c.labor, 2500);
  assert.equal(c.total, 4125 + 300 + 1000 + 2500);
  assert.equal(c.sellPrice, c.total * 2);
});

test("실패율은 재료·전기·마모만 기댓값으로 더함", () => {
  const c = printCost({ ...job, failRate: 0.2 });
  assert.ok(Math.abs(c.failure - (4125 + 300 + 1000) * 0.25) < 1e-9);
});

test("잘못된 입력은 0", () => {
  const c = printCost({ ...job, grams: NaN, laborMinutes: -5, printerLifeHours: 0 });
  assert.equal(c.total, 0);
  assert.equal(c.perGram, 0);
});

test("부피→무게, 한국 전기 한계 단가", () => {
  assert.equal(gramsFromVolume(100, "pla"), 124);
  const k = krMarginalKwh();
  assert.ok(k > 240 && k < 270, String(k));
  assert.equal(EXAMPLE_PRICES.KRW.kwh, k);
});

test("가장 크게 흔드는 가정이 먼저", () => {
  const s = swings(job);
  assert.equal(s.length, 5);
  assert.ok(Math.abs(s[0].delta) >= Math.abs(s[4].delta));
});
