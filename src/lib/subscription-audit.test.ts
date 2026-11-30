import { test } from "node:test";
import assert from "node:assert/strict";
import { parseStatement, findRecurring, totals, matchService, merchantKey } from "./subscription-audit.ts";

const sample = `이용일자,가맹점,금액
2026.09.03,넷플릭스서비시스코리아,"17,000"
2026.10.03,넷플릭스서비시스코리아,"17,000"
2026.11.03,넷플릭스서비시스코리아,"17,000"
2026.09.15,KCP 동네헬스클럽,55000
2026.10.15,KCP 동네헬스클럽,55000
2026.10.20,GS25 역삼점,3200
2026.10.21,GS25 역삼점,4500
2026.10.22,GS25 역삼점,1800
2026.11.01,OPENAI *CHATGPT SUBSCR,"29,000"
2026.11.05,스타벅스,6500
2026.11.06,스타벅스 취소,-6500`;

test("CSV 줄에서 날짜·가맹점·금액을 읽어요", () => {
  const t = parseStatement(sample);
  assert.equal(t.length, 10); // 머리줄·취소 줄 빼고
  assert.deepEqual(t[0], { date: "2026-09-03", ym: "2026-09", merchant: "넷플릭스서비시스코리아", amount: 17000 });
});

test("여러 날짜 형식", () => {
  const t = parseStatement("11/02 유튜브프리미엄 14,900원\n2026년 10월 2일 멜론 10,900원 잔액 120,000원\n25-12-01 왓챠 7900", 2026);
  assert.equal(t[0].date, "2026-11-02");
  assert.equal(t[0].amount, 14900);
  assert.equal(t[1].amount, 10900);
  assert.equal(t[2].date, "2025-12-01");
});

test("매달 빠지는 돈만 골라요", () => {
  const r = findRecurring(parseStatement(sample));
  const names = r.map((x) => x.key);
  assert.ok(names.includes("netflix"));
  assert.ok(names.includes("chatgpt")); // 알려진 서비스는 한 번만 나와도
  assert.ok(r.some((x) => x.name.includes("헬스"))); // 두 달, 같은 금액
  assert.ok(!r.some((x) => x.name.includes("GS25"))); // 한 달에 여러 번은 구독 아님
  assert.ok(!r.some((x) => x.name.includes("스타벅스")));
  const nf = r.find((x) => x.key === "netflix")!;
  assert.equal(nf.monthly, 17000);
  assert.equal(nf.months.length, 3);
});

test("합계", () => {
  const r = findRecurring(parseStatement(sample));
  const s = totals(r);
  assert.equal(s.monthly, 17000 + 55000 + 29000);
  assert.equal(s.yearly, s.monthly * 12);
});

test("서비스 이름 맞추기·가맹점 다듬기", () => {
  assert.equal(matchService("GOOGLE*YouTubePremium")?.key, "youtube");
  assert.equal(matchService("동네 국밥"), undefined);
  assert.equal(merchantKey("KCP 동네헬스클럽(역삼)"), merchantKey("kcp  동네헬스클럽"));
});
