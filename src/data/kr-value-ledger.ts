// 한국 기준값 원본 장부 (2026-12-14, CHOSEUN "방향 전환: 원본 값 장부").
// WHY: 범용 AI가 자주 틀리는 것은 "올해 값이 얼마이고 근거 원문이 어디냐"예요. 값마다 근거 법령·고시와 원문 주소,
// 확인한 날을 붙여 사람과 AI가 인용할 수 있게 해요. 값은 여기 새로 적지 않고 계산에 쓰는 정본(kr-rates-2026/2027.mjs,
// kr-min-wage.ts)에서 가져와요. 그래서 계산기와 장부가 어긋날 수 없어요.
// 규칙: 원문을 읽은 값만 넣어요. status "announced"는 위원회·부처 발표만 읽었고 시행령·고시 원문은 아직 못 읽은 값이에요.
import { KR_RATES_2026, RATES_VERIFIED_ON } from "../lib/kr-rates-2026.mjs";
import { KR_RATES_2027 } from "../lib/kr-rates-2027.mjs";
import { KR_MIN_WAGE } from "../lib/kr-min-wage.ts";

export type LedgerStatus = "in-force" | "enacted" | "announced";
export type LedgerEntry = {
  id: string;
  group: "wage" | "pension" | "health" | "employment" | "leave";
  label: string;
  /** 화면과 JSON에 그대로 쓰는 값. */
  value: string;
  /** 기계가 읽는 숫자(원 또는 비율). */
  number: number;
  unit: "KRW" | "KRW/hour" | "KRW/day" | "KRW/month" | "ratio";
  from: string;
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

export const KR_LEDGER_AS_OF = "2026-12-14";

export const KR_LEDGER: LedgerEntry[] = [
  { id: "min-wage-2026", group: "wage", label: "최저임금 (시간급)", value: won(KR_MIN_WAGE[2026]), number: KR_MIN_WAGE[2026], unit: "KRW/hour", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "고용노동부고시 제2025-47호 「2026년 적용 최저임금 고시」", url: "https://www.law.go.kr/admRulLsInfoP.do?admRulSeq=2100000262710", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/weekly-holiday-pay-calculator/", label: "주휴수당 계산기" }, { href: "/ko/probation-minimum-wage-checker/", label: "수습 최저임금 점검" }] },
  { id: "min-wage-2027", group: "wage", label: "최저임금 (시간급)", value: won(KR_MIN_WAGE[2027]), number: KR_MIN_WAGE[2027], unit: "KRW/hour", from: "2027-01-01", to: "2027-12-31", status: "enacted", basis: "최저임금위원회 결정 현황(2027년 적용)", url: KR_RATES_2027.minimumWage.sourceUrl, checked: KR_RATES_2027.checkedAt, tools: [{ href: "/ko/weekly-holiday-pay-calculator/", label: "주휴수당 계산기" }] },
  { id: "pension-rate-2026", group: "pension", label: "국민연금 보험료율 (사업장가입자 합계)", value: `${pct(R.pension.total)} (근로자 ${pct(R.pension.employee)})`, number: R.pension.total, unit: "ratio", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "국민연금법 제88조", url: "https://www.law.go.kr/법령/국민연금법/제88조", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/national-pension-estimate-calculator/", label: "국민연금 예상액" }] },
  { id: "pension-rate-2027", group: "pension", label: "국민연금 보험료율 (사업장가입자 합계)", value: `${pct(E.nationalPension.total)} (근로자 ${pct(E.nationalPension.employee)})`, number: E.nationalPension.total, unit: "ratio", from: "2027-01-01", to: "2027-12-31", status: "announced", basis: "국민연금공단 보험료율 안내(국민연금법 제88조 단계 인상)", url: E.nationalPension.sourceUrl, checked: E.checkedAt, tools: [] },
  { id: "pension-bounds-2026-07", group: "pension", label: "국민연금 기준소득월액 하한·상한", value: `${won(b26.floor)} · ${won(b26.cap)}`, number: b26.cap, unit: "KRW/month", from: "2026-07-01", to: "2027-06-30", status: "in-force", basis: "보건복지부고시 제2026-31호", url: "https://www.law.go.kr/conAdmrulByLsPop.do?lsiSeq=237155", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/join-leave-month-insurance-calculator/", label: "입·퇴사월 4대보험료" }] },
  { id: "health-rate-2026", group: "health", label: "건강보험료율 (직장가입자 합계)", value: `${pct(R.health.total)} (근로자 ${pct(R.health.employee, 3)})`, number: R.health.total, unit: "ratio", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "국민건강보험법 시행령 제44조 제1항", url: "https://www.law.go.kr/법령/국민건강보험법시행령/제44조", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/health-insurance-calculator/", label: "건강보험료 계산기" }] },
  { id: "health-rate-2027", group: "health", label: "건강보험료율 (직장가입자 합계)", value: `${pct(E.healthInsurance.total)} (동결)`, number: E.healthInsurance.total, unit: "ratio", from: "2027-01-01", to: "2027-12-31", status: "announced", basis: "건강보험정책심의위원회 결정(2026-09-08, 보건복지부 발표)", url: E.healthInsurance.sourceUrl, checked: E.checkedAt, tools: [] },
  { id: "ltc-rate-2027", group: "health", label: "장기요양보험료율 (소득 대비)", value: pct(E.longTermCare.incomeRatio, 4), number: E.longTermCare.incomeRatio, unit: "ratio", from: "2027-01-01", to: "2027-12-31", status: "announced", basis: "장기요양위원회 결정(2026-10-30, 보건복지부 보도자료)", url: E.longTermCare.sourceUrl, checked: E.checkedAt, tools: [] },
  { id: "health-cap-2026", group: "health", label: "직장가입자 건강보험료 월 상한 (합계)", value: won(R.health.employeeMonthlyCap), number: R.health.employeeMonthlyCap, unit: "KRW/month", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "보건복지부고시 제2025-222호 「월별 건강보험료액의 상한과 하한에 관한 고시」", url: "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000270472", checked: RATES_VERIFIED_ON, tools: [] },
  { id: "health-floor-2026", group: "health", label: "건강보험료 월 하한", value: won(R.health.monthlyFloor), number: R.health.monthlyFloor, unit: "KRW/month", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "보건복지부고시 제2025-222호", url: "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000270472", checked: RATES_VERIFIED_ON, tools: [] },
  { id: "employment-rate-2026", group: "employment", label: "고용보험 실업급여 보험료율 (합계)", value: `${pct(R.employment.total)} (근로자 ${pct(R.employment.employee)})`, number: R.employment.total, unit: "ratio", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "고용보험 및 산업재해보상보험의 보험료징수 등에 관한 법률 시행령 제12조", url: "https://www.law.go.kr/법령/고용보험및산업재해보상보험의보험료징수등에관한법률시행령/제12조", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/join-leave-month-insurance-calculator/", label: "입·퇴사월 4대보험료" }] },
  { id: "employment-rate-2027", group: "employment", label: "고용보험 실업급여 보험료율 (합계)", value: `${pct(E.employmentInsurance.unemploymentAccountTotal)} (근로자 ${pct(E.employmentInsurance.employee)})`, number: E.employmentInsurance.unemploymentAccountTotal, unit: "ratio", from: "2027-01-01", status: "announced", basis: "고용보험위원회 심의(2026-09-01, 고용노동부 발표)", url: E.employmentInsurance.sourceUrl, checked: E.checkedAt, tools: [] },
  { id: "unemployment-cap-2026", group: "employment", label: "구직급여 1일 상한", value: won(R.unemployment.dailyCap), number: R.unemployment.dailyCap, unit: "KRW/day", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "고용노동부 1350 상담 안내(2026-01-01 이후 이직자 구직급여 상한)", url: "https://1350.moel.go.kr/rtmview.do?id=1000324861", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/unemployment-benefits-calculator/", label: "실업급여 계산기" }] },
  { id: "unemployment-floor-2026", group: "employment", label: "구직급여 1일 하한 (1일 8시간)", value: won(R.unemployment.dailyFloor8h), number: R.unemployment.dailyFloor8h, unit: "KRW/day", from: "2026-01-01", to: "2026-12-31", status: "in-force", basis: "고용보험법 제46조(최저임금의 80% × 소정근로시간)", url: "https://www.law.go.kr/법령/고용보험법/제46조", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/unemployment-benefits-calculator/", label: "실업급여 계산기" }] },
  { id: "parental-leave-cap-2026", group: "leave", label: "육아휴직급여 월 상한 (1~3개월)", value: won(R.parentalLeave.general[0].cap), number: R.parentalLeave.general[0].cap, unit: "KRW/month", from: "2025-01-01", status: "in-force", basis: "고용보험법 시행령 제95조", url: "https://www.law.go.kr/법령/고용보험법시행령/제95조", checked: RATES_VERIFIED_ON, tools: [{ href: "/ko/parental-leave-calculator/", label: "육아휴직급여 계산기" }] },
];

export const LEDGER_GROUPS: Record<LedgerEntry["group"], string> = { wage: "임금", pension: "국민연금", health: "건강보험·장기요양", employment: "고용보험·실업급여", leave: "육아휴직" };
export const LEDGER_STATUS: Record<LedgerStatus, string> = { "in-force": "시행 중", enacted: "확정 (시행 전)", announced: "발표 (시행령·고시 원문 확인 전)" };

/** 오늘 날짜 기준으로 상태를 다시 읽어요: 확정 값은 시행일이 지나면 "시행 중", 끝난 값은 "지난 값". */
export function ledgerState(e: LedgerEntry, today: string): "past" | "current" | "upcoming" {
  if (e.to && today > e.to) return "past";
  return today >= e.from ? "current" : "upcoming";
}

export function ledgerJson() {
  return {
    name: "OIYO 한국 기준값 원본 장부",
    url: "https://tools.oiyo.net/ko/kr-values-ledger/",
    asOf: KR_LEDGER_AS_OF,
    note: "원문을 읽은 값만 실어요. status가 announced인 값은 발표만 확인했고 시행령·고시 원문은 확인 전이에요.",
    values: KR_LEDGER.map(({ tools, ...e }) => ({ ...e, cite: `https://tools.oiyo.net/ko/kr-values-ledger/#${e.id}`, tools: tools.map((t) => `https://tools.oiyo.net${t.href}`) })),
  };
}
