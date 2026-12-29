// 한국 급여·세금 계산기 불변식(2026-12-23). 많이 쓰이는 엔진만 골랐다: tools 화면, 토스 미니앱,
// api.oiyo.net REST·MCP(vendor 복사본)가 같은 함수를 쓰므로 여기서 한 번 잡으면 모든 창구가 같이 고쳐진다.
// 규칙은 법령이 보장하는 것만 적는다. 감면·지원이 끊기는 문턱이 있는 제도는 "실수령"이 아니라
// "세금 방향"만 본다(문턱에서 세금이 오르는 것은 법이 정한 것이라 정상).
import { test } from "node:test";
import assert from "node:assert/strict";
import { around, firstBreak, monotoneBreak, rng, money, samples } from "./harness.ts";
import * as payroll from "../kr-payroll-2026.ts";
import * as rates from "../kr-rates-2026.mjs";
import { retirementIncomeTax } from "../kr-retirement-tax.ts";
import { comprehensiveIncomeTax, freelancerSettlement } from "../kr-income-tax-2026.ts";
import { settleYearEnd, type YearEndInput } from "../kr-year-end-2026.ts";
import { computeSalaryBreakdownWon } from "../finance/salary-calculator.ts";
import { simplifiedWithholding } from "../kr-payroll-month-2026.ts";
import { severanceEstimate } from "../kr-tax-scenarios.ts";
import { acquisitionTax, capitalGainsTax, propertyTax, type GainsInput, type HouseCount } from "../kr-real-estate-tax.ts";
import { autoTax, prepayPlan } from "../kr-auto-tax.ts";
import { comprehensiveRealEstateTax } from "../kr-home-tax-2026.ts";

const N = 1500;
const TAX_EDGES = [14_000_000, 50_000_000, 88_000_000, 150_000_000, 300_000_000, 500_000_000, 1_000_000_000];
const GROSS_EDGES = [5_000_000, 15_000_000, 33_000_000, 45_000_000, 55_000_000, 70_000_000, 100_000_000, 120_000_000];

// ── 1. 기본세율(소득세법 제55조): 두 구현이 같아야 하고, 누진이라 끊김 없이 오르기만 한다 ──
test("기본세율: 과세표준이 늘면 세금은 줄지 않고, 구간 경계에서 튀지 않는다", () => {
  const xs = samples(1, N, 0, 3_000_000_000, TAX_EDGES);
  for (const f of [payroll.basicIncomeTax, rates.progressiveIncomeTax]) {
    assert.equal(monotoneBreak(f, xs), null);
    // 1원 늘 때 세금은 최고세율 45% + 반올림 1원보다 더 늘 수 없다(누진세의 연속성).
    const jump = firstBreak(around(TAX_EDGES), (x) => f(x + 1) - f(x) <= 1);
    assert.equal(jump, undefined, `구간 경계 ${jump}에서 세금이 튐`);
    assert.equal(firstBreak(xs, (x) => f(x) >= 0 && f(x) <= x * 0.45 + 1), undefined);
  }
});

test("기본세율: tools(kr-payroll)와 api 요율 정본(kr-rates)이 1원 안에서 같다", () => {
  const xs = samples(2, N, 0, 3_000_000_000, TAX_EDGES);
  const bad = firstBreak(xs, (x) => Math.abs(payroll.basicIncomeTax(x) - rates.progressiveIncomeTax(x)) <= 1);
  assert.equal(bad, undefined, `과세표준 ${bad}에서 두 구현이 다름`);
});

// ── 2. 근로소득공제(제47조) ──
test("근로소득공제: 0 ≤ 공제 ≤ 총급여, 한도 2,000만, 총급여와 함께 늘고 두 구현이 같다", () => {
  const xs = samples(3, N, 0, 2_000_000_000, GROSS_EDGES);
  for (const f of [payroll.earnedIncomeDeduction, rates.earnedIncomeDeduction]) {
    assert.equal(monotoneBreak(f, xs), null);
    assert.equal(firstBreak(xs, (g) => f(g) >= 0 && f(g) <= g && f(g) <= 20_000_000), undefined);
  }
  assert.equal(firstBreak(xs, (g) => Math.abs(payroll.earnedIncomeDeduction(g) - rates.earnedIncomeDeduction(g)) <= 1), undefined);
});

