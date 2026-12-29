// Builds the per-country tax/accounting guide skills (2026-11-21, 各国現地化).
// WHY: each country gets its own skill in its own language, computed by the same src/lib code as its tools.oiyo.net pages
//   and the api.oiyo.net MCP tools. Add US/FR/ES/CN here as their packs land.
//   node scripts/build-country-tax-skill.mjs [jp]      (Node >= 22.13; needs the `zip` command)
// scripts/country-tax-skill.test.mjs fails when the committed scripts drift from src/lib.
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { renderSkillLib, renderSkillMjs } from "./build-advisor-skill.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const COUNTRY_SKILLS = {
  jp: { dir: "oiyo-jp-tax-guide", libs: ["jp-tax-pack-2026", "japan-salary", "scenario"], zip: "oiyo-jp-tax-guide-skill.zip" },
  us: { dir: "oiyo-us-tax-guide", libs: ["us-tax-pack-2026", "world-year"], zip: "oiyo-us-tax-guide-skill.zip" },
  fr: { dir: "oiyo-fr-tax-guide", libs: ["fr-tax-pack-2026"], zip: "oiyo-fr-tax-guide-skill.zip" },
  es: { dir: "oiyo-es-tax-guide", libs: ["es-tax-pack-2026"], zip: "oiyo-es-tax-guide-skill.zip" },
  cn: { dir: "oiyo-cn-tax-guide", libs: ["cn-tax-pack-2026"], zip: "oiyo-cn-tax-guide-skill.zip" },
  uk: { dir: "oiyo-uk-tax-guide", libs: ["uk-tax-pack-2026"], zip: "oiyo-uk-tax-guide-skill.zip" },
  tw: { dir: "oiyo-tw-tax-guide", libs: ["tw-tax-pack-2026"], zip: "oiyo-tw-tax-guide-skill.zip" },
  labor: { dir: "oiyo-world-labor-guide", libs: ["world-labor-pack-2026"], zip: "oiyo-world-labor-guide-skill.zip" },
  intake: { dir: "oiyo-world-law-intake", libs: ["world-law-intake-2026", "jp-tax-pack-2026", "japan-salary", "scenario", "us-tax-pack-2026", "fr-tax-pack-2026", "es-tax-pack-2026", "cn-tax-pack-2026", "uk-tax-pack-2026", "tw-tax-pack-2026", "world-year"], zip: "oiyo-world-law-intake-skill.zip" },
  tenancy: { dir: "oiyo-world-tenancy-guide", libs: ["world-tenancy-pack-2026"], zip: "oiyo-world-tenancy-guide-skill.zip" },
  consumer: { dir: "oiyo-world-consumer-guide", libs: ["world-consumer-pack-2026"], zip: "oiyo-world-consumer-guide-skill.zip" },
  inheritance: { dir: "oiyo-world-inheritance-guide", libs: ["world-inheritance-pack-2026", "world-inheritance-2-2026", "world-year"], zip: "oiyo-world-inheritance-guide-skill.zip" },
  claims: { dir: "oiyo-world-claims-guide", libs: ["world-limitation-pack-2026"], zip: "oiyo-world-claims-guide-skill.zip" },
  employer: { dir: "oiyo-world-employer-cost-guide", libs: ["world-employer-cost-pack-2026", "world-year"], zip: "oiyo-world-employer-cost-guide-skill.zip" },
  company: { dir: "oiyo-world-company-calendar", libs: ["world-company-calendar-2026"], zip: "oiyo-world-company-calendar-skill.zip" },
  einvoice: { dir: "oiyo-world-einvoice-guide", libs: ["world-einvoice-pack-2026"], zip: "oiyo-world-einvoice-guide-skill.zip" },
  residency: { dir: "oiyo-world-tax-residency-guide", libs: ["world-tax-residency-2026"], zip: "oiyo-world-tax-residency-guide-skill.zip" },
  de: { dir: "oiyo-de-guide", libs: ["world-de-sg-pack-2026", "world-year"], zip: "oiyo-de-guide-skill.zip" },
  sg: { dir: "oiyo-sg-guide", libs: ["world-de-sg-pack-2026", "world-year"], zip: "oiyo-sg-guide-skill.zip" },
  ca: { dir: "oiyo-ca-guide", libs: ["world-minimum-wage-2026", "world-labor-pack-2026", "world-parental-pay-2-2026", "world-corporate-tax-2-2026", "world-depreciation-2-2026", "world-tax-calendar-2-2026", "world-employer-cost-2-2026", "ca-gap-pack-2026", "world-tax-season-2027", "us-tax-pack-2026", "japan-salary", "scenario", "world-de-sg-pack-2026", "world-year"], zip: "oiyo-ca-guide-skill.zip" },
  au: { dir: "oiyo-au-guide", libs: ["world-minimum-wage-2026", "world-labor-pack-2026", "world-parental-pay-2-2026", "world-corporate-tax-2-2026", "world-depreciation-2-2026", "world-tax-calendar-2-2026", "world-employer-cost-2-2026", "ca-gap-pack-2026", "world-tax-season-2027", "us-tax-pack-2026", "japan-salary", "scenario", "world-de-sg-pack-2026", "world-year"], zip: "oiyo-au-guide-skill.zip" },
  freshstart: { dir: "oiyo-fresh-start-guide", libs: ["world-fresh-start-2026", "world-debt-relief-2-2026"], zip: "oiyo-fresh-start-guide-skill.zip" },
  courtfee: { dir: "oiyo-court-fee-guide", libs: ["world-court-fees-2026"], zip: "oiyo-court-fee-guide-skill.zip" },
  laborpractice: { dir: "oiyo-labor-practice-guide", libs: ["world-labor-practice-2026"], zip: "oiyo-labor-practice-guide-skill.zip" },
  smallvat: { dir: "oiyo-small-business-vat-guide", libs: ["world-small-business-vat-2026"], zip: "oiyo-small-business-vat-guide-skill.zip" },
  parental: { dir: "oiyo-world-parental-pay-guide", libs: ["world-parental-pay-2026"], zip: "oiyo-world-parental-pay-guide-skill.zip" },
  late: { dir: "oiyo-world-late-payment-guide", libs: ["world-late-payment-2026"], zip: "oiyo-world-late-payment-guide-skill.zip" },
  delife: { dir: "oiyo-de-everyday-law-guide", libs: ["de-life-law-2026"], zip: "oiyo-de-everyday-law-guide-skill.zip" },
  home: { dir: "oiyo-world-home-purchase-guide", libs: ["world-home-purchase-2026", "acquisition-tax-countries"], zip: "oiyo-world-home-purchase-guide-skill.zip" },
  corporate: { dir: "oiyo-world-corporate-tax-guide", libs: ["world-corporate-tax-2026"], zip: "oiyo-world-corporate-tax-guide-skill.zip" },
  withholding: { dir: "oiyo-world-withholding-guide", libs: ["world-withholding-2026", "world-withholding-2-2026"], zip: "oiyo-world-withholding-guide-skill.zip" },
  taxseason: { dir: "oiyo-world-tax-season-guide", libs: ["world-tax-season-2027", "us-tax-pack-2026", "japan-salary", "scenario", "world-year"], zip: "oiyo-world-tax-season-guide-skill.zip" },
  plan: { dir: "oiyo-financial-planning-guide", libs: ["country-pension-4", "country-finance-2", "country-finance-3", "country-finance-5", "pension-countries", "comprehensive-income-tax-countries", "year-end-settlement-countries", "plan-gap-4-2026", "new-calc-5-2026", "kr-retirement-tax", "jp-tax-pack-2026", "uk-tax-pack-2026", "us-tax-pack-2026", "japan-salary", "scenario", "world-year"], mjs: ["kr-rates-2026"], zip: "oiyo-financial-planning-guide-skill.zip" },
  desk: { dir: "oiyo-kr-life-desk", libs: ["kr-desks-2026", "expert-visit-2026", "demand-letter-2026", "household-checkup-2026", "consult-memo-2026"], zip: "oiyo-kr-life-desk-skill.zip" },
  local: { dir: "oiyo-world-local-rules-guide", libs: ["de-business-pack-2026", "cn-gap-pack-2026", "cn-tax-pack-2026", "tw-gap-pack-2026", "fr-gap-pack-2026", "acquisition-tax-countries", "es-gap-pack-2026", "es-tax-pack-2026", "en-gap-pack-2026", "ca-gap-pack-2026", "world-tax-season-2027", "us-tax-pack-2026", "japan-salary", "scenario", "au-gap-pack-2026", "sg-gap-pack-2026", "world-small-business-vat-2026", "world-year"], zip: "oiyo-world-local-rules-guide-skill.zip" },
  immigration: { dir: "oiyo-world-immigration-points-guide", libs: ["world-immigration-points-2026"], zip: "oiyo-world-immigration-points-guide-skill.zip" },
  abroad: { dir: "oiyo-world-abroad-money-guide", libs: ["world-abroad-money-2026"], zip: "oiyo-world-abroad-money-guide-skill.zip" },
  takehome: { dir: "oiyo-world-take-home-guide", libs: ["world-take-home-2026", "uk-tax-pack-2026", "us-tax-pack-2026", "japan-salary", "france-salary", "spain-salary", "scenario", "world-year"], zip: "oiyo-world-take-home-guide-skill.zip" },
};
export const skillDir = (c) => resolve(root, "skills", COUNTRY_SKILLS[c].dir);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv[2];
  for (const [c, s] of Object.entries(COUNTRY_SKILLS)) {
    if (only && only !== c) continue;
    for (const name of s.libs) writeFileSync(resolve(skillDir(c), "scripts", `${name}.mjs`), renderSkillLib(name));
    for (const name of s.mjs ?? []) writeFileSync(resolve(skillDir(c), "scripts", `${name}.mjs`), renderSkillMjs(name));
    const out = resolve(root, "public/downloads", s.zip);
    mkdirSync(dirname(out), { recursive: true });
    rmSync(out, { force: true });
    execFileSync("zip", ["-r", "-X", out, s.dir], { cwd: resolve(root, "skills"), stdio: "inherit" });
    console.log(`wrote ${out}`);
  }
}
