import test from "node:test";
import assert from "node:assert/strict";
import { babyFirstYear, addMonths } from "./kr-baby-first-year-2026.ts";

const mom = { insured: true, monthlyWage: 3_000_000, priorityFirm: true, leaveMonths: 12 };
const dad = { insured: true, monthlyWage: 4_000_000, priorityFirm: true, leaveMonths: 6, leaveStartMonth: 3, spouseLeave: true };

test("2026년 3월생 첫째: 출산휴가·6+6·부모급여·출산공제가 한 흐름으로", () => {
  const r = babyFirstYear({ birthDate: "2026-03-10", birthOrder: 1, mom, dad, region: "nonCapital", taxSalary: 48_000_000, taxPersons: 1 });
  assert.equal(r.cash.parentPay, 12_000_000); // 0세 월 100만 × 12
  assert.equal(r.cash.childAllowance, 12 * 105_000); // 10만 + 비수도권 5천(시행령 제2조②2)
  assert.equal(r.cash.firstMeeting, 2_000_000);
  assert.ok(Math.abs(r.cash.maternity - 8_200_000) <= 30); // 60일 통상임금 + 30일 보험 상한
  assert.equal(r.maternity?.start, "2026-01-24"); // 출산 뒤 45일(출산일 포함)
  assert.equal(r.leave.sixPlusSix, true);
  assert.equal(r.leave.dad?.total, 19_500_000); // 250·250·300·350·400·400(월급 400만이 상한보다 작음)
  assert.equal(r.tax?.personal, 247_500); // 150만 × 15% × 1.1
  assert.equal(r.tax?.birthCredit, 330_000); // 첫째 30만 + 지방소득세
});

test("2027년생: 출산 세액공제 없음(소득세법 제59조의2③ 삭제), 아이맞이지원금은 예정으로만", () => {
  const r = babyFirstYear({ birthDate: "2027-02-01", birthOrder: 2, mom: { ...mom, insured: false, monthlyWage: 0, leaveMonths: 0 }, dad: { ...dad, priorityFirm: false, leaveMonths: 0 }, taxSalary: 42_000_000, preferredRegion: true });
  assert.equal(r.tax?.birthCredit, 0);
  assert.equal(r.tax?.birthCreditGone, true);
  assert.equal(r.welcome?.amount, 17_000_000);
  assert.equal(r.welcome?.state, "plan");
  assert.equal(r.firstYearTotal, r.cash.parentPay + r.cash.childAllowance + r.cash.firstMeeting + r.cash.maternity + r.cash.spouseLeave + r.cash.leave + r.cash.tax); // 예정 금액은 더하지 않음
  assert.equal(r.uninsuredBirth, 1_500_000);
  assert.equal(r.spouse?.insurance, 0); // 대기업은 배우자 휴가 급여를 회사가 줘요
});

test("0세 어린이집: 그달부터 부모급여 현금은 41만 6천 원", () => {
  const r = babyFirstYear({ birthDate: "2026-01-05", birthOrder: 1, mom, dad: { ...dad, leaveMonths: 0 }, daycareFromMonth: 9 });
  assert.equal(r.rows[8].parentPay, 1_000_000);
  assert.equal(r.rows[9].parentPay, 416_000);
  assert.equal(r.cash.daycareVoucher, 3 * 584_000);
});

test("날짜: 출생신고 1개월(휴일이면 다음 날), 60일, 배우자 휴가 120일, 첫만남 2년", () => {
  const r = babyFirstYear({ birthDate: "2026-04-28", birthOrder: 1, mom, dad: { ...dad, leaveMonths: 0 } });
  const at = (id: string) => r.events.find((e) => e.id === id);
  assert.equal(at("birth-report")?.date, "2026-05-28"); // 목요일
  assert.equal(at("apply-60")?.date, "2026-06-26");
  assert.equal(at("spouse-close")?.date, "2026-08-25");
  assert.equal(at("first-meeting-use")?.date, "2028-04-27");
  const r2 = babyFirstYear({ birthDate: "2026-04-05", birthOrder: 1, mom, dad: { ...dad, leaveMonths: 0 } });
  const br = r2.events.find((e) => e.id === "birth-report");
  assert.equal(br?.date, "2026-05-06"); // 5/5 어린이날 → 다음 날
  assert.equal(br?.shifted, true);
});

test("아빠가 육아휴직을 안 쓰면 6+6 차이를 알려 줘요", () => {
  const r = babyFirstYear({ birthDate: "2026-06-01", birthOrder: 1, mom, dad: { ...dad, leaveMonths: 0 } });
  assert.equal(r.leave.sixPlusSix, false);
  assert.ok(r.tips.some((t) => t.id === "six-plus-six"));
});

test("입력 검사와 말일 처리", () => {
  assert.throws(() => babyFirstYear({ birthDate: "2026-02-30", birthOrder: 1, mom, dad }));
  assert.throws(() => babyFirstYear({ birthDate: "2031-01-01", birthOrder: 1, mom, dad }));
  assert.equal(new Date(addMonths(Date.UTC(2026, 0, 31), 1)).toISOString().slice(0, 10), "2026-02-28");
});
