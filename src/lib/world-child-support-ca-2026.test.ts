import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onChildSupport } from './world-child-support-ca-2026.ts';

test('Ontario Federal Child Support Tables 2025 (simplified)', () => {
  assert.equal(onChildSupport({ income: 21500, children: 2 }).monthly, 298);
  assert.equal(onChildSupport({ income: 100000, children: 1 }).monthly, 932);
  assert.equal(onChildSupport({ income: 100040, children: 3 }).monthly, 1984);
  assert.equal(onChildSupport({ income: 150000, children: 4 }).monthly, 3310);
  assert.equal(onChildSupport({ income: 200000, children: 1 }).monthly, 1707);
  assert.equal(onChildSupport({ income: 100000, children: 7 }).monthly, 2939);
  assert.equal(onChildSupport({ income: 12000, children: 1 }).monthly, 0);
});
