// 인생 손익 계산기 (2026-12-26, 「새 기회 기안서」 추천 ② · 트렌드코리아 2027 「라이프 ROI」).
// 큰 결정 다섯 가지를 "몇 년 뒤 얼마 이득·손해"로 바꿔 줘요. 새 세율 표는 만들지 않고 이미 검증된 엔진만 불러요.
//  - 실수령: computeSalaryBreakdownWon (4대보험 kr-rates 정본 + 국세청 간이세액표, 화면·토스·REST·MCP와 같은 값)
//  - 종합소득세: comprehensiveIncomeTax / simpleExpense (소득세법 제55조, 국세청 단순경비율 고시)
//  - 퇴직금·퇴직소득세·구직급여: krQuitPlan (근로자퇴직급여 보장법 제8조, 소득세법 제48·55조, 고용보험법 제46조·별표1)
//  - 지역 건강보험료: regionalHealthPremium2026 (국민건강보험법 시행령 제44조·별표4)
//  - 자동차세: autoTax (지방세법 제127조), 공채: carBond2026 (지역 조례)
// 이 파일에서 새로 두는 숫자는 아래 LIFE_ROI_2026에만 있어요(원문 조문을 옆에 적어요).
// 전세와 월세는 이미 있는 「전세 vs 월세 비용 비교」(lib/jeonse-cost) 쪽을 그대로 써요(겹치는 페이지를 만들지 않아요).
import { computeSalaryBreakdownWon } from "./finance/salary-calculator.ts";
import { comprehensiveIncomeTax, simpleExpense } from "./kr-income-tax-2026.ts";
import { krQuitPlan } from "./new-calc-5-2026.ts";
import { KR_RATES_2026, regionalHealthPremium2026, employeeInsurance2026 } from "./kr-rates-2026.mjs";
import { autoTax } from "./kr-auto-tax.ts";
import { carBond2026 } from "./car-bond-2026.mjs";
import { krMinWage } from "./kr-min-wage.ts";

export const LIFE_ROI_AS_OF = "2026-12-26";

export const LIFE_ROI_2026 = {
  /** 비과세 식대(소득세법 시행령 제12조 제3호의2, 월 20만 원). 실수령 비교에 양쪽 똑같이 넣어요. */
  mealAllowance: 200_000,
  /** 본인 교육비 세액공제 15%, 본인은 한도 없음(소득세법 제59조의4③ 제1호 가목). 낸 세금을 넘지 못해요. */
  selfEducationCreditRate: 0.15,
  /** 비영업용 승용차 취득세 7%, 경자동차 4%(지방세법 제12조①제2호). 과세표준은 부가세 뺀 값. */
  carAcquisitionRate: { normal: 0.07, compact: 0.04 },
  /** 경자동차 취득세 면제 한도 75만 원(지방세특례제한법 제67조, 2027-12-31까지). */
  compactAcquisitionRelief: 750_000,
  /** 직장가입자 보수 외 소득 2,000만 원 초과분에 소득월액 보험료(국민건강보험법 제71조, 시행령 제41조). */
  extraIncomeHealthThreshold: 20_000_000,
  /** 구직급여 대기기간 7일 + 수급자격 인정까지 보통 한 달쯤: 첫 지급을 퇴사 둘째 달로 어림해요. */
  unemploymentStartMonth: 2,
} as const;

const won = (n: number) => Math.round(n);

/** 연봉(세전) → 세후 1년 실수령(간이세액표·4대보험, 식대 20만 원 비과세 가정). */
export function netAnnual(salary: number, dependents = 1): number {
  if (!(salary > 0)) return 0;
  return computeSalaryBreakdownWon(Math.round(salary / 12), dependents, LIFE_ROI_2026.mealAllowance).net * 12;
}

/** 연봉에서 1년 동안 떼는 근로소득세(지방세 제외) 어림: 간이세액표 월 세액 × 12. 세액공제 한도 확인용. */
export function annualIncomeTax(salary: number, dependents = 1): number {
  if (!(salary > 0)) return 0;
  return computeSalaryBreakdownWon(Math.round(salary / 12), dependents, LIFE_ROI_2026.mealAllowance).incomeTax * 12;
}

