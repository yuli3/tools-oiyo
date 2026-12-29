import { test } from "node:test";
import assert from "node:assert/strict";
import { around, money, monotoneBreak, rng, samples } from "./harness.ts";
import { corpTax, type CorpTaxInput } from "../kr-corp-tax-2026.ts";
import { deemedRent, vatPenalty, type PenaltyInput as VatPenaltyInput } from "../kr-vat-2026.ts";
import { badDebtCredit, cardSalesCredit, deemedInputCredit, type DeemedType } from "../kr-vat-credits-2026.ts";
import { taxPenalty } from "../kr-tax-penalty-2026.ts";
import { financialIncomeTax, foreignStockTax, FINANCIAL_THRESHOLD, STOCK_GAIN_DEDUCTION } from "../kr-investment-tax.ts";
import { cardEffect, type CardInput } from "../kr-card-deduction-2026.ts";
import { CARD } from "../kr-year-end-2026.ts";
import { legalHeirs, reserveShortfall } from "../kr-inheritance-share-2026.ts";
import { midYearLeaver } from "../kr-midyear-leaver-2026.ts";
import { basicPension, BASE_2026, BASIC_ASSET, FIN_DEDUCT, THRESHOLD_2026, WAGE_DEDUCT_2026, type BasicPensionInput } from "../kr-basic-pension.ts";
import { brokerageFee, leaseBase } from "../kr-brokerage-fee.ts";

const N = 1000;
const EOK = 100_000_000;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const nonnegative = (...xs: number[]) => xs.every((x) => Number.isFinite(x) && x >= 0);

test("법인세: 공제는 세금을 늘리지 않고, 국세 공제·기납부액은 지방세를 바꾸지 않는다", () => {
  const r = rng(602);
  for (let i = 0; i < N; i++) {
    const x: CorpTaxInput = {
      size: i % 2 ? "sme" : "general", smallRealEstate: i % 3 === 0,
      profit: money(r, 0, 4000 * EOK), months: 1 + i % 12,
      losses: money(r, 0, 10 * EOK), credits: money(r, 0, EOK), creditsOutside: money(r, 0, EOK),
      localCredits: money(r, 0, EOK), prepaid: money(r, 0, EOK),
    };
    const a = corpTax(x);
    const b = corpTax({ ...x, credits: x.credits! + EOK, prepaid: x.prepaid! + EOK });
    const context = JSON.stringify({ x, a, b });
    assert.ok(nonnegative(a.base, a.computed, a.determined, a.local, a.creditsAllowed, a.creditsCut), context);
    assert.ok(a.determined <= a.computed && a.local <= a.localComputed, context);
    assert.equal(a.creditsAllowed + a.creditsCut, x.credits, context);
    assert.ok(b.determined <= a.determined && b.due <= a.due, context);
    assert.equal(b.local, a.local, context);
    assert.equal(corpTax({ ...x, localCredits: x.localCredits! + EOK }).determined, a.determined, context);
    // 기납부가 더 많으면 환급이라 due는 음수일 수 있어요. 국세와 지방세를 섞어 한도를 검사하지 않아요.
    assert.ok(corpTax({ ...x, creditsOutside: x.creditsOutside! + EOK }).determined <= a.determined, context);
  }
});

test("부가세 가산세: 세액이 늘면 합계가 줄지 않고 각 항목의 감면 전후가 맞는다", () => {
  const xs = samples(603, N, 0, 10 * EOK, [0, 1, 10, 1000]);
  for (const filing of ["late", "under"] as const) for (const fraud of [false, true]) {
    for (const deadline of ["2026-01-25", "2026-07-27", "2027-01-25"]) {
      const input: VatPenaltyInput = { filing, fraud, deadline, filed: `${deadline.slice(0, 7)}-29`, invoice: "missing", supply: EOK, tax: 0 };
      assert.equal(monotoneBreak((tax) => vatPenalty({ ...input, tax }).total, xs), null, JSON.stringify(input));
      for (const tax of xs) {
        const a = vatPenalty({ ...input, tax });
        const context = JSON.stringify({ input, tax, a });
        assert.equal(a.total, sum(a.lines.map((l) => l.amount)), context);
        for (const l of a.lines) {
          assert.ok(nonnegative(l.amount, l.relief, l.gross), context);
          assert.equal(l.amount + l.relief, l.gross, context);
        }
      }
    }
  }
});

