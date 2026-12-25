import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ukChildMaintenance } from './world-child-support-2026.ts';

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
