import { test } from "node:test";
import assert from "node:assert/strict";
import { paymentDaysLate, vatPenalty } from "./kr-vat-2026.ts";

const late = (deadline: string, filed: string, tax = 3_000_000) => vatPenalty({ filing: "late", tax, fraud: false, deadline, filed, invoice: "none", supply: 0 });

test("2026년 하반기 기한은 납부한 날을 뺀다 (법률 제21212호)", () => {
  const r = late("2026-07-27", "2026-08-10");
  assert.equal(r.daysLate, 13);
  assert.equal(r.reliefBand, "1개월 이내 50%");
  assert.equal(r.total, 300_000 + 8_580);
  assert.equal(paymentDaysLate("2026-06-30", "2026-07-07"), 7);
});

test("2027-01-25 기한 부가세 기한 후 신고: 1주일 이내 75%, 날수에 납부일 포함 (법률 제22143호)", () => {
  const d1 = late("2027-01-25", "2027-01-26");
  assert.deepEqual([d1.daysLate, d1.reliefRate, d1.reliefBand, d1.total], [1, 0.75, "1주일 이내 75%", 150_660]);
  const d7 = late("2027-01-25", "2027-02-01");
  assert.deepEqual([d7.daysLate, d7.reliefRate, d7.total], [7, 0.75, 154_620]);
  const d8 = late("2027-01-25", "2027-02-02");
  assert.deepEqual([d8.daysLate, d8.reliefRate, d8.reliefBand, d8.total], [8, 0.5, "1개월 이내 50%", 305_280]);
});

test("1주일 감면은 신고일 기준, 수정신고 감면은 그대로", () => {
  assert.equal(late("2026-12-28", "2027-01-02").reliefRate, 0.75);
  assert.equal(late("2026-12-20", "2026-12-25").reliefRate, 0.5);
  const under = vatPenalty({ filing: "under", tax: 1_000_000, fraud: false, deadline: "2027-01-25", filed: "2027-01-30", invoice: "none", supply: 0 });
  assert.equal(under.reliefRate, 0.9);
  assert.equal(under.daysLate, 5);
});
