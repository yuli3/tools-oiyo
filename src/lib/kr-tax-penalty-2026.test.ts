import { test } from "node:test";
import assert from "node:assert/strict";
import { lateDays, nextReductionStep, reductionRate, taxPenalty } from "./kr-tax-penalty-2026.ts";

test("종합소득세 무신고 1,000만 원, 6월 20일 기한후신고·납부: 20% × 50% 감면 + 20일 납부지연", () => {
  const r = taxPenalty({ kind: "none", tax: 10_000_000, due: "2026-06-01", filed: "2026-06-21" });
  assert.equal(r.reduction, 0.5);
  assert.equal(r.filing, 1_000_000);
  assert.equal(r.days, 20);
  assert.equal(r.delay, 44_000);
  assert.equal(r.total, 1_044_000);
});

test("수정신고 감면 6단계, 기한후신고 3단계", () => {
  assert.equal(reductionRate("under", "2026-03-31", "2026-04-30"), 0.9);
  assert.equal(reductionRate("under", "2026-03-31", "2026-06-30"), 0.75);
  assert.equal(reductionRate("under", "2026-03-31", "2027-03-31"), 0.3);
  assert.equal(reductionRate("under", "2026-03-31", "2028-04-01"), 0);
  assert.equal(reductionRate("none", "2026-03-31", "2026-10-01"), 0);
  assert.deepEqual(nextReductionStep("under", "2026-03-31", "2026-05-15"), { until: "2026-06-30", rate: 0.75 });
});

test("복식부기 무신고는 수입금액 0.07%와 비교, 조사 통지 뒤면 감면 없음", () => {
  const r = taxPenalty({ kind: "none", tax: 1_000_000, revenue: 1_000_000_000, due: "2026-06-01", filed: "2026-06-10", noticed: true });
  assert.equal(r.filingBase, 700_000);
  assert.equal(r.reduction, 0);
  assert.equal(r.filing, 700_000);
});

test("원천세 납부지연: 3% + 일 0.022%, 10% 한도", () => {
  assert.equal(taxPenalty({ kind: "withholding", tax: 1_000_000, due: "2026-01-10", paid: "2026-01-20" }).total, 32_200);
  assert.equal(taxPenalty({ kind: "withholding", tax: 1_000_000, due: "2025-01-10", paid: "2026-11-20" }).total, 100_000);
});

test("2026-07-01~2026-12-31 기한만 납부한 날을 빼고 센다 (국세기본법 제47조의4①1호, 법률 제21212호)", () => {
  assert.equal(lateDays("2026-06-30", "2026-07-07"), 7);
  assert.equal(lateDays("2026-07-10", "2026-07-17"), 6);
  assert.equal(lateDays("2026-07-10", "2026-07-10"), 0);
  assert.equal(lateDays("2026-07-10", "2026-07-11"), 0);
  assert.equal(lateDays("2026-12-31", "2027-01-07"), 6);
});

test("2027-01-01 이후 기한은 납부한 날을 넣어 센다 (법률 제22143호 제47조의4①1호, 부칙 제5조)", () => {
  assert.equal(lateDays("2027-01-01", "2027-01-08"), 7);
  assert.equal(lateDays("2027-01-25", "2027-01-26"), 1);
});

test("2027-01-01 이후 기한 후 신고 1주일 이내 75% 감면 (법률 제22143호 제48조②2호가목, 부칙 제6조)", () => {
  // 부가세 2기 확정 1/25 기한, 세액 300만 원: 무신고 60만 원, 납부지연 하루 660원
  const d1 = taxPenalty({ kind: "none", tax: 3_000_000, due: "2027-01-25", filed: "2027-01-26" });
  assert.deepEqual([d1.days, d1.reduction, d1.filing, d1.delay, d1.total], [1, 0.75, 150_000, 660, 150_660]);
  const d7 = taxPenalty({ kind: "none", tax: 3_000_000, due: "2027-01-25", filed: "2027-02-01" });
  assert.deepEqual([d7.days, d7.reduction, d7.filing, d7.delay, d7.total], [7, 0.75, 150_000, 4_620, 154_620]);
  const d8 = taxPenalty({ kind: "none", tax: 3_000_000, due: "2027-01-25", filed: "2027-02-02" });
  assert.deepEqual([d8.days, d8.reduction, d8.filing, d8.delay, d8.total], [8, 0.5, 300_000, 5_280, 305_280]);
  assert.equal(reductionRate("none", "2027-01-25", "2027-02-25"), 0.5);
  assert.equal(reductionRate("none", "2027-01-25", "2027-02-26"), 0.3);
  // 기준은 신고일: 2026년 기한이라도 2027-01-01 이후 1주일 안에 신고하면 75%, 2026년 안에 신고하면 50%
  assert.equal(reductionRate("none", "2026-12-28", "2027-01-02"), 0.75);
  assert.equal(reductionRate("none", "2026-12-20", "2026-12-25"), 0.5);
  // 수정신고 감면은 그대로
  assert.equal(reductionRate("under", "2027-01-25", "2027-01-30"), 0.9);
  assert.deepEqual(nextReductionStep("none", "2027-01-25", "2027-01-28"), { until: "2027-02-01", rate: 0.75 });
  assert.deepEqual(nextReductionStep("none", "2027-01-25", "2027-02-05"), { until: "2027-02-25", rate: 0.5 });
});