// ── 1. 이직 손익 ────────────────────────────────────────────────────────────
export interface JobSwitchInput {
  currentSalary: number;
  offerSalary: number;
  dependents: number;
  /** 편도 출퇴근 시간(분) */
  currentCommuteMin: number;
  offerCommuteMin: number;
  /** 세후 입사 축하금(사이닝) */
  signOnBonus: number;
  /** 옮기면 못 받는 세후 성과급·스톡옵션 등 */
  forfeited: number;
  /** 이사·공백기 등 한 번 드는 돈 */
  oneTimeCost: number;
  /** 지금 회사 근속 개월 수(1년 미만이면 퇴직금이 안 생겨요) */
  tenureMonths: number;
  /** 출퇴근 1시간을 얼마로 칠지(0이면 시간은 돈으로 치지 않아요) */
  hourValue: number;
  years: number;
  workDaysPerMonth?: number;
}

export function jobSwitchRoi(x: JobSwitchInput) {
  const years = Math.max(1, Math.min(10, Math.round(x.years)));
  const days = x.workDaysPerMonth ?? 21;
  const netNow = netAnnual(x.currentSalary, x.dependents);
  const netOffer = netAnnual(x.offerSalary, x.dependents);
  const netDiffYear = netOffer - netNow;
  const commuteHoursYear = ((x.offerCommuteMin - x.currentCommuteMin) * 2 * days * 12) / 60;
  const commuteCostYear = commuteHoursYear * Math.max(0, x.hourValue);
  const oneTime = Math.max(0, x.forfeited) + Math.max(0, x.oneTimeCost) - Math.max(0, x.signOnBonus);
  const yearlyGain = netDiffYear - commuteCostYear;
  const total = yearlyGain * years - oneTime;
  const monthlyGain = yearlyGain / 12;
  const breakEvenMonth = oneTime <= 0 ? 0 : monthlyGain > 0 ? Math.ceil(oneTime / monthlyGain) : null;
  const curve = Array.from({ length: years * 12 + 1 }, (_, m) => ({ x: m, y: won(monthlyGain * m - oneTime) }));
  const warnings: string[] = [];
  if (x.tenureMonths < 12) warnings.push("지금 회사에 1년이 안 됐어요. 지금 옮기면 퇴직금이 생기지 않아요(근로자퇴직급여 보장법 제4조).");
  if (x.tenureMonths >= 12) warnings.push("퇴직금은 옮겨도 사라지지 않고 퇴사 14일 안에 받아요. 그래서 손익에 넣지 않았어요.");
  if (commuteHoursYear > 0) warnings.push(`출퇴근이 1년에 약 ${Math.round(commuteHoursYear)}시간 늘어요.`);
  return { years, netNow, netOffer, netDiffYear, commuteHoursYear, commuteCostYear: won(commuteCostYear), oneTime, yearlyGain: won(yearlyGain), total: won(total), breakEvenMonth, curve, warnings };
}

// ── 2. 자격증·대학원 본전 ────────────────────────────────────────────────────
export interface StudyInput {
  /** 등록금·교재·시험비 합계 */
  cost: number;
  /** 국비·회사 지원금(내일배움카드 등) */
  support: number;
  studyMonths: number;
  /** 공부하는 동안 줄어드는 월 세후 소득(그만두고 공부하면 월 실수령, 다니며 하면 0) */
  incomeLossMonthly: number;
  salaryNow: number;
  /** 따고 나서 오를 것으로 보는 연봉(세전) */
  raise: number;
  /** 오를 가능성(0~1) */
  probability: number;
  dependents: number;
  /** 회사 다니면서 본인 학비를 내요(대학원·직업능력개발훈련 → 교육비 세액공제 15%) */
  workingWhileStudy: boolean;
  horizonYears: number;
  /** 할인율(돈의 시간 가치, 연) */
  discountRate: number;
}

