import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { BRAIN_SKILL_DIR, BRAIN_SKILL_LIBS } from "./build-second-brain-skill.mjs";
import { renderSkillLib } from "./build-advisor-skill.mjs";

const run = (...args) => JSON.parse(execFileSync(process.execPath, [resolve(BRAIN_SKILL_DIR, "scripts/kit.mjs"), ...args], { encoding: "utf8" }));

test("second brain skill scripts match src", () => {
  for (const name of BRAIN_SKILL_LIBS) assert.equal(readFileSync(resolve(BRAIN_SKILL_DIR, "scripts", `${name}.mjs`), "utf8"), renderSkillLib(name), `${name}: run node scripts/build-second-brain-skill.mjs`);
});

test("second brain skill CLI: plan", () => {
  const p = run("plan", '{"who":"solo","app":"sheets","ai":"chat"}', "2026-12-09");
  assert.ok(p.files.some((f) => f.path === "신고 일정.csv" && f.content.includes("2027-01-25")));
  assert.ok(p.tables.some((t) => t.name === "거래처"));
  assert.ok(p.instructions.includes("월마감"));
});

test("second brain skill CLI: write never overwrites an existing file", () => {
  const dir = mkdtempSync(join(tmpdir(), "brain-"));
  try {
    writeFileSync(join(dir, "처음 읽기.md"), "내가 쓴 글");
    const w = run("write", '{"who":"abroad","app":"obsidian","ai":"files"}', dir, "2026-12-09");
    assert.deepEqual(w.skipped, ["처음 읽기.md"]);
    assert.equal(readFileSync(join(dir, "처음 읽기.md"), "utf8"), "내가 쓴 글");
    assert.ok(existsSync(join(dir, "AGENTS.md")) && existsSync(join(dir, "30 돈", "체류일 기록.md")));
    const again = run("write", '{"who":"abroad","app":"obsidian","ai":"files"}', dir, "2026-12-09");
    assert.equal(again.written.length, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
