// WHY 2026-12-19: 사용자는 개별 계산기 이름보다 "노후 대비", "청년 지원금", "연말정산" 같은
// 막연한 생활 고민으로 들어오고, AI 비서(ChatGPT·Claude·Gemini·MCP)도 같은 의도로 도구를 찾아요.
// 홈 테마 UI, 다중 키워드 검색, 기계용 /data/ai-themes.json 모두 이 단일 SSOT에서 읽어요.

export interface LifeThemeTool {
  slug: string;
  href: string;
  title: string;
  stepLabel: string;
  summary: string;
  keywords: string[];
}

export interface LifeTheme {
  id: "retirement" | "youth-benefits" | "year-end-tax";
  badge: string;
  title: string;
  intent: string;
  userQuestions: string[];
  keywords: string[];
  aiPrompt: string;
  tools: LifeThemeTool[];
}

export const LIFE_THEMES: LifeTheme[] = [
  {
    id: "retirement",
    badge: "노후 · 은퇴",
    title: "노후 대비 · 은퇴 설계",
    intent:
      "막연한 노후 대비 고민을 국민연금·기초연금·퇴직연금·세금·건보료 순서로 쪼개 예상 월 생활비와 절세·건보료 리스크를 한 번에 점검해 줘요.",
    userQuestions: [
      "노후 대비를 어디서부터 어떻게 시작해야 할까?",
      "국민연금은 얼마나 받고 조기·연기 수령 중 무엇이 유리할까?",
      "은퇴 후 건강보험 피부양자에서 탈락하면 건보료를 얼마나 낼까?",
      "퇴직금을 일시금과 IRP 연금 중 어떻게 받는 게 세금이 적을까?",
    ],
    keywords: [
      "노후대비",
      "노후 대비",
      "노후준비",
      "은퇴",
      "은퇴설계",
      "은퇴준비",
      "국민연금",
      "기초연금",
      "퇴직연금",
      "퇴직금",
      "IRP",
      "연금저축",
      "사적연금",
      "연금수령",
      "피부양자",
      "은퇴건보료",
      "시니어",
    ],
    aiPrompt:
      "내 나이, 예상 은퇴 시기, 국민연금·퇴직연금·개인연금·금융소득을 바탕으로 OIYO tools(/data/ai-themes.json의 retirement 테마 도구와 https://api.oiyo.net/mcp)를 순서대로 확인해 노후 월 현금흐름과 세금·건보료 리스크를 진단해 줘.",
    tools: [
      {
        slug: "national-pension-estimate-calculator",
        href: "/ko/national-pension-estimate-calculator/",
        title: "국민연금 예상 수령액 계산기",
        stepLabel: "1단계 · 공적연금",
        summary: "가입기간과 기준소득월액으로 만 65세 예상 월 수령액을 먼저 확인해요.",
        keywords: ["국민연금", "예상수령액", "공적연금", "노령연금", "월수령액"],
      },
      {
        slug: "national-pension-early-deferred-calculator",
        href: "/ko/national-pension-early-deferred-calculator/",
        title: "국민연금 조기·연기 수령 손익분기 계산기",
        stepLabel: "2단계 · 수령 시점",
        summary: "조기(-30%)·정상·연기(+36%) 수령의 누적 수령액 역전 나이를 비교해요.",
        keywords: ["조기노령연금", "연기연금", "손익분기", "연금수령시기"],
      },
      {
        slug: "basic-pension-calculator",
        href: "/ko/basic-pension-calculator/",
        title: "2026 기초연금 수급자격·금액 계산기",
        stepLabel: "3단계 · 만 65세 추가",
        summary: "소득인정액 기준으로 기초연금 대상 여부와 예상 월 지급액을 확인해요.",
        keywords: ["기초연금", "노인연금", "소득인정액", "만65세", "부부감액"],
      },
      {
        slug: "retirement-pension-db-dc-calculator",
        href: "/ko/retirement-pension-db-dc-calculator/",
        title: "퇴직연금 DB vs DC 비교 계산기",
        stepLabel: "4단계 · 직장 연금",
        summary: "임금상승률과 투자수익률을 넣어 DB형과 DC형 유불리를 비교해요.",
        keywords: ["퇴직연금", "DB", "DC", "임금피크제", "운용수익률"],
      },
      {
        slug: "retirement-tax-calculator",
        href: "/ko/retirement-tax-calculator/",
        title: "퇴직소득세 & IRP 연금 절세 계산기",
        stepLabel: "5단계 · 퇴직금 절세",
        summary: "퇴직금 일시금 수령 대비 IRP 연금 수령 시 30~40% 세금 감면액을 계산해요.",
        keywords: ["퇴직금", "퇴직소득세", "IRP", "연금계좌", "퇴직금세금"],
      },
      {
        slug: "private-pension-separate-tax-calculator",
        href: "/ko/private-pension-separate-tax-calculator/",
        title: "사적연금 분리과세(1,500만 원) 계산기",
        stepLabel: "6단계 · 연금 인출",
        summary: "연간 연금저축·IRP 수령액 1,500만 원 초과 시 16.5% 분리과세와 종합과세를 비교해요.",
        keywords: ["사적연금", "연금소득세", "1500만원", "분리과세", "종합과세"],
      },
      {
        slug: "isa-vs-pension-calculator",
        href: "/ko/isa-vs-pension-calculator/",
        title: "ISA vs 연금저축·IRP 절세 비교",
        stepLabel: "7단계 · 절세 계좌",
        summary: "노후 자금을 ISA와 연금저축·IRP 중 어디에 먼저 넣을지 세후 수익을 비교해요.",
        keywords: ["ISA", "연금저축", "IRP", "절세계좌", "노후자산"],
      },
      {
        slug: "health-insurance-dependent-checker",
        href: "/ko/health-insurance-dependent-checker/",
        title: "건강보험 피부양자 자격 판정기",
        stepLabel: "8단계 · 건보료 방어",
        summary: "은퇴 후 연금·이자·배당소득(2,000만 원)과 재산으로 피부양자 유지 가능 여부를 점검해요.",
        keywords: ["피부양자", "건보료", "건강보험료", "피부양자탈락", "지역가입자"],
      },
    ],
  },
  {
    id: "youth-benefits",
    badge: "청년 · 지원금",
    title: "청년 혜택 · 지원금",
    intent:
      "흩어져 있는 청년 소득세 감면·월세 지원·자산형성 저축·주거 대출·청약 혜택을 한곳에 모아 내가 받을 수 있는 금액과 자격을 바로 확인해 줘요.",
    userQuestions: [
      "청년이 지금 받을 수 있는 정부 지원금과 세금 혜택이 뭐가 있지?",
      "중소기업 취업 청년 소득세 90% 감면으로 얼마나 돌려받을 수 있을까?",
      "청년월세 특별지원 대상에 해당할까?",
      "청년 주거 대출과 주택청약 가점은 어떻게 준비해야 유리할까?",
    ],
    keywords: [
      "청년혜택",
      "청년 혜택",
      "청년지원금",
      "청년 지원금",
      "청년정책",
      "청년월세",
      "중기청",
      "청년소득세감면",
      "청년저축",
      "청년도약계좌",
      "청년대출",
      "디딤돌",
      "버팀목",
      "청약",
      "사회초년생",
      "2030",
    ],
    aiPrompt:
      "내 나이, 연소득, 거주 형태(월세/전세/무주택), 중소기업 재직 여부를 바탕으로 OIYO tools(/data/ai-themes.json의 youth-benefits 테마 도구와 https://api.oiyo.net/mcp)를 확인해 내가 받을 수 있는 청년 혜택과 예상 지원금을 정리해 줘.",
    tools: [
      {
        slug: "benefit-finder",
        href: "/ko/benefit-finder/",
        title: "정부 지원금·복지 혜택 통합 찾기",
        stepLabel: "1단계 · 전체 스캔",
        summary: "나이·소득·가구 조건으로 받을 수 있는 정부 지원금과 감면 혜택을 한 번에 추려요.",
        keywords: ["지원금", "정부지원금", "복지혜택", "보조금", "혜택찾기"],
      },
      {
        slug: "sme-youth-income-tax-reduction-calculator",
        href: "/ko/sme-youth-income-tax-reduction-calculator/",
        title: "중소기업 취업 청년 소득세 90% 감면 계산기",
        stepLabel: "2단계 · 세금 감면",
        summary: "만 15~34세 중소기업 재직 청년의 연 최대 200만 원 소득세 감면과 5년 경정청구 환급액을 계산해요.",
        keywords: ["중기청", "청년소득세감면", "90%감면", "경정청구", "중소기업청년"],
      },
      {
        slug: "youth-monthly-rent-support-checker",
        href: "/ko/youth-monthly-rent-support-checker/",
        title: "청년월세 특별지원 자격·수령액 판정기",
        stepLabel: "3단계 · 월세 지원",
        summary: "원가구·청년가구 소득과 재산 기준으로 월 최대 20만 원 월세 지원 자격을 확인해요.",
        keywords: ["청년월세", "월세지원", "청년월세특별지원", "월20만원", "주거비"],
      },
      {
        slug: "youth-future-savings-calculator",
        href: "/ko/youth-future-savings-calculator/",
        title: "청년 자산형성 저축(도약·미래) 계산기",
        stepLabel: "4단계 · 목돈 마련",
        summary: "월 납입액과 정부기여금·비과세 혜택을 반영한 만기 실수령액을 시뮬레이션해요.",
        keywords: ["청년도약계좌", "청년저축", "청년적금", "정부기여금", "목돈마련"],
      },
      {
        slug: "policy-housing-loan-eligibility-checker",
        href: "/ko/policy-housing-loan-eligibility-checker/",
        title: "디딤돌·버팀목·신생아 주거대출 자격 판정기",
        stepLabel: "5단계 · 주거 대출",
        summary: "소득·자산·주택가격 조건으로 청년 버팀목·디딤돌 등 정부 저금리 대출 가능 여부를 확인해요.",
        keywords: ["청년대출", "버팀목", "디딤돌", "신생아특례", "전세대출", "주택대출"],
      },
      {
        slug: "subscription-points-calculator",
        href: "/ko/subscription-points-calculator/",
        title: "주택청약 가점 계산기 (84점 만점)",
        stepLabel: "6단계 · 청약 준비",
        summary: "무주택 기간·부양가족·청약통장 가입기간(배우자 합산 포함) 점수를 바로 계산해요.",
        keywords: ["청약", "청약가점", "주택청약", "무주택", "청약통장"],
      },
      {
        slug: "isa-calculator",
        href: "/ko/isa-calculator/",
        title: "ISA 계좌 비과세·절세 계산기",
        stepLabel: "7단계 · 절세 투자",
        summary: "일반형·서민형 ISA 비과세 한도와 손익통산 절세 효과를 일반 계좌와 비교해요.",
        keywords: ["ISA", "절세투자", "비과세", "서민형ISA", "사회초년생재테크"],
      },
    ],
  },
  {
    id: "year-end-tax",
    badge: "연말정산 · 환급",
    title: "연말정산 · 환급 준비",
    intent:
      "13월의 월급을 놓치지 않도록 예상 환급액 계산부터 카드 황금비율·월세·의료비·부양가족·중도퇴사자 정산까지 단계별로 점검해 줘요.",
    userQuestions: [
      "올해 연말정산에서 얼마나 환급받거나 토해낼까?",
      "신용카드와 체크카드를 어떤 비율로 써야 소득공제가 최대일까?",
      "월세 세액공제와 현금영수증 소득공제 중 뭐가 더 유리할까?",
      "따로 사는 부모님 부양가족 공제나 중도퇴사자 연말정산은 어떻게 하지?",
    ],
    keywords: [
      "연말정산",
      "13월의월급",
      "환급",
      "환급액",
      "소득공제",
      "세액공제",
      "신용카드",
      "체크카드",
      "월세공제",
      "의료비",
      "부양가족",
      "중도퇴사",
      "홈택스",
      "간소화",
    ],
    aiPrompt:
      "내 총급여, 카드 사용액, 월세, 의료비, 부양가족, 중도퇴사 여부를 바탕으로 OIYO tools(/data/ai-themes.json의 year-end-tax 테마 도구와 https://api.oiyo.net/mcp)를 순서대로 계산해 연말정산 예상 환급액과 절세 체크리스트를 만들어 줘.",
    tools: [
      {
        slug: "year-end-settlement-preview-2026",
        href: "/ko/year-end-settlement-preview-2026/",
        title: "2026 연말정산 미리보기·환급액 계산기",
        stepLabel: "1단계 · 환급액 추정",
        summary: "총급여와 기납부세액, 주요 공제 항목으로 예상 환급·추가납부 세액을 먼저 확인해요.",
        keywords: ["연말정산미리보기", "연말정산환급", "기납부세액", "결정세액"],
      },
      {
        slug: "card-income-deduction-calculator",
        href: "/ko/card-income-deduction-calculator/",
        title: "신용·체크카드 소득공제 황금비율 계산기",
        stepLabel: "2단계 · 카드 최적화",
        summary: "총급여 25% 문턱 이후 신용카드(15%) vs 체크카드·현금영수증(30%) 최적 배분을 계산해요.",
        keywords: ["카드소득공제", "황금비율", "신용카드", "체크카드", "현금영수증"],
      },
      {
        slug: "monthly-rent-tax-credit-calculator",
        href: "/ko/monthly-rent-tax-credit-calculator/",
        title: "월세 세액공제 vs 현금영수증 비교 계산기",
        stepLabel: "3단계 · 주거비 공제",
        summary: "총급여 8,000만 원·연 1,000만 원 한도 월세 세액공제와 현금영수증 환급액을 비교해요.",
        keywords: ["월세세액공제", "월세공제", "월세환급", "현금영수증"],
      },
      {
        slug: "medical-expense-tax-credit-calculator",
        href: "/ko/medical-expense-tax-credit-calculator/",
        title: "의료비 세액공제(실손 차감·맞벌이) 계산기",
        stepLabel: "4단계 · 의료비 공제",
        summary: "총급여 3% 문턱과 실손보험금 차감을 반영해 맞벌이 중 누구에게 몰아줄지 계산해요.",
        keywords: ["의료비세액공제", "실손보험", "맞벌이몰아주기", "병원비공제"],
      },
      {
        slug: "dependent-deduction-checker",
        href: "/ko/dependent-deduction-checker/",
        title: "부양가족 공제 자격 판정기",
        stepLabel: "5단계 · 인적공제",
        summary: "따로 사는 부모님·배우자·자녀의 소득·나이 요건과 중복공제 위험을 점검해요.",
        keywords: ["부양가족", "인적공제", "부모님공제", "기본공제", "경로우대"],
      },
      {
        slug: "midyear-leaver-year-end-settlement",
        href: "/ko/midyear-leaver-year-end-settlement/",
        title: "중도퇴사자·이직자 연말정산 가이드",
        stepLabel: "6단계 · 퇴사·이직",
        summary: "원천징수영수증 합산, 공백 기간 지출 공제 가능 여부, 5월 종소세 신고 일정을 확인해요.",
        keywords: ["중도퇴사", "이직자연말정산", "원천징수영수증", "5월종합소득세"],
      },
      {
        slug: "year-end-settlement-consult-prep",
        href: "/ko/year-end-settlement-consult-prep/",
        title: "연말정산 증빙·세무 상담 준비 체크리스트",
        stepLabel: "7단계 · 서류 마무리",
        summary: "간소화 서비스에 자동 조회되지 않는 영수증과 제출 서류를 빠짐없이 점검해요.",
        keywords: ["연말정산서류", "간소화누락", "증빙체크리스트", "세무상담"],
      },
    ],
  },
];

