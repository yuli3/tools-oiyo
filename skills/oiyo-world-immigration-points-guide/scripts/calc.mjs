#!/usr/bin/env node
// Immigration points and salary checks (CA, AU, JP, UK) — CLI. Logic: world-immigration-points-2026.mjs (same code as the tools.oiyo.net pages and api.oiyo.net MCP tools).
//   node scripts/calc.mjs <ca|au|jp|uk> '<json>'
import { caCrsScore, auSkilledPoints, jpHspPoints, ukSkilledWorkerSalary, IMMI_AS_OF, IMMI_NOTE } from "./world-immigration-points-2026.mjs";

const FN = { ca: caCrsScore, au: auSkilledPoints, jp: jpHspPoints, uk: ukSkilledWorkerSalary };
const [country, json] = process.argv.slice(2);
if (!FN[country] || !json) {
  console.error("usage: node scripts/calc.mjs <ca|au|jp|uk> '{\"salary\":42000,\"goingRate\":38000}'");
  process.exit(2);
}
console.log(JSON.stringify({ asOf: IMMI_AS_OF, note: IMMI_NOTE, result: FN[country](JSON.parse(json)) }, null, 2));
