// 서울 기후동행패스(모두의카드 + 서울시 특화 혜택) 대상·혜택 확인 (2026-12-17).
// 원문: 서울시 「내 손안에 서울」 Q&A(2026-08-12, 수정 09-17) https://mediahub.seoul.go.kr/archives/2019060
// 와 「따릉이 월 3천 원! 제대군인·청소년 기후동행패스 혜택 확대」(2026-12-17) https://mediahub.seoul.go.kr/archives/2020399 를 직접 읽음.
// 환급 계산은 모두의카드 엔진(lib/kr-transit-refund.ts)을 그대로 씀.
import { transitRefund, type Group, type Region, type TransitResult } from "./kr-transit-refund.ts";

export const CLIMATE_AS_OF = "2026-12-17";
export const CLIMATE_QA_URL = "https://mediahub.seoul.go.kr/archives/2019060";
export const CLIMATE_NEWS_URL = "https://mediahub.seoul.go.kr/archives/2020399";
/** 따릉이 30일 정기권(2시간권): 정상가와 기후동행패스 할인가, 할인 시작일. */
export const BIKE_PASS = { normal: 7_000, discounted: 3_000, from: "2026-12-21" };
/** 제대군인 청년 연령 연장 적용일(사전 신청은 12-21부터). */
export const VETERAN_FROM = "2027-01-01";
export const VETERAN_APPLY_FROM = "2026-12-21";

export type ClimateInput = {
  /** 서울 거주 여부(기후동행패스 혜택은 서울시민 대상). */
  seoul: boolean;
  /** 만 나이 */
  age: number;
  /** 의무복무를 마친 제대군인이면 복무 개월 수, 아니면 0 */
  serviceMonths: number;
  /** 다자녀: 0(해당 없음), 2, 3 */
  kids: 0 | 2 | 3;
  lowIncome: boolean;
  /** 서울이 아니면 모두의카드 지역 구분 */
  region: Region;
  /** 기준일(YYYY-MM-DD) */
  date: string;
};

export type ClimateResult = {
  eligible: boolean;
  group: Group;
  /** 청년으로 인정되는 상한 나이 */
  youthMax: number;
  /** 왜 이 유형인지 */
  why: string;
  /** 제대군인 연장 덕분에 청년이 된 경우 */
  byVeteran: boolean;
};

/** 서울특별시 청년 기본 조례에 따른 제대군인 청년 상한: 1년 미만 40세, 1~2년 41세, 2년 이상 42세. */
export function veteranYouthMax(serviceMonths: number): number {
  if (serviceMonths <= 0) return 39;
  if (serviceMonths < 12) return 40;
  if (serviceMonths < 24) return 41;
  return 42;
}

export function climateGroup(input: ClimateInput): ClimateResult {
  const age = Math.floor(input.age);
  const baseMax = input.seoul ? 39 : 34;
  const vetOn = input.seoul && input.serviceMonths > 0 && input.date >= VETERAN_FROM;
  const youthMax = vetOn ? Math.max(baseMax, veteranYouthMax(input.serviceMonths)) : baseMax;
  if (age < 13) {
    return { eligible: false, group: "general", youthMax, why: "모두의카드는 만 13세부터 가입할 수 있어요.", byVeteran: false };
  }
  if (input.lowIncome) return { eligible: true, group: "lowIncome", youthMax, why: "저소득(기초생활수급자·차상위) 기준이 가장 유리해요.", byVeteran: false };
  if (input.kids === 3) return { eligible: true, group: "threeKids", youthMax, why: "미성년 자녀를 포함한 3자녀 이상 부모 기준이에요.", byVeteran: false };
  if (input.kids === 2) return { eligible: true, group: "youthSeniorTwoKids", youthMax, why: "미성년 자녀를 포함한 2자녀 부모 기준이에요.", byVeteran: false };
  if (age >= 65) return { eligible: true, group: "youthSeniorTwoKids", youthMax, why: "만 65세 이상 어르신 기준이에요.", byVeteran: false };
  if (age >= 19 && age <= youthMax) {
    const byVeteran = age > baseMax;
    const why = byVeteran
      ? `제대군인 연령 연장으로 만 ${youthMax}세까지 청년이에요.`
      : input.seoul
        ? "서울시민은 만 39세까지 청년 기준이에요(정부 기본 만 34세)."
        : "청년기본법에 따라 만 19~34세가 청년이에요.";
    return { eligible: true, group: "youthSeniorTwoKids", youthMax, why, byVeteran };
  }
  if (age <= 18) return { eligible: true, group: "general", youthMax, why: "만 13~18세 청소년은 일반과 같은 기준이에요(2026-12-01부터 가입 가능).", byVeteran: false };
  return { eligible: true, group: "general", youthMax, why: `만 ${youthMax}세를 넘어 일반 기준이에요.`, byVeteran: false };
}

export type ClimateMonth = {
  group: ClimateResult;
  refund: TransitResult;
  /** 같은 이용금액에서 일반 기준이었다면 받을 환급 */
  generalRefund: number;
  /** 따릉이 정기권 할인액(조건 충족 시) */
  bikeSaving: number;
};

export function climateMonth(input: ClimateInput & { monthlySpend: number; trips: number; spendOver3000: number; peakSpend: number; bike: boolean }): ClimateMonth {
  const g = climateGroup(input);
  const region: Region = input.seoul ? "capital" : input.region;
  const t = { region, monthlySpend: input.monthlySpend, spendOver3000: input.spendOver3000, peakSpend: input.peakSpend, trips: input.trips };
  const refund = transitRefund({ ...t, group: g.group });
  const gen = transitRefund({ ...t, group: "general" });
  const bikeOk = input.seoul && input.bike && g.eligible && input.date >= BIKE_PASS.from && refund.qualified;
  return {
    group: g,
    refund: g.eligible ? refund : { ...refund, qualified: false, refund: 0, netCost: refund.netCost + refund.refund },
    generalRefund: g.eligible ? gen.refund : 0,
    bikeSaving: bikeOk ? BIKE_PASS.normal - BIKE_PASS.discounted : 0,
  };
}