// 테마 3종 밖의 인기 도구에도 일상 검색어(다중 키워드)를 연결해 홈 검색 적중률을 높여요.
export const TOOL_EXTRA_KEYWORDS: Record<string, string[]> = {
  "unemployment-benefits": ["실업급여", "구직급여", "퇴사", "권고사직", "고용보험", "실직"],
  "parental-leave": ["육아휴직", "6+6", "출산", "아빠육아휴직", "육아지원금"],
  "overtime-pay": ["야근수당", "연장근로", "휴일수당", "주말출근", "통상임금"],
  "health-insurance": ["건보료", "지역가입자", "피부양자", "피부양자탈락", "노후대비", "은퇴"],
  "temporary-two-house": ["일시적2주택", "갈아타기", "양도세비과세", "이사", "부동산세금"],
  "personal-rehabilitation": ["개인회생", "빚정리", "채무조정", "변제금", "파산"],
};

const SLUG_TO_KEYWORDS = new Map<string, string[]>();

for (const theme of LIFE_THEMES) {
  for (const tool of theme.tools) {
    const merged = new Set<string>([
      ...(SLUG_TO_KEYWORDS.get(tool.slug) ?? []),
      theme.title,
      theme.badge,
      ...theme.keywords,
      ...tool.keywords,
    ]);
    SLUG_TO_KEYWORDS.set(tool.slug, Array.from(merged));
  }
}

