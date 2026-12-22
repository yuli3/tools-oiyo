// Builds the Claude skill for the shop AI helper + AI company blueprint (skills/oiyo-ai-company-builder → public/downloads/oiyo-ai-company-builder-skill.zip).
// WHY 2026-12-22: the skill must give the same suggestions and blueprint as /ko/shop-ai-helper/ and /ko/ai-company-blueprint/, so its library scripts are generated from src/lib.
//   node scripts/build-ai-company-skill.mjs      (Node >= 22.13; needs the `zip` command)
// scripts/ai-company-skill.test.mjs fails when the committed scripts drift from src/.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { renderSkillLib } from "./build-advisor-skill.mjs";

export const COMPANY_SKILL_LIBS = ["shop-ai-helper", "company-blueprint"];
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const COMPANY_SKILL_DIR = resolve(root, "skills/oiyo-ai-company-builder");

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const name of COMPANY_SKILL_LIBS) writeFileSync(resolve(COMPANY_SKILL_DIR, "scripts", `${name}.mjs`), renderSkillLib(name));
  const out = resolve(root, "public/downloads/oiyo-ai-company-builder-skill.zip");
  mkdirSync(dirname(out), { recursive: true });
  rmSync(out, { force: true });
  execFileSync("zip", ["-r", "-X", out, "oiyo-ai-company-builder"], { cwd: resolve(root, "skills"), stdio: "inherit" });
  console.log(`wrote ${out}`);
}