export function studyRoi(x: StudyInput) {
  const months = Math.max(0, Math.round(x.studyMonths));
  const p = Math.min(1, Math.max(0, x.probability));
  const ownCost = Math.max(0, x.cost - Math.max(0, x.support));
  const incomeLoss = Math.max(0, x.incomeLossMonthly) * months;
  // 교육비 세액공제: 본인 부담분 15%, 그해(들) 근로소득세를 넘지 못해요. 공부 기간 연수만큼 세금 한도를 줘요.
  const taxRoom = x.workingWhileStudy ? annualIncomeTax(x.salaryNow, x.dependents) * Math.max(1, Math.ceil(months / 12)) : 0;
  const eduCredit = x.workingWhileStudy ? Math.min(Math.round(ownCost * LIFE_ROI_2026.selfEducationCreditRate), taxRoom) : 0;
  const totalCost = ownCost + incomeLoss - eduCredit;
  const extraNetYear = netAnnual(x.salaryNow + Math.max(0, x.raise), x.dependents) - netAnnual(x.salaryNow, x.dependents);
  const expectedYear = extraNetYear * p;
  const horizon = Math.max(1, Math.min(30, Math.round(x.horizonYears)));
  const r = Math.max(0, x.discountRate);
  const startYear = months / 12;
  let npv = -totalCost;
  for (let y = 1; y <= horizon; y++) npv += expectedYear / Math.pow(1 + r, startYear + y);
  const breakEvenYears = expectedYear > 0 ? startYear + totalCost / expectedYear : null;
  const curve = Array.from({ length: horizon + 1 }, (_, y) => ({ x: y, y: won(-totalCost + expectedYear * Math.max(0, y - startYear)) }));
  return { ownCost, incomeLoss, eduCredit, totalCost, extraNetYear, expectedYear: won(expectedYear), breakEvenYears, npv: won(npv), horizon, curve };
}

// ── 3. 차 사기 vs 장기렌트 ───────────────────────────────────────────────────
export interface CarInput {
  /** 차값(부가세 포함 판매가) */
  price: number;
  years: number;
  compact: boolean;
  electric: boolean;
  cc: number;
  /** 전기차 취득세 감면액(직접 넣어요. 2027 한도는 국회 처리 중) */
  evRelief: number;
  regionId: string;
  sizeClass: "compact" | "small" | "mid" | "large";
  /** 공채 즉시 매도 할인율 */
  bondDiscount: number;
  /** 현금으로 내는 돈(나머지는 할부·대출) */
  cash: number;
  loanRate: number;
  insuranceYear: number;
  maintenanceYear: number;
  /** 몇 년 뒤 되팔 값(차값 대비 비율) */
  resaleRatio: number;
  /** 장기렌트 월 대여료(보험·자동차세·정비 포함) */
  rentMonthly: number;
  rentDeposit: number;
  /** 보증금은 끝나면 돌려받아요(false면 선납금이라 못 돌려받아요) */
  depositRefundable: boolean;
  /** 현금을 굴렸을 때 얻을 이자(연) */
  savingsRate: number;
  taxYear?: number;
}

/** 원리금 균등 상환 이자 합계 */
export function loanInterest(principal: number, annualRate: number, months: number): number {
  if (!(principal > 0) || !(months > 0)) return 0;
  const r = annualRate / 12;
  if (r <= 0) return 0;
  const pay = (principal * r) / (1 - Math.pow(1 + r, -months));
  return Math.max(0, pay * months - principal);
}

export function carAcquisitionTax(price: number, compact: boolean, evRelief = 0): number {
  const base = Math.round(Math.max(0, price) / 1.1);
  const rate = compact ? LIFE_ROI_2026.carAcquisitionRate.compact : LIFE_ROI_2026.carAcquisitionRate.normal;
  const raw = Math.floor((base * rate) / 10) * 10;
  const relief = compact ? Math.min(raw, LIFE_ROI_2026.compactAcquisitionRelief) : Math.min(raw, Math.max(0, evRelief));
  return raw - relief;
}

