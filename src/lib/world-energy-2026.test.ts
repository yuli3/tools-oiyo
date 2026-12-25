import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ukEnergyPriceCap } from './world-energy-2026.ts';

test('Ofgem price cap Q4 2026 and Q1 2027', () => {
  const a = ukEnergyPriceCap({ elecKwh: 3000, gasKwh: 12000 });
  // elec 3000*32.69/100 + 365*54.77/100 = 980.7 + 199.91; gas 12000*10.96/100 + 365*29.65/100 = 1315.2 + 108.22
  assert.equal(a.cost.elec, 1180.61); assert.equal(a.cost.gas, 1423.42); assert.equal(a.cost.year, 2604.03);
  const b = ukEnergyPriceCap({ elecKwh: 3000, gasKwh: 12000, period: '2026q4' });
  assert.equal(b.cost.year, 2054.46);
  assert.equal(a.change, 549.57);
  assert.equal(ukEnergyPriceCap({ elecKwh: 3000, gasKwh: 12000, hasGas: false }).cost.gas, 0);
});
