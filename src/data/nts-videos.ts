// 국세청(@ntskorea) 공식 유튜브 참고 영상. 도구 slug → 영상 목록.
// 세운 2026-12-02: 도구·설명 페이지에 참고 영상을 임베드. 규칙은 위키 OfficialVideo와 같다:
// 공식 플레이어 임베드만(대본·캡처 금지), "국세청과 관계없음" 문구를 항상 붙인다.
// ID·제목은 company-brain projects/oiyo-ecosystem/nts-youtube-topics-2026-11-21.json(주간 스캔)에서만 가져온다.
export interface OfficialVideoRef { id: string; title: string }

const yearEnd: OfficialVideoRef[] = [
  { id: 'uU7I8GFTZ6Y', title: '연말정산 환급금, 미리 확인할 수 있다고?! 홈택스 연말정산 미리보기!' },
  { id: 'fbAB2xuza38', title: '연말정산 미리보기로 세금 절약하기!' },
  { id: 'zowXyUe887k', title: '기부금 세액공제, 5가지 유형과 이월공제의 비밀! [국세매거진]' },
  { id: '_GRH8_78czQ', title: '올해 연말정산, 달라진 공제 혜택 놓치지 마세요! 미리보기로 환급액 확인하기!' },
];
const gift: OfficialVideoRef[] = [
  { id: 'P5dcYumxZRE', title: '부모님 카드 썼는데 증여세? 상속·증여 제대로 알아보기' },
  { id: 'TNunAQvnhFo', title: '결혼할 때 부모님이 주신 돈, 증여세 얼마나 줄일 수 있을까?' },
];
const familyTransfer: OfficialVideoRef[] = [
  { id: 'SryuyOkVRgs', title: '가족 간 송금, 무조건 증여세 낼까?' },
  { id: '6NKwQEoWeIg', title: '부모님 카드 대신 쓰면 증여세 낼까? 엄카 과세 기준 총정리!' },
];
const incorporation: OfficialVideoRef[] = [
  { id: 'oC9SjOFunoE', title: '개인사업자 VS 법인사업자, 세금은 누가 더 적게 낼까?[택스시그널]' },
  { id: 'mDqjcEGPNbA', title: '개인으로 벌까, 법인으로 벌까? 소득에 따라 달라지는 세금!' },
];

