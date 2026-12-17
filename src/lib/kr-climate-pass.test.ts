import { test } from "node:test";
import assert from "node:assert/strict";
import { climateGroup, climateMonth, veteranYouthMax } from "./kr-climate-pass.ts";

const base = { seoul: true, age: 37, serviceMonths: 0, kids: 0 as const, lowIncome: false, region: "capital" as const, date: "2026-12-17" };

test("서울 37세는 청년, 서울 밖이면 일반", () => {
  assert.equal(climateGroup(base).group, "youthSeniorTwoKids");
  assert.equal(climateGroup({ ...base, seoul: false }).group, "general");
  assert.equal(climateGroup({ ...base, age: 40 }).group, "general");
});

test("제대군인 연장은 2027-01-01부터, 복무기간별 40·41·42세", () => {
  assert.equal(veteranYouthMax(11), 40);
  assert.equal(veteranYouthMax(18), 41);
  assert.equal(veteranYouthMax(24), 42);
  const vet = { ...base, age: 41, serviceMonths: 21 };
  assert.equal(climateGroup(vet).group, "general");
  const after = climateGroup({ ...vet, date: "2027-01-01" });
  assert.equal(after.group, "youthSeniorTwoKids");
  assert.equal(after.byVeteran, true);
  assert.equal(climateGroup({ ...vet, age: 42, date: "2027-01-01" }).group, "general");
});

test("청소년은 일반 기준, 13세 미만은 대상 아님", () => {
  assert.equal(climateGroup({ ...base, age: 15 }).group, "general");
  assert.equal(climateGroup({ ...base, age: 12 }).eligible, false);
});

test("청년 9만 원·44회: 일반형 3.5만, 따릉이 4천 원 절약은 12-21부터", () => {
  const m = { ...base, monthlySpend: 90_000, trips: 44, spendOver3000: 0, peakSpend: 0, bike: true };
  const r = climateMonth(m);
  assert.equal(r.refund.refund, 35_000);
  assert.equal(r.generalRefund, 28_000);
  assert.equal(r.bikeSaving, 0);
  assert.equal(climateMonth({ ...m, date: "2026-12-21" }).bikeSaving, 4_000);
});
