// GENERATED from tools-oiyo src/lib/world-employer-cost-2-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Employer cost of one employee: Canada, Australia, Singapore (2026-12-23, country × domain fill batch 5;
// CHOSEUN card 「전부 승인 (원문 읽은 값만)」). Sources:
//  CA  CRA CPP and CPP2 rates and maximums, ESDC EI premium rates (already in lib/ca-gap-pack-2026.ts, caCppEi): the employer
//      pays the same CPP and CPP2 again and 1.4 times the employee EI premium.
//  AU  ATO key super rates and thresholds (last updated 17 Apr 2026): super guarantee 12.00% for 2025-26 and 2026-27; maximum
//      contribution base $62,500 a quarter for 2025-26 and $270,830 a year from 1 July 2026 (Payday Super).
//  SG  CPF contribution rates from 1 January 2026 (lib/world-de-sg-pack-2026.ts, sgCpf); cpf.gov.sg Skills Development Levy:
//      0.25% of monthly total wages, at least $2 (earning under $800) and at most $11.25 (earning over $4,500).
// Not modelled (not read for this batch): provincial payroll and health taxes, workers' compensation, state payroll tax,
// vacation pay, the foreign worker levy, CPF rounding.
import { caCppEi } from "./ca-gap-pack-2026.mjs";
import { sgCpf } from "./world-de-sg-pack-2026.mjs";

export const EMP2_AS_OF = "2026-12-23";
                                                                                      
                                                                     
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;
const pct = (part        , of        ) => (of > 0 ? Math.round((part / of) * 1000) / 10 : 0);

export function caEmployerCost(x                                        ) {
  const salary = pos(x.salary), c = caCppEi({ earnings: salary, year: x.year, worker: "employee" });
  const parts             = [
    { id: "salary", label: "Salary", amount: salary },
    { id: "cpp", label: "Employer CPP + CPP2", amount: r2(c.cpp + c.cpp2) },
    { id: "ei", label: "Employer EI (1.4×)", amount: c.employerEi },
  ];
  const extra = r2(c.employer), total = r2(salary + extra);
  const items             = [
    { tone: "info", text: `The employer matches CPP and CPP2 (${c.year}) and pays 1.4 times the employee EI premium.`, cite: "CRA CPP and CPP2 tables; ESDC EI premium rates" },
    { tone: "warn", text: "Not included: provincial payroll or health taxes, workers' compensation premiums, vacation pay and benefits. Quebec (QPP, QPIP) is not modelled.", cite: "Not modelled" },
  ];
  return { asOf: EMP2_AS_OF, currency: "CAD", year: c.year, salary, extra, total, extraPct: pct(extra, salary), parts, items };
}

export const AU_SG_RATE = 0.12;
export const AU_MCB_2026_27 = 270_830;
export function auEmployerCost(x                                                    ) {
  const input = pos(x.salary);
  const salary = x.packageIncludesSuper ? r2(input / (1 + AU_SG_RATE)) : input;
  const base = Math.min(salary, AU_MCB_2026_27), superAmt = r2(base * AU_SG_RATE), total = r2(salary + superAmt);
  const items             = [
    { tone: "info", text: `Super guarantee 12% of ordinary time earnings for 2026-27, on earnings up to the maximum contribution base of $${AU_MCB_2026_27.toLocaleString("en-AU")} a year.`, cite: "ATO key super rates and thresholds (updated 17 Apr 2026)" },
    { tone: "info", text: "From 1 July 2026 super is due with each payday (Payday Super), not each quarter.", cite: "ATO key super rates and thresholds" },
    { tone: "warn", text: "Not included: state payroll tax, workers' compensation insurance, leave loading and other on-costs.", cite: "Not modelled" },
  ];
  if (salary > AU_MCB_2026_27) items.splice(1, 0, { tone: "info", text: "Earnings above the maximum contribution base need no super guarantee.", cite: "ATO" });
  if (x.packageIncludesSuper) items.unshift({ tone: "info", text: `The package you entered includes super: salary $${salary.toLocaleString("en-AU")}.`, cite: "Own arithmetic" });
  return { asOf: EMP2_AS_OF, currency: "AUD", year: "2026-27", salary, extra: superAmt, total, extraPct: pct(superAmt, salary), parts: [{ id: "salary", label: "Salary", amount: salary }, { id: "super", label: "Super guarantee 12%", amount: superAmt }]              , items };
}

export const sgSdl = (monthlyWage        ) => r2(Math.min(11.25, Math.max(2, pos(monthlyWage) * 0.0025)));
export function sgEmployerCost(x                                                           ) {
  const wage = pos(x.monthlyWage), member = x.cpfMember !== false;
  const cpf = member ? sgCpf({ monthlyWage: wage, age: x.age }) : null;
  const sdl = sgSdl(wage), employerCpf = cpf?.employer ?? 0, computed = !member || !!cpf?.computed;
  const extra = r2(employerCpf + sdl), total = r2(wage + extra);
  const items             = [
    { tone: "info", text: "Skills Development Levy: 0.25% of monthly total wages for every employee, at least $2 and at most $11.25.", cite: "cpf.gov.sg Skills Development Levy" },
  ];
  if (member && cpf) items.unshift(...(cpf.items              ).slice(0, cpf.computed ? 2 : 1));
  if (!member) items.push({ tone: "info", text: "Employer CPF is only for Singapore citizens and permanent residents. The foreign worker levy is not included.", cite: "Not modelled" });
  items.push({ tone: "warn", text: "Not included: CPF rounding, additional wages (bonuses), work injury insurance and benefits.", cite: "Not modelled" });
  return { asOf: EMP2_AS_OF, currency: "SGD", computed, monthlyWage: wage, employerCpf: member ? cpf?.employer ?? null : 0, sdl, extra, total, extraPct: pct(extra, wage), annualTotal: r2(total * 12), parts: [{ id: "salary", label: "Wage", amount: wage }, { id: "cpf", label: "Employer CPF", amount: employerCpf }, { id: "sdl", label: "SDL", amount: sdl }]              , items };
}
