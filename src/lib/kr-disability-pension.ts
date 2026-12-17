// 장애인연금 받을 금액 계산 (2026-12-17).
// 원문: 보건복지부 「장애인연금 개요」 https://www.mohw.go.kr/menu.es?mid=a10710030100 를 직접 읽음.
// 2026년 선정기준액·기초급여·부가급여 표와 소득인정액 산식(근로소득 공제, 기본재산액, 금융재산 공제, 연 4% 환산)을 그대로 옮김.

export const DP_AS_OF = "2026-12-17";
export const DP_URL = "https://www.mohw.go.kr/menu.es?mid=a10710030100";
export const DP_BOKJIRO_URL = "https://www.bokjiro.go.kr/pension/index.do";
/** 2026년 선정기준액(월). */
export const THRESHOLD_2026 = { single: 1_400_000, couple: 2_240_000 };
/** 2026년 기초급여(감액 없는 최고액, 월). */
export const BASE_2026 = 349_700;
/** 부부가 모두 기초급여를 받으면 각각 20% 감액. */
export const COUPLE_CUT = 0.2;
/** 장애수당(장애인연금법상 중증이 아닌 18세 이상, 기초·차상위): 월 6만원, 보장시설 3만원. */
export const DISABILITY_ALLOWANCE = { home: 60_000, facility: 30_000 };

export type City = "metro" | "city" | "rural";
export const CITY_NAME: Record<City, string> = { metro: "대도시(특별·광역시)", city: "중소도시", rural: "농어촌" };
/** 기본재산액 공제. */
export const BASIC_ASSET: Record<City, number> = { metro: 135_000_000, city: 85_000_000, rural: 72_500_000 };
export const FIN_DEDUCT = 20_000_000;
export const WAGE_DEDUCT = 950_000;
export const WAGE_EXTRA_RATE = 0.3;
export const ASSET_RATE = 0.04;

export type Status = "livelihood" | "nearPoor" | "above";
export const STATUS_NAME: Record<Status, string> = {
  livelihood: "기초생활 생계·의료급여",
  nearPoor: "차상위(주거·교육급여 등)",
  above: "그 밖(선정기준액 이하)",
};
/** 부가급여(일반, 재가 기준) [65세 미만, 65세 이상]. 보장시설·급여특례는 따로. */
export const EXTRA_2026: Record<Status, [number, number]> = {
  livelihood: [90_000, 439_700],
  nearPoor: [80_000, 80_000],
  above: [30_000, 50_000],
};

export type IncomeInput = {
  /** 본인 월 근로소득 */
  wageSelf: number;
  /** 배우자 월 근로소득 */
  wageSpouse: number;
  /** 그 밖 월소득(사업·재산·연금 등) 합계 */
  otherIncome: number;
  /** 일반재산(집·땅·전세보증금 등) */
  generalAsset: number;
  /** 금융재산 */
  financialAsset: number;
  debt: number;
  city: City;
};

export function wageAfterDeduct(w: number): number {
  return Math.max(0, (Math.max(0, w) - WAGE_DEDUCT) * (1 - WAGE_EXTRA_RATE));
}

/** 소득인정액(월) = 소득평가액 + 재산의 소득환산액. 항목별 음수는 0으로. */
export function recognizedIncome(i: IncomeInput): { income: number; asset: number; total: number } {
  const income = wageAfterDeduct(i.wageSelf) + wageAfterDeduct(i.wageSpouse) + Math.max(0, i.otherIncome);
  const general = Math.max(0, i.generalAsset - BASIC_ASSET[i.city]);
  const fin = Math.max(0, i.financialAsset - FIN_DEDUCT);
  const net = Math.max(0, general + fin - Math.max(0, i.debt));
  const asset = Math.floor((net * ASSET_RATE) / 12);
  const inc = Math.floor(income);
  return { income: inc, asset, total: inc + asset };
}

export type PensionInput = IncomeInput & {
  age: number;
  married: boolean;
  /** 부부가 모두 장애인연금 기초급여(또는 기초연금)를 받는지 */
  spouseAlsoGets: boolean;
  status: Status;
};

export type PensionResult = {
  eligible: boolean;
  threshold: number;
  recognized: number;
  base: number;
  extra: number;
  total: number;
  /** 초과분 감액 대상(소득인정액 + 기초급여 ≥ 선정기준액) */
  overCut: boolean;
  notes: string[];
};

export function disabilityPension(p: PensionInput): PensionResult {
  const threshold = p.married ? THRESHOLD_2026.couple : THRESHOLD_2026.single;
  const r = recognizedIncome(p);
  const notes: string[] = [];
  if (p.age < 18) {
    return { eligible: false, threshold, recognized: r.total, base: 0, extra: 0, total: 0, overCut: false, notes: ["만 18세 이상부터 받아요(18세 미만은 장애아동수당)."] };
  }
  if (r.total > threshold) {
    return { eligible: false, threshold, recognized: r.total, base: 0, extra: 0, total: 0, overCut: false, notes: ["소득인정액이 선정기준액을 넘어요."] };
  }
  let base = 0;
  let overCut = false;
  if (p.age < 65) {
    base = BASE_2026;
    if (p.married && p.spouseAlsoGets) base = Math.floor(base * (1 - COUPLE_CUT));
    if (r.total + base >= threshold) {
      overCut = true;
      // 원문은 "단계별 감액"이라고만 적어 정확한 단계를 알 수 없음. 소득인정액 + 기초급여가 선정기준액을 넘지 않게 줄인 값으로 어림함(추정).
      base = Math.max(0, threshold - r.total);
      notes.push("초과분 감액 대상이라 기초급여가 줄어요. 금액은 어림값이에요.");
    }
  } else {
    notes.push("65세부터는 기초급여 대신 기초연금을 따로 신청해 받아요.");
  }
  const extra = EXTRA_2026[p.status][p.age < 65 ? 0 : 1];
  return { eligible: true, threshold, recognized: r.total, base, extra, total: base + extra, overCut, notes };
}
