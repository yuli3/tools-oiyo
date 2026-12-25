import test from 'node:test';
import assert from 'node:assert/strict';
import { auMedicareSafetyNet } from './world-medical-2-2026.ts';

test('AU Medicare Safety Nets 2026', () => {
  const a = auMedicareSafetyNet({ gapSoFar: 100, outOfPocketSoFar: 500 });
  assert.equal(a.originalRemaining, 494.4); assert.equal(a.extendedRemaining, 2199.1); assert.equal(a.emsnReached, false);
  const b = auMedicareSafetyNet({ gapSoFar: 600, outOfPocketSoFar: 800, concession: true, nextOutOfPocket: 161.2 });
  assert.equal(b.omsnReached, true); assert.equal(b.thresholds.extended, 861.2); assert.equal(b.extraBack, 80);
  const c = auMedicareSafetyNet({ gapSoFar: 0, outOfPocketSoFar: 3000, nextOutOfPocket: 100 });
  assert.equal(c.extraBack, 80);
});

import { ukPrescriptionCost } from './world-medical-2-2026.ts';
test('England prescription charges 2026/27', () => {
  const a = ukPrescriptionCost({ itemsPerMonth: 2 });
  assert.equal(a.payYear, 237.6); assert.equal(a.best, 'ppc12'); assert.equal(a.saving, 123.1);
  assert.equal(ukPrescriptionCost({ itemsPerMonth: 0.5 }).best, 'pay');
  assert.equal(ukPrescriptionCost({ itemsPerMonth: 3, exempt: true }).best, 'exempt');
});
