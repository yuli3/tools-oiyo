// 한국 법정 요율·금액표 (2026-12-14, CHOSEUN "방향 전환: 원본 값 장부").
// WHY: 범용 AI가 자주 틀리는 것은 "올해 값이 얼마이고 근거 원문이 어디냐"예요. 값마다 근거 법령·고시와 원문 주소,
// 확인한 날을 붙여 사람과 AI가 인용할 수 있게 해요. 값은 여기 새로 적지 않고 계산에 쓰는 정본(kr-rates-2026/2027.mjs,
// kr-min-wage.ts)에서 가져와요. 그래서 계산기와 장부가 어긋날 수 없어요.
// 규칙: 원문을 읽은 값만 넣어요. status "announced"는 위원회·부처 발표만 읽었고 시행령·고시 원문은 아직 못 읽은 값이에요.
import { KR_RATES_2026, RATES_VERIFIED_ON } from "../lib/kr-rates-2026.mjs";
import { KR_RATES_2027 } from "../lib/kr-rates-2027.mjs";
import { KR_MIN_WAGE } from "../lib/kr-min-wage.ts";
import { VAT_RATES, VAT_RATES_AS_OF } from "../lib/kr-vat-2026.ts";
import { VAT_CREDIT_AS_OF, cardSalesCredit, deemedRate } from "../lib/kr-vat-credits-2026.ts";

export type LedgerStatus = "in-force" | "enacted" | "announced";
export type LedgerEntry = {
  id: string;
  group: "wage" | "pension" | "health" | "employment" | "leave" | "tax" | "vat";
  label: string;
  /** 화면과 JSON에 그대로 쓰는 값. */
  value: string;
  /** 기계가 읽는 숫자(원 또는 비율). */
  number: number;
  unit: "KRW" | "KRW/hour" | "KRW/day" | "KRW/month" | "ratio";
  /** 적용 시작일. note가 있으면 "이 날 기준으로 확인"이라는 뜻이에요. */
  from: string;
  /** 시작일을 원문에서 확인하지 못했을 때의 안내. */
  note?: string;
  to?: string;
  status: LedgerStatus;
  /** 근거 법령·고시·발표 이름. */
  basis: string;
  url: string;
  /** 근거를 확인한 날. */
  checked: string;
  tools: { href: string; label: string }[];
};

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const pct = (r: number, digits = 2) => `${(r * 100).toFixed(digits).replace(/\.?0+$/, "")}%`;
const R = KR_RATES_2026;
const E = KR_RATES_2027.insuranceEvidence;
const b26 = R.pension.bounds[1];
const T = R.incomeTax;
const G = R.inheritanceGift;
const eok = (n: number) => (n % 50_000_000 === 0 && n >= 100_000_000 ? `${n / 100_000_000}억 원` : `${(n / 10_000).toLocaleString("ko-KR")}만 원`);
/** [상한, 세율] 표를 "1,400만 원 이하 6% · … · 초과 45%" 한 줄로. */
const ladder = (rows: readonly (readonly number[])[]) => rows.map((r, i) => (Number.isFinite(r[0]) ? `${eok(r[0])} 이하 ${pct(r[1])}` : `${eok(rows[i - 1][0])} 초과 ${pct(r[1])}`)).join(" · ");
const C = R.cardDeduction;
// 부가세 공제 값은 계산 함수 안에 있어서, 함수를 불러 값을 읽어요(따로 적으면 어긋날 수 있어요).
const cardSales = cardSalesCredit({ cardSales: 1_000_000, priorYearSupply: 0 });
const deemed = deemedRate("restaurant-individual", 100_000_000);
const N26 = "2026년에 적용되는 값으로 확인했어요. 처음 시행된 날은 확인하지 않아 적지 않았어요.";
const law = (name: string, article: string) => `https://www.law.go.kr/법령/${name}/${article}`;

export const KR_LEDGER_AS_OF = "2026-12-29";
// 2027년 신용카드 매출세액공제·의제매입 특례는 국회 통과 기사만 봤고 공포 조문을 못 읽어서 넣지 않았어요(annual-values.ts).