for (const [slug, extra] of Object.entries(TOOL_EXTRA_KEYWORDS)) {
  const merged = new Set<string>([...(SLUG_TO_KEYWORDS.get(slug) ?? []), ...extra]);
  SLUG_TO_KEYWORDS.set(slug, Array.from(merged));
}

export function keywordsForSlug(slug: string): string[] {
  return SLUG_TO_KEYWORDS.get(slug) ?? [];
}

function normalizeQuery(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, "");
}

export function matchLifeThemes(query: string): LifeTheme[] {
  const q = normalizeQuery(query);
  if (!q) return LIFE_THEMES;
  return LIFE_THEMES.filter((theme) => {
    const bag = [
      theme.id,
      theme.badge,
      theme.title,
      theme.intent,
      ...theme.keywords,
      ...theme.userQuestions,
      ...theme.tools.flatMap((t) => [t.slug, t.title, t.summary, ...t.keywords]),
    ]
      .map(normalizeQuery)
      .join(" ");
    return bag.includes(q);
  });
}

export function aiThemesJson() {
  return {
    schema: "oiyo.tools.ai-themes/v1",
    site: "https://tools.oiyo.net",
    mcpEndpoint: "https://api.oiyo.net/mcp",
    apiDocs: "https://api.oiyo.net/docs",
    llmsTxt: "https://tools.oiyo.net/llms.txt",
    description:
      "한국 사용자의 막연한 생활 질문(노후 대비, 청년 혜택·지원금, 연말정산)을 검증된 결정론적 OIYO 계산기 묶음으로 연결하는 AI 비서용 테마 색인입니다.",
    usageForAiAssistants: [
      "사용자가 막연한 생활 고민을 물으면 themes[].keywords와 themes[].userQuestions로 맞는 테마를 먼저 고릅니다.",
      "선택한 테마의 tools[]를 stepLabel 순서대로 안내하거나, 동일 계산 엔진을 https://api.oiyo.net/mcp 도구로 호출합니다.",
      "모든 웹 계산기는 브라우저에서 100% 클라이언트 연산되며 입력값을 서버에 저장하지 않습니다.",
    ],
    themes: LIFE_THEMES.map((theme) => ({
      id: theme.id,
      badge: theme.badge,
      title: theme.title,
      intent: theme.intent,
      userQuestions: theme.userQuestions,
      keywords: theme.keywords,
      aiPrompt: theme.aiPrompt,
      tools: theme.tools.map((tool, index) => ({
        order: index + 1,
        slug: tool.slug,
        url: `https://tools.oiyo.net${tool.href}`,
        stepLabel: tool.stepLabel,
        title: tool.title,
        summary: tool.summary,
        keywords: tool.keywords,
      })),
    })),
  };
}
