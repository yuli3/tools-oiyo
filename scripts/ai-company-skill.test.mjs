import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { COMPANY_SKILL_DIR, COMPANY_SKILL_LIBS } from "./build-ai-company-skill.mjs";
import { renderSkillLib } from "./build-advisor-skill.mjs";

const run = (...args) => JSON.parse(execFileSync(process.execPath, [resolve(COMPANY_SKILL_DIR, "scripts/builder.mjs"), ...args], { encoding: "utf8" }));

test("ai company skill scripts match src", () => {
  for (const name of COMPANY_SKILL_LIBS) assert.equal(readFileSync(resolve(COMPANY_SKILL_DIR, "scripts", `${name}.mjs`), "utf8"), renderSkillLib(name), `${name}: run node scripts/build-ai-company-skill.mjs`);
});

test("ai company skill CLI: ask, suggest, blueprint", () => {
  assert.equal(run("ask", '{"pains":[]}').questions.length, 4);
  const s = run("suggest", '{"industry":"food","pains":["review"],"level":"none"}');
  assert.equal(s.ideas[0].id, "review-reply");
  assert.equal(s.form.pick, "assistant");
  const b = run("blueprint", '{"industry":"retail","size":"small","pains":["stock"],"builds":["db","org"],"target":"notion"}');
  assert.ok(b.tables.some((t) => t.id === "inventory") && b.org.some((r) => r.id === "stock"));
});

test("ai company skill CLI: write never overwrites", () => {
  const dir = mkdtempSync(join(tmpdir(), "bp-"));
  try {
    writeFileSync(join(dir, "schema.sql"), "내 것");
    const w = run("write", '{"pains":["money"]}', dir);
    assert.deepEqual(w.skipped, ["schema.sql"]);
    assert.equal(readFileSync(join(dir, "schema.sql"), "utf8"), "내 것");
    assert.ok(existsSync(join(dir, "만들기-문장.md")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
