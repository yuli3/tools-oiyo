#!/usr/bin/env node
// Fresh start checks (TW debt clearance, ES second chance, ES inheritance deadline) and wage garnishment / debt relief
// (JP, US, UK, FR, SG, CA, AU, CN) — CLI. Logic: world-fresh-start-2026.mjs and world-debt-relief-2-2026.mjs (same code as the
// tools.oiyo.net pages and api.oiyo.net MCP tools).
//   node scripts/calc.mjs '<json>'
import { freshStart, FRESH_START_AS_OF } from "./world-fresh-start-2026.mjs";
import * as d from "./world-debt-relief-2-2026.mjs";

const DEBT = { jp_garnishment: d.jpGarnishment, us_garnishment: d.usGarnishment, uk_dro: d.ukDebtReliefOrder, fr_garnishment: d.frGarnishment, sg_drs: d.sgDebtRelief, ca_consumer_proposal: d.caDebtRelief, au_debt_agreement: d.auDebtRelief, cn_interest_cap: d.cnLoanInterestCap };
const [json] = process.argv.slice(2);
if (!json) {
  console.error("usage: node scripts/calc.mjs '{\"topic\":\"tw_debt\",\"totalDebt\":3000000,\"hasBankDebt\":true}'");
  process.exit(2);
}
const input = JSON.parse(json);
console.log(JSON.stringify(DEBT[input.topic] ? { asOf: d.DEBT2_AS_OF, result: DEBT[input.topic](input) } : { asOf: FRESH_START_AS_OF, result: freshStart(input) }, null, 2));
