// GENERATED from tools-oiyo src/lib/world-depreciation-2-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Tax depreciation, second set (2026-12-23, country × domain fill batch 3; CHOSEUN card 「전부 승인 (원문 읽은 값만)」).
// Read on 2026-12-23, official sources only:
//  CA  canada.ca T4002 ch. 4 (modified 2026-04-16): CCA rates class 1 4 %, 8 20 %, 10 30 %, 10.1 30 %, 12 100 %, 50 55 %,
//      54 30 %; half-year rule (CCA on half of net additions in the first year). AIIP, ZEV and immediate expensing (DIEP up to
//      $1.5 million) change the first year and are not computed.
//  AU  ATO "$20,000 instant asset write-off here to stay" (4 Sep 2026): aggregated turnover under $10 million, assets costing
//      less than $20,000 each written off (permanent from 1 July 2026); assets of $20,000 or more go into the small business pool
//      at 15 % in the first year and 30 % after; a pool balance under $20,000 at year end is written off.
//  SG  IRAS Capital Allowances: 100 % in 1 year for computers, prescribed automation equipment and low-value assets (cost not
//      more than $5,000, total $30,000 per YA); 1/3 a year over 3 years for any qualifying asset. The working-life method
//      (Sixth Schedule) is not computed.
export const DEP2_AS_OF = "2026-12-23";
                                                                                      
                                                                           
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;

export const CA_CCA_CLASSES = [
  { id: "1", rate: 4, label: "Class 1: most buildings" },
  { id: "8", rate: 20, label: "Class 8: furniture, equipment" },
  { id: "10", rate: 30, label: "Class 10: vehicles" },
  { id: "10.1", rate: 30, label: "Class 10.1: passenger vehicles over the limit" },
  { id: "12", rate: 100, label: "Class 12: small tools, software" },
  { id: "50", rate: 55, label: "Class 50: computer hardware" },
  { id: "54", rate: 30, label: "Class 54: zero-emission vehicles" },
]         ;

export function caCca(x                                                    ) {
  const cls = CA_CCA_CLASSES.find((c) => c.id === x.classId) ?? CA_CCA_CLASSES[1];
  const cost = pos(x.cost), years = Math.min(15, Math.max(1, Math.round(pos(x.years ?? 5)) || 5));
  const rows            = [];
  let ucc = cost;
  for (let y = 1; y <= years; y++) {
    const base = y === 1 ? cost / 2 : ucc;
    const d = r2(Math.min(ucc, (base * cls.rate) / 100));
    ucc = r2(ucc - d);
    rows.push({ year: y, deduction: d, closing: ucc });
  }
  const items             = [
    { tone: "info", text: `${cls.label}: ${cls.rate}% declining balance on the undepreciated capital cost.`, cite: "canada.ca T4002, CCA rates (2026-04-16)" },
    { tone: "info", text: `Half-year rule: the first year uses half of the net addition, so CCA is $${rows[0].deduction.toLocaleString("en-CA")}.`, cite: "canada.ca T4002, chapter 4" },
    { tone: "warn", text: "Accelerated investment incentive property, zero-emission vehicle rules and immediate expensing (up to $1.5 million) can raise the first year; they are not computed here.", cite: "Not computed" },
  ];
  return { country: "CA"         , rate: cls.rate, rows, items };
}

export function auSmallBusinessDepreciation(x                                                                           ) {
  const cost = pos(x.cost), small = pos(x.turnover) < 10_000_000, years = Math.min(15, Math.max(1, Math.round(pos(x.years ?? 5)) || 5));
  const items             = [];
  const rows            = [];
  if (!small) {
    items.push({ tone: "warn", text: "Aggregated turnover is $10 million or more: the instant asset write-off and the small business pool do not apply. General depreciation (effective life) is not computed here.", cite: "ATO, $20,000 instant asset write-off (4 Sep 2026)" });
    return { country: "AU"         , instant: false, rows, items };
  }
  if (cost < 20_000) {
    rows.push({ year: 1, deduction: cost, closing: 0 });
    items.push({ tone: "good", text: `Costs less than $20,000: write off $${cost.toLocaleString("en-AU")} in the year it is first used or installed ready for use. The limit applies to each asset.`, cite: "ATO, $20,000 instant asset write-off here to stay (4 Sep 2026)" });
    return { country: "AU"         , instant: true, rows, items };
  }
  let pool = pos(x.poolOpening);
  for (let y = 1; y <= years; y++) {
    const add = y === 1 ? cost : 0;
    let d = r2(pool * 0.3 + add * 0.15);
    let closing = r2(pool + add - d);
    if (closing > 0 && closing < 20_000) { d = r2(d + closing); closing = 0; }
    rows.push({ year: y, deduction: d, closing });
    pool = closing;
    if (pool === 0) break;
  }
  items.push({ tone: "info", text: "$20,000 or more: the asset goes into the small business pool, 15% in the first year and 30% each year after.", cite: "ATO, $20,000 instant asset write-off here to stay (4 Sep 2026)" });
  items.push({ tone: "info", text: "A pool balance under $20,000 at the end of an income year is written off.", cite: "ATO (4 Sep 2026)" });
  return { country: "AU"         , instant: false, rows, items };
}

export function sgCapitalAllowance(x                                                                                            ) {
  const cost = pos(x.cost), kind = x.kind ?? "other";
  const items             = [];
  let rows           ;
  const lvRoom = Math.max(0, 30_000 - pos(x.lowValueClaimedThisYa));
  const oneYear = kind === "computer" || (kind === "lowValue" && cost <= 5_000 && cost <= lvRoom);
  if (oneYear) {
    rows = [{ year: 1, deduction: cost, closing: 0 }];
    items.push({ tone: "good", text: kind === "computer" ? "Computers and prescribed automation equipment: 100% write-off in 1 year." : `Low-value asset (not more than $5,000): 100% in 1 year, within the $30,000 total per YA ($${lvRoom.toLocaleString("en-SG")} left).`, cite: "IRAS, Capital Allowances, s. 19A(2) and 19A(10A)" });
  } else {
    const a = r2(cost / 3);
    rows = [1, 2, 3].map((y) => ({ year: y, deduction: y < 3 ? a : r2(cost - a * 2), closing: y < 3 ? r2(cost - a * y) : 0 }));
    if (kind === "lowValue") items.push({ tone: "warn", text: cost > 5_000 ? "Costs more than $5,000, so it is not a low-value asset." : "The $30,000 low-value total for this YA is used up.", cite: "IRAS, Capital Allowances, s. 19A(10A)" });
    items.push({ tone: "info", text: `3-year write-off: 1/3 of the cost a year, $${a.toLocaleString("en-SG")}.`, cite: "IRAS, Capital Allowances, s. 19A(1)" });
  }
  items.push({ tone: "warn", text: "Writing off over the prescribed working life (Sixth Schedule) and hire purchase timing are not computed.", cite: "Not computed" });
  return { country: "SG"         , rows, items };
}
