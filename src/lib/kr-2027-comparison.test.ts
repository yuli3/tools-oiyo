import test from 'node:test';
import assert from 'node:assert/strict';
import { minimumPayComparison, withholdingComparison2027 } from './kr-2027-comparison.ts';
import { KR_RATES_2027 } from './kr-rates-2027.mjs';
test('209-hour published examples and custom paid hours are arithmetic only', () => {
  assert.deepEqual(minimumPayComparison(209), { before: 2156880, after: 2236300, difference: 79420 });
  assert.deepEqual(minimumPayComparison(0), { before: 0, after: 0, difference: 0 });
  assert.equal(minimumPayComparison(40).difference, 15200);
});
test('2027-01-01 이후 지급분 2.2%는 먼저 떼는 돈만 바꾸고 최종 세액은 그대로', () => {
  assert.deepEqual(withholdingComparison2027(3000000), { before: 99000, after: 66000, currentCash: 2901000, proposedCash: 2934000, difference: 33000 });
  assert.equal(KR_RATES_2027.freelancerWithholding.legalStatus, 'enacted');
  assert.equal(KR_RATES_2027.freelancerWithholding.effectiveFrom, '2027-01-01');
});
test('both public calculators reject nonfinite, negative and out-of-scope values', () => {
  for (const value of [NaN, Infinity, -1]) {
    assert.throws(() => minimumPayComparison(value));
    assert.throws(() => withholdingComparison2027(value));
  }
  assert.throws(() => minimumPayComparison(745));
  assert.throws(() => withholdingComparison2027(1000000001));
});
