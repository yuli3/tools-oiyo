import { test } from "node:test";
import assert from "node:assert/strict";
import { CLAUSES, buildPropertyContract, clausesFor, koreanAmount, moneyText, shorterThanYears, stripForShare, type ContractInput } from "./property-contract-2026.ts";

test("한글 금액", () => {
  assert.equal(koreanAmount(123_000_000), "일억이천삼백만");
  assert.equal(koreanAmount(100_000_000), "일억");
  assert.equal(koreanAmount(1_050_000), "일백오만");
  assert.equal(koreanAmount(2_000_000_001), "이십억일");
  assert.equal(moneyText(30_000_000), "금 삼천만원정 (₩30,000,000)");
});

const sale: ContractInput = {
  kind: "sale", propertyType: "apartment", contractDate: "2027-01-04",
  property: { address: "서울특별시 ○○구 ○○로 1, 101동 1001호", landCategory: "대", landArea: 40.5, landShare: "1234.5분의 40.5", structure: "철근콘크리트", use: "아파트", buildingArea: 84.97 },
  money: { total: 800_000_000, down: 80_000_000, middle: 320_000_000, middleDate: "2027-02-04", balanceDate: "2027-03-31" },
  seller: { name: "김매도", address: "서울", idNo: "800101-1234567" }, buyer: { name: "이매수", address: "경기" },
  clauses: ["s-mortgage", "s-settle"], clauseValues: { "s-mortgage.amount": "240000000" },
};

test("매매: 잔금 자동 계산, 빠진 칸 없음, 기한 3개", () => {
  const r = buildPropertyContract(sale);
  assert.equal(r.numbers.balance, 400_000_000);
  assert.equal(r.numbers.downPct, 10);
  assert.deepEqual(r.missing, []);
  assert.match(r.text, /금 사억원정/);
  assert.match(r.text, /채권최고액 금 이억사천만원/);
  assert.deepEqual(r.deadlines.map((d) => d.label), ["부동산 거래신고", "취득세 신고·납부", "소유권이전등기 신청"]);
  assert.equal(r.deadlines[0].date, "2027-02-03"); // 초일 불산입 30일
  assert.equal(r.deadlines[2].date, "2027-05-31"); // 3/31 + 60일 = 5/30(일) → 5/31
  assert.ok(!r.text.includes("{"));
});

test("빈 입력도 깨지지 않고 밑줄로 남아요", () => {
  for (const kind of ["sale", "house-lease", "shop-lease"] as const) {
    const r = buildPropertyContract({ kind, property: {}, money: {}, seller: {}, buyer: {}, clauses: clausesFor(kind).map((c) => c.id) });
    assert.ok(r.missing.length > 5);
    assert.ok(r.text.includes("________"));
    assert.ok(!/\{\w+\}/.test(r.text), kind);
  }
});

test("주택 월세: 2년 미만 경고, 전입신고·갱신 기간", () => {
  const r = buildPropertyContract({
    kind: "house-lease", leaseMode: "deposit-monthly", contractDate: "2027-01-10",
    property: { address: "부산", partArea: 59 }, money: { total: 50_000_000, down: 5_000_000, balanceDate: "2027-02-01", monthlyRent: 700_000, rentDay: 1 },
    lease: { handoverDate: "2027-02-01", endDate: "2028-01-31", contractType: "new" },
    seller: { name: "가", address: "a" }, buyer: { name: "나", address: "b" }, clauses: ["h-movein"],
  });
  assert.ok(r.warnings.some((w) => w.includes("2년")));
  assert.ok(r.deadlines.some((d) => d.label === "전입신고" && d.date === "2027-02-15"));
  assert.ok(r.deadlines.some((d) => d.label === "갱신 요구할 수 있는 기간" && d.date === "2027-07-31 ~ 2027-11-30"));
  assert.match(r.text, /제8조 \(갱신요구와 거절\)/);
});

