import { test } from "node:test";
import assert from "node:assert/strict";
import { CARD_EXAMPLE, cardEffect, cardPlain, CARD_ASSUMPTIONS } from "./kr-card-deduction-2026.ts";
import { cardDeduction } from "./kr-year-end-2026.ts";

test("card page reuses the year-end engine", () => {
  const e = cardEffect(CARD_EXAMPLE);
  const direct = cardDeduction(CARD_EXAMPLE.salary, { credit: 15_000_000, debit: 6_000_000, culture: 600_000, market: 400_000, transit: 900_000 }, 0);
  assert.deepEqual(e.card, direct);
  // 5천만: 문턱 1,250만. 신용 1,500만 중 250만×15% + 체크 600만×30% + 문화 60만×30% + 시장 40만×40% + 교통 90만×40% = 37.5+180+18+16+36 = 287.5만
  assert.equal(e.card.deduction, 2_875_000);
  assert.equal(e.roomToLimit, 125_000);
  assert.ok(e.saved > 0 && e.saved < e.card.deduction * 0.25, String(e.saved));
  assert.ok(e.debitGain > 0);
});

test("below threshold shows how much more to spend", () => {
  const e = cardEffect({ ...CARD_EXAMPLE, credit: 5_000_000, debit: 0, culture: 0, market: 0, transit: 0 });
  assert.equal(e.card.deduction, 0);
  assert.equal(e.saved, 0);
  assert.equal(e.toThreshold, 7_500_000);
  assert.match(cardPlain({ ...CARD_EXAMPLE, credit: 5_000_000, debit: 0, culture: 0, market: 0, transit: 0 }, e).headline, /25%/);
});

test("child step raises the limit (2026 귀속)", () => {
  const big = { ...CARD_EXAMPLE, credit: 0, debit: 40_000_000 };
  assert.equal(cardEffect(big).card.limit, 3_000_000);
  assert.equal(cardEffect({ ...big, persons: 2, children: 1 }).card.limit, 3_500_000);
  assert.equal(cardEffect({ ...big, persons: 4, children: 3 }).card.limit, 4_000_000);
  assert.equal(cardEffect({ ...big, salary: 80_000_000, persons: 3, children: 2 }).card.limit, 3_000_000);
});

test("assumptions keep inputs non-negative", () => {
  const a = CARD_ASSUMPTIONS(CARD_EXAMPLE);
  assert.equal(a.find((x) => x.key === "credit")!.set(CARD_EXAMPLE, -5).credit, 0);
});
