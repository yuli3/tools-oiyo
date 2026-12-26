import test from "node:test";
import assert from "node:assert/strict";
import { jobSwitchRoi, studyRoi, carBuyVsRent, carAcquisitionTax, loanInterest, sideHustleRoi, quitYearRunway, netAnnual, LIFE_ROI_2026 } from "./kr-life-roi-2026.ts";
import { computeSalaryBreakdownWon } from "./finance/salary-calculator.ts";
import { comprehensiveIncomeTax } from "./kr-income-tax-2026.ts";
import { krQuitPlan } from "./new-calc-5-2026.ts";
import { regionalHealthPremium2026, employeeInsurance2026 } from "./kr-rates-2026.mjs";

test("netAnnual is the shared take-home engine × 12 (same as salary calculator)", () => {
  assert.equal(netAnnual(48_000_000), computeSalaryBreakdownWon(4_000_000, 1, 200_000).net * 12);
  assert.equal(netAnnual(0), 0);
});

test("job switch: take-home gap, one-time costs and break-even month", () => {
  const base = { currentSalary: 40_000_000, offerSalary: 46_000_000, dependents: 1, currentCommuteMin: 30, offerCommuteMin: 30, signOnBonus: 0, forfeited: 2_000_000, oneTimeCost: 0, tenureMonths: 30, hourValue: 0, years: 3 };
  const r = jobSwitchRoi(base);
  assert.equal(r.netDiffYear, netAnnual(46_000_000) - netAnnual(40_000_000));
  assert.ok(r.netDiffYear < 6_000_000, "take-home gap is smaller than the gross gap");
  assert.equal(r.total, Math.round(r.netDiffYear * 3 - 2_000_000));
  assert.equal(r.breakEvenMonth, Math.ceil(2_000_000 / (r.netDiffYear / 12)));
  // 출퇴근이 늘고 시간 값을 치면 손익이 줄어요
  const longer = jobSwitchRoi({ ...base, offerCommuteMin: 60, hourValue: 10_000 });
  assert.equal(longer.commuteHoursYear, (30 * 2 * 21 * 12) / 60);
  assert.ok(longer.total < r.total);
  // 1년 미만이면 퇴직금 경고
  assert.match(jobSwitchRoi({ ...base, tenureMonths: 8 }).warnings[0], /퇴직금이 생기지 않아요/);
  // 연봉이 같거나 낮으면 본전 시점이 없어요
  assert.equal(jobSwitchRoi({ ...base, offerSalary: 40_000_000 }).breakEvenMonth, null);
});

test("study: education credit capped by tax, break-even after study period", () => {
  const base = { cost: 20_000_000, support: 0, studyMonths: 24, incomeLossMonthly: 0, salaryNow: 45_000_000, raise: 5_000_000, probability: 1, dependents: 1, workingWhileStudy: true, horizonYears: 10, discountRate: 0 };
  const r = studyRoi(base);
  assert.equal(r.eduCredit, 3_000_000); // 15%, 세금 한도 안
  assert.equal(r.totalCost, 17_000_000);
  assert.equal(r.breakEvenYears, 2 + 17_000_000 / r.expectedYear);
  // 그만두고 공부하면 공제 없음 + 소득 손실
  const quit = studyRoi({ ...base, workingWhileStudy: false, incomeLossMonthly: 3_000_000 });
  assert.equal(quit.eduCredit, 0);
  assert.equal(quit.totalCost, 20_000_000 + 72_000_000);
  // 낮은 연봉이면 공제가 낸 세금을 넘지 못해요
  const low = studyRoi({ ...base, salaryNow: 24_000_000 });
  assert.ok(low.eduCredit < 3_000_000);
  // 가능성이 절반이면 기대 이득도 절반
  assert.equal(studyRoi({ ...base, probability: 0.5 }).expectedYear, Math.round(r.extraNetYear * 0.5));
  // 할인율 0, 10년이면 NPV = 8년 이득 − 비용
  assert.equal(r.npv, Math.round(r.expectedYear * 10 - 17_000_000));
});

test("car: acquisition tax 7% of VAT-excluded price, compact 4% with 75만 relief", () => {
  assert.equal(carAcquisitionTax(33_000_000, false), 2_100_000);
  assert.equal(carAcquisitionTax(16_500_000, true), 600_000 - Math.min(600_000, LIFE_ROI_2026.compactAcquisitionRelief));
  assert.equal(carAcquisitionTax(22_000_000, true), 800_000 - 750_000);
  assert.equal(carAcquisitionTax(55_000_000, false, 900_000), 3_500_000 - 900_000);
  assert.equal(loanInterest(10_000_000, 0, 60), 0);
  assert.ok(Math.abs(loanInterest(12_000_000, 0.06, 12) - 393_566) < 10);
});

