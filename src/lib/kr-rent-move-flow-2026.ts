// 월세 이사 한 장 (2026-12-25, 「잘 되는 도구 엮기」 첫 흐름 견본).
// WHY: 중개보수·월세 세액공제·청년월세 지원은 같은 보증금·월세·연봉을 쓰는데 계산기가 셋으로 흩어져 있어,
// 같은 값을 세 번 넣어야 했어요. 여기서는 한 번 넣은 값을 세 계산에 그대로 넘기고, 결과를 "이사할 때 한 번 / 매달 / 1년"으로 묶어요.
// 새 공식은 없어요. 계산은 기존 엔진 그대로예요: kr-brokerage-fee.ts(공인중개사법 시행규칙 별표1),
// kr-welfare-2026.ts monthlyRentCredit(조특법 제95조의2)·youthRentSupport(청년월세 2026 기준).
// WHY 2026-12-25 (독립 채점 1회차): 월세 세액공제는 낸 세금을 넘지 못하고, 받으면 표준세액공제 13만 원이 빠져요.
// 그래서 실제 이득 = 연말정산 세금(월세 없이) − 연말정산 세금(월세 포함)으로 kr-year-end-2026 settleYearEnd로 구해요
// (1인 가구, 4대보험만 넣은 어림. 다른 공제가 있으면 달라져요).
import { brokerageFee, leaseBase } from "./kr-brokerage-fee.ts";
import { monthlyRentCredit, youthRentSupport, YOUTH_RENT_2026 } from "./kr-welfare-2026.ts";
import { rentCreditActualWage } from "./kr-rent-credit-actual-2026.ts";

export const RENT_MOVE_AS_OF = "2026-12-25";

export interface RentMoveInput {
  deposit: number;
  monthlyRent: number;
  /** 연봉(세전 총급여). 월세 세액공제율과 청년가구 월 소득(÷12)으로 같이 써요. */
  salary: number;
  age: number;
  /** 무주택 세대주(요건 갖춘 세대원)이고 85㎡ 이하 또는 기준시가 4억 원 이하 — 사용자가 직접 확인해요. */
  rentCreditEligible: boolean;
  /** 청년월세: 부모와 따로 살고 집이 없어요 */
  livesApart: boolean;
  youthAssets: number;
  /** 원가구(부모) 월 소득·재산. 모르면 undefined → 해당 칸은 "확인 필요" */
  parentIncome?: number;
  parentAssets?: number;
  parentExempt?: boolean;
  /** 월세를 내는 해. 2027년 지급분부터 공제 대상 월세 한도가 연 1,000만 원에서 1,400만 원으로 늘어요(기본 2026). */
  year?: number;
}

export type StepState = "ok" | "no" | "check";
export interface RentMoveResult {
  base: number;
  brokerage: { fee: number; vat: number; total: number; rate: number; cap: number | null };
  rentCredit: { rate: number; yearly: number; potential: number; actual: number; taxBefore: number; limitedByTax: boolean; rentBase: number; state: StepState };
  youth: { monthly: number; months: number; total: number; state: StepState; failed: string[]; checks: { label: string; ok: boolean }[] };
  oneTime: number;
  monthlyNet: number;
  firstYearNet: number;
  report: { required: boolean; reason: string };
  deadlines: { when: string; what: string; law: string }[];
}