export function carBuyVsRent(x: CarInput) {
  const years = Math.max(1, Math.min(10, Math.round(x.years)));
  const taxYear = x.taxYear ?? 2027;
  const price = Math.max(0, x.price);
  const acquisition = carAcquisitionTax(price, x.compact, x.electric ? x.evRelief : 0);
  const bond = carBond2026({ regionId: x.regionId, sizeClass: x.compact ? "compact" : x.sizeClass, isEv: x.electric, taxBase: Math.round(price / 1.1), discountRate: x.bondDiscount });
  const bondCost = bond.discountCost ?? 0;
  let carTax = 0;
  for (let y = 0; y < years; y++) carTax += autoTax({ fuel: x.electric ? "electric" : "engine", cc: x.cc, taxYear: taxYear + y, regYear: taxYear, regHalf: "first" }).total;
  const cash = Math.min(price, Math.max(0, x.cash));
  const interest = loanInterest(price - cash, x.loanRate, years * 12);
  const cashOpportunity = cash * x.savingsRate * years;
  const resale = price * Math.min(1, Math.max(0, x.resaleRatio));
  const depreciation = price - resale;
  const buyRows = [
    { label: "차값이 줄어드는 몫(감가)", value: won(depreciation) },
    { label: "취득세", value: acquisition },
    { label: "공채 할인", value: won(bondCost) },
    { label: "자동차세", value: carTax },
    { label: "보험료", value: won(x.insuranceYear * years) },
    { label: "정비·소모품", value: won(x.maintenanceYear * years) },
    { label: "할부·대출 이자", value: won(interest) },
    { label: "현금을 묶어 둔 이자", value: won(cashOpportunity) },
  ];
  const buyTotal = buyRows.reduce((s, r) => s + r.value, 0);
  const rentFees = x.rentMonthly * 12 * years;
  const depositCost = x.depositRefundable ? x.rentDeposit * x.savingsRate * years : x.rentDeposit;
  const rentRows = [
    { label: "월 대여료 합계", value: won(rentFees) },
    { label: x.depositRefundable ? "보증금을 묶어 둔 이자" : "선납금(돌려받지 못함)", value: won(depositCost) },
  ];
  const rentTotal = rentRows.reduce((s, r) => s + r.value, 0);
  return {
    years, acquisition, bond, bondCost: won(bondCost), carTax, interest: won(interest), resale: won(resale),
    buyRows, buyTotal, rentRows, rentTotal,
    buyMonthly: won(buyTotal / (years * 12)), rentMonthly: won(rentTotal / (years * 12)),
    /** +면 사는 쪽이 싸요 */
    buySaves: rentTotal - buyTotal,
  };
}

// ── 4. 부업 시작 ─────────────────────────────────────────────────────────────
export interface SideHustleInput {
  salary: number;
  /** 부업 1년 수입(세전, 3.3% 떼기 전) */
  revenue: number;
  /** 실제 경비 비율(0~1). "simple"이면 국세청 단순경비율(940909) */
  expenseRate: number | "simple";
  hoursPerWeek: number;
  dependents: number;
}

export function sideHustleRoi(x: SideHustleInput) {
  const revenue = Math.max(0, x.revenue);
  const expense = x.expenseRate === "simple" ? simpleExpense(revenue) : Math.round(revenue * Math.min(1, Math.max(0, x.expenseRate)));
  const businessIncome = Math.max(0, revenue - expense);
  const pensionPremium = employeeInsurance2026(Math.max(0, Math.round(x.salary / 12) - LIFE_ROI_2026.mealAllowance)).nationalPension * 12;
  const people = Math.max(1, x.dependents);
  const base = comprehensiveIncomeTax({ businessIncome: 0, salary: x.salary, otherIncome: 0, people, pensionPremium, prepaid: 0 });
  const withSide = comprehensiveIncomeTax({ businessIncome, salary: x.salary, otherIncome: 0, people, pensionPremium, prepaid: 0 });
  const extraTax = withSide.determined + withSide.local - (base.determined + base.local);
  const withheld = Math.floor((revenue * 0.033) / 10) * 10;
  const mayBalance = extraTax - withheld;
  const R = KR_RATES_2026.health;
  const over = Math.max(0, businessIncome - LIFE_ROI_2026.extraIncomeHealthThreshold);
  const healthMonthly = over > 0 ? Math.floor(((over / 12) * R.total) / 10) * 10 : 0;
  const careMonthly = Math.floor((healthMonthly * R.longTermCareRate) / R.total / 10) * 10;
  const healthYear = (healthMonthly + careMonthly) * 12;
  const net = revenue - expense - extraTax - healthYear;
  const hours = Math.max(0, x.hoursPerWeek) * 52;
  const hourly = hours > 0 ? net / hours : 0;
  return {
    revenue, expense, businessIncome, extraTax, withheld, mayBalance, healthYear, net: won(net), hours, hourly: won(hourly),
    minimumWage: krMinWage().hourly, // 2026-12-26: 올해(기기 날짜) 최저임금과 비교
    marginalRate: businessIncome > 0 ? extraTax / businessIncome : 0,
    rows: [
      { label: "경비", value: expense },
      { label: "늘어나는 세금(지방세 포함)", value: extraTax },
      { label: "건강보험 추가(보수 외 소득)", value: healthYear },
      { label: "손에 남는 돈", value: won(net) },
    ],
  };
}

