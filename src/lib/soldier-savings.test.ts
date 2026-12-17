import { test } from "node:test";
import assert from "node:assert/strict";
import { banksNeeded, rankAt, soldierSavings } from "./soldier-savings.ts";

test("계급 순서: 이병 2개월, 일병 6개월, 상병 6개월, 그다음 병장", () => {
  assert.deepEqual([0, 1, 2, 7, 8, 13, 14, 20].map(rankAt), ["이병", "이병", "일병", "일병", "상병", "상병", "병장", "병장"]);
});

test("육군 18개월: 봉급 합계와 55만 원 적금", () => {
  const r = soldierSavings({ branch: "army", monthlyDeposit: 550_000, bankRatePct: 5 });
  // 이병 2×75만 + 일병 6×90만 + 상병 6×120만 + 병장 4×150만
  assert.equal(r.totalPay, 1_500_000 + 5_400_000 + 7_200_000 + 6_000_000);
  assert.equal(r.principal, 9_900_000);
  assert.equal(r.matching, 9_900_000);
  // 55만 × 5% × (18×19/2) / 12 = 391,875
  assert.equal(r.interest, 391_875);
  assert.equal(r.atDischarge, 9_900_000 * 2 + 391_875);
});

test("한도와 계좌 수", () => {
  const r = soldierSavings({ branch: "airforce", monthlyDeposit: 900_000, bankRatePct: 0 });
  assert.equal(r.deposit, 550_000);
  assert.equal(r.savingsMonths, 21);
  assert.ok(r.capped.length > 0);
  assert.equal(banksNeeded(550_000), 2);
  assert.equal(banksNeeded(300_000), 1);
});
