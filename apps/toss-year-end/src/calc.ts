// 토스 미니앱 「연말정산 환급계산」. 계산식은 새로 적지 않고 tools.oiyo.net 원본을 그대로 불러요.
// 원본: src/lib/kr-year-end-2026.ts (2026 귀속 근로소득 연말정산), kr-tax-scenarios.ts (쉬운 입력), kr-year-end-preview-2026.ts (일정)
import { taxSavingPlan, YEAR_END_AS_OF, YEAR_END_TAX_YEAR, type SavingLeverId } from "../../../src/lib/kr-year-end-2026.ts";
import { estimateWithheld, yearEndInput, type YearEndLite } from "../../../src/lib/kr-tax-scenarios.ts";
import { yearEndTimeline } from "../../../src/lib/kr-year-end-preview-2026.ts";

export const BASIS = `${YEAR_END_TAX_YEAR}년 귀속 소득세법 · 기준일 ${YEAR_END_AS_OF}`;

export interface Form {
  salary: number;
  persons: number;
  children: number;
  /** 0이면 간이세액표로 어림한 값을 써요 */
  withheld: number;
  credit: number;
  debit: number;
  pension: number;
  medical: number;
  rent: number;
  /** 무주택 세대주·국민주택 규모 등 월세 공제 요건을 본인이 확인했는지 */
  rentOk: boolean;
}

const LEVER_LABEL: Record<SavingLeverId, string> = {
  debit: "신용카드 대신 체크카드·현금영수증 쓰기",
  pension: "연금저축·IRP 더 넣기",
  subscription: "주택청약 더 넣기 (무주택 세대주)",
  political: "정치후원금 10만 원",
  hometown: "고향사랑기부 20만 원까지",
};

const n = (v: number) => Math.max(0, Math.floor(Number.isFinite(v) ? v : 0));

export function preview(f: Form) {
  const salary = n(f.salary);
  const persons = Math.max(1, n(f.persons));
  const children = Math.min(n(f.children), persons - 1);
  const guessed = n(f.withheld) === 0;
  const withheld = guessed ? estimateWithheld(salary, persons) : n(f.withheld);
  const lite: YearEndLite = {
    salary,
    persons,
    children,
    withheld,
    credit: n(f.credit),
    debit: n(f.debit),
    pension: n(f.pension),
    medical: n(f.medical),
    rent: f.rentOk ? n(f.rent) : 0,
  };
  const plan = taxSavingPlan(yearEndInput(lite));
  const r = plan.base;
  const refund = r.refund?.total ?? 0;
  const credits: [string, number][] = [
    ["근로소득 세액공제", r.earnedTaxCredit],
    ["자녀 세액공제", r.childCredit],
    ["연금계좌 세액공제", r.pensionCredit],
    ["의료비 세액공제", r.medicalCredit],
    ["월세 세액공제", r.rentCredit],
    ["표준세액공제", r.usedStandard ? r.standardCredit : 0],
  ];
  return {
    refund,
    withheld,
    withheldLocal: withheld + Math.floor((withheld * 0.1) / 10) * 10,
    guessed,
    totalTax: r.totalTax,
    calculatedTax: r.calculatedTax,
    cardDeduction: r.cardDeduction,
    credits: credits.filter(([, v]) => v > 0),
    levers: plan.levers.map((l) => ({ id: l.id, label: LEVER_LABEL[l.id], extra: l.extraPayment, saved: l.taxSaved, keeps: l.keepsMoney })),
    bestSaved: plan.bestTaxSaved,
    bestExtra: plan.bestExtraPayment,
  };
}

/** 날짜가 정해진 일정만, 지난 것은 빼고 가까운 순서로. */
export function schedule(today: string) {
  return yearEndTimeline(today)
    .filter((e) => e.date && (e.daysLeft ?? -1) >= 0)
    .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0))
    .map((e) => ({ id: e.id, label: e.label, date: e.date as string, daysLeft: e.daysLeft as number, note: e.note ?? "", cite: e.cite }));
}
