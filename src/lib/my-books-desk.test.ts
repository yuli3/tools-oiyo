import { test } from "node:test";
import assert from "node:assert/strict";
import { DESK_MAX_FILES, DESK_SAMPLE_BANK, DESK_SAMPLE_CARD, buildDesk, deskLinesCsv, deskReportText, detectSource, rowsToText } from "./my-books-desk.ts";

const both = () => buildDesk([{ name: "통장.csv", text: DESK_SAMPLE_BANK }, { name: "카드.csv", text: DESK_SAMPLE_CARD }], "2026-12-09");

test("통장·카드 정리: 머리글로 통장·카드를 가려요", () => {
  assert.equal(detectSource(DESK_SAMPLE_BANK), "bank");
  assert.equal(detectSource(DESK_SAMPLE_CARD), "card");
  assert.equal(detectSource("2026-10-01,무엇,1000", "법인카드_10월.xlsx"), "card");
  assert.equal(detectSource("2026-10-01,무엇,1000", "내역.xlsx"), "bank");
});

test("통장·카드 정리: 엑셀 칸을 글로 바꿀 때 날짜가 하루 밀리지 않아요", () => {
  const text = rowsToText([["거래일자", "적요", "출금액", "입금액"], [new Date(Date.UTC(2026, 9, 2)), "임차료\n10월", 880000, null], [null, null, null, null]]);
  assert.equal(text, "거래일자,적요,출금액,입금액\n2026-10-02,임차료 10월,880000,");
  assert.equal(rowsToText([["1,234,000", '가 "나"']]), `"1,234,000",가 '나'`);
  const d = buildDesk([{ name: "a.xlsx", text }], "2026-12-09");
  assert.equal(d.lines.length, 1);
  assert.equal(d.lines[0].date, "2026-10-02");
  assert.equal(d.lines[0].account, "지급임차료");
});

test("통장·카드 정리: 카드 파일이 있으면 통장의 카드대금을 두 번 세지 않아요", () => {
  const d = both();
  assert.equal(d.totals.n, 17);
  assert.equal(d.totals.bankIn, 7_800_000);
  assert.equal(d.totals.bankOut, 2_918_400);
  // 통장 지출 2,918,400 − 카드대금 412,000 − 부가세 납부 540,000 + 카드 사용 632,300
  assert.equal(d.totals.spend, 2_918_400 - 412_000 - 540_000 + 632_300);
  assert.equal(d.totals.notExpense, 540_000);
  assert.ok(!d.spendByAccount.some((x) => x.account.startsWith("카드대금") || x.account === "미지급세금"));
  const bankOnly = buildDesk([{ name: "통장.csv", text: DESK_SAMPLE_BANK }], "2026-12-09");
  assert.equal(bankOnly.spendByAccount.find((x) => x.account === "카드대금(카드 내역 없음)")?.amount, 412_000);
  assert.ok(bankOnly.notes.some((n) => n.includes("카드 파일이 없어")));
});

test("통장·카드 정리: 달별 돈 흐름은 통장 기준이고 합이 맞아요", () => {
  const d = both();
  assert.deepEqual(d.months.map((m) => m.month), ["2026-10", "2026-11"]);
  assert.equal(d.months[0].bankIn, 4_850_000);
  assert.equal(d.months[0].bankOut, 1_832_000);
  assert.equal(d.months[0].net, 3_018_000);
  assert.equal(d.months.reduce((a, m) => a + m.bankIn, 0), d.totals.bankIn);
  assert.equal(d.months.reduce((a, m) => a + m.spend, 0), d.totals.spend);
  assert.equal(d.months[0].cardUse + d.months[1].cardUse, 632_300);
});

test("통장·카드 정리: 부가세 준비는 과세기간으로 묶고 세액을 계산하지 않아요", () => {
  const d = both();
  assert.equal(d.vat.length, 1);
  const v = d.vat[0];
  assert.equal(v.period, "2026년 2기(7~12월)");
  // 공제 후보: 쿠팡·주유·스타벅스·네이버 광고·CJ대한통운·KT (택시, 거래처 식사는 불공제)
  assert.equal(v.cardN, 6);
  assert.equal(v.cardSupply + v.cardVat, 58_300 + 70_000 + 12_600 + 220_000 + 33_000 + 66_000);
  assert.equal(v.nondeductibleN, 2);
  assert.equal(v.nondeductibleAmount, 18_400 + 154_000);
  assert.equal(v.inflowAmount, 7_800_000);
  const text = deskReportText(d);
  assert.ok(text.includes("납부할 세액은 계산하지 않았어요"));
  assert.ok(text.includes("홈택스 조회 자료와 꼭 대조"));
  const two = buildDesk([{ name: "a", text: "거래일자,적요,출금액,입금액\n2026-06-30,전기요금,50000,0\n2026-07-01,전기요금,60000,0" }], "2026-12-09");
  assert.deepEqual(two.vat.map((x) => x.period), ["2026년 1기(1~6월)", "2026년 2기(7~12월)"]);
});

test("통장·카드 정리: 같은 파일을 두 번 올리면 한 번만 세고, 계정을 바꾸면 다시 묶어요", () => {
  const d = buildDesk([{ name: "a.csv", text: DESK_SAMPLE_CARD }, { name: "b.csv", text: DESK_SAMPLE_CARD }], "2026-12-09");
  assert.equal(d.files[1].duplicateOf, 0);
  assert.equal(d.totals.n, 8);
  const base = buildDesk([{ name: "a.csv", text: DESK_SAMPLE_CARD }], "2026-12-09");
  const i = base.lines.findIndex((l) => l.memo === "스타벅스");
  assert.equal(base.lines[i].account, "복리후생비");
  const changed = buildDesk([{ name: "a.csv", text: DESK_SAMPLE_CARD }], "2026-12-09", { "0:3": "기업업무추진비" });
  assert.equal(changed.lines.find((l) => l.memo === "스타벅스")?.account, "기업업무추진비");
  assert.equal(changed.totals.spend, base.totals.spend);
});

test("통장·카드 정리: 내보내는 표와 한도", () => {
  const d = both();
  const csv = deskLinesCsv(d).split("\n");
  assert.equal(csv.length, 18);
  assert.ok(csv[0].startsWith("날짜,파일,구분,내용"));
  assert.ok(csv.some((r) => r.includes("카드.csv") && r.includes("쿠팡")));
  assert.throws(() => buildDesk(Array.from({ length: DESK_MAX_FILES + 1 }, (_, i) => ({ name: `${i}`, text: "" })), "2026-12-09"));
  const empty = buildDesk([], "2026-12-09");
  assert.equal(empty.totals.n, 0);
  assert.equal(empty.months.length, 0);
  assert.ok(empty.tasks.length >= 1);
});
