// 청년 혜택 한 장 (2026-12-26, 「잘 되는 도구 엮기」 4번째 흐름. CHOSEUN "도구가 잘 되면 이제 다양하게 엮을 준비").
// 새 요율은 없어요. 나이·연봉·월세를 한 번 넣으면 이미 검증된 엔진에 그대로 넘겨요.
//  1) 중소기업 취업 청년 소득세 감면(조특법 제30조, 90%·연 200만 원): settleYearEnd youthSme
//  2) 청년월세 지원(국토교통부, 월 최대 20만 원·최대 24개월): youthRentSupport
//  3) 월세 세액공제(조특법 제95조의2): 같은 settleYearEnd에서 감면 뒤 남은 세금 안에서만 줄어요.
//     WHY: 따로 계산하는 계산기 둘을 더하면 같은 세금을 두 번 돌려받는 것처럼 보여요. 감면이 산출세액을 먼저 줄이고,
//     세액공제는 남은 세금을 넘지 못해서 둘 다 받는 청년은 월세 공제가 거의 0원이 되기도 해요.
//     청년월세 지원금으로 받은 몫은 내 돈으로 낸 월세가 아니라고 보아 공제 대상 월세에서 빼고 어림해요(보수적).
//  4) 청년미래적금 정부기여금(일반 6%·우대 12%, 36개월): classifyYouthSavings + youthFutureSavings
// 1인 가구, 근로소득만, 4대보험만 넣은 어림이에요. 실제 금액은 회사 원천징수, 지자체 심사, 은행·서민금융진흥원 심사로 정해져요.
import { settleYearEnd } from "./kr-year-end-2026.ts";
import { employeeInsurance2026 } from "./kr-rates-2026.mjs";
import { youthRentSupport, YOUTH_RENT_2026 } from "./kr-welfare-2026.ts";
import { classifyYouthSavings, youthFutureSavings, YOUTH_SAVINGS, type HouseholdBand, type WorkKind } from "./kr-youth-savings-2026.ts";

export const YOUTH_FLOW_AS_OF = "2026-12-26";

export interface YouthFlowInput {
  /** 만 나이 */
  age: number;
  /** 연봉(세전 총급여) */
  salary: number;
  /** 중소기업 취업 청년 감면 대상(계약할 때 15~34세, 감면 업종 중소기업, 처음 감면받은 날부터 5년 안) */
  smeYouth: boolean;
  monthlyRent: number;
  deposit: number;
  /** 무주택 세대주이고 집이 85㎡ 이하 또는 기준시가 4억 원 이하(월세 세액공제 요건) */
  rentEligible: boolean;
  /** 부모와 따로 사는 무주택자 */
  livesApart: boolean;
  /** 내 재산(예금·차·보증금 포함) */
  youthAssets: number;
  /** 부모님 가구 월 소득·재산(만 30세 미만이면 심사). 비우면 '확인 필요' */
  parentIncome?: number;
  parentAssets?: number;
  /** 청년미래적금에 매달 넣을 돈(최대 50만 원) */
  savingsMonthly: number;
  /** 직장 유형(청년미래적금 우대형 판정) */
  work?: WorkKind;
  /** 가구소득 기준중위소득 구간 */
  household?: HouseholdBand;
  /** 월세를 낸 해. 2027이면 월세 공제 한도 1,400만 원(조특법 법률 제22152호 부칙 제55조) */
  rentYear?: 2026 | 2027;
}

export type FlowState = "ok" | "check" | "no";

const clamp = (n: number | undefined) => (Number.isFinite(n) && (n as number) > 0 ? (n as number) : 0);