// ── 3. 근로소득세액공제(제59조) ──
test("근로소득세액공제: 산출세액을 넘지 않고, 세액에는 늘고 총급여에는 줄며, 두 구현이 같다", () => {
  const r = rng(4);
  for (let i = 0; i < N; i++) {
    const tax = money(r, 0, 50_000_000);
    const gross = money(r, 1, 500_000_000);
    for (const f of [payroll.earnedIncomeTaxCredit, rates.earnedIncomeTaxCredit]) {
      const c = f(tax, gross);
      assert.ok(c >= 0 && c <= tax + 1, `세액 ${tax}, 총급여 ${gross} → 공제 ${c}`);
      assert.ok(f(tax + 10_000, gross) >= c - 1);
      assert.ok(f(tax, gross + 1_000_000) <= c + 1);
    }
    assert.ok(Math.abs(payroll.earnedIncomeTaxCredit(tax, gross) - rates.earnedIncomeTaxCredit(tax, gross)) <= 1);
  }
});

// ── 4. 월급 실수령액(화면·토스 = salary-calculator, api·MCP = netSalary2026) ──
// 비과세 20만을 뺀 과세 급여가 국민연금 기준소득월액 하한(41만) 아래면 하한 보험료가 붙어 실수령이 계단처럼
// 떨어진다(국민연금법 시행령 제5조). 법이 정한 문턱이라 단조성은 과세 급여 41만 이상에서만 본다.
const MONTHLY_EDGES = [610_000, 2_156_880, 6_590_000, 6_790_000, 10_000_000];
const toolsNet = (m: number, d = 1) => computeSalaryBreakdownWon(m, d, 200_000);
const apiNet = (m: number, d = 1) => {
  const r = rates.netSalary2026({ salary: m, nonTaxable: 200_000, dependents: d, withholding: simplifiedWithholding });
  return { net: r.netPayMonthly, incomeTax: r.taxes.incomeTax, totalDed: r.totalDeductions, gross: r.grossMonthly };
};
for (const [name, net] of [["tools·토스", toolsNet], ["api·MCP", apiNet]] as const) {
  test(`실수령액(${name}): 0 ≤ 실수령 ≤ 월급, 월급이 오르면 실수령도 줄지 않는다`, () => {
    const xs = samples(5, N, 610_000, 100_000_000, MONTHLY_EDGES);
    assert.equal(firstBreak(xs, (m) => net(m).net >= 0 && net(m).net <= net(m).gross && net(m).totalDed >= 0), undefined);
    // 소득세는 간이세액표 줄(월급여 5천·1만·2만 원 단위)마다 계단으로 오른다(소득세법 시행령 별표2). 그래서 월급 1원
    // 차이로 줄이 바뀌면 실수령이 그 계단만큼 줄 수 있다. 법이 정한 계단이라, 가장 넓은 줄(2만 원) 넘게 올리면
    // 실수령이 줄지 않는지를 본다. 보험료 10원 절사 오차 60원은 허용.
    // 표 전체에서 계단이 줄 폭의 60%를 넘는 곳은 월급여 584만 원 줄 하나뿐이다(1인 450,470 → 470,380원).
    // 연 총급여 7천만 원을 넘으면 근로소득세액공제 한도가 66만 → 50만 원으로 줄어서다(소득세법 제59조 ②).
    // 월급여 1천만 원을 1원이라도 넘으면 별표2 계산식이 정액 25,000원을 더한다(1천만~1,400만 원 구간).
    const crosses = (m: number, edge: number) => m - 200_000 < edge && m + 20_000 - 200_000 >= edge;
    const crossesCliff = (m: number) => crosses(m, 5_840_000) || crosses(m, 10_000_001);
    const bad = firstBreak(xs, (m) => crossesCliff(m) || net(m + 20_000).net >= net(m).net - 60);
    assert.equal(bad, undefined, `월급 ${bad} → ${bad && net(bad).net}, +2만 → ${bad && net(bad + 20_000).net}`);
  });
  test(`실수령액(${name}): 부양가족이 늘면 소득세는 늘지 않는다`, () => {
    const xs = samples(6, 300, 1_000_000, 30_000_000);
    assert.equal(firstBreak(xs, (m) => [1, 2, 3, 4, 5].every((d) => net(m, d + 1).incomeTax <= net(m, d).incomeTax)), undefined);
  });
}

