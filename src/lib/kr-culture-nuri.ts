// 문화누리카드 남은 돈·마감·2027 자동재충전 확인 (2026-12-17).
// 원문: 문화누리 누리집(한국문화예술위원회) 「문화누리카드란?」 https://www.mnuri.kr/munhwa/introduceNuri.do
// 와 공지 「2027년 문화누리카드 자동재충전 대상자 자격요건 변경 안내」(2026-12-15) https://www.mnuri.kr/notice/userNotice/detail.do?nttId=46897 를 직접 읽음.

export const NURI_AS_OF = "2026-12-17";
export const NURI_INTRO_URL = "https://www.mnuri.kr/munhwa/introduceNuri.do";
export const NURI_NOTICE_URL = "https://www.mnuri.kr/notice/userNotice/detail.do?nttId=46897";
export const NURI_BASE_2026 = 150_000;
export const NURI_EXTRA_2026 = 10_000;
/** 2026년 카드 사용 마감: 12-31 23시 59분. */
export const NURI_USE_END = "2026-12-31";
/** 2027년 자동재충전 조건: 2026년 지원금 중 5만 원 이상 사용(기존 3만 원) + 2027년 수급자격 유지. */
export const AUTO_RECHARGE_MIN_2027 = 50_000;
export const AUTO_RECHARGE_MIN_OLD = 30_000;

/** 2026 생애주기별 추가 1만 원: 청소년기 2008~2013년생, 준고령기 1962~1966년생. */
export function lifeStageExtra(birthYear: number): boolean {
  return (birthYear >= 2008 && birthYear <= 2013) || (birthYear >= 1962 && birthYear <= 1966);
}

/** 2026 사업 대상 나이: 6세 이상(2020-12-31 이전 출생). */
export function ageEligible(birthYear: number): boolean {
  return birthYear <= 2020;
}

export function daysLeft(today: string, end: string = NURI_USE_END): number {
  const a = Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10));
  const b = Date.UTC(+end.slice(0, 4), +end.slice(5, 7) - 1, +end.slice(8, 10));
  return Math.round((b - a) / 86_400_000);
}

export type NuriInput = { birthYear: number; used: number; today: string; extraPaid?: boolean };
export type NuriResult = {
  eligibleAge: boolean;
  granted: number;
  used: number;
  remaining: number;
  /** 마감까지 남은 날(오늘 포함하면 +1) */
  days: number;
  expired: boolean;
  /** 2027 자동재충전까지 더 써야 하는 돈 */
  toAuto: number;
  autoOk: boolean;
};

export function nuriCheck(input: NuriInput): NuriResult {
  const eligibleAge = ageEligible(input.birthYear);
  const extra = (input.extraPaid ?? true) && lifeStageExtra(input.birthYear) ? NURI_EXTRA_2026 : 0;
  const granted = eligibleAge ? NURI_BASE_2026 + extra : 0;
  const used = Math.min(granted, Math.max(0, input.used));
  const days = daysLeft(input.today);
  return {
    eligibleAge,
    granted,
    used,
    remaining: granted - used,
    days,
    expired: days < 0,
    toAuto: Math.max(0, AUTO_RECHARGE_MIN_2027 - used),
    autoOk: used >= AUTO_RECHARGE_MIN_2027,
  };
}