test("간주임대료: 보증금·임대 일수가 늘면 임대료와 부가세가 줄지 않는다", () => {
  const xs = samples(604, N, 0, 100 * EOK, [0]);
  for (const year of [2024, 2026]) {
    const f = (deposit: number, end: string) => deemedRent({ deposit, start: `${year}-01-01`, end });
    assert.equal(monotoneBreak((d) => f(d, `${year}-12-31`).vat, xs), null);
    for (const deposit of xs) {
      const a = f(deposit, `${year}-06-30`), b = f(deposit, `${year}-12-31`);
      const context = JSON.stringify({ year, deposit, a, b });
      assert.ok(nonnegative(a.deemedRent, a.vat), context);
      assert.ok(b.deemedRent >= a.deemedRent && b.vat >= a.vat, context);
      assert.ok(a.vat <= a.deemedRent, context);
    }
  }
});

test("의제매입 공제: 매입을 늘려도 공제가 줄지 않고 계산된 한도를 넘지 않는다", () => {
  const xs = samples(605, N, 0, 20 * EOK, [0, EOK, 2 * EOK]);
  const types: DeemedType[] = ["restaurant-individual", "restaurant-corp", "bakery-individual", "manufacturer-sme", "other"];
  // 과세표준 증가의 단조성은 요구하지 않아요. 시행령 제84조는 1억·2억 경계에서 한도율·공제율을 낮춰요.
  for (const type of types) for (const taxBase of around([0, EOK, 2 * EOK])) for (const corp of [false, true]) {
    const f = (purchases: number) => deemedInputCredit({ type, taxBase, purchases, corp });
    assert.equal(monotoneBreak((p) => f(p).credit, xs), null, JSON.stringify({ type, taxBase, corp }));
    for (const purchases of xs) {
      const a = f(purchases);
      assert.ok(nonnegative(a.credit) && a.credit <= a.raw && a.credit <= a.limit, JSON.stringify({ type, taxBase, corp, purchases, a }));
    }
  }
});

test("매출전표·대손 공제: 대상 금액과 함께 늘고 남은 한도·납부세액을 넘지 않는다", () => {
  const xs = samples(606, N, 0, 20 * EOK, [0, 10 * EOK]);
  for (const usedThisYear of [0, 5_000_000, 10_000_000, 12_000_000]) for (const payable of [0, 123_456, 20_000_000]) {
    const f = (cardSales: number) => cardSalesCredit({ cardSales, priorYearSupply: 10 * EOK, usedThisYear, payable });
    assert.equal(monotoneBreak((s) => f(s).credit, xs), null);
    for (const cardSales of xs) {
      const a = f(cardSales);
      assert.ok(nonnegative(a.credit) && a.credit <= a.remainingCap && a.credit <= payable, JSON.stringify({ cardSales, usedThisYear, payable, a }));
    }
  }
  // 부가가치세법 제46조의 자격 문턱을 넘으면 공제가 끊기므로 직전 매출의 단조성은 요구하지 않아요.
  for (const cardSales of xs) {
    assert.equal(cardSalesCredit({ cardSales, priorYearSupply: 10 * EOK + 1 }).credit, 0);
    assert.equal(cardSalesCredit({ cardSales, priorYearSupply: 0, corp: true }).credit, 0);
    const a = badDebtCredit({ amount: cardSales, supplied: "2026-01-01" });
    assert.ok(nonnegative(a.credit) && a.credit <= cardSales, JSON.stringify({ cardSales, a }));
  }
  assert.equal(monotoneBreak((amount) => badDebtCredit({ amount, supplied: "2026-01-01" }).credit, xs), null);
});

