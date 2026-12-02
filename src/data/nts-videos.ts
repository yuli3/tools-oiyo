// 국세청(@ntskorea) 공식 유튜브 참고 영상. 도구 slug → 영상 목록.
// 세운 2026-12-02: 도구·설명 페이지에 참고 영상을 임베드. 규칙은 위키 OfficialVideo와 같다:
// 공식 플레이어 임베드만(대본·캡처 금지), "국세청과 관계없음" 문구를 항상 붙인다.
// ID·제목은 company-brain projects/oiyo-ecosystem/nts-youtube-topics-2026-11-21.json(주간 스캔)에서만 가져온다.
export interface OfficialVideoRef { id: string; title: string }

const yearEnd: OfficialVideoRef[] = [
  { id: 'uU7I8GFTZ6Y', title: '연말정산 환급금, 미리 확인할 수 있다고?! 홈택스 연말정산 미리보기!' },
  { id: 'fbAB2xuza38', title: '연말정산 미리보기로 세금 절약하기!' },
  { id: 'zowXyUe887k', title: '기부금 세액공제, 5가지 유형과 이월공제의 비밀! [국세매거진]' },
];
const gift: OfficialVideoRef[] = [
  { id: 'P5dcYumxZRE', title: '부모님 카드 썼는데 증여세? 상속·증여 제대로 알아보기' },
  { id: 'TNunAQvnhFo', title: '결혼할 때 부모님이 주신 돈, 증여세 얼마나 줄일 수 있을까?' },
];
const familyTransfer: OfficialVideoRef[] = [
  { id: 'SryuyOkVRgs', title: '가족 간 송금, 무조건 증여세 낼까?' },
  { id: '6NKwQEoWeIg', title: '부모님 카드 대신 쓰면 증여세 낼까? 엄카 과세 기준 총정리!' },
];

export const NTS_VIDEOS: Record<string, OfficialVideoRef[]> = {
  'year-end-settlement-preview-2026': yearEnd,
  'year-end-settlement-calculator': yearEnd,
  'midyear-leaver-year-end-settlement': yearEnd.slice(0, 2),
  'monthly-rent-tax-credit-calculator': [{ id: 'kAbfKTjVujg', title: '월세 내고 있다면 꼭 확인하세요! 놓치기 쉬운 월세 세액공제·소득공제' }],
  'gift-tax-calculator': gift,
  'inheritance-tax-calculator': [gift[0]],
  'family-loan-interest-checker': familyTransfer,
  'comprehensive-income-tax-calculator': [
    { id: '27Dr4NmpGxc', title: '11월 종소세 중간예납, 꼭 알아야 할 납부 기준' },
    { id: 'MkAxxjJ_iUA', title: '종소세 중간예납액이 부담된다면? 추계액 신고와 분할납부 방법까지!' },
  ],
  'vat-calculator': [
    { id: 'AxisnGhe5wc', title: "부가세 신고 전 '이것' 모르면 손해! 꼭 확인해야 할 3가지" },
    { id: 'o9XOT_lIvKU', title: '부가가치세 신고, 가산세 안 내는 꿀팁 (일반 vs 간이과세자)' },
  ],
  'retirement-tax-calculator': [{ id: 'SU9rYKP8ZuM', title: '퇴직금 1억 원 받으면 세금은 얼마일까? 퇴직소득세는 이렇게 계산됩니다' }],
  'pension-tax-calculator': [{ id: 'I29xKrIwQts', title: '연금 받을 때도 세금이 붙을까? 헷갈리는 연금소득세 정리' }],
  'private-pension-separate-tax-calculator': [{ id: 'I29xKrIwQts', title: '연금 받을 때도 세금이 붙을까? 헷갈리는 연금소득세 정리' }],
  'comprehensive-real-estate-tax-calculator': [
    { id: 'UHFC2oY9giI', title: '종부세, 납부 전 필수 체크부터 부부 공동명의 절세법까지 [국세매거진]' },
    { id: '2hDL7V2krls', title: '종부세 합산배제, 나도 해당될까? 달라지는 종부세까지 총정리' },
  ],
  'capital-gains-tax-calculator': [{ id: 'aA6jF0JxH1I', title: '내 집 팔 때 세금, 얼마나 내야 할까? 양도소득세' }],
  'tax-penalty-calculator': [{ id: 'CJiMAOd9DFk', title: '세금 늦게 내면 불이익? 납부지연가산세 개정 내용 총정리!' }],
  'student-loan-repayment-calculator': [{ id: '7hfYo6AH4KA', title: '(국세매거진) 취업 후 학자금 의무상환, 나에게 맞는 상환 방법은?' }],
  'work-child-incentive-calculator': [{ id: 'F1gn-AclNZI', title: '2026년 상반기분 근로장려금 신청하세요!' }],
  'housing-rental-income-tax-calculator': [{ id: 'wJQY93blKJw', title: '주택임대 분리과세 홈택스 신고' }],
};

export function ntsVideosFor(pathname: string): OfficialVideoRef[] {
  const parts = pathname.split('/').filter(Boolean);
  return parts[0] === 'ko' && parts[1] ? (NTS_VIDEOS[parts[1]] ?? []) : [];
}
