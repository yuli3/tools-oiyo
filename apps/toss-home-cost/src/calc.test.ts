import assert from "node:assert/strict";
import { test } from "node:test";
import { brokerageFee, leaseBase } from "../../../src/lib/kr-brokerage-fee.ts";
import { rentCreditActualWage } from "../../../src/lib/kr-rent-credit-actual-2026.ts";
import { buyHome, convert, fee, rateCurve, rentMove } from "./calc.ts";

test("세 얻기: 복비는 사이트 계산과 같고 첫해 합계는 복비 + 월세 12달", () => {
  const r = rentMove({ deposit: 10_000_000, rent: 600_000, salary: 36_000_000, eligible: true }, 2027);
  const b = brokerageFee("lease", leaseBase(10_000_000, 600_000));
  assert.equal(r.feeTotal, b.fee + b.vat);
  assert.equal(r.feeTotal, 308_000); // 1천만 + 60만 × 100 = 7천만 → 0.4% = 28만 + 부가세 2만 8천
  assert.equal(r.firstYear, r.feeTotal + 7_200_000);
  assert.equal(r.months.reduce((a, m) => a + m.rent + m.fee, 0), r.firstYear);
  assert.equal(r.credit, rentCreditActualWage(36_000_000, 600_000, 12, 2027).actual);
  assert.equal(r.reportRequired, true);
});

test("세 얻기: 2027년에 낸 월세는 연 1,400만 원까지 공제, 2026년은 1,000만 원까지", () => {
  const f = { deposit: 50_000_000, rent: 1_200_000, salary: 50_000_000, eligible: true };
  assert.ok(rentMove(f, 2027).credit > rentMove(f, 2026).credit);
});

test("세 얻기: 조건을 확인하지 않았거나 전세면 공제 0", () => {
  assert.equal(rentMove({ deposit: 0, rent: 600_000, salary: 36_000_000, eligible: false }, 2027).credit, 0);
  assert.equal(rentMove({ deposit: 300_000_000, rent: 0, salary: 36_000_000, eligible: true }, 2027).credit, 0);
});

test("집 사기: 5억 1주택 85㎡ 이하는 취득세 1.1% + 복비 0.4%", () => {
  const i = { price: 500_000_000, houses: 1 as const, regulated: false, temporaryTwo: false, over85: false };
  const r = buyHome(i);
  assert.equal(r.total, 5_500_000);
  assert.equal(r.feeTotal, 2_200_000);
  assert.equal(r.extra, 7_700_000);
  const c = rateCurve(i, 1_500_000_000);
  assert.equal(c[0].rate, 0.01);
  assert.equal(c.at(-1)?.rate, 0.03);
});

test("집 사기: 조정대상지역 2주택은 8%, 3주택은 12%", () => {
  const i = { price: 500_000_000, regulated: true, temporaryTwo: false, over85: false };
  assert.equal(buyHome({ ...i, houses: 2 }).rate, 0.08);
  assert.equal(buyHome({ ...i, houses: 3 }).rate, 0.12);
});

test("전세를 월세로: 상한은 기준금리 + 2%p, 남길 보증금은 전세금을 넘지 않아요", () => {
  const r = convert({ jeonse: 300_000_000, deposit: 50_000_000, rate: 4.5, baseRate: 3.25 });
  assert.equal(r.rent, 937_500);
  assert.equal(Math.round(r.cap * 10_000), 525);
  assert.equal(r.capRent, 1_093_750);
  assert.equal(r.overCap, false);
  assert.equal(convert({ jeonse: 300_000_000, deposit: 50_000_000, rate: 6, baseRate: 3.25 }).overCap, true);
  assert.equal(convert({ jeonse: 300_000_000, deposit: 400_000_000, rate: 6, baseRate: 3.25 }).rent, 0);
});

test("복비: 구간 경계에서 딱 하나만 켜지고 그 요율이 계산에 쓴 요율이에요", () => {
  for (const kind of ["sale", "lease"] as const)
    for (const price of [0, 49_999_999, 50_000_000, 100_000_000, 200_000_000, 600_000_000, 900_000_000, 1_200_000_000, 1_500_000_000, 9_000_000_000]) {
      const r = fee({ kind, price, deposit: price, rent: 0 });
      const on = r.bands.filter((b) => b.on);
      assert.equal(on.length, 1, `${kind} ${price}`);
      assert.equal(on[0].rate, r.rate, `${kind} ${price}`);
    }
});
