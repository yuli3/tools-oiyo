import { test } from "node:test";
import assert from "node:assert/strict";
import { PARTNER_SAMPLE, PARTNER_SAMPLE_STATUS, checkPartners, fetchStatuses, inquiryText, judge, partnerReceipt, partnersCsv, readPartners, uniqueNumbers, validBizNo, type PartnerRow, type VendorStatus } from "./partner-check.ts";

const row = (over: Partial<PartnerRow> = {}): PartnerRow => ({ line: 2, raw: "000-00-00107", digits: "0000000107", name: "가", date: "2026-11-10", supply: 100, vat: 10, ...over });
const st = (over: Partial<VendorStatus> = {}): VendorStatus => ({ businessNumber: "000-00-00107", registered: true, status: "계속사업자", statusCode: "01", taxTypeCode: "01", ...over });

test("거래처 점검: 검증번호", () => {
  assert.equal(validBizNo("1248100998"), true);
  assert.equal(validBizNo("1248100997"), false);
  assert.equal(validBizNo("124810099"), false);
});

test("거래처 점검: 홈택스 목록에서 내 번호가 아니라 거래처 열을 골라요", () => {
  const t = readPartners(PARTNER_SAMPLE);
  assert.equal(t.columns.length, 2);
  assert.equal(t.column, 1);
  assert.equal(t.rows.length, 6);
  assert.deepEqual([t.rows[1].name, t.rows[1].date, t.rows[1].supply, t.rows[1].vat], ["한빛포장(예시)", "2026-11-20", 850000, 85000]);
  assert.equal(readPartners(PARTNER_SAMPLE, 5).rows[0].digits, "0000000903");
});

test("거래처 점검: 안내 줄이 앞에 있고 합계 줄이 뒤에 있어도 읽어요", () => {
  const t = readPartners(`매입 전자세금계산서 목록\n조회기간,2026-07-01 ~ 2026-12-31\n작성일자,승인번호,공급자사업자등록번호,상호,대표자명,합계금액,공급가액,세액\n2026-11-20,202611201000000012345678,1248100998,"가,나",홍,"1,100","1,000",100\n합계,,,,,"1,100","1,000",100`);
  assert.equal(t.rows.length, 1);
  assert.equal(t.skipped, 1);
  assert.deepEqual([t.rows[0].digits, t.rows[0].name, t.rows[0].supply, t.rows[0].line], ["1248100998", "가,나", 1000, 4]);
});

test("거래처 점검: 번호만 붙여 넣어도 되고, 틀린 번호를 버리지 않아요", () => {
  const only = readPartners("124-81-00998\n000-00-00107");
  assert.equal(only.rows.length, 2);
  assert.equal(only.hasDate, false);
  const bad = readPartners("사업자등록번호,상호\n124-81-00998,가\n124-81-0099,나");
  assert.equal(bad.rows.length, 2);
  assert.equal(judge(bad.rows[1], undefined).tag, "번호 오류");
  assert.equal(readPartners("이름,전화\n가,010-1234-5678").column, null);
});

test("거래처 점검: 폐업일 당일까지는 정상 거래, 다음 날부터 확인", () => {
  const closed = st({ status: "폐업자", statusCode: "03", closedDate: "2026-11-10", taxTypeCode: undefined });
  assert.equal(judge(row({ date: "2026-11-10" }), closed).tag, "거래 뒤 폐업");
  assert.equal(judge(row({ date: "2026-11-11" }), closed).tag, "폐업 뒤 거래");
  assert.equal(judge(row({ date: null }), closed).level, "check");
});

test("거래처 점검: 과세유형", () => {
  assert.equal(judge(row(), st({ taxTypeCode: "02" })).level, "check");
  assert.equal(judge(row({ vat: 0 }), st({ taxTypeCode: "02" })).level, "note");
  assert.equal(judge(row(), st({ taxTypeCode: "02", taxTypeChangedDate: "2026-12-01", previousTaxType: "부가가치세 일반과세자" })).tag, "거래 뒤 유형 전환");
  assert.equal(judge(row(), st({ taxTypeCode: "07", invoiceApplyDate: "2027-01-01" })).tag, "발급 적용일 전");
  assert.equal(judge(row(), st({ taxTypeCode: "07", invoiceApplyDate: "2026-07-01" })).level, "ok");
  assert.equal(judge(row({ vat: 0 }), st({ taxTypeCode: "04" })).level, "ok");
  assert.equal(judge(row(), st({ registered: false })).tag, "미등록");
  assert.equal(judge(row(), st({ statusCode: "02" })).tag, "휴업");
});

test("거래처 점검: 예시 결과와 가져가기", () => {
  const map = new Map(PARTNER_SAMPLE_STATUS.map((s) => [s.businessNumber.replace(/\D/g, ""), s]));
  const t = readPartners(PARTNER_SAMPLE);
  assert.equal(uniqueNumbers(t.rows).every((n) => map.has(n)), true);
  const r = checkPartners(t.rows, map);
  assert.deepEqual(r.check.map((l) => l.verdict.tag), ["폐업 뒤 거래", "간이과세자", "휴업"]);
  assert.equal(r.vatToCheck, 85000 + 22000 + 99000);
  assert.equal(r.note.length, 1);
  const receipt = partnerReceipt(r, "2026-12-23");
  assert.match(receipt, /확인 필요 3건/);
  assert.doesNotMatch(receipt, /한빛포장|000-00/);
  assert.match(inquiryText(r.check[0]), /한빛포장\(예시\) 담당자님/);
  const csv = partnersCsv(checkPartners([row({ name: "=1+1" })], new Map()).lines, "");
  assert.match(csv, /,'=1\+1,/);
});

test("거래처 점검: 번호만 100개씩 보내고, 중간에 막히면 받은 만큼 남겨요", async () => {
  const sent: unknown[] = [];
  const fake = (async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    sent.push(body);
    if (sent.length === 2) return new Response("{}", { status: 429 });
    return Response.json({ statusChecked: true, checkedAt: "2026-12-23T00:00:00Z", results: body.business_numbers.map((n: string) => st({ businessNumber: n })) });
  }) as unknown as typeof fetch;
  const r = await fetchStatuses(Array.from({ length: 150 }, (_, i) => String(1000000000 + i)), undefined, fake);
  assert.equal(r.got.size, 100);
  assert.match(r.error, /1분 뒤/);
  assert.deepEqual(Object.keys(sent[0] as object), ["business_numbers"]);
});