export const NTS_VIDEOS: Record<string, OfficialVideoRef[]> = {
  // 2026-12-21 주간: 12월 연말정산 체크리스트·프리랜서·대학생·AI 챗봇 영상(국세청 12-14~12-18).
  'year-end-settlement-preview-2026': [
    { id: 'LX9Ntm3PYfI', title: '연말정산 혜택부터 12월 31일 전 체크리스트까지 [국세매거진]' },
    { id: 'seSK0N_IAes', title: '연말정산 전에 꼭 확인하세요! 놓치기 쉬운 체크리스트 TOP 5[국세매거진]' },
    yearEnd[0],
    yearEnd[3],
  ],
  'year-end-settlement-calculator': [
    { id: 'LX9Ntm3PYfI', title: '연말정산 혜택부터 12월 31일 전 체크리스트까지 [국세매거진]' },
    { id: 'sOlUb1zVtho', title: '프리랜서도 연말정산을 한다고?! 국세청 AI 챗봇 활용법까지! [국세매거진]' },
    { id: 'ujTwp_GuSv0', title: '2026 국세청과 함께하는 연말정산[대학생 편]' },
    yearEnd[2],
  ],
  'year-end-settlement-consult-prep': [
    { id: 'fMt9B9BPmm0', title: '연말정산 궁금증, 이제 AI 챗봇에게 물어보세요![국세매거진]' },
    { id: 'sOlUb1zVtho', title: '프리랜서도 연말정산을 한다고?! 국세청 AI 챗봇 활용법까지! [국세매거진]' },
  ],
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
  'private-pension-separate-tax-calculator': [
    { id: 'C9ZtImBBg8o', title: '연금저축 깨기 전에 잠깐! 중도해지 세금부터 주식 양도소득세 환급까지 [국세매거진]' },
    { id: 'AOv3KbP0sM8', title: '연금저축 중도해지하면 세금 폭탄?! 해지 전 꼭 확인하세요!' },
    { id: 'I29xKrIwQts', title: '연금 받을 때도 세금이 붙을까? 헷갈리는 연금소득세 정리' },
  ],
  'comprehensive-real-estate-tax-calculator': [
    { id: 'UHFC2oY9giI', title: '종부세, 납부 전 필수 체크부터 부부 공동명의 절세법까지 [국세매거진]' },
    { id: '2hDL7V2krls', title: '종부세 합산배제, 나도 해당될까? 달라지는 종부세까지 총정리' },
    { id: 'wSEqd7V1hD0', title: '내 집은 그대로인데 세금은 매년? 부부 공동명의가 유리할까?[택스시그널]' },
  ],
  // 2026-12-07 주간 싱크탱크: 12월 보유세·첫 집·갈아타기 영상(국세청 12-03~12-05)을 맞는 도구에 붙임.
  'property-tax-calculator': [{ id: 'TWjQqsL8zBM', title: '내 집은 그대로인데 세금은 매년 낸다고?! 재산세와 종부세, 보유세의 모든 것!' }],
  'first-home-tax-calculator': [{ id: 's6K1J1Kzgrk', title: '집값만 준비하면 끝? 첫 내 집 마련 전 챙겨야 할 취득세[택스시그널]' }],
  'capital-gains-tax-calculator': [
    { id: 'aA6jF0JxH1I', title: '내 집 팔 때 세금, 얼마나 내야 할까? 양도소득세' },
    { id: '5w1SoAba-N8', title: '새집부터 샀다가 세금이? 집 갈아타기 전 확인할 양도소득세[택스시그널]' },
  ],
  'tax-penalty-calculator': [{ id: 'CJiMAOd9DFk', title: '세금 늦게 내면 불이익? 납부지연가산세 개정 내용 총정리!' }],
  'student-loan-repayment-calculator': [
    { id: '7hfYo6AH4KA', title: '(국세매거진) 취업 후 학자금 의무상환, 나에게 맞는 상환 방법은?' },
    { id: 'M8OuJPPmeDQ', title: '취업 후 상환 학자금대출, 이자 면제 대상과 기간이 확대됐다고?!' },
  ],
  'work-child-incentive-calculator': [{ id: 'F1gn-AclNZI', title: '2026년 상반기분 근로장려금 신청하세요!' }],
  // 2026-12-14 주간: 부모님 국민연금과 부양가족 공제, 연금저축 중도해지, 주식 양도세 기본공제(국세청 12-07~12-09).
  'dependent-deduction-checker': [
    { id: 'lm0iyWlAw5Q', title: '부모님이 국민연금을 받아도 공제가 가능하다?! 알아두면 든든한 연금 절세 상식 [국세매거진]' },
    { id: 'Z8jT2YrO8o0', title: '국민연금 받는 부모님, 연말정산 부양가족 공제 가능할까?' },
  ],
  'isa-vs-pension-calculator': [{ id: 'AOv3KbP0sM8', title: '연금저축 중도해지하면 세금 폭탄?! 해지 전 꼭 확인하세요!' }],
  'overseas-stock-vs-etf-tax-calculator': [
    { id: 'VUC78AyVzDQ', title: '주식 양도소득세, 기본공제 빠뜨렸다면? 세금 환급받는 방법!' },
    { id: 'C9ZtImBBg8o', title: '연금저축 깨기 전에 잠깐! 중도해지 세금부터 주식 양도소득세 환급까지 [국세매거진]' },
  ],
  // 2026-12-21 주간: 개인 vs 법인(택스시그널 12-17), 2027 상용근로 간이지급명세서 매월 제출(12-16).
  'incorporation-calculator': incorporation,
  'incorporation-conversion-calculator': incorporation,
  'withholding-statement-penalty-calculator': [
    { id: 'LcQBrNELbiQ', title: '2027년부터 바뀝니다! 상용근로자 소득자료 매월 제출(사업자 편)' },
    { id: 'Eq9R-NklTvU', title: '2027년부터 바뀝니다! 상용근로자 소득자료 매월 제출(근로자 편)' },
  ],
  'housing-rental-income-tax-calculator': [{ id: 'wJQY93blKJw', title: '주택임대 분리과세 홈택스 신고' }],
};

export function ntsVideosFor(pathname: string): OfficialVideoRef[] {
  const parts = pathname.split('/').filter(Boolean);
  return parts[0] === 'ko' && parts[1] ? (NTS_VIDEOS[parts[1]] ?? []) : [];
}