const clamp = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function rentMoveFlow(x: RentMoveInput): RentMoveResult {
  const deposit = clamp(x.deposit);
  const rent = clamp(x.monthlyRent);
  const salary = clamp(x.salary);

  // 1) 중개보수: 보증금·월세 → 거래금액 → 상한 요율
  const base = leaseBase(deposit, rent);
  const b = brokerageFee("lease", base);

  // 3) 청년월세 지원: 같은 보증금·월세, 청년가구 월 소득 = 연봉 ÷ 12
  const parentUnknown = !x.parentExempt && x.age < 30 && (x.parentIncome === undefined || x.parentAssets === undefined);
  const y = youthRentSupport({
    age: x.age, livesApart: x.livesApart, ownsHome: false,
    youthIncome: Math.floor(salary / 12), youthAssets: clamp(x.youthAssets),
    parentIncome: clamp(x.parentIncome ?? 0), parentAssets: clamp(x.parentAssets ?? 0), parentExempt: x.parentExempt,
    deposit, rent,
  });
  const youthState: StepState = !y.eligible ? (parentUnknown && y.failed.every((f) => f.startsWith("parent")) ? "check" : "no") : parentUnknown ? "check" : "ok";
  const youthMonthly = youthState === "no" ? 0 : y.eligible || parentUnknown ? Math.min(YOUTH_RENT_2026.monthly, rent) : 0;
  const youth = {
    monthly: youthMonthly, months: YOUTH_RENT_2026.months, total: youthMonthly * YOUTH_RENT_2026.months, state: youthState,
    failed: y.failed, checks: y.checks.map((c) => ({ label: parentUnknown && c.id.startsWith("parent") ? `${c.label} (부모 소득·재산을 넣으면 판단)` : c.label, ok: c.ok })),
  };

  // 2) 월세 세액공제: 같은 월세·연봉. 청년월세 지원과 함께 받으면 공제 대상 월세에서 지원금을 뺄지 원문을 확인하지 못해,
  //    지원금만큼 뺀 월세로 보수적으로 계산해요(이득을 부풀리지 않는 쪽).
  const rentBase = Math.max(0, rent - (youthState === "ok" ? youthMonthly : 0));
  const rc = monthlyRentCredit({ income: salary, incomeType: "wage", monthlyRent: rentBase, months: 12, year: x.year });
  const { actual, taxBefore } = rentCreditActualWage(salary, rentBase, 12, x.year);
  const rcState: StepState = rc.rate === 0 ? "no" : x.rentCreditEligible ? "ok" : "check";
  const rentCredit = {
    rate: rc.rate, potential: rc.total, actual, taxBefore, limitedByTax: actual < rc.total, rentBase,
    yearly: rcState === "ok" ? actual : 0, state: rcState,
  };

  const oneTime = b.fee + b.vat;
  const monthlyNet = Math.max(0, rent - (youthState === "ok" ? youthMonthly : 0) - Math.round(rentCredit.yearly / 12));
  const firstYearNet = oneTime + monthlyNet * 12;

  // 주택 임대차 신고: 보증금 6천만 원 초과 또는 월세 30만 원 초과(부동산거래신고법 시행령 제4조의3), 군 지역 등 일부 제외
  const required = deposit > 60_000_000 || rent > 300_000;
  const report = { required, reason: required ? "보증금 6천만 원 초과 또는 월세 30만 원 초과라 신고 대상 금액이에요(군 지역 등 일부 지역은 제외)." : "보증금 6천만 원 이하이고 월세 30만 원 이하라 신고 대상 금액이 아니에요." };

  const deadlines = [
    required
      ? { when: "계약한 날부터 30일 안", what: "주택 임대차 계약 신고 (확정일자도 같이 받아져요). 30일 안에 전입신고를 하면서 계약서를 내면 신고한 것으로 봐요", law: "부동산 거래신고 등에 관한 법률 제6조의2·제6조의5 제1항" }
      : { when: "이사·전입한 날 바로", what: "확정일자 받기 (법정 기한은 없지만 빠를수록 보증금 순위가 앞서요)", law: "주택임대차보호법 제3조의2·제3조의6" },
    { when: "이사한 뒤 14일 안", what: "전입신고 (정부24 또는 주민센터)", law: "주민등록법 제16조" },
    { when: "다음 해 1월 연말정산", what: rentCredit.state === "no" ? "월세 세액공제는 연봉 기준을 넘어 받을 수 없어요" : "월세 세액공제 신청 (임대차계약서 사본·이체 내역)", law: "조세특례제한법 제95조의2" },
  ];
  if (youthState !== "no") deadlines.splice(2, 0, { when: "계약 뒤 바로", what: "청년월세 지원 신청 (복지로·주민센터, 최대 24개월)", law: "국토교통부 청년월세 지원 2026" });

  return { base, brokerage: { fee: b.fee, vat: b.vat, total: oneTime, rate: b.rate, cap: b.cap }, rentCredit, youth, oneTime, monthlyNet, firstYearNet, report, deadlines };
}