export const KR_LEDGER: LedgerEntry[] = [
  { id: "min-wage-2026", group: "wage", label: "최저임금 (시간급)", value: won(KR_MIN_WAGE[2026]), number: KR_MIN_WAGE[2026], unit: "KRW/hour", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "고용노동부고시 제2025-47호 「2026년 적용 최저임금 고시」", url: "https://www.law.go.kr/admRulLsInfoP.do?admRulSeq=2100000262710", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/weekly-holiday-pay-calculator/", label: "주휴수당 계산기" }, { href: "/ko/probation-minimum-wage-checker/", label: "수습 최저임금 점검" }] },
  { id: "min-wage-2027", group: "wage", label: "최저임금 (시간급)", value: won(KR_MIN_WAGE[2027]), number: KR_MIN_WAGE[2027], unit: "KRW/hour", from: "2027-01-01", to: "2027-12-31", status: "enacted", basis: "최저임금위원회 결정 현황(2027년 적용)", url: KR_RATES_2027.minimumWage.sourceUrl, checked: KR_RATES_2027.checkedAt, tools: [{ href: "/ko/weekly-holiday-pay-calculator/", label: "주휴수당 계산기" }] },
  { id: "pension-rate-2026", group: "pension", label: "국민연금 보험료율 (사업장가입자 합계)", value: `${pct(R.pension.total)} (근로자 ${pct(R.pension.employee)})`, number: R.pension.total, unit: "ratio", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "국민연금법 제88조", url: "https://www.law.go.kr/법령/국민연금법/제88조", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/national-pension-estimate-calculator/", label: "국민연금 예상액" }] },
  { id: "pension-rate-2027", group: "pension", label: "국민연금 보험료율 (사업장가입자 합계)", value: `${pct(E.nationalPension.total)} (근로자 ${pct(E.nationalPension.employee)})`, number: E.nationalPension.total, unit: "ratio", from: "2027-01-01", to: "2027-12-31", status: "enacted", basis: "국민연금법 부칙(법률 제20903호, 2025-04-02) 제4조: 2027년 근로자·사용자 각 1만분의 500", url: E.nationalPension.sourceUrl, checked: E.nationalPension.checkedAt, tools: [] },
  { id: "pension-bounds-2026-07", group: "pension", label: "국민연금 기준소득월액 하한·상한", value: `${won(b26.floor)} · ${won(b26.cap)}`, number: b26.cap, unit: "KRW/month", from: "2026-07-01", to: "2027-06-30", status: "in-force", basis: "보건복지부고시 제2026-31호", url: "https://www.law.go.kr/conAdmrulByLsPop.do?lsiSeq=237155", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/join-leave-month-insurance-calculator/", label: "입·퇴사월 4대보험료" }] },
  { id: "health-rate-2026", group: "health", label: "건강보험료율 (직장가입자 합계)", value: `${pct(R.health.total)} (근로자 ${pct(R.health.employee, 3)})`, number: R.health.total, unit: "ratio", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "국민건강보험법 시행령 제44조 제1항", url: "https://www.law.go.kr/법령/국민건강보험법시행령/제44조", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/health-insurance-calculator/", label: "건강보험료 계산기" }] },
  { id: "health-rate-2027", group: "health", label: "건강보험료율 (직장가입자 합계)", value: `${pct(E.healthInsurance.total)} (동결)`, number: E.healthInsurance.total, unit: "ratio", from: "2027-01-01", to: "2027-12-31", status: "enacted", basis: "국민건강보험법 시행령 제44조 제1항(1만분의 719, 2027년에도 개정 없이 적용)", url: E.healthInsurance.sourceUrl, checked: E.healthInsurance.checkedAt, tools: [] },
  { id: "ltc-rate-2027", group: "health", label: "장기요양보험료율 (소득 대비)", value: pct(E.longTermCare.incomeRatio, 4), number: E.longTermCare.incomeRatio, unit: "ratio", from: "2027-01-01", to: "2027-12-31", status: "enacted", basis: "노인장기요양보험법 시행령 제4조(대통령령 제37003호, 2026-12-29 공포): 100만분의 9,994", url: E.longTermCare.sourceUrl, checked: E.longTermCare.checkedAt, tools: [] },
  { id: "health-cap-2026", group: "health", label: "직장가입자 건강보험료 월 상한 (합계)", value: won(R.health.employeeMonthlyCap), number: R.health.employeeMonthlyCap, unit: "KRW/month", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "보건복지부고시 제2025-222호 「월별 건강보험료액의 상한과 하한에 관한 고시」", url: "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000270472", checked: RATES_VERIFIED_ON, tools: [] },
  { id: "health-floor-2026", group: "health", label: "건강보험료 월 하한", value: won(R.health.monthlyFloor), number: R.health.monthlyFloor, unit: "KRW/month", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "보건복지부고시 제2025-222호", url: "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000270472", checked: RATES_VERIFIED_ON, tools: [] },
  { id: "employment-rate-2026", group: "employment", label: "고용보험 실업급여 보험료율 (합계)", value: `${pct(R.employment.total)} (근로자 ${pct(R.employment.employee)})`, number: R.employment.total, unit: "ratio", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "고용보험 및 산업재해보상보험의 보험료징수 등에 관한 법률 시행령 제12조", url: "https://www.law.go.kr/법령/고용보험및산업재해보상보험의보험료징수등에관한법률시행령/제12조", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/join-leave-month-insurance-calculator/", label: "입·퇴사월 4대보험료" }] },
  { id: "employment-rate-2027", group: "employment", label: "고용보험 실업급여 보험료율 (합계)", value: `${pct(E.employmentInsurance.unemploymentAccountTotal)} (근로자 ${pct(E.employmentInsurance.employee)})`, number: E.employmentInsurance.unemploymentAccountTotal, unit: "ratio", from: "2027-01-01", status: "announced", note: "2026-12-29 기준 시행령 제12조는 아직 1천분의 18이에요. 2.0%로 고치는 개정령은 공포되지 않았어요.", basis: "고용보험위원회 심의(2026-09-01, 고용노동부 발표)", url: E.employmentInsurance.sourceUrl, checked: E.employmentInsurance.decreeCheckedAt, tools: [] },
  { id: "unemployment-cap-2026", group: "employment", label: "구직급여 1일 상한", value: won(R.unemployment.dailyCap), number: R.unemployment.dailyCap, unit: "KRW/day", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "고용노동부 1350 상담 안내(2026-01-01 이후 이직자 구직급여 상한)", url: "https://1350.moel.go.kr/rtmview.do?id=1000324861", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/unemployment-benefits-calculator/", label: "실업급여 계산기" }] },
  { id: "unemployment-floor-2026", group: "employment", label: "구직급여 1일 하한 (1일 8시간)", value: won(R.unemployment.dailyFloor8h), number: R.unemployment.dailyFloor8h, unit: "KRW/day", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "고용보험법 제46조(최저임금의 80% × 소정근로시간)", url: "https://www.law.go.kr/법령/고용보험법/제46조", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/unemployment-benefits-calculator/", label: "실업급여 계산기" }] },
  { id: "parental-leave-cap-2026", group: "leave", label: "육아휴직급여 월 상한 (1~3개월)", value: won(R.parentalLeave.general[0].cap), number: R.parentalLeave.general[0].cap, unit: "KRW/month", from: "2025-01-01", status: "in-force", basis: "고용보험법 시행령 제95조", url: "https://www.law.go.kr/법령/고용보험법시행령/제95조", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/parental-leave-calculator/", label: "육아휴직급여 계산기" }] },
  { id: "income-tax-brackets", group: "tax", label: "종합소득세 기본세율 (과세표준 8단계)", value: ladder(T.brackets), number: T.brackets[T.brackets.length - 1][1], unit: "ratio", from: "2023-01-01", status: "in-force", basis: "소득세법 제55조 제1항", url: law("소득세법", "제55조"), checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/year-end-settlement-preview-2026/", label: "연말정산 미리보기" }] },
  { id: "income-tax-basic-deduction", group: "tax", label: "기본공제 (1명당, 연)", value: won(T.personalDeductionPerPerson), number: T.personalDeductionPerPerson, unit: "KRW", from: "2026-01-01", note: "2026년에 적용되는 값으로 확인했어요. 처음 시행된 날은 확인하지 않아 적지 않았어요.", status: "in-force", basis: "소득세법 제50조", url: law("소득세법", "제50조"), checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/year-end-settlement-preview-2026/", label: "연말정산 미리보기" }] },
  { id: "income-tax-standard-credit", group: "tax", label: "근로자 표준세액공제 (연)", value: won(T.standardTaxCredit), number: T.standardTaxCredit, unit: "KRW", from: "2026-01-01", note: "2026년에 적용되는 값으로 확인했어요. 처음 시행된 날은 확인하지 않아 적지 않았어요.", status: "in-force", basis: "소득세법 제59조의4 제9항", url: law("소득세법", "제59조의4"), checked: RATES_VERIFIED_ON, tools: [] },
  { id: "local-income-tax-rate", group: "tax", label: "개인지방소득세 (소득세 대비)", value: pct(T.localIncomeTaxRate), number: T.localIncomeTaxRate, unit: "ratio", from: "2026-01-01", note: "2026년에 적용되는 값으로 확인했어요. 처음 시행된 날은 확인하지 않아 적지 않았어요.", status: "in-force", basis: "지방세법 제103조의3", url: law("지방세법", "제103조의3"), checked: RATES_VERIFIED_ON, tools: [] },
  { id: "inheritance-gift-brackets", group: "tax", label: "상속세·증여세 세율 (과세표준 5단계)", value: ladder(G.brackets), number: G.brackets[G.brackets.length - 1][1], unit: "ratio", from: "2026-01-01", note: "2026년에 적용되는 값으로 확인했어요. 처음 시행된 날은 확인하지 않아 적지 않았어요.", status: "in-force", basis: "상속세 및 증여세법 제26조", url: law("상속세및증여세법", "제26조"), checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/inheritance-tax-calculator/", label: "상속세 계산기" }, { href: "/ko/gift-tax-calculator/", label: "증여세 계산기" }] },
  { id: "gift-deduction-adult-child", group: "tax", label: "증여재산공제: 성년 자녀가 부모에게 받을 때 (10년 합산)", value: won(G.giftDeductions.child_adult), number: G.giftDeductions.child_adult, unit: "KRW", from: "2026-01-01", note: "2026년에 적용되는 값으로 확인했어요. 처음 시행된 날은 확인하지 않아 적지 않았어요.", status: "in-force", basis: "상속세 및 증여세법 제53조", url: law("상속세및증여세법", "제53조"), checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/inheritance-tax-calculator/", label: "상속세 계산기" }, { href: "/ko/gift-tax-calculator/", label: "증여세 계산기" }] },
  { id: "gift-deduction-spouse", group: "tax", label: "증여재산공제: 배우자에게 받을 때 (10년 합산)", value: won(G.giftDeductions.spouse), number: G.giftDeductions.spouse, unit: "KRW", from: "2026-01-01", note: "2026년에 적용되는 값으로 확인했어요. 처음 시행된 날은 확인하지 않아 적지 않았어요.", status: "in-force", basis: "상속세 및 증여세법 제53조", url: law("상속세및증여세법", "제53조"), checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/inheritance-tax-calculator/", label: "상속세 계산기" }, { href: "/ko/gift-tax-calculator/", label: "증여세 계산기" }] },
  { id: "gift-deduction-marriage-birth", group: "tax", label: "혼인·출산 증여재산공제 (합쳐서 평생)", value: won(G.marriageBirthDeduction), number: G.marriageBirthDeduction, unit: "KRW", from: "2026-01-01", note: "2026년에 적용되는 값으로 확인했어요. 처음 시행된 날은 확인하지 않아 적지 않았어요.", status: "in-force", basis: "상속세 및 증여세법 제53조의2", url: law("상속세및증여세법", "제53조의2"), checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/inheritance-tax-calculator/", label: "상속세 계산기" }, { href: "/ko/gift-tax-calculator/", label: "증여세 계산기" }] },
  { id: "inheritance-lump-sum", group: "tax", label: "상속세 일괄공제", value: won(G.inheritanceLumpSum), number: G.inheritanceLumpSum, unit: "KRW", from: "2026-01-01", note: "2026년에 적용되는 값으로 확인했어요. 처음 시행된 날은 확인하지 않아 적지 않았어요.", status: "in-force", basis: "상속세 및 증여세법 제21조", url: law("상속세및증여세법", "제21조"), checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/inheritance-tax-calculator/", label: "상속세 계산기" }, { href: "/ko/gift-tax-calculator/", label: "증여세 계산기" }] },
  { id: "inheritance-filing-credit", group: "tax", label: "상속세·증여세 신고세액공제", value: pct(G.filingCredit), number: G.filingCredit, unit: "ratio", from: "2026-01-01", note: "2026년에 적용되는 값으로 확인했어요. 처음 시행된 날은 확인하지 않아 적지 않았어요.", status: "in-force", basis: "상속세 및 증여세법 제69조", url: law("상속세및증여세법", "제69조"), checked: RATES_VERIFIED_ON, tools: [] },
  { id: "card-deduction-threshold", group: "tax", label: "신용카드 등 소득공제: 공제가 시작되는 사용액 (총급여 대비)", value: pct(C.thresholdRatio), number: C.thresholdRatio, unit: "ratio", from: "2026-01-01", note: N26, status: "in-force", basis: "조세특례제한법 제126조의2", url: "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1032251007", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/card-income-deduction-calculator/", label: "카드 소득공제 계산기" }] },
  { id: "card-deduction-rates", group: "tax", label: "신용카드 등 소득공제율", value: `신용카드 ${pct(C.rates.credit)} · 체크카드·현금영수증 ${pct(C.rates.debitCash)} · 전통시장·대중교통 ${pct(C.rates.market)}`, number: C.rates.credit, unit: "ratio", from: "2026-01-01", note: N26, status: "in-force", basis: "조세특례제한법 제126조의2", url: "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1032251007", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/card-income-deduction-calculator/", label: "카드 소득공제 계산기" }] },
  { id: "card-deduction-base-limit", group: "tax", label: "신용카드 등 소득공제 기본한도 (총급여 7천만 원 이하, 자녀 0·1·2명 이상)", value: C.baseLimitUpToTier.map(won).join(" · "), number: C.baseLimitUpToTier[0], unit: "KRW", from: "2026-01-01", to: "2028-12-31", status: "in-force", basis: "조세특례제한법 제126조의2 (2025-12-23 개정, 2026-01-01 이후 지출분)", url: "https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1032251007", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/card-income-deduction-calculator/", label: "카드 소득공제 계산기" }] },
  { id: "vat-rate", group: "vat", label: "부가가치세 세율 (일반과세자)", value: pct(VAT_RATES.vat), number: VAT_RATES.vat, unit: "ratio", from: "2026-01-01", note: N26, status: "in-force", basis: "부가가치세법 제30조 (「부가가치세의 세율은 10퍼센트로 한다.」, 법률 제21065호 기준 원문)", url: law("부가가치세법", "제30조"), checked: "2026-12-16", tools: [{ href: "/ko/vat-calculator/", label: "부가세 계산기" }, { href: "/ko/general-vs-simplified-vat-calculator/", label: "일반·간이과세 비교" }] },
  { id: "vat-late-payment-per-day", group: "vat", label: "납부지연가산세 (1일)", value: "10만분의 22", number: VAT_RATES.latePaymentPerDay, unit: "ratio", from: "2026-01-01", note: N26, status: "in-force", basis: "국세기본법 제47조의4", url: law("국세기본법", "제47조의4"), checked: VAT_RATES_AS_OF, tools: [{ href: "/ko/vat-penalty-calculator/", label: "부가세 가산세 계산기" }] },
  { id: "vat-no-filing-penalty", group: "vat", label: "무신고가산세 (일반)", value: pct(VAT_RATES.noFiling), number: VAT_RATES.noFiling, unit: "ratio", from: "2026-01-01", note: N26, status: "in-force", basis: "국세기본법 제47조의2", url: law("국세기본법", "제47조의2"), checked: VAT_RATES_AS_OF, tools: [{ href: "/ko/vat-penalty-calculator/", label: "부가세 가산세 계산기" }] },
  { id: "vat-deemed-rent-interest", group: "vat", label: "간주임대료 정기예금이자율 (연)", value: pct(VAT_RATES.deemedRentInterest), number: VAT_RATES.deemedRentInterest, unit: "ratio", from: "2026-01-01", note: N26, status: "in-force", basis: "부가가치세법 시행규칙 제47조", url: law("부가가치세법시행규칙", "제47조"), checked: VAT_RATES_AS_OF, tools: [{ href: "/ko/deemed-rent-vat-calculator/", label: "간주임대료 계산기" }] },
  { id: "vat-card-sales-credit", group: "vat", label: "신용카드매출전표 등 발행세액공제 (개인사업자, 직전 연도 공급가액 10억 원 이하)", value: `발행금액의 ${pct(cardSales.rate)}, 연 ${won(cardSales.remainingCap)} 한도`, number: cardSales.rate, unit: "ratio", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "부가가치세법 제46조", url: law("부가가치세법", "제46조"), checked: VAT_CREDIT_AS_OF, tools: [{ href: "/ko/vat-credit-calculator/", label: "부가세 공제 계산기" }] },
  { id: "vat-deemed-input-restaurant", group: "vat", label: "의제매입세액 공제율 (개인 음식점, 반기 과세표준 2억 원 이하)", value: `${deemed[0]}/${deemed[1]}`, number: deemed[0] / deemed[1], unit: "ratio", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "부가가치세법 제42조·시행령 제84조", url: law("부가가치세법", "제42조"), checked: VAT_CREDIT_AS_OF, tools: [{ href: "/ko/vat-credit-calculator/", label: "부가세 공제 계산기" }] },
];

export const LEDGER_GROUPS: Record<LedgerEntry["group"], string> = { wage: "임금", pension: "국민연금", health: "건강보험·장기요양", employment: "고용보험·실업급여", leave: "육아휴직", tax: "소득세·상속세·증여세", vat: "부가가치세·가산세" };
export const LEDGER_STATUS: Record<LedgerStatus, string> = { "in-force": "시행 중", enacted: "확정 (시행 전)", announced: "발표 (시행령·고시 원문 확인 전)" };

/** 오늘 날짜 기준으로 상태를 다시 읽어요: 확정 값은 시행일이 지나면 "시행 중", 끝난 값은 "지난 값". */
export function ledgerState(e: LedgerEntry, today: string): "past" | "current" | "upcoming" {
  if (e.to && today > e.to) return "past";
  return today >= e.from ? "current" : "upcoming";
}

export function ledgerJson() {
  return {
    name: "OIYO 한국 법정 요율·금액표",
    url: "https://tools.oiyo.net/ko/kr-values-ledger/",
    asOf: KR_LEDGER_AS_OF,
    note: "원문을 읽은 값만 실어요. status가 announced인 값은 발표만 확인했고 시행령·고시 원문은 확인 전이에요.",
    license: "CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
    repository: "https://github.com/yuli3/korea-public-values",
    values: KR_LEDGER.map(({ tools, ...e }) => ({ ...e, cite: `https://tools.oiyo.net/ko/kr-values-ledger/#${e.id}`, tools: tools.map((t) => `https://tools.oiyo.net${t.href}`) })),
  };
}
