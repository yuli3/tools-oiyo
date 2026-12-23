import assert from "node:assert/strict";
import test from "node:test";
import { TASK_GUIDES, guideFor, lateSteps, lawLinks } from "./tax-brief-guide.ts";
import { briefCalendar, briefPrompt, decodeProfile, encodeProfile, scheduleText, taxBrief, type BriefProfile } from "./tax-brief.ts";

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

test("모든 마감에 쉬운 이름과 먼저 묻는 질문이 있다", () => {
  const used = new Set<string>();
  for (const code of ["OB1-IG-E-P25", "OB1-CG-E-R", "OB1-IS-E-H", "OB1-IX", "OB1-CX"]) {
    for (const t of briefCalendar(decodeProfile(code), "2026-12-23", 12).due) {
      const g = guideFor(t.title);
      assert.ok(g, t.title);
      used.add(g.id);
    }
  }
  assert.deepEqual([...used].sort(), TASK_GUIDES.map((g) => g.id).sort(), "쓰이지 않는 안내가 없다");
  for (const g of TASK_GUIDES) {
    assert.ok(g.ask.options.length >= 2, g.id);
    for (const r of g.ready) assert.match(r.basis, /제\d+조|별표/, `${g.id} ${r.q}`);
  }
});

test("AI에는 가장 가까운 마감의 질문 하나와 준비한 답만 준다", () => {
  const b = taxBrief(decodeProfile("OB1-IG"), "2027-01-18");
  assert.match(b.askFirst!.q, /매출이 있었나요/);
  assert.ok(b.readyAnswers.length > 0);
  const quiet = taxBrief(decodeProfile("OB1-IG"), "2027-01-19");
  assert.equal(quiet.askFirst, null);
  assert.deepEqual(quiet.readyAnswers, []);
});

test("달력의 AI 알림 날은 taxBrief가 실제로 알리는 날과 같다", () => {
  const p = decodeProfile("OB1-IG-E-P25");
  const cal = briefCalendar(p, "2026-12-23");
  for (let d = "2026-12-24"; d <= "2027-03-31"; d = plus(d, 1)) assert.equal(cal.alertDays.includes(d), taxBrief(p, d).notify, d);
});

test("가산세 그림은 제때 0원에서 시작해 늦을수록 커진다", () => {
  for (const kind of ["none", "withholding"] as const) {
    const s = lateSteps(kind, "2027-01-25").map((x) => x.total);
    assert.equal(s[0], 0);
    assert.deepEqual(s, [...s].sort((a, b) => a - b));
  }
});

test("월급날이 쉬는 날이면 사용자에게 묻지 않고 먼저 알려 준다", () => {
  const p = decodeProfile("OB1-IG-E-P25");
  assert.match(taxBrief(p, "2026-12-24").message, /이날은 쉬는 날이에요/); // 2026-12-25 성탄절
  assert.doesNotMatch(taxBrief(p, "2027-01-24").message, /쉬는 날/); // 2027-01-25 월요일
});

test("근거 글에서 조문 원문 주소를 만든다", () => {
  assert.deepEqual(lawLinks("소득세법 시행령 제186조")[0], { label: "소득세법 시행령 제186조", url: `https://www.law.go.kr/법령/${encodeURIComponent("소득세법시행령")}/${encodeURIComponent("제186조")}` });
  for (const t of briefCalendar(decodeProfile("OB1-IG-E-P25"), "2026-12-23", 12).due) assert.ok(lawLinks(t.basis).length, t.basis);
  assert.deepEqual(lawLinks("국세기본법 제47조의2·제48조②, 시행령 제2조").map((l) => l.label), ["국세기본법 제47조의2", "국세기본법 제48조", "국세기본법 시행령 제2조"]);
});
