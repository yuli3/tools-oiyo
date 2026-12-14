// GENERATED from tools-oiyo src/lib/kr-min-wage.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// 한국 최저임금의 해 바뀜 (2026-12-14, "2027 요율 계산기 전환").
// WHY: 최저임금은 1월 1일에 바뀌어요. 계산기마다 2026 값을 박아 두면 새해 첫날 틀린 경고를 내요.
// 오늘 날짜(쓰는 사람 기기 기준)로 해를 골라, 배포 없이 2027-01-01부터 10,700원을 써요.
// 2026: 고용노동부고시 제2025-47호 시간급 10,320원. 2027: 최저임금위원회 결정·고시 시간급 10,700원
// (https://minimumwage.go.kr/minWage/policy/decisionMain.do, kr-rates-2027.mjs와 같은 값).
// 4대보험 요율·세법은 여기서 다루지 않아요. 시행령·고시·공포 조문을 읽은 뒤 따로 바꿔요.
export const KR_MIN_WAGE = { 2026: 10_320, 2027: 10_700 }         ;
                                                  
export const KR_MIN_WAGE_AS_OF = "2026-12-14";

const localIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** today(YYYY-MM-DD)가 2027-01-01 이후면 2027 값, 아니면 2026 값. 2028년 값은 아직 없어서 2027 값을 쓰고 year는 2027로 알려요. */
export function krMinWage(today         ) {
  const year             = Number((today ?? localIso()).slice(0, 4)) >= 2027 ? 2027 : 2026;
  const hourly = KR_MIN_WAGE[year];
  return { year, hourly, day8: hourly * 8, month209: hourly * 209 };
}
