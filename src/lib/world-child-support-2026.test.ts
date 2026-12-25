import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ukChildMaintenance, auChildSupport, auCostOfChildren, auCostPercent } from './world-child-support-2026.ts';

test('UK child maintenance rates', () => {
  assert.equal(ukChildMaintenance({ grossWeekly: 5, children: 1 }).weekly, 0);
  assert.equal(ukChildMaintenance({ grossWeekly: 90, children: 2 }).weekly, 7);
  assert.equal(ukChildMaintenance({ grossWeekly: 150, children: 1 }).weekly, 15.5); // 7 + 50 x 17 %
  assert.equal(ukChildMaintenance({ grossWeekly: 500, children: 1 }).weekly, 60);
  assert.equal(ukChildMaintenance({ grossWeekly: 1000, children: 2 }).weekly, 152); // 800 x 16 % + 200 x 12 %
  assert.equal(ukChildMaintenance({ grossWeekly: 500, children: 1, otherChildren: 1 }).weekly, 53.4); // 445 x 12 %
  assert.equal(ukChildMaintenance({ grossWeekly: 5000, children: 1 }).weekly, 294); // capped at 3,000
  const s = ukChildMaintenance({ grossWeekly: 500, children: 1, nightsPerYear: 104 });
  assert.equal(s.afterCare, 42.86);
  assert.equal(ukChildMaintenance({ grossWeekly: 500, children: 1, nightsPerYear: 180 }).afterCare, 23);
});

test('Australia basic child support formula 2026', () => {
  assert.equal(auCostOfChildren(120000, 1, 'young'), 18126);
  assert.equal(auCostOfChildren(30000, 2, 'teen'), 8700);
  assert.equal(auCostOfChildren(300000, 3, 'mixed'), 61005);
  assert.equal(auCostPercent(73), 24); assert.equal(auCostPercent(182), 50); assert.equal(auCostPercent(150), 37.19); assert.equal(auCostPercent(320), 100);
  const r = auChildSupport({ incomeA: 80000, incomeB: 40000, nightsA: 73, children: 1, ages: 'young' });
  assert.equal(r.payer, 'A'); assert.equal(r.csPctA, 42.67); assert.equal(r.yearly, 7734);
  assert.equal(auChildSupport({ incomeA: 80000, incomeB: 40000, nightsA: 300, children: 1, ages: 'young' }).yearly, 1691);
  assert.equal(auChildSupport({ incomeA: 100000, incomeB: 20000, nightsA: 250, children: 1, ages: 'young' }).yearly, 0);
});
