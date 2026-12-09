// Builds the Claude skill for the second-brain setup kit (skills/oiyo-second-brain-setup → public/downloads/oiyo-second-brain-setup-skill.zip).
// WHY 2026-12-09: the skill must hand out the same kit as /ko/second-brain-setup/, so its library scripts are generated from src/lib.
//   node scripts/build-second-brain-skill.mjs      (Node >= 22.13; needs the `zip` command)
// scripts/second-brain-skill.test.mjs fails when the committed scripts drift from src/.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { renderSkillLib } from "./build-advisor-skill.mjs";

export const BRAIN_SKILL_LIBS = ["second-brain-kit", "bookkeeping-bridge-2026", "kr-business-day"];
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const BRAIN_SKILL_DIR = resolve(root, "skills/oiyo-second-brain-setup");

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const name of BRAIN_SKILL_LIBS) writeFileSync(resolve(BRAIN_SKILL_DIR, "scripts", `${name}.mjs`), renderSkillLib(name));
  const out = resolve(root, "public/downloads/oiyo-second-brain-setup-skill.zip");
  mkdirSync(dirname(out), { recursive: true });
  rmSync(out, { force: true });
  execFileSync("zip", ["-r", "-X", out, "oiyo-second-brain-setup"], { cwd: resolve(root, "skills"), stdio: "inherit" });
  console.log(`wrote ${out}`);
}
