// 우리 「오이요 1분 도구」 쇼츠 → 그 숫자를 계산한 도구 페이지 (세운 2026-12-23 채널 재편: 계산기 ↔ 1분 도구 영상 서로 잇기).
// 원천: news-oiyo social/direct-queue.json 의 url + social-direct-log state.json 의 유튜브 ID,
// 그 전(Buffer 시절) 영상은 제목으로 짝지음. from = 공개 날(KST). 그 전에는 화면에서 숨긴다(예약 영상은 아직 비공개).
export interface OiyoVideoRef { id: string; title: string; from: string }

export const OIYO_VIDEOS: Record<string, OiyoVideoRef[]> = {
  'card-income-deduction-calculator': [{ id: 'hlWyU5JcExU', title: '연말정산 카드 공제, 체크카드로 바꾸면 얼마나 더?', from: '2026-12-08' }],
  'monthly-rent-tax-credit-calculator': [{ id: 'PlK1unVc00Q', title: '월세 사는 직장인, 연말정산에서 월세 돌려받는 법', from: '2026-12-09' }],
  'unemployment-benefits-calculator': [{ id: '7h1PVrhTzjc', title: '실업급여 총 얼마 받을까? 1분 계산', from: '2026-12-10' }],
  'medical-expense-tax-credit-calculator': [{ id: '-0k5sr0rTmQ', title: '병원비 많이 쓴 해, 연말정산에서 얼마 돌려받을까?', from: '2026-12-14' }],
  'midyear-leaver-year-end-settlement': [{ id: 'SL20nsKbO7E', title: '올해 중간에 퇴사했다면 5월에 더 받을 수 있어요', from: '2026-12-15' }],
  'year-end-settlement-preview-2026': [
    { id: 'PzRUxelRScI', title: '연말정산 1월에 뭘 언제 해야 할까? 날짜만 정리', from: '2026-12-16' },
    { id: 'ZpYvRUuTicI', title: '연말정산 2026, 8가지만 미리 보면 끝', from: '2026-12-28' },
  ],
  'dependent-deduction-checker': [{ id: 'omZoEBEUaGE', title: '부모님 올리면 연말정산 세금 얼마나 줄까?', from: '2026-12-20' }],
  'secret-santa-generator': [{ id: 'pMMwqtXp7ZA', title: '송년회 마니또, 방장도 모르게 뽑는 법', from: '2026-12-22' }],
  'pension-optimizer-calculator': [{ id: 'Y0hVP8GyPnw', title: '연말정산 환급, 12월 31일 전에 더 늘리는 법', from: '2026-12-29' }],
  'weekly-holiday-pay-calculator': [
    { id: 'eL1WYxeqv5s', title: '알바 주휴수당, 한 달에 얼마일까?', from: '2026-12-30' },
    { id: 'NrEzEt5laR8', title: '2027 최저시급 10,700원, 주휴수당 붙이면 한 달 얼마?', from: '2026-12-31' },
  ],
  'tax-season-checklist-2027': [{ id: 'M1sizlBOeNo', title: '사장님, 1~3월 세금 마감 내 건 언제?', from: '2027-01-05' }],
  'tax-office-ai-kit': [
    { id: 'NrbL0N6EM0w', title: '세무사무소에서 꼭 깔아야 하는 AI 스킬·MCP는?', from: '2027-01-09' },
    { id: 'VMzs3GTdbgg', title: '사무소 AI 세팅, 깃허브·공식 MCP 10선', from: '2027-01-14' },
    { id: '4Pq4ijVYbKc', title: '가산세, 아직 계산기로 두드리세요? 무료 계산 MCP', from: '2027-01-20' },
  ],
  'general-vs-simplified-vat-calculator': [{ id: '7e3pq8R2M0M', title: '간이과세 vs 일반과세, 부가세 덜 내는 쪽은?', from: '2027-01-12' }],
  'year-end-settlement-calculator': [{ id: 'S4gHYW11yfA', title: '연말정산 환급, 언제 얼마나 들어올까?', from: '2027-01-15' }],
  'health-insurance-dependent-checker': [{ id: '39ncDcDAa5g', title: '부모님 건강보험, 내 밑으로 계속 올릴 수 있을까?', from: '2027-01-16' }],
  'subscription-points-calculator': [{ id: '90xK0wOkt-s', title: '청약 가점, 84점 만점에 내 점수는 몇 점?', from: '2027-01-17' }],
  'special-supply-eligibility-checker': [{ id: 'LHlQ2nQeNCs', title: '청약 가점이 낮다면, 특별공급은 우리 집 소득으로 될까?', from: '2027-01-18' }],
  'simplified-withholding-tax-calculator': [{ id: 'iecbtX6hnb0', title: '매달 떼는 소득세, 80%·120%로 바꿀 수 있다?', from: '2027-01-21' }],
  'office-ai-workflow': [{ id: 'X4N5YcjS-w8', title: '거래처 엑셀에서 검토서까지, AI로 한 바퀴', from: '2027-01-22' }],
  'annual-leave-combo-2027': [{ id: '9r8tkC9A62g', title: '2027 설 연휴, 연차 딱 하루로 며칠 쉴 수 있을까?', from: '2027-01-23' }],
  'vat-penalty-calculator': [{ id: 'bcDbRObg_1M', title: '부가세 1월 25일 마감, 일주일 늦으면 가산세 얼마?', from: '2027-01-24' }],
  'annual-leave-calculator': [{ id: 'epNqykQL5Rs', title: '작년에 못 쓴 연차, 남은 7일이면 수당 얼마?', from: '2027-01-25' }],
  'silson-insurance-generation-calculator': [{ id: 'apRbaxanOmk', title: '같은 병원비, 실손보험 세대마다 얼마나 다를까?', from: '2027-01-26' }],
  'isa-vs-pension-calculator': [{ id: 'I-f04o6ssvY', title: 'ISA vs 연금저축, 세금 더 아끼는 쪽은?', from: '2027-01-27' }],
  'jeonse-vs-rent-calculator': [{ id: '4BYgh4kbaCU', title: '전세 3억 vs 월세 100만, 한 달에 어느 쪽이 덜 들까?', from: '2027-01-28' }],
  'retirement-tax-calculator': [{ id: 'QN43jwzuFLY', title: '퇴직금 8천만 원, 세금 떼면 실제로 얼마 받을까?', from: '2027-01-29' }],
};

// 한국어 도구 페이지(/ko/<slug>/)만. 쉬운 설명 하위 페이지(/guide/)에는 붙이지 않는다.
export function oiyoVideosFor(pathname: string): OiyoVideoRef[] {
  const parts = pathname.split('/').filter(Boolean);
  return parts.length === 2 && parts[0] === 'ko' ? (OIYO_VIDEOS[parts[1]] ?? []) : [];
}
