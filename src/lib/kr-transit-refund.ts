// 모두의카드(K-패스) 교통비 환급 계산 (2026-12-17).
// 원문: 모두의카드 누리집(한국교통안전공단) 「사업소개 > 환급기준」 https://korea-pass.kr/info/intro.do
// 와 「적립안내」 https://korea-pass.kr/info/use_accm.do 를 직접 읽음.
// 매달 기본형·일반형·플러스형 중 환급금이 가장 큰 방식이 자동 적용되고, 월 15회 이상 이용해야 지급돼요.

export const TRANSIT_AS_OF = "2026-12-17";
export const TRANSIT_RULE_URL = "https://korea-pass.kr/info/intro.do";
export const TRANSIT_CALC_URL = "https://korea-pass.kr/info/use_accm.do";
export const MIN_TRIPS = 15;
export const PEAK_HOURS = "5시30분~6시30분, 9시~10시, 16시~17시, 19시~20시(승차 시각)";

export type Group = "general" | "youthSeniorTwoKids" | "threeKids" | "lowIncome";
export const GROUP_NAME: Record<Group, string> = {
  general: "일반·청소년",
  youthSeniorTwoKids: "청년·어르신·다자녀2",
  threeKids: "다자녀3",
  lowIncome: "저소득",
};
export type Region = "capital" | "nonCapital" | "preferred" | "special";
export const REGION_NAME: Record<Region, string> = {
  capital: "수도권",
  nonCapital: "비수도권",
  preferred: "우대지원 지역",
  special: "특별지원 지역",
};

/** 기본형 환급률: 그 외 시간 / 시차 출퇴근 시간. */
export const BASIC_RATE: Record<Group, { normal: number; peak: number }> = {
  general: { normal: 0.2, peak: 0.5 },
  youthSeniorTwoKids: { normal: 0.3, peak: 0.6 },
  threeKids: { normal: 0.5, peak: 0.8 },
  lowIncome: { normal: 0.533, peak: 0.833 },
};

/** 모두의카드 기준금액(원): [일반형, 플러스형]. */
export const THRESHOLD: Record<Group, Record<Region, [number, number]>> = {
  general: { capital: [62_000, 100_000], nonCapital: [55_000, 95_000], preferred: [50_000, 90_000], special: [45_000, 85_000] },
  youthSeniorTwoKids: { capital: [55_000, 90_000], nonCapital: [50_000, 85_000], preferred: [45_000, 80_000], special: [40_000, 75_000] },
  threeKids: { capital: [45_000, 80_000], nonCapital: [40_000, 75_000], preferred: [35_000, 70_000], special: [30_000, 65_000] },
  lowIncome: { capital: [45_000, 80_000], nonCapital: [40_000, 75_000], preferred: [35_000, 70_000], special: [30_000, 65_000] },
};

export type TransitInput = {
  group: Group;
  region: Region;
  /** 한 달 대중교통 이용금액 합계 */
  monthlySpend: number;
  /** 그중 1회 3,000원 이상 수단(광역버스·GTX 등) 이용금액 */
  spendOver3000: number;
  /** 그중 시차 출퇴근 시간에 탄 금액 */
  peakSpend: number;
  /** 한 달 이용 횟수(환승 포함 1통행) */
  trips: number;
};

export type Method = "basic" | "standard" | "plus";
export const METHOD_NAME: Record<Method, string> = { basic: "기본형", standard: "모두의카드 일반형", plus: "모두의카드 플러스형" };

export type TransitResult = {
  qualified: boolean;
  byMethod: Record<Method, number>;
  best: Method;
  refund: number;
  netCost: number;
};

export function transitRefund(input: TransitInput): TransitResult {
  const total = Math.max(0, input.monthlySpend);
  const over = Math.min(total, Math.max(0, input.spendOver3000));
  const peak = Math.min(total, Math.max(0, input.peakSpend));
  const rate = BASIC_RATE[input.group];
  const [stdTh, plusTh] = THRESHOLD[input.group][input.region];
  const byMethod: Record<Method, number> = {
    basic: Math.floor(peak * rate.peak + (total - peak) * rate.normal),
    standard: Math.max(0, total - over - stdTh),
    plus: Math.max(0, total - plusTh),
  };
  const best = (Object.keys(byMethod) as Method[]).reduce((a, b) => (byMethod[b] > byMethod[a] ? b : a), "basic");
  const qualified = input.trips >= MIN_TRIPS;
  const refund = qualified ? byMethod[best] : 0;
  return { qualified, byMethod, best, refund, netCost: total - refund };
}
