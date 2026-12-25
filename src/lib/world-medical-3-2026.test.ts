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

import { esCopagoFarmaceutico } from './world-medical-3-2026.ts';
test('Spain copago farmacéutico RDL 11/2026', () => {
  const a = esCopagoFarmaceutico({ pensioner: true, income: 25_000, monthlyPvp: 200 });
  assert.equal(a.pct, 10); assert.equal(a.cap, 13.37); assert.equal(a.monthly, 13.37); assert.equal(a.refund, 6.63);
  const b = esCopagoFarmaceutico({ pensioner: false, income: 30_000, monthlyPvp: 100 });
  assert.equal(b.pct, 45); assert.equal(b.monthly, 45);
  assert.equal(esCopagoFarmaceutico({ pensioner: false, income: 40_000, monthlyPvp: 200 }).cap, null);
  assert.equal(esCopagoFarmaceutico({ pensioner: false, income: 5_000, monthlyPvp: 100 }).monthly, 8.23);
});
