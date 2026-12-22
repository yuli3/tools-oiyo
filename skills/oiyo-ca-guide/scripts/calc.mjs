#!/usr/bin/env node
// Canada guide (employer and small business) — CLI. Logic: the same src/lib code as the tools.oiyo.net pages and api.oiyo.net MCP tools.
//   node scripts/calc.mjs <tool> '<json>'
import * as mw from "./world-minimum-wage-2026.mjs";
import * as pp from "./world-parental-pay-2-2026.mjs";
import * as cit from "./world-corporate-tax-2-2026.mjs";
import * as dep from "./world-depreciation-2-2026.mjs";
import * as cal from "./world-tax-calendar-2-2026.mjs";
import * as emp from "./world-employer-cost-2-2026.mjs";
import * as ca from "./ca-gap-pack-2026.mjs";

const TOOLS = {
  "minimum-wage": mw.caFederalMinimumWage,
  "cpp-ei": ca.caCppEi,
  "employer-cost": emp.caEmployerCost,
  parental: pp.caEiParental,
  "corporate-tax": cit.caCorporateTax,
  cca: dep.caCca,
  calendar: cal.caTaxCalendar2027,
};
const [tool, json = "{}"] = process.argv.slice(2);
if (!TOOLS[tool]) {
  console.error(`usage: node scripts/calc.mjs <${Object.keys(TOOLS).join("|")}> '<json>'`);
  process.exit(2);
}
console.log(JSON.stringify({ result: TOOLS[tool](JSON.parse(json)) }, null, 2));