// 2026-12-23 이 검사로 찾은 두 차이(① tools·api 월 약 1.2만 원 차이 ② api 월급 0원 → 실수령 -30,875원)를
// 세운 결정 「간이세액표에 맞춰 하나로 통일」로 고쳤다. 다시 갈라지지 않게 지킨다.
test("실수령액: 같은 월급·가족 수면 tools 화면·토스와 api·MCP가 1원도 다르지 않다", () => {
  const xs = samples(21, N, 0, 100_000_000, [0, 200_000, 970_000, ...MONTHLY_EDGES]);
  const bad = firstBreak(xs, (m) => [1, 2, 4, 11].every((d) => toolsNet(m, d).net === apiNet(m, d).net && toolsNet(m, d).incomeTax === apiNet(m, d).incomeTax));
  assert.equal(bad, undefined, `월급 ${bad}: tools ${bad && toolsNet(bad).net}, api ${bad && apiNet(bad).net}`);
});

test("실수령액: 소득세는 국세청 간이세액표(100%) 그 칸 값이다", () => {
  const xs = samples(23, N, 0, 100_000_000, [970_000, 10_200_000, 10_200_001, 14_200_000, 30_200_000]);
  const bad = firstBreak(xs, (m) => [1, 3, 11].every((d) => toolsNet(m, d).incomeTax === simplifiedWithholding({ pay: Math.max(0, m - 200_000), family: d }).incomeTax));
  assert.equal(bad, undefined, `월급 ${bad}`);
  // 표에서 손으로 읽은 칸: 월급여 330만~332만 1인 102,770원(별표2 2026-02-27 개정).
  assert.equal(toolsNet(3_500_000).incomeTax, 102_770);
});

test("간이세액표: 월급여가 늘면 세액이 줄지 않고, 가족이 늘면 늘지 않는다", () => {
  const xs = samples(24, N, 0, 60_000_000, [770_000, 1_500_000, 3_000_000, 10_000_000, 14_000_000, 28_000_000, 30_000_000, 45_000_000]);
  for (const family of [1, 2, 5, 11]) {
    assert.equal(monotoneBreak((p) => simplifiedWithholding({ pay: p, family }).incomeTax, xs), null, `가족 ${family}명`);
  }
  assert.equal(firstBreak(xs, (p) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((f) => simplifiedWithholding({ pay: p, family: f + 1 }).incomeTax <= simplifiedWithholding({ pay: p, family: f }).incomeTax)), undefined);
});

test("실수령액: 월급이 0이면 공제도 0이고, 어떤 월급에서도 실수령이 마이너스가 되지 않는다", () => {
  assert.equal(apiNet(0).net, 0);
  assert.equal(apiNet(0).totalDed, 0);
  assert.equal(toolsNet(0).net, 0);
  assert.equal(firstBreak(samples(22, 200, 0, 610_000), (m) => apiNet(m).net >= 0 && toolsNet(m).net >= 0), undefined);
});

