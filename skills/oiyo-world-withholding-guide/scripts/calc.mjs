#!/usr/bin/env node
// Withholding on payments to non-residents (JP, US, FR, ES, TW, DE, KR, UK, CN, SG, CA, AU) — CLI. Logic: world-withholding-2026.mjs and
// world-withholding-2-2026.mjs (same code as the tools.oiyo.net pages and api.oiyo.net MCP tools).
//   node scripts/calc.mjs '<json>'
import { withholding, WHT_AS_OF } from "./world-withholding-2026.mjs";
import { withholding2, WHT2_AS_OF } from "./world-withholding-2-2026.mjs";

const [json] = process.argv.slice(2);
if (!json) {
  console.error("usage: node scripts/calc.mjs '{\"country\":\"JP\",\"type\":\"royalty\",\"amount\":1000000}'");
  process.exit(2);
}
const input = JSON.parse(json);
const second = ["KR", "UK", "CN", "SG", "CA", "AU"].includes(String(input.country).toUpperCase());
if (second) input.country = String(input.country).toUpperCase();
console.log(JSON.stringify(second ? { asOf: WHT2_AS_OF, result: withholding2(input) } : { asOf: WHT_AS_OF, result: withholding(input) }, null, 2));
