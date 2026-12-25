import assert from "node:assert/strict";
import { test } from "node:test";
import { settleYearEnd } from "../../../src/lib/kr-year-end-2026.ts";
import { estimateWithheld, yearEndInput, yearEndRefund } from "../../../src/lib/kr-tax-scenarios.ts";
import { preview, schedule, type Form } from "./calc.ts";

const base: Form = { salary: 50_000_000, persons: 1, children: 0, withheld: 3_000_000, credit: 15_000_000, debit: 6_000_000, pension: 3_000_000, medical: 0, rent: 0, rentOk: false };

test("환급액과 결정세액은 사이트 계산과 같다", () => {
  const p = preview(base);
  const lite = { salary: 50_000_000, persons: 1, children: 0, withheld: 3_000_000, credit: 15_000_000, debit: 6_000_000, pension: 3_000_000, medical: 0, rent: 0 };
  assert.equal(p.refund, yearEndRefund(lite));
  assert.equal(p.totalTax, settleYearEnd(yearEndInput(lite)).totalTax);
  assert.equal(p.guessed, false);
});

test("뗀 세금을 비우면 간이세액표 어림값을 쓰고 그렇게 표시한다", () => {
  const p = preview({ ...base, withheld: 0 });
  assert.equal(p.guessed, true);
  assert.equal(p.withheld, estimateWithheld(50_000_000, 1));
});

test("월세는 요건을 확인했을 때만 공제한다", () => {
  const off = preview({ ...base, rent: 6_000_000, rentOk: false });
  const on = preview({ ...base, rent: 6_000_000, rentOk: true });
  assert.equal(off.totalTax, preview(base).totalTax);
  assert.ok(on.totalTax < off.totalTax);
  assert.ok(on.credits.some(([label]) => label === "월세 세액공제"));
});

test("자녀 수는 부양가족 수를 넘지 않고, 연금을 더 넣는 방법은 세금을 줄인다", () => {
  assert.doesNotThrow(() => preview({ ...base, persons: 1, children: 3 }));
  const p = preview(base);
  const pension = p.levers.find((l) => l.id === "pension");
  assert.ok(pension && pension.saved > 0 && pension.extra > 0 && pension.keeps);
  assert.ok(p.bestSaved >= pension.saved);
});

test("일정은 지나지 않은 날짜만 가까운 순서로 보여 준다", () => {
  const s = schedule("2027-01-10");
  assert.ok(s.length > 0);
  assert.ok(s.every((e) => e.daysLeft >= 0));
  assert.equal(s[0].id, "bulk-roster");
  assert.deepEqual([...s].sort((a, b) => a.daysLeft - b.daysLeft), s);
});