// ── 5. 퇴직소득세(제48조·제55조)와 퇴직금 ──
test("퇴직소득세: 0 ≤ 세금 ≤ 퇴직금, 퇴직금이 늘면 세금도 실수령도 줄지 않는다", () => {
  const xs = samples(7, N, 0, 2_000_000_000, [8_000_000, 70_000_000, 100_000_000, 300_000_000]);
  for (const years of [1, 3, 5, 6, 10, 11, 20, 21, 35]) {
    assert.equal(firstBreak(xs, (g) => { const t = retirementIncomeTax(g, years).totalTax; return t >= 0 && t <= g; }), undefined);
    assert.equal(monotoneBreak((g) => retirementIncomeTax(g, years).totalTax, xs), null, `근속 ${years}년`);
    // 환산급여를 원 단위로 반올림해서 퇴직금 1원 차이에 세금이 2원 오를 수 있다. 실수령은 10원 안에서만 본다.
    assert.equal(monotoneBreak((g) => retirementIncomeTax(g, years).netPayout, xs, 1, 10), null, `근속 ${years}년 실수령`);
  }
});

test("퇴직소득세: 같은 퇴직금이면 오래 일할수록 세금이 줄거나 같다", () => {
  const xs = samples(8, 400, 1_000_000, 1_000_000_000);
  const bad = firstBreak(xs, (g) => {
    for (let y = 1; y < 40; y++) if (retirementIncomeTax(g, y + 1).totalTax > retirementIncomeTax(g, y).totalTax) return false;
    return true;
  });
  assert.equal(bad, undefined, `퇴직금 ${bad}`);
});

test("퇴직금: 월급·근속이 늘면 퇴직금(세전)이 줄지 않는다", () => {
  const r = rng(9);
  for (let i = 0; i < N; i++) {
    const monthly = money(r, 1_000_000, 20_000_000);
    const years = 1 + Math.floor(r() * 60) / 2;
    const base = severanceEstimate({ monthly, years, bonus: 0, leavePay: 0 });
    assert.ok(severanceEstimate({ monthly: monthly + 10_000, years, bonus: 0, leavePay: 0 }).gross >= base.gross);
    assert.ok(severanceEstimate({ monthly, years: years + 0.5, bonus: 0, leavePay: 0 }).gross >= base.gross);
    assert.ok(base.net >= 0 && base.net <= base.gross);
  }
});

// ── 6. 구직급여 1일액(고용보험법 제46조) ──
test("구직급여: 하한~상한 안에 있고, 임금·근로시간이 늘면 줄지 않는다", () => {
  const xs = samples(10, N, 0, 20_000_000, [1_981_440, 3_405_000, 3_300_000]);
  for (const h of [1, 4, 6, 8]) {
    const f = (m: number) => rates.unemploymentDailyBenefit2026({ monthlyWage: m, hoursPerDay: h }).dailyBenefit;
    assert.equal(monotoneBreak(f, xs), null, `${h}시간`);
    const b = rates.unemploymentDailyBenefit2026({ monthlyWage: 0, hoursPerDay: h });
    assert.equal(firstBreak(xs, (m) => f(m) >= b.minDailyFloor && f(m) <= b.maxDailyCap), undefined);
  }
  assert.equal(firstBreak(xs, (m) => [1, 2, 3, 4, 5, 6, 7].every((h) =>
    rates.unemploymentDailyBenefit2026({ monthlyWage: m, hoursPerDay: h + 1 }).dailyBenefit >= rates.unemploymentDailyBenefit2026({ monthlyWage: m, hoursPerDay: h }).dailyBenefit)), undefined);
});

// ── 7. 육아휴직급여 ──
test("육아휴직급여: 매달 하한 70만 이상·상한 이하, 월급이 오르면 총액이 줄지 않는다", () => {
  const xs = samples(11, 600, 0, 20_000_000, [700_000, 1_600_000, 2_000_000, 2_500_000]);
  for (const mode of ["general", "sixPlusSix", "singleParent"] as const) {
    const f = (w: number) => rates.parentalLeaveSchedule2026({ monthlyWage: w, leaveMonths: 12, mode }).totalBenefit;
    assert.equal(monotoneBreak(f, xs), null, mode);
    assert.equal(firstBreak(xs, (w) => rates.parentalLeaveSchedule2026({ monthlyWage: w, leaveMonths: 12, mode }).monthlyBreakdown.every((m) => m.grossAmount >= 700_000 && m.grossAmount <= 4_500_000)), undefined);
  }
});