test("국세 가산세: 미납세액·납부 지연이 늘면 줄지 않고 원천세 한도를 지킨다", () => {
  const xs = samples(607, N, 0, 10 * EOK, [0, 1, 10]);
  for (const kind of ["none", "under", "withholding"] as const) for (const fraud of [false, true]) {
    for (const due of ["2026-01-25", "2026-07-27", "2027-01-25"]) {
      const input = { kind, fraud, due, filed: `${due.slice(0, 7)}-29`, paid: `${due.slice(0, 7)}-29` };
      assert.equal(monotoneBreak((tax) => taxPenalty({ ...input, tax }).total, xs), null, JSON.stringify(input));
      for (const tax of xs) {
        const a = taxPenalty({ ...input, tax });
        const context = JSON.stringify({ input, tax, a });
        assert.ok(nonnegative(a.filing, a.delay, a.total), context);
        assert.equal(a.total, a.filing + a.delay, context);
        assert.ok(taxPenalty({ ...input, tax, noticed: true }).total >= a.total, context);
        if (kind === "withholding") assert.ok(a.total <= tax * 0.1, context);
      }
      // 신고일을 고정해 감면 구간 변화와 납부일 변화가 섞이지 않게 해요.
      const dates = [1, 2, 7, 30, 365, 1000].map((d) => new Date(Date.parse(`${due}T00:00:00Z`) + d * 86_400_000).toISOString().slice(0, 10));
      const totals = dates.map((paid) => taxPenalty({ ...input, tax: EOK, paid }).total);
      assert.deepEqual(totals, [...totals].sort((a, b) => a - b), JSON.stringify(input));
    }
  }
});

test("해외주식: 손익을 나누거나 순서를 바꿔도 세금은 같고 이익과 함께 늘어난다", () => {
  const xs = samples(608, N, 0, 100 * EOK, [0, STOCK_GAIN_DEDUCTION]);
  for (const sme of [false, true]) {
    assert.equal(monotoneBreak((g) => foreignStockTax([g], sme).totalTax, xs), null);
    for (const gain of xs) {
      const a = foreignStockTax([gain], sme);
      assert.deepEqual(foreignStockTax([gain + EOK, -EOK], sme), a, `이익 ${gain}, 중소기업 ${sme}`);
      assert.deepEqual(foreignStockTax([-EOK, gain + EOK], sme), a);
      assert.ok(nonnegative(a.totalTax) && a.totalTax <= gain, JSON.stringify({ gain, sme, a }));
      assert.equal(a.totalTax, a.incomeTax + a.localTax);
      assert.ok(foreignStockTax([gain, -EOK], sme).totalTax <= a.totalTax);
    }
    assert.equal(foreignStockTax([-EOK], sme).totalTax, 0);
  }
});

test("금융소득: 추가 세금은 음수가 아니고 금융소득이 늘면 총 국세가 줄지 않는다", () => {
  const xs = samples(609, N, 0, 100 * EOK, [0, FINANCIAL_THRESHOLD]);
  for (const other of [0, 14_000_000, 50_000_000, EOK, 10 * EOK]) {
    assert.equal(monotoneBreak((f) => { const a = financialIncomeTax(f, other); return a.withheld + a.extraNational; }, xs), null, `다른 과세표준 ${other}`);
    for (const fin of xs) {
      const a = financialIncomeTax(fin, other);
      const context = JSON.stringify({ fin, other, a });
      assert.ok(nonnegative(a.extraNational, a.extraLocal, a.extraTotal), context);
      assert.equal(a.extraTotal, a.extraNational + a.extraLocal, context);
      if (a.comprehensive) assert.ok(a.calculated >= a.method1 && a.calculated >= a.method2, context);
      else assert.equal(a.extraTotal, 0, context);
    }
  }
});

