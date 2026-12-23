import assert from "node:assert/strict";
import test from "node:test";
import { briefPrompt, decodeProfile, encodeProfile, scheduleText, taxBrief, type BriefProfile } from "./tax-brief.ts";

const plus = (s: string, n: number) => new Date(Date.parse(s) + n * 86_400_000).toISOString().slice(0, 10);

test("코드는 사업 형태를 잃지 않고 오간다", () => {
  for (const entity of ["indiv", "corp"] as const) for (const vat of ["general", "simple", "exempt"] as const) for (const employer of [true, false]) for (const sincere of [true, false]) {
    const p: BriefProfile = { entity, vat, employer, halfYearWithholding: employer, sincere, ...(employer ? { payday: 25 } : {}) };
    assert.deepEqual(decodeProfile(encodeProfile(p)), p);
  }
  assert.equal(encodeProfile(decodeProfile(" ob1-ig-e-p25 ")), "OB1-IG-E-P25");
  for (const bad of ["", "OB1-ZZ", "OB1-IG-P32", "OB1-IG-E-P0", "123-45-67890"]) assert.throws(() => decodeProfile(bad), /브리프 코드/);
});

test("알릴 날에만 알리고, 알릴 것이 없으면 조용하다", () => {
  const p = decodeProfile("OB1-IG");
  const week = taxBrief(p, "2027-01-18");
  assert.equal(week.notify, true);
  assert.equal(week.due[0].due, "2027-01-25");
  assert.match(week.message, /7일 뒤 \(2027-01-25\).*부가세/);
  const quiet = taxBrief(p, "2027-01-19");
  assert.equal(quiet.notify, false);
  assert.equal(quiet.message, "");
  assert.equal(quiet.nextAlertOn, "2027-01-22");
});

test("nextAlertOn까지 건너뛰어도 날마다 볼 때와 같은 알림을 받는다", () => {
  for (const code of ["OB1-IG", "OB1-CG-E-P25", "OB1-IS-E-H", "OB1-IX", "OB1-CG-E-R"]) {
    const p = decodeProfile(code);
    const daily: string[] = [];
    for (let d = "2026-12-23"; d < "2027-07-01"; d = plus(d, 1)) if (taxBrief(p, d).notify) daily.push(d);
    const jumped: string[] = [];
    for (let d = taxBrief(p, "2026-12-22").nextAlertOn; d && d < "2027-07-01"; d = taxBrief(p, d).nextAlertOn) {
      assert.equal(taxBrief(p, d).notify, true, `${code} ${d}`);
      jumped.push(d);
    }
    assert.deepEqual(jumped, daily, code);
    assert.ok(daily.length > 0, code);
  }
});

test("며칠 못 봤으면 since로 놓친 알림을 모아 준다", () => {
  const p = decodeProfile("OB1-IG");
  assert.equal(taxBrief(p, "2027-01-20", "2027-01-15").due[0].daysLeft, 5);
  assert.equal(taxBrief(p, "2027-01-18", "2027-01-18").notify, false); // 오늘 이미 확인함
  assert.equal(taxBrief(p, "2027-01-26", "2027-01-10").due.length, 0); // 지난 마감은 다시 알리지 않음
  assert.equal(taxBrief(p, "2027-01-18", "2020-01-01").since, "2026-12-18");
  assert.throws(() => taxBrief(p, "2027-02-30"), /today/);
  assert.throws(() => taxBrief(p, "2027-01-01", "2027-01-02"), /since/);
});

test("휴일로 다음 달에 밀린 마감도 잡는다", () => {
  // 2027-02-28은 일요일, 3월 1일은 삼일절 → 3월 2일
  const p = decodeProfile("OB1-IG-E");
  assert.ok(taxBrief(p, "2027-03-01").due.some((t) => t.due === "2027-03-02" && t.daysLeft === 1));
});

test("바뀌는 기준값은 직원이 있는 사업에만 급여 값을 알리고 확정 여부를 붙인다", () => {
  const employer = taxBrief(decodeProfile("OB1-IG-E"), "2026-12-25").values;
  assert.ok(employer.some((v) => v.label.startsWith("최저임금") && v.status.startsWith("확정")));
  assert.ok(employer.some((v) => v.status.startsWith("발표")));
  assert.ok(!taxBrief(decodeProfile("OB1-IG"), "2026-12-25").values.some((v) => v.label.startsWith("최저임금")));
});

test("부탁 글에 코드·주소·조용히 규칙이 들어가고 일정표가 나온다", () => {
  const p = decodeProfile("OB1-IG-E-P25");
  const text = briefPrompt(p, " 업무용승용차 ");
  assert.match(text, /OB1-IG-E-P25/);
  assert.match(text, /mcp\/assistant/);
  assert.match(text, /notify가 false면/);
  assert.match(text, /query: "업무용승용차"/);
  assert.doesNotMatch(briefPrompt(p), /list_new_nts_rulings/);
  assert.match(scheduleText(p, "2027-01-02"), /2027-01-25 .*부가세/);
});

test("원천세 반기납부 신청은 신고 화면이 아니라 신청 화면으로 안내한다", () => {
  const t = taxBrief(decodeProfile("OB1-IG-E"), "2026-12-24").due.find((x) => x.title.includes("반기납부 신청"));
  assert.match(t!.where, /승인 신청/);
});