// ── 8. 3.3% 프리랜서·종합소득세 ──
test("종합소득세: 결정세액 0 이상·산출세액 이하, 수입이 늘면 세금이 줄지 않는다", () => {
  const xs = samples(12, N, 0, 1_000_000_000, [40_000_000]);
  assert.equal(monotoneBreak((r) => freelancerSettlement(r, "simple", 1, 0).determined, xs), null);
  assert.equal(monotoneBreak((r) => freelancerSettlement(r, 0.3, 1, 0).determined, xs), null);
  const r = rng(13);
  for (let i = 0; i < N; i++) {
    const res = comprehensiveIncomeTax({ businessIncome: money(r, 0, 500_000_000), salary: money(r, 0, 300_000_000), otherIncome: money(r, 0, 50_000_000), people: 1 + Math.floor(r() * 5), pensionPremium: money(r, 0, 6_000_000), prepaid: money(r, 0, 30_000_000) });
    assert.ok(res.determined >= 0 && res.determined <= res.calculated, JSON.stringify(res));
  }
});

// ── 9. 연말정산(제59조의4 등) ──
function yearEndInput(r: () => number): YearEndInput {
  const persons = 1 + Math.floor(r() * 5);
  return {
    salary: money(r, 0, 300_000_000), persons,
    nationalPension: money(r, 0, 4_000_000), healthEmployment: money(r, 0, 4_000_000),
    card: { credit: money(r, 0, 60_000_000), debit: money(r, 0, 20_000_000) },
    creditChildren: Math.floor(r() * persons), insurancePremium: money(r, 0, 2_000_000),
    medical: money(r, 0, 10_000_000), education: money(r, 0, 5_000_000), donation: money(r, 0, 5_000_000),
    pensionSavings: money(r, 0, 8_000_000), irp: money(r, 0, 5_000_000), withheld: money(r, 0, 30_000_000),
  };
}

test("연말정산: 결정세액 0 이상·산출세액 이하, 환급액 = 기납부 − 결정", () => {
  const r = rng(14);
  for (let i = 0; i < N; i++) {
    const inp = yearEndInput(r);
    const res = settleYearEnd(inp);
    assert.ok(res.finalTax >= 0 && res.finalTax <= res.calculatedTax, JSON.stringify(inp));
    assert.equal(res.refund!.national, inp.withheld! - res.finalTax);
  }
});

test("연말정산: 공제받을 지출(카드·의료·교육·기부·연금저축·IRP·보험)을 더 쓰면 세금이 늘지 않는다", () => {
  const r = rng(15);
  const levers: [string, (i: YearEndInput, x: number) => YearEndInput][] = [
    ["카드", (i, x) => ({ ...i, card: { ...i.card, credit: (i.card?.credit ?? 0) + x } })],
    ["체크카드", (i, x) => ({ ...i, card: { ...i.card, debit: (i.card?.debit ?? 0) + x } })],
    ["의료비", (i, x) => ({ ...i, medical: (i.medical ?? 0) + x })],
    ["교육비", (i, x) => ({ ...i, education: (i.education ?? 0) + x })],
    ["기부금", (i, x) => ({ ...i, donation: (i.donation ?? 0) + x })],
    ["연금저축", (i, x) => ({ ...i, pensionSavings: (i.pensionSavings ?? 0) + x })],
    ["IRP", (i, x) => ({ ...i, irp: (i.irp ?? 0) + x })],
    ["보장성보험", (i, x) => ({ ...i, insurancePremium: (i.insurancePremium ?? 0) + x })],
  ];
  for (let i = 0; i < N; i++) {
    const inp = yearEndInput(r);
    const base = settleYearEnd(inp).totalTax;
    for (const [name, add] of levers) {
      const after = settleYearEnd(add(inp, money(r, 1, 10_000_000))).totalTax;
      assert.ok(after <= base, `${name}를 더 썼더니 세금 ${base} → ${after}: ${JSON.stringify(inp)}`);
    }
  }
});

