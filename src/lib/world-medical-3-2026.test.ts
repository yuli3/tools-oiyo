import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frFranchises } from './world-medical-3-2026.ts';

test('France franchises and participations, caps 70 € each', () => {
  const a = frFranchises({ boxes: 30, paramedicalActs: 10, transports: 2, consultations: 12 });
  assert.equal(a.franchiseRaw, 48); assert.equal(a.franchise, 48); assert.equal(a.participation, 24); assert.equal(a.total, 72);
  const b = frFranchises({ boxes: 100, paramedicalActs: 0, transports: 0, consultations: 50 });
  assert.equal(b.franchise, 70); assert.equal(b.participation, 70); assert.equal(b.total, 140);
  assert.equal(frFranchises({ boxes: 10, paramedicalActs: 0, transports: 0, consultations: 5, exempt: true }).total, 0);
});
