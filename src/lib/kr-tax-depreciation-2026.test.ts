import test from 'node:test';
import assert from 'node:assert/strict';
import { krDepreciation, krDepreciationRate, krIndustryGroup, KR_INDUSTRY_GROUPS } from './kr-tax-depreciation-2026.ts';

test('별표 4 상각률', () => {
  assert.deepEqual(krDepreciationRate(5), { straightLine: 0.2, decliningBalance: 0.451 });
  assert.deepEqual(krDepreciationRate(40), { straightLine: 0.025, decliningBalance: 0.073 });
  assert.equal(krDepreciationRate(61), null);
});

test('별표 6 중분류 77개, 호 배정', () => {
  assert.equal(KR_INDUSTRY_GROUPS.reduce((n, g) => n + g.ksic.length, 0), 77);
  assert.equal(krIndustryGroup('62')!.life.base, 5);
  assert.equal(krIndustryGroup('25')!.group, 5);
  assert.equal(krIndustryGroup('36')!.life.base, 20);
  assert.match(krIndustryGroup('49')!.exception!, /택배/);
});

test('신고 안 하면 기준내용연수, 범위 밖 신고는 무시', () => {
  const a = krDepreciation({ basis: 'building', row: 1, cost: 10_000_000 }) as any;
  assert.equal(a.years, 5); assert.equal(a.firstYearLimit, 2_000_000); assert.equal(a.usedReported, false);
  const b = krDepreciation({ basis: 'building', row: 1, cost: 10_000_000, reportedYears: 4, method: 'declining' }) as any;
  assert.equal(b.years, 4); assert.equal(b.firstYearLimit, 5_280_000);
  const c = krDepreciation({ basis: 'building', row: 4, special: true, cost: 1, reportedYears: 30 }) as any;
  assert.equal(c.years, 20); assert.equal(c.reportedOutOfRange, true);
});
