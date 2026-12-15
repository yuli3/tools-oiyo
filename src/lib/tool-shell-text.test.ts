import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitToolTitle, foldRates } from './tool-shell-text.ts';

test('splits SEO title on em dash', () => {
  assert.deepEqual(splitToolTitle('월급 실수령액 계산기 — 4대 보험·소득세 공제 후 실제 수령액'), { head: '월급 실수령액 계산기', sub: '4대 보험·소득세 공제 후 실제 수령액' });
  assert.deepEqual(splitToolTitle('韩国薪资税后计算器'), { head: '韩国薪资税后计算器' });
  assert.deepEqual(splitToolTitle('A-B test'), { head: 'A-B test' });
  assert.deepEqual(splitToolTitle('Long — tail', 'Short'), { head: 'Short' });
  assert.deepEqual(splitToolTitle('Short: tail', 'Short'), { head: 'Short', sub: 'tail' });
});

test('folds a multi-rate parenthesis into a basis badge', () => {
  const r = foldRates('2026년 요율(국민연금 4.75%·건강보험 3.595%·장기요양 13.14%·고용보험 0.9%)과 근로소득공제로 추정해요.', 'ko');
  assert.equal(r.text, '2026년 요율과 근로소득공제로 추정해요.');
  assert.equal(r.label, '2026년 요율 기준');
  assert.match(r.rates!, /^국민연금 4.75%/);
  assert.equal(foldRates('스페인 사회보장세(6.50%)와 IRPF', 'ko').rates, undefined);
  assert.equal(foldRates('Estimate with 2026 rates: pension (4.5%, 3.5%) now', 'en').label, '2026 rates');
});