test("car: buy vs rent totals add up and cheaper side flips with rent fee", () => {
  const base = { price: 33_000_000, years: 5, compact: false, electric: false, cc: 1598, evRelief: 0, regionId: "seoul", sizeClass: "small" as const, bondDiscount: 0.05, cash: 33_000_000, loanRate: 0.06, insuranceYear: 1_000_000, maintenanceYear: 500_000, resaleRatio: 0.5, rentMonthly: 550_000, rentDeposit: 0, depositRefundable: true, savingsRate: 0.03 };
  const r = carBuyVsRent(base);
  assert.equal(r.buyTotal, r.buyRows.reduce((s, x) => s + x.value, 0));
  assert.equal(r.rentTotal, 550_000 * 60);
  assert.equal(r.bondCost, 0); // 서울 소형 면제
  assert.equal(r.buySaves, r.rentTotal - r.buyTotal);
  assert.ok(carBuyVsRent({ ...base, rentMonthly: 400_000 }).buySaves < 0);
  // 선납금은 통째로 비용, 보증금은 이자만
  assert.equal(carBuyVsRent({ ...base, rentDeposit: 5_000_000, depositRefundable: false }).rentTotal, 550_000 * 60 + 5_000_000);
  assert.equal(carBuyVsRent({ ...base, rentDeposit: 5_000_000 }).rentTotal, 550_000 * 60 + 750_000);
  // 할부면 이자가 생기고 현금 이자는 줄어요
  const loan = carBuyVsRent({ ...base, cash: 3_000_000 });
  assert.ok(loan.interest > 0);
});

test("side hustle: extra tax = comprehensive tax with minus without side income", () => {
  const r = sideHustleRoi({ salary: 45_000_000, revenue: 30_000_000, expenseRate: 0.2, hoursPerWeek: 10, dependents: 1 });
  assert.equal(r.businessIncome, 24_000_000);
  const pensionPremium = employeeInsurance2026(3_550_000).nationalPension * 12;
  const without = comprehensiveIncomeTax({ businessIncome: 0, salary: 45_000_000, otherIncome: 0, people: 1, pensionPremium, prepaid: 0 });
  const withSide = comprehensiveIncomeTax({ businessIncome: 24_000_000, salary: 45_000_000, otherIncome: 0, people: 1, pensionPremium, prepaid: 0 });
  assert.equal(r.extraTax, withSide.determined + withSide.local - without.determined - without.local);
  assert.equal(r.withheld, 990_000);
  assert.equal(r.mayBalance, r.extraTax - r.withheld);
  // 소득 2천만 원 초과분 400만 원에만 건보료
  assert.equal(r.healthYear > 0, true);
  assert.equal(r.net, 30_000_000 - 6_000_000 - r.extraTax - r.healthYear);
  const small = sideHustleRoi({ salary: 45_000_000, revenue: 10_000_000, expenseRate: 0.2, hoursPerWeek: 5, dependents: 1 });
  assert.equal(small.healthYear, 0);
  assert.ok(small.extraTax < r.extraTax);
});

test("quit year: starts with savings + net severance, uses the cheaper health option", () => {
  const base = { monthlyWage: 3_500_000, tenureYears: 4, insuredYears: 4, age50OrDisabled: false, involuntary: true, savings: 10_000_000, monthlySpend: 1_800_000, propertyTaxBase: 100_000_000, pensionMonthly: 0, sideMonthly: 0 };
  const r = quitYearRunway(base);
  const plan = krQuitPlan({ monthlyWage: 3_500_000, years: 4, insuredYears: 4, age50OrDisabled: false, involuntary: true });
  assert.equal(r.start, 10_000_000 + plan.severanceNet);
  assert.equal(r.regionalHealth, regionalHealthPremium2026({ earnedOrPensionIncome: 42_000_000, propertyTaxBase: 100_000_000 }).totalMonthly);
  assert.equal(r.healthMonthly, Math.min(r.regionalHealth, r.continuedHealth));
  assert.equal(r.ubTotal, plan.unemploymentTotal);
  assert.equal(r.timeline.length, 13);
  assert.equal(r.timeline[1].inflow, 0); // 구직급여는 둘째 달부터
  const paidUb = r.timeline.reduce((s, t) => s + t.inflow, 0);
  assert.equal(paidUb, plan.unemploymentTotal);
  // 자진 퇴사면 구직급여 없이 더 일찍 바닥
  const vol = quitYearRunway({ ...base, involuntary: false, savings: 0 });
  assert.equal(vol.ubTotal, 0);
  assert.ok(vol.runOutMonth !== null && vol.runOutMonth <= 12);
});