test("카드 공제: 같은 급여에서 지출을 늘리면 공제·절세액이 줄지 않고 사용액보다 공제가 크지 않다", () => {
  const r = rng(610);
  const keys = ["credit", "debit", "culture", "market", "transit"] as const;
  for (const salary of [...around([0, 55_000_000, CARD.salaryCut]), ...samples(611, 100, 1, 2 * EOK)]) {
    const x: CardInput = { salary, persons: 3, children: 2, credit: money(r, 0, EOK), debit: money(r, 0, EOK), culture: money(r, 0, EOK), market: money(r, 0, EOK), transit: money(r, 0, EOK) };
    const a = cardEffect(x);
    const context = JSON.stringify({ x, a });
    assert.ok(nonnegative(a.card.deduction, a.saved, a.debitGain, a.toThreshold, a.roomToLimit), context);
    assert.ok(a.card.deduction <= a.spent && a.card.deduction <= a.card.gross, context);
    assert.equal(a.spent, sum(keys.map((k) => x[k])), context);
    for (const k of keys) {
      const b = cardEffect({ ...x, [k]: x[k] + 1_000_000 });
      assert.ok(b.card.deduction >= a.card.deduction && b.saved >= a.saved, JSON.stringify({ x, k, a, b }));
    }
    assert.equal(cardEffect({ ...x, credit: 0, debit: 0, culture: 0, market: 0, transit: 0 }).saved, 0);
  }
});

test("카드 공제: 최저사용액 주변에서도 공제·절세액은 줄지 않고 한도를 넘지 않는다", () => {
  // 급여를 고정해야 조특법 제126조의2의 급여별 한도 변화와 지출 증가를 구별할 수 있어요.
  for (const salary of around([30_000_000, CARD.salaryCut])) for (const key of ["credit", "debit", "culture", "market", "transit"] as const) {
    const x: CardInput = { salary, persons: 1, children: 0, credit: 0, debit: 0, culture: 0, market: 0, transit: 0 };
    const xs = samples(617, 100, 0, EOK, [0, salary * CARD.thresholdRate]);
    const f = (v: number) => cardEffect({ ...x, [key]: v });
    assert.equal(monotoneBreak((v) => f(v).card.deduction, xs), null, JSON.stringify({ salary, key }));
    assert.equal(monotoneBreak((v) => f(v).saved, xs), null, JSON.stringify({ salary, key }));
    for (const v of xs) {
      const a = f(v);
      const extraLimit = salary <= CARD.salaryCut ? CARD.extraLimit.le70m : CARD.extraLimit.gt70m;
      assert.ok(a.card.deduction <= a.card.limit + extraLimit, JSON.stringify({ salary, key, v, a }));
      if (v <= a.card.threshold) assert.equal(a.card.deduction, 0, JSON.stringify({ salary, key, v, a }));
    }
  }
});

test("법정상속분: 상속인이 있으면 합계는 1, 같은 순위는 균등하고 배우자는 1.5배", () => {
  for (const spouse of [false, true]) for (let children = 0; children <= 6; children++) for (let parents = 0; parents <= 2; parents++) for (let siblings = 0; siblings <= 6; siblings++) {
    const family = { spouse, children, parents, siblings };
    const { heirs } = legalHeirs(family);
    if (!heirs.length) continue;
    const context = JSON.stringify({ family, heirs });
    assert.ok(Math.abs(sum(heirs.map((h) => h.share)) - 1) <= 1e-12, context);
    assert.ok(heirs.every((h) => h.share > 0 && h.share <= 1), context);
    const blood = heirs.filter((h) => h.kind !== "spouse");
    assert.ok(blood.every((h) => h.share === blood[0].share), context);
    const partner = heirs.find((h) => h.kind === "spouse");
    if (partner && blood.length) assert.ok(Math.abs(partner.share - blood[0].share * 1.5) <= 1e-12, context);
    if (children) assert.ok(blood.every((h) => h.kind === "child"), context);
    else if (parents) assert.ok(blood.every((h) => h.kind === "parent"), context);
    else if (spouse) assert.equal(heirs.length, 1, context);
  }
});