test("연말정산: 총급여만 늘면(다른 것은 그대로) 결정세액이 줄지 않는다", () => {
  const r = rng(16);
  for (let i = 0; i < 300; i++) {
    const inp = yearEndInput(r);
    const xs = samples(100 + i, 40, 1, 300_000_000, [...GROSS_EDGES, 30_000_000, 80_000_000]);
    const bad = monotoneBreak((s) => settleYearEnd({ ...inp, salary: s }).finalTax, xs);
    assert.equal(bad, null, `${bad}: ${JSON.stringify({ ...inp, salary: undefined })}`);
  }
});

// ── 10. 지역가입자 건강보험료 ──
test("지역 건보료: 하한~상한 안, 사업소득·재산이 늘면 줄지 않는다", () => {
  const xs = samples(17, N, 0, 3_000_000_000, [3_360_000]);
  const f = (b: number) => rates.regionalHealthPremium2026({ businessIncome: b }).healthPremium;
  assert.equal(monotoneBreak(f, xs), null);
  const g = (p: number) => rates.regionalHealthPremium2026({ businessIncome: 20_000_000, propertyTaxBase: p }).healthPremium;
  assert.equal(monotoneBreak(g, samples(18, N, 0, 20_000_000_000, [100_000_000])), null);
});

// ── 11. 상속·증여세 누진세율 ──
test("상속·증여 누진세율: 과세표준과 함께 늘고 경계에서 튀지 않으며 두 구현이 같다", () => {
  const edges = [100_000_000, 500_000_000, 1_000_000_000, 3_000_000_000];
  const xs = samples(19, N, 0, 100_000_000_000, edges);
  const fromRates = (x: number) => rates.inheritanceGiftProgressiveTax(x).tax;
  for (const f of [payroll.inheritanceGiftProgressiveTax, fromRates]) {
    assert.equal(monotoneBreak(f, xs), null);
    assert.equal(firstBreak(around(edges), (x) => f(x + 1) - f(x) <= 1), undefined);
  }
  assert.equal(firstBreak(xs, (x) => Math.abs(payroll.inheritanceGiftProgressiveTax(x) - fromRates(x)) <= 1), undefined);
});

// ── 12. 주휴수당(근로기준법 제55조) ──
test("주휴수당: 시급·근로시간이 늘면 줄지 않는다", () => {
  const r = rng(20);
  for (let i = 0; i < N; i++) {
    const hourlyWage = 5_000 + Math.floor(r() * 50_000);
    const daysPerWeek = 1 + Math.floor(r() * 6);
    const hoursPerDay = 1 + Math.floor(r() * 11);
    const base = payroll.weeklyHolidayPay({ hourlyWage, daysPerWeek, hoursPerDay });
    assert.ok(payroll.weeklyHolidayPay({ hourlyWage: hourlyWage + 100, daysPerWeek, hoursPerDay }).holidayPay >= base.holidayPay);
    assert.ok(payroll.weeklyHolidayPay({ hourlyWage, daysPerWeek, hoursPerDay: hoursPerDay + 1 }).weeklyPay >= base.weeklyPay);
  }
});

// ── 13. 집 세금: 취득세·재산세·양도세·종부세 ──
// 1주택 특례(재산세 공시 9억, 양도세 12억)·다주택 중과는 법이 정한 문턱이라 세금이 위로 뛰는 것은 정상이다.
// 여기서는 "값이 오르면 세금이 내려가지 않는다"만 본다.
const EOK = 100_000_000;
test("취득세: 집값이 오르면 줄지 않고(6~9억 구간 포함), 집값의 13.4%를 넘지 않는다", () => {
  const xs = samples(23, N, 10_000_000, 10_000_000_000, [6 * EOK, 9 * EOK]);
  for (const houses of [1, 2, 3, 4] as HouseCount[]) for (const regulated of [true, false]) for (const over85 of [true, false]) {
    const f = (price: number) => acquisitionTax({ price, houses, regulated, temporaryTwo: false, over85 }).total;
    assert.equal(monotoneBreak(f, xs), null, `${houses}주택 조정${regulated} 85초과${over85}`);
    assert.equal(firstBreak(xs, (p) => f(p) <= p * 0.134 + 30), undefined);
  }
});

