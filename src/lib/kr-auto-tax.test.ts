import test from 'node:test';
import assert from 'node:assert/strict';
import { autoTax, annualPaymentCredit, annualPaymentDays, carAge, ageReliefRate, defaultTaxYear, nextPrepayMonth, prepayPlan } from './kr-auto-tax.ts';

const jan2025 = (carTax: number) => annualPaymentCredit({ carTax, secondHalf: carTax / 2 }, 2025, 1);

test('서울시 2025년 1월 연납 예시와 같아요', () => {
  assert.equal(annualPaymentDays(2025, 1), 334);
  assert.equal(jan2025(668_400), 30_580);
  assert.equal(jan2025(399_600), 18_280);
  assert.equal(jan2025(223_720), 10_230);
  assert.equal(jan2025(100_000), 4_570);
});

test('신차 세액은 cc×세율이에요', () => {
  assert.equal(autoTax({ fuel: 'engine', cc: 1998, taxYear: 2026, regYear: 2026, regHalf: 'first' }).carTax, 399_600);
  assert.equal(autoTax({ fuel: 'engine', cc: 1598, taxYear: 2026, regYear: 2026, regHalf: 'first' }).carTax, 223_720);
  assert.equal(autoTax({ fuel: 'electric', cc: 0, taxYear: 2030, regYear: 2020, regHalf: 'first' }).total, 130_000);
});

test('차령은 기산일 반기에 따라 달라요', () => {
  assert.equal(carAge(2026, 2024, 'first', 1), 3);
  assert.equal(carAge(2026, 2024, 'second', 1), 2);
  assert.equal(carAge(2026, 2024, 'second', 2), 3);
  assert.equal(ageReliefRate(2), 0);
  assert.equal(ageReliefRate(3), 0.05);
  assert.equal(ageReliefRate(12), 0.5);
  assert.equal(ageReliefRate(20), 0.5);
});

test('2024년 상반기 등록 2,000cc는 2026년에 5% 경감돼요', () => {
  const r = autoTax({ fuel: 'engine', cc: 2000, taxYear: 2026, regYear: 2024, regHalf: 'first' });
  assert.equal(r.carTax, 380_000);
  assert.equal(r.educationTax, 114_000);
});

test('6월·9월 연납은 2기분 세액으로 계산해요 (제128조 제3항 계산식)', () => {
  const t = { carTax: 399_600, secondHalf: 199_800 };
  assert.equal(annualPaymentCredit(t, 2027, 1), 18_280); // 399,600 × 334/365 × 5%
  assert.equal(annualPaymentCredit(t, 2027, 3), 15_050); // × 275/365 × 5%
  assert.equal(annualPaymentCredit(t, 2027, 6), 9_990); // 199,800 × 5%
  assert.equal(annualPaymentCredit(t, 2027, 9), 4_990); // 199,800 × 92/184 × 5% = 4,995
  // 윤년: 335/366
  assert.equal(annualPaymentCredit(t, 2028, 1), 18_280);
});

test('2027년 1월 연납은 31일이 일요일이라 2월 1일까지예요', () => {
  const { base, options } = prepayPlan({ fuel: 'engine', cc: 1998, taxYear: 2027, regYear: 2027, regHalf: 'first' });
  assert.equal(base.total, 519_480);
  assert.deepEqual(options.map((o) => [o.opens, o.closes]), [
    ['2027-01-16', '2027-02-01'], ['2027-03-16', '2027-03-31'], ['2027-06-16', '2027-06-30'], ['2027-09-16', '2027-09-30'],
  ]);
  // 본세 381,320 + 교육세 114,390 = 495,710
  assert.equal(options[0].total, 495_710);
  assert.equal(options[0].saving, 23_770);
});

test('하반기 등록차는 2기분 차령으로 6월 공제를 계산해요', () => {
  const { base, options } = prepayPlan({ fuel: 'engine', cc: 2000, taxYear: 2027, regYear: 2025, regHalf: 'second' });
  assert.deepEqual(base.periods.map((p) => p.tax), [200_000, 190_000]);
  assert.equal(options[2].credit, 9_500);
});

test('보여 줄 연도와 다음 신청 달을 날짜로 골라요', () => {
  assert.equal(defaultTaxYear('2026-12-29'), 2027);
  assert.equal(defaultTaxYear('2027-09-30'), 2027);
  const { options } = prepayPlan({ fuel: 'electric', cc: 0, taxYear: 2027, regYear: 2024, regHalf: 'first' });
  assert.equal(nextPrepayMonth('2026-12-29', options), 1);
  assert.equal(nextPrepayMonth('2027-02-01', options), 1);
  assert.equal(nextPrepayMonth('2027-02-02', options), 3);
});

test('연세액 10만 원 이하는 6월에 저절로 깎이고 9월 연납이 없어요 (제128조 제4항)', () => {
  const ev = prepayPlan({ fuel: 'electric', cc: 0, taxYear: 2027, regYear: 2024, regHalf: 'first' });
  assert.equal(ev.oneBill, true);
  assert.deepEqual(ev.options.map((o) => [o.month, o.automatic, o.credit]), [[1, false, 4_570], [3, false, 3_760], [6, true, 2_500]]);
  // 998cc 경차(79,840원)도 같아요.
  assert.equal(prepayPlan({ fuel: 'engine', cc: 998, taxYear: 2027, regYear: 2026, regHalf: 'first' }).oneBill, true);
  assert.equal(prepayPlan({ fuel: 'engine', cc: 1998, taxYear: 2027, regYear: 2026, regHalf: 'first' }).oneBill, false);
});
