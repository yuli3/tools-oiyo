#!/usr/bin/env node
// Money when you live abroad — CLI. Logic: world-abroad-money-2026.mjs (same code as the tools.oiyo.net pages and api.oiyo.net MCP tools).
//   node scripts/calc.mjs <au-residency|ca-residency|us-feie|jp-ftc|uk-pension|ca-oas|leaving> '<json>'
import { auTaxResidency, caTaxResidency, usForeignEarnedIncomeExclusion, jpForeignTaxCredit, ukStatePensionAbroad, caOasAbroad, leavingCountryChecklist, ABROAD_AS_OF, ABROAD_NOTE } from "./world-abroad-money-2026.mjs";

const FN = { "au-residency": auTaxResidency, "ca-residency": caTaxResidency, "us-feie": usForeignEarnedIncomeExclusion, "jp-ftc": jpForeignTaxCredit, "uk-pension": ukStatePensionAbroad, "ca-oas": caOasAbroad, leaving: leavingCountryChecklist };
const [tool, json] = process.argv.slice(2);
if (!FN[tool] || !json) {
  console.error(`usage: node scripts/calc.mjs <${Object.keys(FN).join("|")}> '{"country":"JP","departure":"2026-12-20"}'`);
  process.exit(2);
}
console.log(JSON.stringify({ asOf: ABROAD_AS_OF, note: ABROAD_NOTE, result: FN[tool](JSON.parse(json)) }, null, 2));
