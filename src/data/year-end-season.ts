// 2026 귀속 연말정산 시즌 모음 (2026-11-30). 허브는 /ko/year-end-settlement-preview-2026/ 하나예요.
// 새 계산 로직은 없어요. 이미 있는 도구를 "언제 쓰는지" 순서로 묶고, 각 도구 페이지에서 허브로 돌아오는 띠를 그려요.
// 도구를 더하면 여기 slug만 넣어요(관련 링크 띠는 SEASON_SLUGS로 켜져요).
export const SEASON_HUB = "/ko/year-end-settlement-preview-2026/";
export const SEASON_HUB_LABEL = "2026 연말정산 한곳에 모아 보기";

export type SeasonTool = { slug: string; title: string; when: string };
export type SeasonGroup = { id: string; title: string; lead: string; tools: SeasonTool[] };

export const SEASON_GROUPS: SeasonGroup[] = [
  {
    id: "december",
    title: "12월 31일 전에: 아직 바꿀 수 있는 것",
    lead: "올해 쓰고 낸 돈만 올해 공제예요. 환급을 미리 보고 남은 한도를 채워요.",
    tools: [
      { slug: "year-end-settlement-calculator", title: "연말정산 계산기", when: "예상 환급액과 세금을 더 줄일 항목" },
      { slug: "pension-optimizer-calculator", title: "연금저축·IRP 세액공제 최적화", when: "12월에 얼마를 더 넣으면 얼마 돌려받는지" },
      { slug: "isa-vs-pension-calculator", title: "ISA와 연금저축 비교", when: "남은 돈을 어디에 넣을지" },
      { slug: "tax-savings-roadmap", title: "절세 로드맵", when: "내 상황에서 먼저 챙길 공제 순서" },
    ],
  },
  {
    id: "items",
    title: "항목별로 따져 보기",
    lead: "자주 빠지거나 자주 틀리는 공제를 하나씩 계산해요.",
    tools: [
      { slug: "card-income-deduction-calculator", title: "신용카드 소득공제 계산기", when: "25% 문턱, 체크카드로 바꾸면 얼마 더" },
      { slug: "monthly-rent-tax-credit-calculator", title: "월세 세액공제 계산기", when: "월세 15%·17%, 간소화에 없을 수 있어요" },
      { slug: "medical-expense-tax-credit-calculator", title: "의료비 세액공제 계산기", when: "총급여 3% 문턱과 한도" },
      { slug: "dependent-deduction-checker", title: "부양가족 공제 체크", when: "누가 누구를 올릴지, 중복 공제 피하기" },
      { slug: "sme-youth-income-tax-reduction-calculator", title: "중소기업 취업 청년 소득세 감면", when: "5년 90%, 연 200만 원 한도" },
      { slug: "simplified-withholding-tax-calculator", title: "근로소득 간이세액표 계산기", when: "매달 떼는 세금 80·100·120% 선택" },
    ],
  },
  {
    id: "january",
    title: "1월 간소화 자료가 열리면",
    lead: "홈택스에서 받은 간소화 PDF를 넣으면 계산기 칸이 채워져요. 파일은 브라우저 밖으로 나가지 않아요.",
    tools: [
      { slug: "year-end-settlement-calculator", title: "간소화 PDF 넣고 연말정산 계산", when: "PDF 넣기는 계산기 맨 위에 있어요" },
      { slug: "year-end-settlement-consult-prep", title: "연말정산 상담 준비", when: "회사·전문가에게 물을 것과 챙길 서류" },
    ],
  },
  {
    id: "special",
    title: "올해 회사를 옮겼거나 그만뒀다면",
    lead: "퇴사할 때 회사가 한 정산에는 카드·의료비 같은 공제가 대부분 빠져 있어요.",
    tools: [
      { slug: "midyear-leaver-year-end-settlement", title: "중도퇴사자 연말정산", when: "퇴사 때 정산과 5월 신고 비교" },
      { slug: "health-insurance-leaver-settlement", title: "퇴사월 건강보험 정산", when: "퇴직정산 보험료 미리 보기" },
    ],
  },
  {
    id: "may",
    title: "빠뜨렸다면 5월에",
    lead: "놓친 공제는 5월 종합소득세 신고 때 더해서 바로잡을 수 있어요.",
    tools: [
      { slug: "income-tax-filing-mistake-check", title: "종합소득세 신고 전 실수 점검", when: "자주 틀리는 11가지" },
      { slug: "tax-season-checklist-2027", title: "1~3월 세무 시즌 점검표", when: "2027년 상반기 기한 한눈에" },
    ],
  },
];

/** 허브로 돌아오는 띠를 그릴 ko 도구 slug */
export const SEASON_SLUGS = new Set(SEASON_GROUPS.flatMap((g) => g.tools.map((t) => t.slug)));