test("유류분: 부족액은 음수가 아니고 합계가 맞으며 재산·채무 배분 오차는 반올림 범위 안이다", () => {
  const r = rng(612);
  for (let i = 0; i < N; i++) {
    const x = { family: { spouse: i % 2 === 0, children: 1 + i % 6, parents: 2, siblings: 3 }, estate: money(r, 0, 100 * EOK), debts: money(r, 0, 10 * EOK), thirdBequests: 0 };
    x.thirdBequests = Math.min(x.estate, money(r, 0, EOK));
    const a = reserveShortfall(x);
    const context = JSON.stringify({ x, a });
    assert.ok(a.rows.every((h) => nonnegative(h.shortfall, h.inherited, h.debtShare, h.reserve)), context);
    assert.equal(a.totalShortfall, sum(a.rows.map((h) => h.shortfall)), context);
    // 사람마다 원 단위로 반올림하므로 합계 오차는 인원 × 0.5원 이내예요. 채무가 더 많으면 받은 몫은 음수일 수 있어요.
    assert.ok(Math.abs(sum(a.rows.map((h) => h.inherited)) - (x.estate - x.thirdBequests)) <= a.rows.length / 2, context);
    assert.ok(Math.abs(sum(a.rows.map((h) => h.debtShare)) - x.debts) <= a.rows.length / 2, context);
    assert.ok(a.rows.every((h) => h.received === h.gift + h.bequest + h.inherited - h.debtShare), context);
  }
});

test("중도퇴사: 추가 공제가 없으면 두 정산은 같고 기납부액을 늘려도 결정세액은 같다", () => {
  const r = rng(613);
  for (let i = 0; i < N; i++) {
    const x = { year: 2026, salaryToDate: money(r, 0, 2 * EOK), withheld: money(r, 0, EOK), nationalPension: money(r, 0, 3_000_000), healthEmployment: money(r, 0, 3_000_000) };
    const a = midYearLeaver(x), b = midYearLeaver({ ...x, withheld: x.withheld + 1_000_000 });
    const context = JSON.stringify({ x, a, b });
    assert.deepEqual(a.company, a.may, context);
    assert.equal(a.companyRefund, a.mayRefund, context);
    assert.equal(a.extraByFiling, 0, context);
    assert.equal(b.company.totalTax, a.company.totalTax, context);
    assert.equal(b.may.totalTax, a.may.totalTax, context);
    assert.equal(b.companyRefund - a.companyRefund, 1_100_000, context);
    assert.equal(b.mayRefund - a.mayRefund, 1_100_000, context);
  }
});

test("중도퇴사: 추가 공제의 정산 차이는 결정세액 차이와 맞고 기납부액과 무관하다", () => {
  const r = rng(618);
  for (let i = 0; i < N; i++) {
    const x = {
      year: 2026, salaryToDate: money(r, 0, 2 * EOK), withheld: money(r, 0, EOK),
      extra: { persons: 3, creditChildren: 2, card: { credit: money(r, 0, EOK) }, education: money(r, 0, 3_000_000), pensionSavings: money(r, 0, 6_000_000) },
    };
    const a = midYearLeaver(x), b = midYearLeaver({ ...x, withheld: x.withheld + 1_000_000 });
    const context = JSON.stringify({ x, a, b });
    assert.ok(nonnegative(a.company.totalTax, a.may.totalTax, a.extraByFiling), context);
    assert.equal(a.mayRefund - a.companyRefund, a.company.totalTax - a.may.totalTax, context);
    assert.equal(a.extraByFiling, b.extraByFiling, context);
    assert.equal(a.may.totalTax, b.may.totalTax, context);
  }
});

const pensionInput: BasicPensionInput = {
  age: 65, married: false, spouseAlsoGets: false, nps: "none", npsMonthly: 0, aBenefit: 0,
  livelihoodOrDisability: false, occupational: false, wageSelf: 0, wageSpouse: 0,
  otherIncome: 0, generalAsset: 0, financialAsset: 0, debt: 0, city: "metro",
};

