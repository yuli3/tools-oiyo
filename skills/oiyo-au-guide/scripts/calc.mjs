#!/usr/bin/env node
// Australia guide (employer and small business) — CLI. Logic: the same src/lib code as the tools.oiyo.net pages and api.oiyo.net MCP tools.
//   node scripts/calc.mjs <tool> '<json>'
import * as mw from "./world-minimum-wage-2026.mjs";
import * as pp from "./world-parental-pay-2-2026.mjs";
import * as cit from "./world-corporate-tax-2-2026.mjs";
import * as dep from "./world-depreciation-2-2026.mjs";
import * as cal from "./world-tax-calendar-2-2026.mjs";
import * as emp from "./world-employer-cost-2-2026.mjs";
import * as ts from "./world-tax-season-2027.mjs";

const TOOLS = {
  "minimum-wage": mw.auNationalMinimumWage,
  "take-home": ts.auTakeHome,
  "employer-cost": emp.auEmployerCost,
  parental: pp.auParentalLeavePay,
  "corporate-tax": cit.auCompanyTax,
  depreciation: dep.auSmallBusinessDepreciation,
  calendar: cal.auTaxCalendar2026_27,
};
const [tool, json = "{}"] = process.argv.slice(2);
if (!TOOLS[tool]) {
  console.error(`usage: node scripts/calc.mjs <${Object.keys(TOOLS).join("|")}> '<json>'`);
  process.exit(2);
}
console.log(JSON.stringify({ result: TOOLS[tool](JSON.parse(json)) }, null, 2));
