import test from "node:test";
import assert from "node:assert/strict";
import { CASE_FLOWS, buildCasePrep, parseCasePrepFile, toCasePrepFile, caseFileKey } from "./case-prep-2026.ts";

test("deposit: moved out without lease registration warns and builds memo", () => {
  const r = buildCasePrep("deposit", { answers: { stage: "moved", fixed: "no", lease: "no", guarantee: "yes", house: "auction" }, dates: { end: "2026-10-31", moveout: "2026-11-02" }, amount: 200000000 });
  assert.ok(r.checks.some((c) => c.includes("원래 순위를 잃었을 수")));
  assert.ok(r.checks.some((c) => c.includes("우선변제권")));
  assert.ok(r.checks.some((c) => c.includes("배당요구 종기")));
  assert.ok(r.checks.some((c) => c.includes("이행청구")));
  assert.ok(r.memo.includes("- 2026-10-31 계약 만료(예정)"));
  assert.ok(r.memo.includes("200,000,000원"));
  assert.ok(r.memo.includes("10. 무료 상담처"));
  assert.ok(!r.tools.some((t) => t.href === "/ko/deposit-return-consult-prep/"));
  assert.equal(new Set(r.tools.map((t) => t.href)).size, r.tools.length);
});

test("lend: small claim, no address, admitted debt", () => {
  const r = buildCasePrep("lend", { answers: { kind: "loan", proof: "transfer", debtor: "noaddr", admitted: "yes" }, amount: 5000000 });
  assert.ok(r.checks.some((c) => c.includes("소액사건")));
  assert.ok(r.checks.some((c) => c.includes("공시송달")));
  assert.ok(r.checks.some((c) => c.includes("제168조")));
  assert.ok(r.laws.includes("민법 제174조"));
  const w = buildCasePrep("lend", { answers: { kind: "wage", proof: "note", debtor: "reach", admitted: "no" } });
  assert.ok(w.checks[0].includes("퇴사·해고·체불"));
  assert.ok(!w.checks.some((c) => c.includes("내용증명은")));
});

test("rejects incomplete answers; case file round-trips per flow", () => {
  assert.throws(() => buildCasePrep("lend", { answers: { kind: "loan" } }));
  for (const id of ["deposit", "lend"] as const) for (const q of CASE_FLOWS[id].questions) assert.ok(q.choices.length >= 2);
  const input = { answers: { kind: "trade", proof: "none", debtor: "hide", admitted: "unknown" } };
  const f = toCasePrepFile("lend", input, new Date("2026-11-24T00:00:00Z"));
  assert.deepEqual(parseCasePrepFile("lend", JSON.stringify(f)), f);
  assert.equal(parseCasePrepFile("deposit", JSON.stringify(f)), null);
  assert.equal(parseCasePrepFile("lend", "{bad"), null);
  assert.notEqual(caseFileKey("lend"), "oiyo-case-v1");
});

import { existsSync } from "node:fs";
const exists = (href: string) => {
  const [, loc, slug] = href.split("/");
  return existsSync(new URL(`../pages/${loc}/${slug}.astro`, import.meta.url)) || existsSync(new URL(`../pages/[locale]/${slug}.astro`, import.meta.url));
};

test("every flow links only to real pages, including its own page", () => {
  for (const f of Object.values(CASE_FLOWS)) {
    assert.ok(exists(`/ko/${f.slug}/`), f.slug);
    for (const t of [...(f.tools ?? []), ...f.extraTools]) assert.ok(exists(t.href), `${f.id} ${t.href}`);
  }
});

test("yearend: job change, side income, dual income, missed deduction", () => {
  const r = buildCasePrep("yearend", { answers: { work: "moved", other: "biz", family: "dual", home: "rent", missed: "yes" }, dates: { deadline: "2027-01-31" } });
  assert.ok(r.checks.some((c) => c.includes("이전 회사의 근로소득 원천징수영수증")));
  assert.ok(r.checks.some((c) => c.includes("제70조")));
  assert.ok(r.checks.some((c) => c.includes("경정청구")));
  assert.ok(r.laws.includes("소득세법 제137조"));
  assert.ok(r.memo.includes("세무사"));
  assert.ok(r.memo.includes("- 2027-01-31 회사 연말정산 서류 마감"));
});