// ── 6. 퇴사 후 1년 ───────────────────────────────────────────────────────────
export interface QuitYearInput {
  monthlyWage: number;
  tenureYears: number;
  insuredYears: number;
  age50OrDisabled: boolean;
  involuntary: boolean;
  savings: number;
  monthlySpend: number;
  /** 재산세 과세표준 + 전월세 평가액(지역 건보료 재산 몫) */
  propertyTaxBase: number;
  /** 국민연금 임의로 계속 낼 월 금액(0이면 납부예외 신청) */
  pensionMonthly: number;
  /** 퇴사 뒤 생길 월 소득(알바·부업) */
  sideMonthly: number;
  months?: number;
}

export function quitYearRunway(x: QuitYearInput) {
  const months = x.months ?? 12;
  const plan = krQuitPlan({ monthlyWage: x.monthlyWage, years: x.tenureYears, insuredYears: x.insuredYears, age50OrDisabled: x.age50OrDisabled, involuntary: x.involuntary });
  const regional = regionalHealthPremium2026({ earnedOrPensionIncome: x.monthlyWage * 12, propertyTaxBase: x.propertyTaxBase });
  const ins = employeeInsurance2026(Math.max(0, x.monthlyWage - LIFE_ROI_2026.mealAllowance));
  const continued = ins.healthInsurance + ins.longTermCare; // 임의계속가입: 직장 때 본인 몫 그대로(국민건강보험법 제110조)
  const healthMonthly = Math.min(regional.totalMonthly, continued);
  const healthChoice: "regional" | "continued" = regional.totalMonthly <= continued ? "regional" : "continued";
  const ubMonths = plan.unemploymentEligible ? Math.ceil(plan.unemploymentDays / 30) : 0;
  const ubMonthly = plan.unemploymentDaily * 30;
  const start = Math.max(0, x.savings) + plan.severanceNet;
  const timeline: { month: number; balance: number; inflow: number; outflow: number }[] = [{ month: 0, balance: start, inflow: 0, outflow: 0 }];
  let bal = start;
  let leftUb = plan.unemploymentEligible ? plan.unemploymentTotal : 0;
  let runOutMonth: number | null = null;
  for (let m = 1; m <= months; m++) {
    const ub = m >= LIFE_ROI_2026.unemploymentStartMonth && leftUb > 0 ? Math.min(ubMonthly, leftUb) : 0;
    leftUb -= ub;
    const inflow = ub + Math.max(0, x.sideMonthly);
    const outflow = Math.max(0, x.monthlySpend) + healthMonthly + Math.max(0, x.pensionMonthly);
    bal += inflow - outflow;
    if (bal < 0 && runOutMonth === null) runOutMonth = m;
    timeline.push({ month: m, balance: won(bal), inflow: won(inflow), outflow: won(outflow) });
  }
  const burn = Math.max(0, x.monthlySpend) + healthMonthly + Math.max(0, x.pensionMonthly) - Math.max(0, x.sideMonthly);
  // 1년 뒤에도 남으면, 그 뒤 몇 달 더 버틸지(구직급여는 끝났다고 봐요)
  const extraMonthsAfter = bal > 0 && burn > 0 ? Math.floor(bal / burn) : null;
  return {
    plan, start, healthMonthly, healthChoice, regionalHealth: regional.totalMonthly, continuedHealth: continued,
    ubMonths, ubMonthly, ubTotal: plan.unemploymentEligible ? plan.unemploymentTotal : 0,
    timeline, endBalance: won(bal), runOutMonth, extraMonthsAfter, burn: won(burn),
  };
}
