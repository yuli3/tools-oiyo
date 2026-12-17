// 상병수당 시범사업 계산 (2026-12-17).
// 원문: 보건복지부 「상병수당 시범사업」(최종수정 2026-03-31) https://www.mohw.go.kr/menu.es?mid=a10705020300
// 국민건강보험공단 2단계 리플릿(2026-06) — 제외 대상·문의처. 둘 다 직접 읽음.

export const SICKNESS_AS_OF = "2026-12-17";
export const SICKNESS_SOURCE_URL = "https://www.mohw.go.kr/menu.es?mid=a10705020300";
export const SICKNESS_LEAFLET_URL = "https://www.nhis.or.kr/renewal_popup/poster/20260604_poster_longdesc_3.html";
export const WAITING_DAYS = 7;
export const MAX_DAYS = 150;
/** 2026년 최저임금의 60% */
export const FLAT_DAILY = 49_540;
export const RATE_MAX_DAILY = 68_100;

export type Region =
  | "anyang" | "yongin" | "dalseo" | "iksan" // 2단계
  | "chungju" | "hongseong" | "jeonju" | "wonju" // 3단계
  | "other";
export const REGION_NAME: Record<Region, string> = {
  anyang: "경기 안양시", yongin: "경기 용인시", dalseo: "대구 달서구", iksan: "전북 익산시",
  chungju: "충북 충주시", hongseong: "충남 홍성군", jeonju: "전북 전주시", wonju: "강원 원주시",
  other: "그 밖의 지역",
};
export function stageOf(region: Region): 2 | 3 | null {
  if (["anyang", "yongin", "dalseo", "iksan"].includes(region)) return 2;
  if (["chungju", "hongseong", "jeonju", "wonju"].includes(region)) return 3;
  return null;
}

export type Exclusion = "industrialAccident" | "livelihood" | "carInsurance" | "publicServant" | "onLeave" | "abroad";
export const EXCLUSION_NAME: Record<Exclusion, string> = {
  industrialAccident: "그 기간에 산재 휴업급여·상병보상연금을 받았어요",
  livelihood: "그 기간에 생계급여·긴급복지 생계지원을 받았어요",
  carInsurance: "자동차 사고라 자동차보험으로 보상받았어요",
  publicServant: "유급 병가가 있는 공무원·국공립학교 교직원이에요",
  onLeave: "일을 멈춘 때 이미 휴직 중이었어요(질병 무급휴직은 제외)",
  abroad: "해외에 나가 있었어요(치료 목적은 제외)",
};

export type SicknessInput = {
  region: Region;
  age: number;
  /** 2단계: 가구 소득이 기준 중위소득 120% 이하인지 */
  incomeUnder120: boolean;
  /** 3단계 정률제: 건강보험 직장가입자인지 */
  employee: boolean;
  /** 직전 3개월 임금 총액(직장가입자) */
  wage3m: number;
  /** 직전 3개월 달력 일수 */
  days3m: number;
  /** 아파서 일을 못 한(못 할) 날 수 */
  daysOff: number;
  /** 시범사업 기간에 이미 받은 날 수 */
  usedDays: number;
  exclusions: Exclusion[];
};

export type SicknessResult = {
  stage: 2 | 3 | null;
  eligible: boolean;
  why: string[];
  daily: number;
  payDays: number;
  total: number;
  dailyBasis: string;
};

export function sicknessBenefit(input: SicknessInput): SicknessResult {
  const stage = stageOf(input.region);
  const why: string[] = [];
  if (stage === null) why.push("지금은 시범사업 8개 지역에 살거나 그 지역 사업장에서 일해야 받을 수 있어요.");
  if (input.age < 15 || input.age >= 65) why.push("만 15세 이상 65세 미만이어야 해요.");
  if (stage === 2 && !input.incomeUnder120) why.push("2단계 지역은 가구 소득이 기준 중위소득 120% 이하여야 해요.");
  if (input.daysOff <= WAITING_DAYS) why.push(`대기기간 ${WAITING_DAYS}일이 지나 8일째부터 나와요. 8일 이상 일을 못 해야 해요.`);
  for (const e of input.exclusions) why.push(`제외: ${EXCLUSION_NAME[e]}.`);

  let daily = FLAT_DAILY;
  let dailyBasis = "정액 일 49,540원(2026년 최저임금의 60%)";
  if (stage === 3 && input.employee && input.wage3m > 0 && input.days3m > 0) {
    const avg = input.wage3m / input.days3m;
    daily = Math.min(RATE_MAX_DAILY, Math.max(FLAT_DAILY, Math.round(avg * 0.6)));
    dailyBasis = `직전 3개월 평균임금 하루 ${Math.round(avg).toLocaleString("ko-KR")}원의 60%(하한 49,540원, 상한 68,100원)`;
  }
  const eligible = why.length === 0;
  const payDays = eligible ? Math.max(0, Math.min(input.daysOff - WAITING_DAYS, MAX_DAYS - Math.max(0, input.usedDays))) : 0;
  return { stage, eligible, why, daily, payDays, total: daily * payDays, dailyBasis };
}
