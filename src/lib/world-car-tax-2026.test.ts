import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ukVehicleTax } from './world-car-tax-2026.ts';

test('UK VED from April 2026', () => {
  const a = ukVehicleTax({ co2: 120, fuel: 'petrol', listPrice: 30000, registered: '2026-05-01' });
  assert.equal(a.firstYear, 455); assert.equal(a.yearly, 200); assert.equal(a.sixYears, 1455);
  const b = ukVehicleTax({ co2: 120, fuel: 'dieselOther', listPrice: 45000, registered: '2026-05-01' });
  assert.equal(b.firstYear, 560); assert.equal(b.yearly, 640);
  const ev = ukVehicleTax({ co2: 0, fuel: 'electric', listPrice: 45000, registered: '2026-05-01' });
  assert.equal(ev.firstYear, 10); assert.equal(ev.supplementApplies, false);
  assert.equal(ukVehicleTax({ co2: 0, fuel: 'electric', listPrice: 55000, registered: '2026-05-01' }).yearly, 640);
  assert.equal(ukVehicleTax({ co2: 0, fuel: 'electric', listPrice: 55000, registered: '2024-05-01' }).yearly, 200);
  assert.equal(ukVehicleTax({ co2: 300, fuel: 'petrol', listPrice: 0, registered: '2026-05-01' }).firstYear, 5690);
});
