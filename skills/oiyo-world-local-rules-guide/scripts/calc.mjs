#!/usr/bin/env node
// Local tax, work and housing checks for 10 countries — CLI. Logic: the *-gap-pack-2026 files (the same code as the tools.oiyo.net pages and api.oiyo.net MCP tools).
//   node scripts/calc.mjs <tool> '<json>'
import * as de from "./de-business-pack-2026.mjs";
import * as cn from "./cn-gap-pack-2026.mjs";
import * as tw from "./tw-gap-pack-2026.mjs";
import * as fr from "./fr-gap-pack-2026.mjs";
import * as es from "./es-gap-pack-2026.mjs";
import * as en from "./en-gap-pack-2026.mjs";
import * as ca from "./ca-gap-pack-2026.mjs";
import * as au from "./au-gap-pack-2026.mjs";
import * as sg from "./sg-gap-pack-2026.mjs";
import { sgGstRegistration } from "./world-small-business-vat-2026.mjs";

const TOOLS = {
  "de-calendar": de.deTaxCalendar, "de-grunderwerb": de.deGrunderwerbsteuer, "de-minijob": de.deMinijob, "de-employer": de.deEmployerCost, "de-afa": de.deAfa,
  "cn-bonus": cn.cnBonusCompare, "cn-settlement": cn.cnAnnualSettlement, "cn-employer": cn.cnEmployerCost,
  "tw-supplement": tw.twSupplementPremium, "tw-employer": tw.twEmployerCost, "tw-house-land": tw.twHouseLandTax,
  "fr-notaire": fr.frNotaryFees, "fr-are": fr.frAre, "fr-employer": fr.frEmployerCost,
  "es-paro": es.esParo, "es-plusvalia": es.esPlusvalia, "es-renta": es.esRentaEstimate,
  "uk-mtd": en.ukMtdCheck, "us-nexus": en.usNexusCheck,
  "ca-rrsp": ca.caRrspRoom, "ca-tfsa": ca.caTfsaRoom, "ca-fhsa": ca.caFhsaRoom, "ca-cpp-ei": ca.caCppEi, "ca-self-employed": ca.caSelfEmployed, "ca-gst": ca.caGstRegistration, "ca-termination": ca.caFederalTermination,
  "au-help": au.auHelpRepayment, "au-duty": au.auTransferDuty, "au-redundancy": au.auRedundancy, "au-gst": au.auGstRegistration, "au-bond": au.auRentalBond,
  "sg-stamp-duty": sg.sgStampDuty, "sg-calendar": sg.sgDueDates, "sg-tdsr": sg.sgTdsr, "sg-gst": sgGstRegistration,
};
const [tool, json = "{}"] = process.argv.slice(2);
if (!TOOLS[tool]) {
  console.error(`usage: node scripts/calc.mjs <${Object.keys(TOOLS).join("|")}> '<json>'`);
  process.exit(2);
}
console.log(JSON.stringify({ asOf: sg.SG_GAP_AS_OF, result: TOOLS[tool](JSON.parse(json)) }, null, 2));