test("재산세: 공시가격이 오르면 줄지 않는다", () => {
  const xs = samples(24, N, 1_000_000, 10_000_000_000, [3 * EOK, 6 * EOK, 9 * EOK]);
  for (const oneHouse of [true, false]) for (const urban of [true, false]) {
    assert.equal(monotoneBreak((o) => propertyTax(o, oneHouse, urban).total, xs), null, `1주택${oneHouse} 도시${urban}`);
  }
});

test("양도세: 파는 값이 오르면 세금이 줄지 않고, 오래 가질수록 늘지 않으며, 세금이 차익을 넘지 않는다", () => {
  const r = rng(25);
  for (let i = 0; i < N; i++) {
    const purchase = money(r, 10_000_000, 3_000_000_000);
    const g: GainsInput = {
      kind: r() < 0.8 ? "house" : "other", sale: purchase + money(r, 0, 3_000_000_000), purchase, expenses: money(r, 0, 50_000_000),
      holdYears: Math.floor(r() * 25), liveYears: 0, houses: (1 + Math.floor(r() * 3)) as 1 | 2 | 3, exemptEligible: r() < 0.5, regulated: r() < 0.5,
    };
    g.liveYears = Math.floor(r() * (g.holdYears + 1));
    const t = capitalGainsTax(g);
    assert.ok(t.total >= 0 && t.total <= Math.max(0, g.sale - g.purchase - g.expenses) * 0.825 + 20, JSON.stringify(g));
    assert.ok(capitalGainsTax({ ...g, sale: g.sale + 1_000_000 }).total >= t.total, `더 비싸게 팔았는데 세금이 줄어요: ${JSON.stringify(g)}`);
    assert.ok(capitalGainsTax({ ...g, holdYears: g.holdYears + 1 }).total <= t.total, `더 오래 가졌는데 세금이 늘어요: ${JSON.stringify(g)}`);
  }
});

test("종부세: 공시가격이 오르면 줄지 않는다", () => {
  const xs = samples(26, 600, 1_000_000, 20_000_000_000, [9 * EOK, 12 * EOK]);
  for (const oneHouse of [true, false]) {
    assert.equal(monotoneBreak((p) => comprehensiveRealEstateTax({ prices: [p], oneHouse, age: 50, holdYears: 3 }).totalTax, xs), null, `1주택${oneHouse}`);
  }
});

test("자동차세: 배기량이 늘면 줄지 않고, 차가 오래되면 늘지 않으며, 연납은 빨리 낼수록 더 깎인다", () => {
  for (let taxYear = 2026; taxYear <= 2028; taxYear++) {
    for (let age = 0; age <= 20; age++) {
      for (const regHalf of ["first", "second"] as const) {
        const of = (cc: number) => ({ fuel: "engine" as const, cc, taxYear, regYear: taxYear - age, regHalf });
        const cc = samples(27, 200, 600, 7_000, [1_000, 1_600]);
        assert.equal(monotoneBreak((x) => autoTax(of(x)).total, cc), null);
        for (const x of cc) {
          const { base, options } = prepayPlan(of(x));
          // 하반기에 처음 등록한 해(age 0)는 상반기 세금이 없어 법정 계산식의 1월·6월 순서가 뒤집힐 수 있어요.
          if (age > 0) for (let i = 1; i < options.length; i++) assert.ok(options[i].saving <= options[i - 1].saving + 10, `${taxYear} ${age} ${x}`);
          assert.ok(options.every((o) => o.credit >= 0 && o.credit <= base.carTax * 0.05 && o.total <= base.total));
          if (age > 0) assert.ok(autoTax({ ...of(x), taxYear: taxYear + 1 }).total <= base.total);
        }
      }
    }
  }
});
