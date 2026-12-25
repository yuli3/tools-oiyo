import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ukVehicleTax, deKfzSteuer, jpAutomobileTax, sgRoadTax, twVehicleLicenseTax } from './world-car-tax-2026.ts';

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

test('Germany Kfz-Steuer (KraftStG § 9)', () => {
  // petrol 1,498 cm³, 128 g/km, 2023: base 15*2 = 30; CO2 20*2.0 + 13*2.2 = 40 + 28.6 = 68.6; 98.6 -> 98
  const a = deKfzSteuer({ ccm: 1498, co2: 128, fuel: 'petrol', registered: '2023-03-01' });
  assert.equal(a.base, 30); assert.equal(a.co2Part, 68.6); assert.equal(a.yearly, 98);
  // diesel 1,968 cm³, 140 g/km, 2022: base 20*9.5 = 190; CO2 40 + 44 + 5*2.5 = 96.5 -> 286
  assert.equal(deKfzSteuer({ ccm: 1968, co2: 140, fuel: 'diesel', registered: '2022-06-01' }).yearly, 286);
  // petrol 1,598 cm³, 150 g/km, 2016: 16*2 = 32 + (150-95)*2 = 110 -> 142
  assert.equal(deKfzSteuer({ ccm: 1598, co2: 150, fuel: 'petrol', registered: '2016-05-01' }).yearly, 142);
  // 2010 threshold 120 g/km
  assert.equal(deKfzSteuer({ ccm: 1400, co2: 130, fuel: 'petrol', registered: '2010-05-01' }).yearly, 48);
  const e = deKfzSteuer({ ccm: 0, co2: 0, fuel: 'electric', registered: '2027-03-15' });
  assert.equal(e.yearly, 0); assert.equal(e.exemptUntil, '2035-12-31');
  assert.equal(deKfzSteuer({ ccm: 0, co2: 0, fuel: 'electric', registered: '2020-03-15' }).exemptUntil, '2030-03-15');
  assert.equal(deKfzSteuer({ ccm: 1600, co2: 150, fuel: 'petrol', registered: '2008-01-01' }).yearly, null);
});

test('Japan 自動車税種別割', () => {
  assert.equal(jpAutomobileTax({ cc: 1496, fuel: 'gasoline', registered: '2022-05-10' }).yearly, 30500);
  assert.equal(jpAutomobileTax({ cc: 1998, fuel: 'gasoline', registered: '2015-05-10' }).yearly, 39500);
  assert.equal(jpAutomobileTax({ cc: 0, fuel: 'electric', registered: '2024-01-10' }).yearly, 25000);
  assert.equal(jpAutomobileTax({ cc: 6600, fuel: 'gasoline', registered: '2020-01-10' }).yearly, 110000);
  // May registration in FY2026: June..March = 10 months
  assert.equal(jpAutomobileTax({ cc: 1200, fuel: 'gasoline', registered: '2026-05-20', fiscalYear: 2026 }).firstYearMonths, 10);
  assert.equal(jpAutomobileTax({ cc: 1200, fuel: 'gasoline', registered: '2027-01-20', fiscalYear: 2026 }).firstYearMonths, 2);
  assert.equal(jpAutomobileTax({ cc: 1800, fuel: 'gasoline', registered: '2013-03-01', fiscalYear: 2026 }).heavy, true);
  assert.equal(jpAutomobileTax({ cc: 1800, fuel: 'hybrid', registered: '2010-03-01', fiscalYear: 2026 }).heavy, false);
});

test('Singapore road tax (LTA formulas)', () => {
  // 1,598 cc: [250 + 0.375*598] * 0.782 = 474.25 * 0.782 = 370.86
  const a = sgRoadTax({ fuel: 'petrol', engineCc: 1598 });
  assert.equal(a.roadTax6, 370.86); assert.equal(a.yearly, 741.72);
  // 1,998 cc: [475 + 0.75*398] * 0.782 = 773.5 * 0.782 = 604.88
  assert.equal(sgRoadTax({ fuel: 'petrol', engineCc: 1998 }).roadTax6, 604.88);
  // EV 150 kW: [250 + 3.75*120] * 0.782 = 700 * 0.782 = 547.4, + 350 AFC
  const e = sgRoadTax({ fuel: 'electric', powerKw: 150 });
  assert.equal(e.roadTax6, 547.4); assert.equal(e.sixMonthly, 897.4);
  // 12 full years: 30 % surcharge
  assert.equal(sgRoadTax({ fuel: 'petrol', engineCc: 1598, ageYears: 12 }).surchargePct, 30);
  assert.equal(sgRoadTax({ fuel: 'petrol', engineCc: 1598, ageYears: 20 }).surchargePct, 50);
});

test('Taiwan 使用牌照稅 private cars', () => {
  assert.equal(twVehicleLicenseTax({ fuel: 'gasoline', cc: 1798 }).yearly, 7120);
  assert.equal(twVehicleLicenseTax({ fuel: 'gasoline', cc: 1800 }).yearly, 7120);
  assert.equal(twVehicleLicenseTax({ fuel: 'gasoline', cc: 1801 }).yearly, 11230);
  assert.equal(twVehicleLicenseTax({ fuel: 'gasoline', cc: 500 }).yearly, 1620);
  assert.equal(twVehicleLicenseTax({ fuel: 'gasoline', cc: 8000 }).yearly, 151200);
  assert.equal(twVehicleLicenseTax({ fuel: 'electric', year: 2027 }).yearly, 0);
  assert.equal(twVehicleLicenseTax({ fuel: 'electric', year: 2031 }).yearly, null);
});
