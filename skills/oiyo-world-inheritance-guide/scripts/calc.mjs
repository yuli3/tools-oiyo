#!/usr/bin/env node
// World inheritance and gift guide (JP, UK, US, FR, TW, CN, SG, CA, AU) — CLI. Logic: world-inheritance-pack-2026.mjs and world-inheritance-2-2026.mjs
// (the same code as the tools.oiyo.net pages and api.oiyo.net MCP tools).
//   node scripts/calc.mjs <tool> '<json>'     tool: jp | jp-gift | uk | us | fr | tw | cn-shares | sg-intestacy | ca-returns | au-house-cgt
import * as w from "./world-inheritance-pack-2026.mjs";
import * as w2 from "./world-inheritance-2-2026.mjs";

const TOOLS = { jp: w.jpInheritance, "jp-gift": w.jpGift, uk: w.ukInheritance, us: w.usEstateGift, fr: w.frSuccession, tw: w.twEstate, "cn-shares": w2.cnInheritanceShares, "sg-intestacy": w2.sgIntestateSuccession, "ca-returns": w2.caEstateDeadlines, "au-house-cgt": w2.auInheritedHouseCgt };
const [tool, json = "{}"] = process.argv.slice(2);
if (!TOOLS[tool]) {
  console.error(`usage: node scripts/calc.mjs <${Object.keys(TOOLS).join("|")}> '<json>'`);
  process.exit(2);
}
const asOf = tool in w2 || ["cn-shares", "sg-intestacy", "ca-returns", "au-house-cgt"].includes(tool) ? w2.INH2_AS_OF : w.INHERITANCE_AS_OF;
console.log(JSON.stringify({ asOf, result: TOOLS[tool](JSON.parse(json)) }, null, 2));