test("inherit: debts after 3 months points to special qualified acceptance and 법무사", () => {
  const r = buildCasePrep("inherit", { answers: { elapsed: "over", debt: "more", will: "yes", heirs: "dispute", house: "yes", income: "yes" } });
  assert.ok(r.checks.some((c) => c.includes("특별한정승인")));
  assert.ok(!r.checks.some((c) => c.includes("제1019조 제1항")));
  assert.ok(r.checks.some((c) => c.includes("검인")));
  assert.ok(r.checks.some((c) => c.includes("지방세법 제20조")));
  assert.ok(r.memo.includes("법무사"));
  const t = buildCasePrep("inherit", { answers: { elapsed: "m1", debt: "asset", will: "no", heirs: "agree", house: "no", income: "no" } });
  assert.ok(t.memo.includes("세무사"));
  assert.ok(!t.tools.some((x) => x.href === "/ko/inheritance-consult-prep/"));
});

test("insurance: disclosure denial over 3 years, no written reason", () => {
  const r = buildCasePrep("insurance", { answers: { kind: "health", stage: "cancel", reason: "disclose", written: "no", elapsed: "over" }, have: ["보험증권", "없는 서류"] });
  assert.ok(r.checks.some((c) => c.includes("제651조")));
  assert.ok(r.checks.some((c) => c.includes("제655조")));
  assert.ok(r.checks.some((c) => c.includes("서면으로 달라고")));
  assert.ok(r.checks.some((c) => c.includes("제662조")));
  assert.ok(r.checks.some((c) => c.includes("분쟁조정")));
  assert.ok(r.laws.includes("상법 제662조"));
  assert.ok(r.memo.includes("[v] 보험증권"));
  assert.ok(r.memo.includes("[ ] 약관·상품설명서"));
  assert.ok(!r.memo.includes("없는 서류"));
  assert.equal(r.missing.length, r.docs.length - 1);
  const car = buildCasePrep("insurance", { answers: { kind: "car", stage: "denied", reason: "exclude", written: "yes", elapsed: "y1" } });
  assert.ok(car.checks.some((c) => c.includes("과실비율")));
  assert.ok(car.checks.some((c) => c.includes("약관의 규제")));
  assert.ok(!car.checks.some((c) => c.includes("서면으로 달라고")));
});

test("debt: late 90 days, no income, loan shark, court papers, harassment, crisis", () => {
  const r = buildCasePrep("debt", { answers: { late: "d90", income: "none", lender: "loan", court: "paper", harass: "yes", living: "crisis" }, amount: 40000000 });
  assert.ok(r.checks.some((c) => c.includes("개인채무조정")));
  assert.ok(r.checks.some((c) => c.includes("개인파산")));
  assert.ok(r.checks.some((c) => c.includes("연 20%")));
  assert.ok(r.checks.some((c) => c.includes("2주 안에")));
  assert.ok(r.checks.some((c) => c.includes("밤 9시")));
  assert.ok(r.checks.some((c) => c.includes("129")));
  assert.ok(r.help.includes("신용회복위원회 1600-5500"));
  assert.ok(r.tools.some((t) => t.href === "/ko/personal-rehabilitation-calculator/"));
  const s = buildCasePrep("debt", { answers: { late: "none", income: "steady", lender: "family", court: "seize", harass: "no", living: "ok" } });
  assert.ok(s.checks.some((c) => c.includes("신속채무조정")));
  assert.ok(!s.checks.some((c) => c.includes("제579조")));
  assert.ok(s.checks.some((c) => c.includes("채무조정 대상이 아니에요")));
  assert.ok(s.checks.some((c) => c.includes("제246조")));
});

test("every flow has docs, a page and unique slug", () => {
  const slugs = Object.values(CASE_FLOWS).map((f) => f.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const f of Object.values(CASE_FLOWS)) {
    assert.ok(f.docs.length >= 3, f.id);
    assert.ok(existsSync(new URL(`../pages/ko/${f.slug}.astro`, import.meta.url)), f.slug);
  }
});
