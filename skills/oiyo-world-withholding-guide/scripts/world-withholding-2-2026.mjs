// GENERATED from tools-oiyo src/lib/world-withholding-2-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Domestic withholding on payments to non-residents, second pack: Korea, UK, mainland China, Singapore, Canada, Australia
// (2026-12-23, country × domain fill batch 6; CHOSEUN 「전부 진행. 승인.」). Treaty rates are not applied. A rate that was not on
// the page we read is null and not computed. Sources:
//  KR  소득세법 제156조 제1항 (law.go.kr, 시행 2026. 7. 1.): 이자 20%(국가·지방자치단체·내국법인 채권 이자 14%), 배당 20%,
//      선박등임대·사업소득 2%, 인적용역 20%, 사용료 20%. 다음 달 10일까지 납부. 지방소득세는 넣지 않음.
//  UK  HMRC SAIM9070 (ITA 2007 s874: yearly interest to a person whose usual place of abode is outside the UK, at the savings
//      rate), CT61 page (royalties and interest, basic rate "currently 20%"), Non-Resident Landlord Scheme (basic rate 20% of net
//      rent; tenants only when rent is over £100 a week).
//  CN  企业所得税法实施条例 第91条 (non-resident enterprise, 10%) and 第103条 (gross amount), 江苏税务 page: building rent on the
//      full rent. Enterprises only; individuals are not computed.
//  SG  IRAS Types of payment and WHT rates: interest 15%, royalties 10%, rent of movable property 15%, technical and management
//      fees at the corporate rate (17%), director 24%; final tax on gross when operations are outside Singapore.
//  CA  CRA NR4 guide (T4061, modified 2026-09-22): Part XIII 25% on interest, dividends, rents, royalties, management fees,
//      pensions; remit by the 15th of the next month.
//  AU  ATO withholding rate (updated 11 June 2025): interest 10%, unfranked dividends and royalties 30%.
export const WHT2_AS_OF = "2026-12-23";
                                                                  
                                                                                                         
                                                                
                                                                                      

const KR = "소득세법 제156조 제1항";
const UKI = "HMRC SAIM9070 (ITA 2007 s874), CT61";
const UKR = "HMRC Non-Resident Landlord Scheme";
const CN = "企业所得税法实施条例 第91条·第103条";
const SG = "IRAS Types of Payment and WHT Rates";
const CA = "CRA T4061 NR4 guide (Part XIII)";
const AU = "ATO Withholding rate (investment income to foreign residents)";