test("기초연금: 소득·재산을 늘리면 연금이 늘지 않고 감액 전후 합계가 맞는다", () => {
  for (const married of [false, true]) for (const city of ["metro", "city", "rural"] as const) {
    const x = { ...pensionInput, married, spouseAlsoGets: married, city };
    const threshold = married ? THRESHOLD_2026.couple : THRESHOLD_2026.single;
    for (const key of ["otherIncome", "wageSelf", "generalAsset", "financialAsset"] as const) {
      const xs = samples(614, N, 0, 100 * EOK, [0, threshold, WAGE_DEDUCT_2026, BASIC_ASSET[city], FIN_DEDUCT]);
      assert.equal(monotoneBreak((v) => basicPension({ ...x, [key]: v }).amount, xs, -1), null, JSON.stringify({ married, city, key }));
      for (const v of xs) {
        const a = basicPension({ ...x, [key]: v });
        const context = JSON.stringify({ x, key, v, a });
        assert.ok(nonnegative(a.amount, a.coupleCut, a.overCut) && a.amount <= BASE_2026, context);
        assert.equal(a.amount + a.coupleCut + a.overCut, a.beforeCut, context);
      }
    }
    assert.equal(basicPension({ ...x, age: 64 }).amount, 0);
    assert.equal(basicPension({ ...x, occupational: true }).amount, 0);
  }
});

test("기초연금: 국민연금 종류·부부 감액과 관계없이 지급액은 기준액 안이고 채무 증가는 지급액을 줄이지 않는다", () => {
  const r = rng(619);
  for (let i = 0; i < N; i++) {
    const x: BasicPensionInput = {
      ...pensionInput, married: i % 2 === 0, spouseAlsoGets: i % 3 === 0,
      nps: (["none", "oldAge", "survivorOrDisability"] as const)[i % 3],
      npsMonthly: money(r, 0, 3_000_000), aBenefit: money(r, 0, 2_000_000), livelihoodOrDisability: i % 5 === 0,
      generalAsset: money(r, 0, 10 * EOK), financialAsset: money(r, 0, 10 * EOK), debt: money(r, 0, 10 * EOK),
    };
    const a = basicPension(x), b = basicPension({ ...x, debt: x.debt + EOK });
    const context = JSON.stringify({ x, a, b });
    assert.ok(nonnegative(a.amount, a.beforeCut, a.coupleCut, a.overCut) && a.beforeCut <= BASE_2026, context);
    assert.equal(a.amount + a.coupleCut + a.overCut, a.beforeCut, context);
    assert.ok(b.amount >= a.amount && b.recognized <= a.recognized, context);
  }
});

test("중개보수: 거래금액과 함께 늘고 상한을 지키며 월세 환산액도 줄지 않는다", () => {
  const xs = samples(615, N, 0, 100 * EOK, [0, 50_000_000, EOK, 2 * EOK, 6 * EOK, 9 * EOK, 12 * EOK, 15 * EOK]);
  for (const kind of ["sale", "lease"] as const) {
    assert.equal(monotoneBreak((v) => brokerageFee(kind, v).fee, xs), null, kind);
    for (const amount of xs) {
      const a = brokerageFee(kind, amount);
      assert.ok(nonnegative(a.fee, a.vat) && a.fee <= amount * a.rate, JSON.stringify({ kind, amount, a }));
      if (a.cap !== null) assert.ok(a.fee <= a.cap);
    }
  }
  for (const rent of [0, 1, 100_000, 500_000, 1_000_000]) assert.equal(monotoneBreak((d) => leaseBase(d, rent), xs), null, `월세 ${rent}`);
  for (const deposit of [0, 10_000_000, 50_000_000, EOK]) {
    assert.equal(monotoneBreak((m) => leaseBase(deposit, m), samples(616, N, 0, 1_000_000, [0, Math.max(0, (50_000_000 - deposit) / 100)])), null, `보증금 ${deposit}`);
  }
});