export function youthBenefitsFlow(x: YouthFlowInput) {
  const salary = clamp(x.salary);
  if (!(salary > 0) || salary > 1e10) throw new Error("salary");
  if (!(x.age >= 15 && x.age <= 60)) throw new Error("age");
  const rent = clamp(x.monthlyRent);
  const year = x.rentYear === 2027 ? 2027 : 2026;

  const m = employeeInsurance2026(salary / 12, {});
  const ye = { salary, persons: 1, nationalPension: m.nationalPension * 12, healthEmployment: (m.healthInsurance + m.longTermCare + m.employmentInsurance) * 12 };

  // 2) 청년월세 지원 먼저: 지원금 몫을 월세 공제 대상에서 빼야 해서
  const parentKnown = x.parentIncome != null && x.parentAssets != null;
  const rs = youthRentSupport({
    age: x.age, livesApart: x.livesApart, ownsHome: false, youthIncome: Math.floor(salary / 12), youthAssets: clamp(x.youthAssets),
    parentIncome: clamp(x.parentIncome), parentAssets: clamp(x.parentAssets), deposit: clamp(x.deposit), rent,
  });
  const parentPending = rs.parentChecked && !parentKnown;
  const otherFails = rs.checks.filter((c) => !c.ok && !(parentPending && (c.id === "parentIncome" || c.id === "parentAssets")));
  const rentSupportState: FlowState = rent <= 0 || otherFails.length > 0 ? "no" : parentPending ? "check" : rs.eligible ? "ok" : "no";
  const supportMonthly = rentSupportState === "no" ? 0 : Math.min(YOUTH_RENT_2026.monthly, rent);
  const supportCounted = rentSupportState === "ok" ? supportMonthly : 0;

  // 1)·3) 세금: 한 번의 연말정산에서 감면과 공제를 같이
  const base = settleYearEnd(ye);
  const withSme = x.smeYouth ? settleYearEnd({ ...ye, youthSme: true }) : base;
  const rentBase = Math.max(0, rent - supportMonthly); // 지원금이 '확인 필요'여도 빼서 보수적으로
  const rentCalc = rent > 0 && salary <= 80_000_000;
  const withBoth = rentCalc ? settleYearEnd({ ...ye, youthSme: x.smeYouth, rent: rentBase * 12, rentEligible: true, rentYear: year }) : withSme;
  const rentOnly = rentCalc ? settleYearEnd({ ...ye, rent: rentBase * 12, rentEligible: true, rentYear: year }) : base;
  const smeSaving = Math.max(0, base.totalTax - withSme.totalTax);
  const rentCreditActual = Math.max(0, withSme.totalTax - withBoth.totalTax);
  const rentCreditAlone = Math.max(0, base.totalTax - rentOnly.totalTax);
  const rentCreditState: FlowState = !rentCalc ? "no" : x.rentEligible ? "ok" : "check";
  const rentCreditCounted = rentCreditState === "ok" ? rentCreditActual : 0;

  // 4) 청년미래적금
  const monthly = Math.min(YOUTH_SAVINGS.monthlyMax, clamp(x.savingsMonthly));
  const cls = classifyYouthSavings({ work: x.work ?? (x.smeYouth ? "smeEmployee" : "otherEmployee"), pay: salary, revenue: 0, household: x.household ?? "upTo150" });
  const ageOk = x.age >= 19 && x.age <= 34;
  const savingsKind = ageOk ? cls.kind : "ineligible";
  const sav = savingsKind === "ineligible" || monthly <= 0 ? null : youthFutureSavings({ monthly, annualRate: YOUTH_SAVINGS.baseRate + (cls.lowIncomeBonus ? YOUTH_SAVINGS.lowIncomeBonusRate : 0), kind: savingsKind });
  const savingsState: FlowState = sav ? "ok" : "no";

  const yearly = {
    sme: smeSaving,
    rentSupport: supportCounted * 12,
    rentCredit: rentCreditCounted,
    savings: sav ? sav.monthlyContribution * 12 : 0,
  };
  const firstYear = yearly.sme + yearly.rentSupport + yearly.rentCredit + yearly.savings;
  const whole = {
    sme: smeSaving * 5,
    rentSupport: supportCounted * YOUTH_RENT_2026.months,
    rentCredit: rentCreditCounted,
    savings: sav ? sav.contribution : 0,
  };

  const steps = [
    { id: "sme", when: "회사에 입사한 다음 달 말일까지", what: "중소기업 취업자 소득세 감면 신청서를 회사에 내요. 늦었으면 5년 안에 홈택스 경정청구로 돌려받아요.", law: "조세특례제한법 제30조 · 시행령 제27조 · 국세기본법 제45조의2", show: x.smeYouth },
    { id: "rent-support", when: "복지로·주민센터 신청 기간 안", what: "청년월세 지원을 신청해요. 지자체가 소득·재산을 심사하고 다음 달부터 매달 들어와요.", law: "국토교통부 청년월세 지원 2026", show: rentSupportState !== "no" },
    { id: "rent-credit", when: "다음 해 1월 연말정산(놓치면 5월)", what: "임대차계약서 사본과 월세 이체 내역을 회사에 내요. 주민등록 주소가 그 집이어야 해요.", law: "조세특례제한법 제95조의2", show: rentCreditState === "check" || (rentCreditState === "ok" && rentCreditActual > 0) },
    { id: "savings", when: "은행 앱 가입 기간", what: "청년미래적금을 신청해요. 가입 심사 뒤 매달 정부기여금이 쌓여요.", law: "금융위원회 청년미래적금", show: savingsState === "ok" },
  ].filter((s) => s.show);

  return {
    asOf: YOUTH_FLOW_AS_OF,
    taxBefore: base.totalTax,
    sme: { saving: smeSaving, on: x.smeYouth, reductionNational: withSme.youthReduction },
    rentSupport: { state: rentSupportState, monthly: supportMonthly, months: YOUTH_RENT_2026.months, checks: rs.checks, parentPending },
    rentCredit: { state: rentCreditState, actual: rentCreditActual, alone: rentCreditAlone, lostToSme: Math.max(0, rentCreditAlone - rentCreditActual), rentBase, year },
    savings: { state: savingsState, kind: savingsKind, reason: ageOk ? cls.reason : "청년미래적금은 만 19~34세가 가입해요.", monthly, monthlyContribution: sav?.monthlyContribution ?? 0, contribution: sav?.contribution ?? 0, interest: sav?.interest ?? 0, total: sav?.total ?? 0 },
    yearly,
    firstYear,
    whole,
    wholeTotal: whole.sme + whole.rentSupport + whole.rentCredit + whole.savings,
    steps,
    assumptions: [
      "1인 가구, 근로소득만 있고 4대보험만 공제한 연말정산 어림이에요. 카드·의료비 공제가 있으면 세금이 더 줄어 감면·공제 몫이 작아져요.",
      "중소기업 감면 합계는 5년, 연봉이 그대로라고 본 값이에요. 2027-01-01 시행 개정(조특법 제30조, 법률 제22152호)으로 청년 감면 기간이 일하는 곳 권역에 따라 5·6·7·10년이 되지만, 권역은 시행령이 정해 아직 5년으로만 셈해요.",
      "청년월세 지원금 몫은 월세 세액공제 대상 월세에서 빼고 계산했어요.",
      "청년미래적금 기여금은 2026년 출시 조건이에요. 2027년 바뀌는 조건은 공고가 나오면 반영해요.",
      "청년월세 지원의 청년가구 소득은 연봉 ÷ 12로 넣었어요. 실제 심사는 공적 자료 소득으로 해요.",
    ],
  };
}

export type YouthFlowResult = ReturnType<typeof youthBenefitsFlow>;
