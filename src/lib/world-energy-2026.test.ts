import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ukEnergyPriceCap, ontarioRpp, sgElectricityTariff, auDefaultMarketOffer } from './world-energy-2026.ts';

test('Ofgem price cap Q4 2026 and Q1 2027', () => {
  const a = ukEnergyPriceCap({ elecKwh: 3000, gasKwh: 12000 });
  // elec 3000*32.69/100 + 365*54.77/100 = 980.7 + 199.91; gas 12000*10.96/100 + 365*29.65/100 = 1315.2 + 108.22
  assert.equal(a.cost.elec, 1180.61); assert.equal(a.cost.gas, 1423.42); assert.equal(a.cost.year, 2604.03);
  const b = ukEnergyPriceCap({ elecKwh: 3000, gasKwh: 12000, period: '2026q4' });
  assert.equal(b.cost.year, 2054.46);
  assert.equal(a.change, 549.57);
  assert.equal(ukEnergyPriceCap({ elecKwh: 3000, gasKwh: 12000, hasGas: false }).cost.gas, 0);
});

test('Ontario RPP 1 Nov 2026: TOU, ULO and tiered', () => {
  const a = ontarioRpp({ monthlyKwh: 1200, season: 'winter', touOffPct: 60, touMidPct: 20, uloOvernightPct: 40, uloWeekendPct: 20, uloOnPct: 10 });
  // TOU 1200*(60*9.1+20*14.6+20*18.9)/10000 = 1200*1216/10000 = 145.92
  assert.equal(a.plans[0].cost, 145.92);
  // ULO 1200*(40*3.7+20*9.1+30*14.6+10*37.7)/10000 = 1200*1145/10000 = 137.4
  assert.equal(a.plans[1].cost, 137.4);
  // Tiered winter 1000*11.2 + 200*13.2 = 138.40
  assert.equal(a.plans[2].cost, 138.4);
  assert.equal(a.best, 'ulo');
  assert.equal(ontarioRpp({ monthlyKwh: 700, season: 'summer' }).threshold, 600);
  assert.equal(ontarioRpp({ monthlyKwh: 700, smallBusiness: true }).threshold, 750);
});

test('Singapore SP tariff Q4 2026 and Australia DMO 2026-27', () => {
  const s = sgElectricityTariff({ elecKwh: 350, gasKwh: 100 });
  assert.equal(s.elec, 109.06); assert.equal(s.gas, 23.38); assert.equal(s.total, 132.44);
  const a = auDefaultMarketOffer({ zone: 'energex', planVsRefPct: -12 });
  assert.equal(a.reference, 1988); assert.equal(a.plan, 1749.44); assert.equal(a.diff, -238.56);
  assert.equal(auDefaultMarketOffer({ zone: 'sapn', planYearly: 2500 }).diff, 166);
  assert.equal(auDefaultMarketOffer({ zone: 'ausgrid' }).plan, null);
});