test("상가: 환산보증금과 지역 기준", () => {
  const base = { kind: "shop-lease" as const, leaseMode: "deposit-monthly" as const, property: {}, money: { total: 100_000_000, monthlyRent: 5_000_000 }, seller: {}, buyer: {} };
  const seoul = buildPropertyContract({ ...base, lease: { region: "seoul" } });
  assert.equal(seoul.numbers.converted, 600_000_000);
  assert.equal(seoul.numbers.protectedFully, true);
  const other = buildPropertyContract({ ...base, lease: { region: "other" } });
  assert.equal(other.numbers.protectedFully, false);
  assert.match(other.text, /권리금회수기회 보호/);
});

test("계약금이 대금보다 크면 경고", () => {
  const r = buildPropertyContract({ ...sale, money: { ...sale.money, down: 900_000_000, middle: 0 } });
  assert.ok(r.warnings.some((w) => w.includes("보다 커요")));
});

test("보내기 링크에는 주민등록번호가 없어요", () => {
  const s = stripForShare({ ...sale, buyer: { name: "x", idNo: "1", agent: { name: "y", idNo: "2" } } });
  assert.equal(s.seller.idNo, undefined);
  assert.equal(s.buyer.idNo, undefined);
  assert.equal(s.buyer.agent?.idNo, undefined);
  assert.equal(s.seller.name, "김매도");
});

test("특약 id는 겹치지 않고 모든 변수는 본문에 있어요", () => {
  assert.equal(new Set(CLAUSES.map((c) => c.id)).size, CLAUSES.length);
  for (const c of CLAUSES) for (const v of c.vars ?? []) assert.ok(c.text.includes(`{${v.key}}`), `${c.id}.${v.key}`);
});

test("임대차 기간: 끝나는 날 하루 전 관례를 2년·1년으로 셈 (채점 1회차 지적)", () => {
  assert.equal(shorterThanYears("2027-01-01", "2028-12-31", 2), false);
  assert.equal(shorterThanYears("2027-03-01", "2029-02-28", 2), false);
  assert.equal(shorterThanYears("2027-02-01", "2028-01-31", 1), false);
  assert.equal(shorterThanYears("2027-02-01", "2028-01-30", 1), true);
  assert.equal(shorterThanYears("2027-02-01", "2029-01-30", 2), true);
  const base = { property: { address: "서울" }, money: { total: 300_000_000, down: 30_000_000, balanceDate: "2027-01-01" }, seller: { name: "가", address: "a" }, buyer: { name: "나", address: "b" } };
  const house = buildPropertyContract({ ...base, kind: "house-lease", leaseMode: "jeonse", lease: { handoverDate: "2027-03-01", endDate: "2029-02-28" } } as ContractInput);
  assert.ok(!house.warnings.some((w) => w.includes("2년보다 짧게")));
  const shop = buildPropertyContract({ ...base, kind: "shop-lease", leaseMode: "deposit-monthly", lease: { handoverDate: "2027-02-01", endDate: "2028-01-31" } } as ContractInput);
  assert.ok(!shop.warnings.some((w) => w.includes("1년보다 짧게")));
  const move = buildPropertyContract({ ...base, kind: "house-lease", leaseMode: "jeonse", lease: { handoverDate: "2027-03-01", endDate: "2029-02-28" } } as ContractInput);
  assert.ok(move.deadlines.some((d) => d.label === "전입신고" && d.basis.startsWith("주민등록법 제16조 제1항")));
});

test("상가: leaseMode 없이도 월세를 환산보증금에 넣고, 체크리스트 링크는 전체 주소 (A/B 중 발견)", () => {
  const r = buildPropertyContract({ kind: "shop-lease", money: { total: 50_000_000, monthlyRent: 3_000_000 }, lease: { handoverDate: "2027-04-01", endDate: "2028-03-31", region: "overcrowded" } } as ContractInput);
  assert.equal(r.numbers.converted, 350_000_000);
  const links = r.checklist.flatMap((g) => g.items).map((c) => c.link).filter(Boolean) as string[];
  assert.ok(links.length > 0 && links.every((l) => l.startsWith("https://")));
});
