import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { SKILL_LIBS, SKILL_MJS, SKILL_DIR, renderSkillLib, renderSkillMjs } from "./build-advisor-skill.mjs";

test("skill scripts match src/lib", () => {
  for (const name of SKILL_LIBS) {
    assert.equal(readFileSync(resolve(SKILL_DIR, "scripts", `${name}.mjs`), "utf8"), renderSkillLib(name), `${name}: run node scripts/build-advisor-skill.mjs`);
  }
  for (const name of SKILL_MJS) {
    assert.equal(readFileSync(resolve(SKILL_DIR, "scripts", `${name}.mjs`), "utf8"), renderSkillMjs(name), `${name}: run node scripts/build-advisor-skill.mjs`);
  }
});

test("skill: 간이세액표·입퇴사 4대보험·중도퇴사 정산", () => {
  const run = (t, j) => JSON.parse(execFileSync(process.execPath, [resolve(SKILL_DIR, "scripts/calc.mjs"), t, j], { encoding: "utf8" })).result;
  assert.equal(run("withholding-table", '{"pay":3000000,"family":1}').tableTax, 74_350);
  const jl = run("join-leave", '{"join":"2026-03-15","leave":"2026-06-10","monthlyPay":3000000}');
  assert.equal(jl.lines[0].total, 0);
  assert.equal(jl.lines.at(-1).employmentCheck, true);
  assert.equal(run("leaver", "{}").mayDeadline, "2027-05-31");
});

test("skill calculator runs", () => {
  const out = JSON.parse(execFileSync(process.execPath, [resolve(SKILL_DIR, "scripts/calc.mjs"), "unlisted-shares", "{}"], { encoding: "utf8" }));
  assert.equal(out.result.perShare, 43_999);
});

test("bridge: 통장 예시를 분개하고 시즌 일정을 내요", () => {
  const sample = execFileSync(process.execPath, [resolve(SKILL_DIR, "scripts/bridge.mjs"), "sample", "bank"], { encoding: "utf8" });
  const out = JSON.parse(execFileSync(process.execPath, [resolve(SKILL_DIR, "scripts/bridge.mjs"), "journal", "-", "bank"], { input: sample, encoding: "utf8" }));
  assert.equal(out.summary.n, 12);
  assert.equal(out.summary.unclassified, 1);
  assert.ok(out.csv.startsWith("일자,차변계정"));
  const season = JSON.parse(execFileSync(process.execPath, [resolve(SKILL_DIR, "scripts/bridge.mjs"), "season", "2026-11-20", "employer"], { encoding: "utf8" }));
  assert.equal(season.tasks[0].due, "2026-12-10");
});

test("월마감: 명세서 대사, 전표 검토, 원본 변경 검출과 머리글 보존", () => {
  const run = (command, packet) => execFileSync(process.execPath, [resolve(SKILL_DIR, "scripts/month-close.mjs"), command, "-"],
    { input: JSON.stringify(packet), encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
  const input = {
    month: "2026-10",
    statements: [{ id: "bank1", source: "bank",
      csv: "날짜,내용,금액\n2026-10-02,=위험한메모,100\n2026-10-03,테스트,-30",
      statementOut: 30, statementIn: 100 }],
    filing: { today: "2026-11-20", vat: true, employer: false },
  };
  const review = JSON.parse(run("review", { input }));
  assert.equal(review.status, "needs_review");
  assert.deepEqual(review.rows.map((row) => row.id), ["bank1:2", "bank1:3"]);
  assert.equal(review.filing.portal, "https://www.hometax.go.kr/");
  assert.ok(review.filing.tasks.some((task) => task.label.includes("부가가치세")));
  const packet = { input, reviewId: review.reviewId, header: "전표일자,차변,대변,합계금액,적요",
    decisions: [
      { id: "bank1:2", action: "include", debit: "보통예금", credit: "외상매출금" },
      { id: "bank1:3", action: "exclude", reason: "개인 거래" },
    ] };
  const exported = JSON.parse(run("export", packet));
  assert.equal(exported.included, 1);
  assert.equal(exported.csv, "전표일자,차변,대변,합계금액,적요\n2026-10-02,보통예금,외상매출금,100,'=위험한메모");
  assert.throws(() => run("export", { ...packet, input: { ...input, month: "2026-11" } }), /원본이 검토본과 달라졌습니다/);
  assert.throws(() => run("export", { ...packet, decisions: packet.decisions.slice(0, 1) }), /각 거래/);
  assert.throws(() => run("export", { ...packet, header: `${packet.header},계정코드` }), /일반전표 머리글/);
  const unreconciled = JSON.parse(run("review", { input: { ...input,
    statements: [{ ...input.statements[0], statementOut: 31 }] } }));
  assert.equal(unreconciled.status, "unreconciled");
  assert.equal(unreconciled.accounts[0].differenceOut, -1);
});

test("홈택스 안내는 매출·매입 유형과 공식 조회 출처를 함께 제공해요", () => {
  const guide = JSON.parse(readFileSync(resolve(SKILL_DIR, "references/hometax-download.json"), "utf8"));
  assert.equal(guide.portal, "https://hometax.go.kr/");
  assert.deepEqual(Object.keys(guide.sections), ["card_sales", "cash_sales", "card_purchases", "cash_purchases", "tax_invoices"]);
  for (const section of Object.values(guide.sections)) {
    assert.ok(section.search && section.steps.length);
    assert.ok(section.sources.every((url) => /(^|\.)(hometax|nts)\.go\.kr$/.test(new URL(url).hostname)));
  }
});