export const WHT2_RULES                                              = {
  KR: {
    interest: { rate: 20, note: "이자 20%. 국가·지방자치단체·내국법인이 발행한 채권 이자는 14%예요.", cite: KR },
    dividend: { rate: 20, note: "배당 20%.", cite: KR },
    royalty: { rate: 20, note: "사용료 20%.", cite: KR },
    services: { rate: 20, note: "국내원천 인적용역소득 20% (국외 제공 용역이 조세조약상 국내 소득이면 3%).", cite: KR },
    salary: { rate: null, note: "근로소득은 제156조 제1항 목록에 없어 계산하지 않아요.", cite: KR },
    director: { rate: null, note: "임원 보수는 따로 적혀 있지 않아 계산하지 않아요.", cite: KR },
    rent: { rate: null, note: "부동산 임대소득은 제156조 제1항 목록에 없어요. 선박·항공기 등 임대는 2%예요.", cite: KR },
  },
  UK: {
    interest: { rate: 20, note: "Yearly interest paid to someone whose usual home is outside the UK: deduct at the savings rate (20% basic rate now). Short interest is not covered.", cite: UKI },
    dividend: { rate: null, note: "Dividends are not on the withholding pages read.", cite: UKI },
    royalty: { rate: 20, note: "Royalties: income tax deducted at the basic rate, currently 20%, reported on the CT61 by companies.", cite: UKI },
    services: { rate: null, note: "Not on the pages read.", cite: UKI },
    salary: { rate: null, note: "Wages go through PAYE; not computed.", cite: UKI },
    director: { rate: null, note: "Not on the pages read.", cite: UKI },
    rent: { rate: 20, note: "Non-Resident Landlord Scheme: basic rate 20% of the net rent. Tenants deduct only when rent is over £100 a week; letting agents always.", cite: UKR },
  },
  CN: {
    interest: { rate: 10, note: "非居民企业（在中国境内未设机构、场所）：利息按收入全额 10% 扣缴企业所得税。", cite: CN },
    dividend: { rate: 10, note: "股息、红利 10%。", cite: CN },
    royalty: { rate: 10, note: "特许权使用费 10%。", cite: CN },
    services: { rate: null, note: "劳务所得不按源泉扣缴 10% 计算（核定征收等另行规定），此处不计算。", cite: CN },
    salary: { rate: null, note: "个人工资薪金适用个人所得税，此处只算企业。", cite: CN },
    director: { rate: null, note: "此处不计算。", cite: CN },
    rent: { rate: 10, note: "租金按租金收入全额 10%（承租人代扣）。", cite: `${CN}; 江苏省税务局` },
  },
  SG: {
    interest: { rate: 15, note: "Interest, commission or fees connected with a loan: 15% of the gross payment (final tax).", cite: SG },
    dividend: { rate: null, note: "Dividends are not on the IRAS WHT rate list read.", cite: SG },
    royalty: { rate: 10, note: "Royalties for the use of movable property or knowledge: 10% (24% for an author, composer or choreographer, not applied here).", cite: SG },
    services: { rate: 17, note: "Technical assistance, service and management fees: the prevailing corporate tax rate (17%). A non-resident company may file accounts to be taxed on net income.", cite: SG },
    salary: { rate: null, note: "Not on the list read.", cite: SG },
    director: { rate: 24, note: "Non-resident director fees: 24%.", cite: SG },
    rent: { rate: 15, note: "Rent for movable property only: 15%. Rent of land and buildings is not on the list.", cite: SG },
  },
  CA: {
    interest: { rate: 25, note: "Part XIII 25%. Much interest paid at arm's length is exempt; the exemptions were not read and are not applied.", cite: CA },
    dividend: { rate: 25, note: "Part XIII 25%.", cite: CA },
    royalty: { rate: 25, note: "Part XIII 25%.", cite: CA },
    services: { rate: 25, note: "Management fees fall under Part XIII at 25%. Other service fees were not read.", cite: CA },
    salary: { rate: null, note: "Employment income goes through regular payroll; not computed.", cite: CA },
    director: { rate: null, note: "Not computed.", cite: CA },
    rent: { rate: 25, note: "Rents: 25% of the gross rent (an election to be taxed on net rent exists; not applied).", cite: CA },
  },
  AU: {
    interest: { rate: 10, note: "Interest paid to a foreign resident: 10%.", cite: AU },
    dividend: { rate: 30, note: "Unfranked dividends: 30%. Franked dividends were not on the page read.", cite: AU },
    royalty: { rate: 30, note: "Royalties: 30%.", cite: AU },
    services: { rate: null, note: "Not on the page read.", cite: AU },
    salary: { rate: null, note: "Wages go through PAYG withholding; not computed.", cite: AU },
    director: { rate: null, note: "Not on the page read.", cite: AU },
    rent: { rate: null, note: "Not on the page read.", cite: AU },
  },
};

const CCY                              = { KR: "KRW", UK: "GBP", CN: "CNY", SG: "SGD", CA: "CAD", AU: "AUD" };
const r2 = (n        ) => Math.round(n * 100) / 100;

export function withholding2(x                                                                                                                                               ) {
  const amount = Math.max(0, Number(x.amount) || 0);
  const base = WHT2_RULES[x.country][x.type];
  let rate = base.rate;
  const items             = [{ tone: rate == null ? "warn" : "info", text: base.note, cite: base.cite }];
  if (x.country === "KR" && x.type === "interest" && x.krGovBond) rate = 14;
  if (x.country === "UK" && x.type === "rent" && x.ukWeeklyRent != null && x.ukWeeklyRent <= 100) {
    items.push({ tone: "good", text: "A tenant paying £100 a week or less does not have to deduct (a letting agent still does).", cite: UKR });
  }
  if (x.country === "CN" && x.enterprise === false) {
    rate = null;
    items.push({ tone: "warn", text: "收款方是个人：个人所得税另行计算，此处不计算。", cite: CN });
  }
  const tax = rate == null ? null : r2((amount * rate) / 100);
  items.push({ tone: "warn", text: x.country === "KR" ? "조세조약 제한세율과 지방소득세(소득세의 10%)는 넣지 않았어요." : "Treaty rates are not applied. A treaty can lower the rate if the payee gives the right forms.", cite: "Not modelled" });
  return { asOf: WHT2_AS_OF, country: x.country, currency: CCY[x.country], type: x.type, rate, amount, tax, net: tax == null ? null : r2(amount - tax), items };
}
