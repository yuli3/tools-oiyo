// WHY 2026-12-19: 사용자는 개별 계산기 이름보다 "노후 대비", "청년 지원금", "연말정산",
// "부동산·이사", "퇴사·이직", "출산·육아" 같은 막연한 생활 고민으로 들어오고,
// AI 비서(ChatGPT·Claude·Gemini·MCP·OIYO Skills)도 같은 의도로 기존 도구 묶음을 찾아요.
// 홈 테마 UI, 다중 키워드 검색, 기계용 /data/ai-themes.json 모두 이 단일 SSOT에서 읽어요.

export interface LifeThemeTool {
  slug: string;
  href: string;
  title: string;
  stepLabel: string;
  summary: string;
  keywords: string[];
  skillId?: string;
}

export type LifeThemeId =
  | "retirement"
  | "youth-benefits"
  | "year-end-tax"
  | "housing-moving"
  | "career-exit"
  | "family-parenting"
  | "public-jobs";

export interface LifeTheme {
  id: LifeThemeId;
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
        skillId: "kr-national-pension-breakeven",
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
        skillId: "kr-retirement-pension-db-dc",
      },
      {
        slug: "retirement-tax-calculator",
        href: "/ko/retirement-tax-calculator/",
        title: "퇴직소득세 & IRP 연금 절세 계산기",
        stepLabel: "5단계 · 퇴직금 절세",
        summary: "퇴직금 일시금 수령 대비 IRP 연금 수령 시 30~40% 세금 감면액을 계산해요.",
        keywords: ["퇴직금", "퇴직소득세", "IRP", "연금계좌", "퇴직금세금"],
        skillId: "kr-pension-irp",
      },
      {
        slug: "private-pension-separate-tax-calculator",
        href: "/ko/private-pension-separate-tax-calculator/",
        title: "사적연금 분리과세(1,500만 원) 계산기",
        stepLabel: "6단계 · 연금 인출",
        summary: "연간 연금저축·IRP 수령액 1,500만 원 초과 시 16.5% 분리과세와 종합과세를 비교해요.",
        keywords: ["사적연금", "연금소득세", "1500만원", "분리과세", "종합과세"],
        skillId: "kr-pension-savings-tax",
      },
      {
        slug: "isa-vs-pension-calculator",
        href: "/ko/isa-vs-pension-calculator/",
        title: "ISA vs 연금저축·IRP 절세 비교",
        stepLabel: "7단계 · 절세 계좌",
        summary: "노후 자금을 ISA와 연금저축·IRP 중 어디에 먼저 넣을지 세후 수익을 비교해요.",
        keywords: ["ISA", "연금저축", "IRP", "절세계좌", "노후자산"],
        skillId: "kr-isa-tax-benefit",
      },
      {
        slug: "health-insurance-dependent-checker",
        href: "/ko/health-insurance-dependent-checker/",
        title: "건강보험 피부양자 자격 판정기",
        stepLabel: "8단계 · 건보료 방어",
        summary: "은퇴 후 연금·이자·배당소득(2,000만 원)과 재산으로 피부양자 유지 가능 여부를 점검해요.",
        keywords: ["피부양자", "건보료", "건강보험료", "피부양자탈락", "지역가입자"],
        skillId: "kr-health-insurance-dependent",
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
        slug: "youth-benefits-flow",
        href: "/ko/youth-benefits-flow/",
        title: "청년 혜택 한 장",
        stepLabel: "내 청년 혜택 · 한 번에",
        summary: "나이·연봉·월세를 한 번 넣으면 중소기업 소득세 감면, 월세 세액공제, 청년월세 지원, 청년미래적금 기여금을 서로 겹치지 않게 이어서 계산해요.",
        keywords: ["청년혜택", "중소기업감면", "월세세액공제", "청년월세", "청년미래적금", "청년지원금"],
      },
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
        skillId: "kr-youth-sme-tax",
      },
      {
        slug: "youth-monthly-rent-support-checker",
        href: "/ko/youth-monthly-rent-support-checker/",
        title: "청년월세 특별지원 자격·수령액 판정기",
        stepLabel: "3단계 · 월세 지원",
        summary: "원가구·청년가구 소득과 재산 기준으로 월 최대 20만 원 월세 지원 자격을 확인해요.",
        keywords: ["청년월세", "월세지원", "청년월세특별지원", "월20만원", "주거비"],
        skillId: "kr-youth-rent-subsidy",
      },
      {
        slug: "youth-future-savings-calculator",
        href: "/ko/youth-future-savings-calculator/",
        title: "청년 자산형성 저축(도약·미래) 계산기",
        stepLabel: "4단계 · 목돈 마련",
        summary: "월 납입액과 정부기여금·비과세 혜택을 반영한 만기 실수령액을 시뮬레이션해요.",
        keywords: ["청년도약계좌", "청년저축", "청년적금", "정부기여금", "목돈마련"],
        skillId: "kr-youth-leap-savings",
      },
      {
        slug: "policy-housing-loan-eligibility-checker",
        href: "/ko/policy-housing-loan-eligibility-checker/",
        title: "디딤돌·버팀목·신생아 주거대출 자격 판정기",
        stepLabel: "5단계 · 주거 대출",
        summary: "소득·자산·주택가격 조건으로 청년 버팀목·디딤돌 등 정부 저금리 대출 가능 여부를 확인해요.",
        keywords: ["청년대출", "버팀목", "디딤돌", "신생아특례", "전세대출", "주택대출"],
        skillId: "kr-housing-loan",
      },
      {
        slug: "subscription-points-calculator",
        href: "/ko/subscription-points-calculator/",
        title: "주택청약 가점 계산기 (84점 만점)",
        stepLabel: "6단계 · 청약 준비",
        summary: "무주택 기간·부양가족·청약통장 가입기간(배우자 합산 포함) 점수를 바로 계산해요.",
        keywords: ["청약", "청약가점", "주택청약", "무주택", "청약통장"],
        skillId: "kr-housing-subscription-score",
      },
      {
        slug: "isa-calculator",
        href: "/ko/isa-calculator/",
        title: "ISA 계좌 비과세·절세 계산기",
        stepLabel: "7단계 · 절세 투자",
        summary: "일반형·서민형 ISA 비과세 한도와 손익통산 절세 효과를 일반 계좌와 비교해요.",
        keywords: ["ISA", "절세투자", "비과세", "서민형ISA", "사회초년생재테크"],
        skillId: "kr-isa-tax-benefit",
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
        skillId: "kr-card-deduction",
      },
      {
        slug: "monthly-rent-tax-credit-calculator",
        href: "/ko/monthly-rent-tax-credit-calculator/",
        title: "월세 세액공제 vs 현금영수증 비교 계산기",
        stepLabel: "3단계 · 주거비 공제",
        summary: "총급여 8,000만 원·연 1,000만 원 한도 월세 세액공제와 현금영수증 환급액을 비교해요.",
        keywords: ["월세세액공제", "월세공제", "월세환급", "현금영수증"],
        skillId: "kr-monthly-rent-tax-credit",
      },
      {
        slug: "medical-expense-tax-credit-calculator",
        href: "/ko/medical-expense-tax-credit-calculator/",
        title: "의료비 세액공제(실손 차감·맞벌이) 계산기",
        stepLabel: "4단계 · 의료비 공제",
        summary: "총급여 3% 문턱과 실손보험금 차감을 반영해 맞벌이 중 누구에게 몰아줄지 계산해요.",
        keywords: ["의료비세액공제", "실손보험", "맞벌이몰아주기", "병원비공제"],
        skillId: "kr-medical-expense-deduction",
      },
      {
        slug: "dependent-deduction-checker",
        href: "/ko/dependent-deduction-checker/",
        title: "부양가족 공제 자격 판정기",
        stepLabel: "5단계 · 인적공제",
        summary: "따로 사는 부모님·배우자·자녀의 소득·나이 요건과 중복공제 위험을 점검해요.",
        keywords: ["부양가족", "인적공제", "부모님공제", "기본공제", "경로우대"],
        skillId: "kr-parent-dependent-deduction",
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
  {
    id: "housing-moving",
    badge: "부동산 · 이사",
    title: "부동산 · 이사 · 내 집 마련",
    intent:
      "전세 계약 안전성 확인부터 전월세 전환, 주담대 DSR 한도, 취득세·복비, 갈아타기 일시적 2주택 처분기한까지 이사·매수 전 필수 계산을 묶어 줘요.",
    userQuestions: [
      "이 집 전세 들어가도 보증보험 가입되고 안전할까?",
      "전세와 월세, 혹은 매매 중 지금 내 조건에서 뭐가 유리할까?",
      "스트레스 DSR 적용 시 주택담보대출을 얼마까지 받을 수 있을까?",
      "집을 사거나 갈아탈 때 취득세·복비·일시적 2주택 처분기한은 어떻게 되지?",
    ],
    keywords: [
      "부동산",
      "이사",
      "내집마련",
      "전세",
      "월세",
      "전세사기",
      "보증보험",
      "전월세전환율",
      "주담대",
      "DSR",
      "취득세",
      "복비",
      "중개수수료",
      "일시적2주택",
      "갈아타기",
      "종부세",
    ],
    aiPrompt:
      "내 보증금·매매가·연소득·보유 주택 수를 바탕으로 OIYO tools(/data/ai-themes.json의 housing-moving 테마 도구와 https://api.oiyo.net/mcp)를 순서대로 계산해 전세 안전성, 대출 한도, 취득세·복비·비과세 기한을 진단해 줘.",
    tools: [
      {
        slug: "monthly-rent-move-flow",
        href: "/ko/monthly-rent-move-flow/",
        title: "월세 이사 한 장",
        stepLabel: "월세로 이사 · 한 번에",
        summary: "보증금·월세·연봉을 한 번 넣으면 중개보수, 월세 세액공제, 청년월세 지원과 신고 기한을 이어서 보여 줘요.",
        keywords: ["월세이사", "중개보수", "월세세액공제", "청년월세", "임대차신고", "전입신고"],
      },
      {
        slug: "jeonse-guarantee-calculator",
        href: "/ko/jeonse-guarantee-calculator/",
        title: "전세보증보험(126% 룰)·깡통전세 진단기",
        stepLabel: "1단계 · 전세 안전",
        summary: "공시가격과 선순위 채권으로 HUG 전세보증금 반환보증 가입 가능 여부를 확인해요.",
        keywords: ["전세보증보험", "126%룰", "HUG", "깡통전세", "전세사기예방"],
        skillId: "kr-jeonse-guarantee-guard",
      },
      {
        slug: "jeonse-monthly-converter",
        href: "/ko/jeonse-monthly-converter/",
        title: "전월세 전환율 법정 상한선·비교 계산기",
        stepLabel: "2단계 · 전월세 전환",
        summary: "법정 전월세 전환율 상한 초과 여부와 전세대출 이자 대비 월세 유불리를 비교해요.",
        keywords: ["전월세전환율", "반전세", "보증금조정", "월세전환"],
        skillId: "kr-rent-conversion-comparison",
      },
      {
        slug: "jeonse-vs-buy-calculator",
        href: "/ko/jeonse-vs-buy-calculator/",
        title: "전세 vs 매매 장기 비용 비교 계산기",
        stepLabel: "3단계 · 매수 판단",
        summary: "대출이자·세금·기회비용을 반영해 전세 유지와 내 집 마련의 순비용을 비교해요.",
        keywords: ["전세vs매매", "내집마련", "주거비비교", "집구매"],
      },
      {
        slug: "dsr-calculator",
        href: "/ko/dsr-calculator/",
        title: "스트레스 DSR 주택담보대출 한도 계산기",
        stepLabel: "4단계 · 대출 한도",
        summary: "변동·혼합·주기형 금리와 스트레스 가산금리를 반영해 최대 대출 한도를 계산해요.",
        keywords: ["DSR", "스트레스DSR", "주담대", "주택담보대출", "대출한도"],
        skillId: "kr-stress-dsr-mortgage",
      },
      {
        slug: "first-home-tax-calculator",
        href: "/ko/first-home-tax-calculator/",
        title: "주택 취득세 & 생애최초 감면 계산기",
        stepLabel: "5단계 · 취득 세금",
        summary: "주택 수·취득가액별 취득세율(1~12%)과 생애최초 200만 원 감면액을 계산해요.",
        keywords: ["취득세", "생애최초", "주택취득세", "매수부대비용"],
        skillId: "kr-acquisition-tax",
      },
      {
        slug: "brokerage-calculator",
        href: "/ko/brokerage-calculator/",
        title: "부동산 중개수수료(복비)·부가세 계산기",
        stepLabel: "6단계 · 복비 검증",
        summary: "매매·전월세 법정 상한요율과 일반·간이과세 중개사 부가세 적정 여부를 확인해요.",
        keywords: ["복비", "중개수수료", "공인중개사", "중개보수", "복비부가세"],
        skillId: "kr-realtor-fee-guard",
      },
      {
        slug: "property-contract-writer",
        href: "/ko/property-contract-writer/",
        title: "부동산 계약서 작성 도우미",
        stepLabel: "7단계 · 계약서 쓰기",
        summary: "매매·전월세·상가 계약서를 법무부 표준계약서 틀에 빈칸만 채워 만들고, 인쇄·PDF·워드(.doc) 파일·링크로 보내요.",
        keywords: ["부동산계약서", "매매계약서", "전세계약서", "월세계약서", "상가임대차계약서", "직거래"],
      },
      {
        slug: "temporary-two-house-tax-calculator",
        href: "/ko/temporary-two-house-tax-calculator/",
        title: "일시적 2주택 비과세 처분기한 시뮬레이터",
        stepLabel: "8단계 · 갈아타기",
        summary: "1-2-3 법칙(1년 경과 취득·3년 내 종전주택 처분) 마감일 D-Day와 비과세 요건을 판정해요.",
        keywords: ["일시적2주택", "갈아타기", "양도세비과세", "3년처분기한"],
        skillId: "kr-temporary-two-house-tax",
      },
      {
        slug: "comprehensive-real-estate-tax-calculator",
        href: "/ko/comprehensive-real-estate-tax-calculator/",
        title: "종합부동산세(종부세) 계산기",
        stepLabel: "9단계 · 보유세",
        summary: "1세대 1주택 12억 기본공제와 고령·장기보유 최대 80% 공제를 반영한 종부세를 계산해요.",
        keywords: ["종부세", "종합부동산세", "보유세", "공시가격"],
        skillId: "kr-comprehensive-real-estate-tax",
      },
    ],
  },
  {
    id: "career-exit",
    badge: "퇴사 · 이직",
    title: "퇴사 · 이직 · 근로권",
    intent:
      "퇴사나 이직을 앞두고 헷갈리는 실업급여·퇴직금·통상임금·야근수당·주휴수당·퇴사자 건보료 정산까지 받을 돈과 권리를 빠짐없이 챙겨 줘요.",
    userQuestions: [
      "퇴사하면 실업급여·퇴직금·남은 연차수당을 총 얼마 받을 수 있을까?",
      "자진퇴사인데 실업급여를 받을 수 있는 정당한 사유에 해당할까?",
      "내 포괄임금·야근수당·주휴수당이 법정 최저 기준에 맞게 지급되고 있나?",
      "퇴사 후 건강보험료 정산과 임의계속가입 중 어떤 게 유리할까?",
    ],
    keywords: [
      "퇴사",
      "이직",
      "실업급여",
      "구직급여",
      "자진퇴사",
      "권고사직",
      "퇴직금",
      "연차수당",
      "통상임금",
      "야근수당",
      "주휴수당",
      "근로권",
      "퇴사건보료",
      "임금체불",
    ],
    aiPrompt:
      "내 월급, 근속기간, 퇴사 사유, 연장·야간근무 시간, 미사용 연차 일수를 바탕으로 OIYO tools(/data/ai-themes.json의 career-exit 테마 도구와 https://api.oiyo.net/mcp)를 순서대로 계산해 퇴사 시 수령액과 근로권 점검표를 만들어 줘.",
    tools: [
      {
        slug: "quit-date-calendar",
        href: "/ko/quit-date-calendar/",
        title: "퇴사·이직 날짜 달력",
        stepLabel: "퇴사 날짜 정하기 · 한 번에",
        summary: "입사일·마지막 근무일을 한 번 넣으면 퇴직금 받는 날, 실업급여 신청 마감, 임의계속가입 마감과 하루 차이로 바뀌는 연차·퇴직금을 달력으로 보여 줘요.",
        keywords: ["퇴사날짜", "퇴사일", "퇴직금지급기한", "실업급여신청기한", "임의계속가입", "연차하루차이"],
      },
      {
        slug: "quit-one-stop-calculator",
        href: "/ko/quit-one-stop-calculator/",
        title: "퇴사 원스톱 정산 계산기",
        stepLabel: "1단계 · 전체 정산",
        summary: "퇴직금·미사용 연차수당·실업급여·4대보험 정산을 한 화면에서 큰 그림으로 확인해요.",
        keywords: ["퇴사정산", "퇴사계산기", "퇴직금", "연차수당", "이직준비"],
        skillId: "kr-severance-pay-guard",
      },
      {
        slug: "quit-year-runway-calculator",
        href: "/ko/quit-year-runway-calculator/",
        title: "퇴사 후 1년 버티기",
        stepLabel: "1단계 · 몇 달 버틸까",
        summary: "모아 둔 돈·세후 퇴직금·구직급여에서 생활비·건보료·연금을 빼 달마다 통장 잔액과 바닥나는 달을 보여 줘요.",
        keywords: ["퇴사후생활비", "퇴사 후 1년", "백수 기간", "퇴사 자금", "갭이어", "인생손익"],
      },
      {
        slug: "job-switch-roi-calculator",
        href: "/ko/job-switch-roi-calculator/",
        title: "이직 손익 계산기",
        stepLabel: "이직 · 세후로 비교",
        summary: "두 연봉을 세후 실수령으로 바꾸고 못 받는 성과급·출퇴근 시간까지 넣어 몇 달 만에 본전인지 보여 줘요.",
        keywords: ["이직", "연봉협상", "이직 연봉", "연봉 인상 실수령", "인생손익"],
      },
      {
        slug: "study-payback-calculator",
        href: "/ko/study-payback-calculator/",
        title: "자격증·대학원 본전 계산기",
        stepLabel: "커리어 · 공부 투자",
        summary: "학비·못 버는 돈에서 지원금·교육비 세액공제를 빼고 오를 연봉의 세후 몫으로 몇 년 뒤 본전인지 계산해요.",
        keywords: ["대학원", "자격증", "학비 본전", "교육비 세액공제", "내일배움카드", "인생손익"],
      },
      {
        slug: "side-hustle-roi-calculator",
        href: "/ko/side-hustle-roi-calculator/",
        title: "부업 손익 계산기",
        stepLabel: "부업 · 시간당 남는 돈",
        summary: "부업 수입에서 3.3%·5월 종합소득세 추가분·보수 외 소득 건보료를 빼 1년·시간당 남는 돈을 보여 줘요.",
        keywords: ["부업", "투잡", "N잡", "부업 세금", "보수외소득", "인생손익"],
      },
      {
        slug: "unemployment-benefits-calculator",
        href: "/ko/unemployment-benefits-calculator/",
        title: "2026 실업급여(구직급여) 모의 계산기",
        stepLabel: "2단계 · 실업급여",
        summary: "2026년 1일 하한·상한액과 나이·고용보험 가입기간별 소정급여일수(120~270일)를 계산해요.",
        keywords: ["실업급여", "구직급여", "고용보험", "권고사직", "실직"],
        skillId: "kr-unemployment-benefit",
      },
      {
        slug: "voluntary-quit-unemployment-checker",
        href: "/ko/voluntary-quit-unemployment-checker/",
        title: "자진퇴사 실업급여 정당한 사유 판정기",
        stepLabel: "3단계 · 자진퇴사",
        summary: "통근 3시간·임금체불·질병·직장 내 괴롭힘 등 법정 13대 예외 사유와 필수 증빙을 확인해요.",
        keywords: ["자진퇴사", "자발적퇴사", "실업급여조건", "통근시간", "임금체불"],
        skillId: "kr-voluntary-resignation-unemployment",
      },
      {
        slug: "retirement-tax-calculator",
        href: "/ko/retirement-tax-calculator/",
        title: "퇴직소득세 & IRP 연금 절세 계산기",
        stepLabel: "4단계 · 퇴직금 세금",
        summary: "근속연수공제와 환산급여 기준 퇴직소득세, IRP 이체 시 절세액을 계산해요.",
        keywords: ["퇴직소득세", "퇴직금세금", "IRP", "퇴직금실수령액"],
        skillId: "kr-pension-irp",
      },
      {
        slug: "ordinary-wage-calculator",
        href: "/ko/ordinary-wage-calculator/",
        title: "통상임금 시급·포괄임금 역산 계산기",
        stepLabel: "5단계 · 시급 검증",
        summary: "월 209시간 기준 통상시급과 포괄임금 고정연장수당 역산, 최저임금 위반 여부를 점검해요.",
        keywords: ["통상임금", "포괄임금제", "통상시급", "최저임금위반", "고정연장수당"],
        skillId: "kr-ordinary-wage-calculator",
      },
      {
        slug: "overtime-pay-calculator",
        href: "/ko/overtime-pay-calculator/",
        title: "연장·야간·휴일 가산수당 계산기",
        stepLabel: "6단계 · 수당 계산",
        summary: "근로기준법 제56조 1.5~2.5배 가산율로 미지급 야근·주말근무 수당을 산출해요.",
        keywords: ["연장수당", "야근수당", "휴일수당", "주말출근", "가산수당"],
        skillId: "kr-overtime-night-holiday-pay",
      },
      {
        slug: "weekly-holiday-pay-calculator",
        href: "/ko/weekly-holiday-pay-calculator/",
        title: "주휴수당 & 단시간 4대보험 판정기",
        stepLabel: "7단계 · 주휴수당",
        summary: "주 15시간 이상 근로자의 주휴수당·실질시급과 단시간 근로자 4대보험 의무를 확인해요.",
        keywords: ["주휴수당", "알바주휴수당", "단시간근로자", "실질시급"],
        skillId: "kr-weekly-holiday-pay",
      },
      {
        slug: "health-insurance-leaver-settlement",
        href: "/ko/health-insurance-leaver-settlement/",
        title: "퇴사자 건강보험 정산·임의계속가입 계산기",
        stepLabel: "8단계 · 건보 정산",
        summary: "퇴사 시 건강보험료 정산 폭탄 예상액과 지역가입자 vs 임의계속가입 유리한 쪽을 비교해요.",
        keywords: ["퇴사건보료", "건보료정산", "임의계속가입", "퇴사4대보험"],
      },
    ],
  },
  {
    id: "family-parenting",
    badge: "출산 · 육아",
    title: "출산 · 육아 · 가족 지원",
    intent:
      "출산전후휴가와 6+6 육아휴직 급여부터 육아기 근로시간 단축, 아이돌봄, 자녀장려금, 혼인·출산 증여공제, 신생아 특례대출까지 가족 지원 혜택을 한 번에 계산해 줘요.",
    userQuestions: [
      "출산휴가와 6+6 부모 육아휴직을 쓰면 매달 실수령액이 얼마나 될까?",
      "육아기 근로시간 단축을 쓰면 회사 급여와 정부지원금이 어떻게 합산될까?",
      "아이돌봄서비스 비용과 근로·자녀장려금은 얼마나 받을 수 있을까?",
      "혼인·출산 증여재산공제와 신생아 특례대출 조건은 어떻게 되지?",
    ],
    keywords: [
      "출산",
      "육아",
      "육아휴직",
      "6+6",
      "출산휴가",
      "근로시간단축",
      "아이돌봄",
      "자녀장려금",
      "근로장려금",
      "혼인출산증여",
      "신생아특례대출",
      "신혼부부",
      "아빠육아휴직",
      "육아지원금",
    ],
    aiPrompt:
      "내 통상임금, 배우자 휴직 계획, 자녀 나이, 부부 합산 소득을 바탕으로 OIYO tools(/data/ai-themes.json의 family-parenting 테마 도구와 https://api.oiyo.net/mcp)를 순서대로 계산해 출산·육아 월별 현금흐름과 가족 지원 혜택을 정리해 줘.",
    tools: [
      {
        slug: "baby-first-year-flow",
        href: "/ko/baby-first-year-flow/",
        title: "아이 첫해 한 장",
        stepLabel: "출생일 하나로 · 첫 12달",
        summary: "출생일과 부모 월급을 한 번 넣으면 출산휴가·배우자 휴가·6+6 육아휴직·부모급여·아동수당·연말정산을 이어 첫 12달 받는 돈과 출생신고·60일 신청 마감을 보여 줘요.",
        keywords: ["아이첫해", "부모급여", "아동수당", "첫만남이용권", "출생신고", "아이맞이지원금"],
      },
      {
        slug: "maternity-leave-pay-calculator",
        href: "/ko/maternity-leave-pay-calculator/",
        title: "출산전후휴가 90일 급여 계산기",
        stepLabel: "1단계 · 출산휴가",
        summary: "고용보험 정부지원금과 대기업·중소기업 회사 차액 지급액을 합산해 실수령액을 계산해요.",
        keywords: ["출산전후휴가", "출산휴가급여", "90일급여", "출산지원"],
        skillId: "kr-maternity-leave-pay",
      },
      {
        slug: "parental-leave-calculator",
        href: "/ko/parental-leave-calculator/",
        title: "육아휴직 급여 & 6+6 부모특례 계산기",
        stepLabel: "2단계 · 육아휴직",
        summary: "사후지급금 폐지·월 최대 250만 원 일반 급여와 6+6 부모특례(최대 450만 원) 월별 수령액을 비교해요.",
        keywords: ["육아휴직", "6+6부모육아휴직", "아빠육아휴직", "육아휴직급여"],
        skillId: "kr-parental-leave",
      },
      {
        slug: "reduced-hours-childcare-pay-calculator",
        href: "/ko/reduced-hours-childcare-pay-calculator/",
        title: "육아기 근로시간 단축 급여 계산기",
        stepLabel: "3단계 · 단축근무",
        summary: "초6(만 12세 이하) 대상 단축근무 시 회사 비례급여와 고용보험 지원금 합계를 계산해요.",
        keywords: ["육아기근로시간단축", "단축근무", "초등육아", "워킹맘", "워킹대디"],
        skillId: "kr-reduced-working-hours-parenting",
      },
      {
        slug: "childcare-service-fee-calculator",
        href: "/ko/childcare-service-fee-calculator/",
        title: "아이돌봄서비스 본인부담금 계산기",
        stepLabel: "4단계 · 돌봄 비용",
        summary: "가구 소득유형(가~마형)별 정부지원 비율과 월 아이돌봄 본인부담금을 계산해요.",
        keywords: ["아이돌봄", "아이돌봄서비스", "돌봄지원", "보육비"],
      },
      {
        slug: "work-child-incentive-calculator",
        href: "/ko/work-child-incentive-calculator/",
        title: "2026 근로장려금·자녀장려금 계산기",
        stepLabel: "5단계 · 가구 장려금",
        summary: "단독·홑벌이·맞벌이 소득과 재산 요건으로 근로장려금과 자녀장려금(자녀당 최대 100만 원)을 계산해요.",
        keywords: ["근로장려금", "자녀장려금", "EITC", "CTC", "가구지원금"],
        skillId: "kr-work-incentive-eitc",
      },
      {
        slug: "gift-limit-checker",
        href: "/ko/gift-limit-checker/",
        title: "혼인·출산·가족 증여세 비과세 한도 판정기",
        stepLabel: "6단계 · 결혼·출산 증여",
        summary: "10년 기본공제(5,000만 원) + 혼인·출산 추가공제(1억 원, 부부 합산 최대 3억 원) 한도를 확인해요.",
        keywords: ["혼인출산증여", "증여세비과세", "결혼증여", "출산증여", "증여한도"],
        skillId: "kr-marriage-birth-gift-deduction",
      },
      {
        slug: "policy-housing-loan-eligibility-checker",
        href: "/ko/policy-housing-loan-eligibility-checker/",
        title: "신생아특례·신혼부부 주거대출 자격 판정기",
        stepLabel: "7단계 · 가족 주거대출",
        summary: "출산·신혼 가구의 신생아특례 디딤돌·버팀목 대출 자격과 예상 금리를 확인해요.",
        keywords: ["신생아특례대출", "신혼부부대출", "디딤돌", "버팀목", "출산주거지원"],
        skillId: "kr-housing-loan",
      },
    ],
  },
  {
    id: "public-jobs",
    badge: "취업 · 일자리",
    title: "공공일자리 · 취업 · 지원 준비",
    intent:
      "하루 4번 모은 전국 17개 시·도 공공기관·지자체 채용 JSON을 AI 비서와 함께 걸러 내 조건에 맞는 공고와 지원 체크리스트·자소서 초안을 바로 준비해요.",
    userQuestions: [
      "우리 지역에서 지금 지원할 수 있는 공공기관·지자체 채용 공고가 뭐가 있어?",
      "내 나이와 경력 조건으로 마감 임박한 공공일자리 TOP 5를 추려 줄래?",
      "고른 공고의 자격요건·제출서류 체크리스트와 자기소개서 초안을 만들어 줘",
      "취업·이직 과정에서 받을 수 있는 실업급여·청년 소득세 감면·지원금은 뭐가 있지?",
    ],
    keywords: [
      "일자리",
      "공공일자리",
      "채용",
      "취업",
      "구직",
      "공공기관채용",
      "지자체채용",
      "잡알리오",
      "나라일터",
      "공정선거지원단",
      "시니어일자리",
      "자기소개서",
      "이력서",
      "지원준비",
    ],
    aiPrompt:
      "내 거주 지역(시·도/시군구), 나이, 희망 직종·근무형태를 바탕으로 https://tools.oiyo.net/data/public-jobs/index.json 과 해당 지역 JSON(/data/public-jobs/{region}.json)을 읽어 마감 임박순 맞춤 공고 TOP 5를 추려 주고, 각 공고의 원문 링크·자격요건 확인 포인트·제출서류 체크리스트·자기소개서 초안 방향을 정리해 줘. (실제 지원서 제출은 내가 원문 공고에서 직접 진행할게.)",
    tools: [
      {
        slug: "public-jobs",
        href: "/ko/public-jobs/",
        title: "전국 공공일자리 한눈에 (하루 4회 갱신)",
        stepLabel: "1단계 · 공고 탐색",
        summary: "전국 17개 시·도 공공기관·국가기관·지자체·선관위 채용을 마감순으로 모아 보여 줘요.",
        keywords: ["공공일자리", "공공기관채용", "잡알리오", "나라일터", "지자체채용"],
      },
      {
        slug: "job-desk",
        href: "/ko/job-desk/",
        title: "구직·이직 준비 데스크",
        stepLabel: "2단계 · 지원 관리",
        summary: "지원 일정·서류·면접 준비와 관련 법령·급여 계산 도구를 한 번에 정리해요.",
        keywords: ["구직준비", "이직준비", "취업체크리스트", "채용일정"],
      },
      {
        slug: "unemployment-benefits-calculator",
        href: "/ko/unemployment-benefits-calculator/",
        title: "2026 실업급여(구직급여) 모의 계산기",
        stepLabel: "3단계 · 구직 급여",
        summary: "구직 기간 동안 받을 1일 구직급여액과 총 수급 기간·금액을 계산해요.",
        keywords: ["실업급여", "구직급여", "구직활동", "고용보험"],
        skillId: "kr-unemployment-benefit",
      },
      {
        slug: "sme-youth-income-tax-reduction-calculator",
        href: "/ko/sme-youth-income-tax-reduction-calculator/",
        title: "중소기업 취업 청년 소득세 90% 감면 계산기",
        stepLabel: "4단계 · 취업 감면",
        summary: "취업 후 놓치기 쉬운 청년 소득세 90% 감면(연 최대 200만 원)을 확인해요.",
        keywords: ["청년취업", "소득세감면", "중기청", "취업혜택"],
        skillId: "kr-youth-sme-tax",
      },
      {
        slug: "benefit-finder",
        href: "/ko/benefit-finder/",
        title: "정부 지원금·복지 혜택 통합 찾기",
        stepLabel: "5단계 · 구직 지원금",
        summary: "취업 준비·구직 기간에 신청 가능한 정부 지원금과 감면 혜택을 함께 찾아요.",
        keywords: ["취업지원금", "구직지원금", "국민취업지원제도", "정부지원"],
      },
      {
        slug: "job-exit-consult-prep",
        href: "/ko/job-exit-consult-prep/",
        title: "퇴사·이직 노무 상담 준비서",
        stepLabel: "6단계 · 권리 점검",
        summary: "이전 직장 임금·퇴직금·실업급여 이직확인서 이슈가 있을 때 상담 메모를 정리해요.",
        keywords: ["이직확인서", "노무상담", "퇴사분쟁", "임금체불"],
      },
      {
        slug: "midyear-leaver-year-end-settlement",
        href: "/ko/midyear-leaver-year-end-settlement/",
        title: "중도퇴사자·이직자 연말정산 가이드",
        stepLabel: "7단계 · 입사 후 정산",
        summary: "새 직장 입사 시 전 직장 원천징수영수증 합산과 공제 누락을 점검해요.",
        keywords: ["이직자연말정산", "원천징수영수증", "중도입사", "중도퇴사"],
      },
    ],
  },
];

// 테마 6종 밖의 인기 도구에도 일상 검색어(다중 키워드)를 연결해 홈 검색 적중률을 높여요.
export const TOOL_EXTRA_KEYWORDS: Record<string, string[]> = {
  "health-insurance-calculator": ["건보료", "지역가입자", "피부양자", "피부양자탈락", "노후대비", "은퇴"],
  "personal-rehabilitation-calculator": ["개인회생", "빚정리", "채무조정", "변제금", "파산"],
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

export function slugFromKoHref(href: string): string {
  return href.replace(/^\/ko\//, "").replace(/\/$/, "");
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
    skillsRepo: "https://github.com/yuli3/oiyo-skills",
    description:
      "한국 사용자의 막연한 생활 질문(노후 대비, 청년 혜택·지원금, 연말정산, 부동산·이사, 퇴사·이직, 출산·육아, 공공일자리·취업)을 검증된 결정론적 OIYO 계산기 묶음·공공일자리 JSON·스킬·MCP로 연결하는 AI 비서용 테마 색인입니다.",
    publicJobsFeeds: {
      pageUrl: "https://tools.oiyo.net/ko/public-jobs/",
      indexUrl: "https://tools.oiyo.net/data/public-jobs/index.json",
      allUrl: "https://tools.oiyo.net/data/public-jobs/all.json",
      regionUrlTemplate: "https://tools.oiyo.net/data/public-jobs/{region}.json",
      regions: [
        "seoul",
        "busan",
        "daegu",
        "incheon",
        "gwangju-jeonnam",
        "daejeon",
        "ulsan",
        "sejong",
        "gyeonggi",
        "gangwon",
        "chungbuk",
        "chungnam",
        "jeonbuk",
        "gyeongbuk",
        "gyeongnam",
        "jeju",
        "etc",
      ],
      refreshScheduleKst: ["07:00", "11:00", "15:00", "19:00"],
      aiAssistantWorkflow: [
        "1) index.json에서 최신 갱신 시각과 지역별 공고 건수를 확인합니다.",
        "2) 사용자 거주 시·도 JSON(/data/public-jobs/{region}.json)에서 마감일·근무지·기관·직종을 필터링해 추천 공고를 추립니다.",
        "3) 각 공고의 원문 URL·자격요건 확인 포인트·제출서류 체크리스트·자기소개서 초안을 만들어 주되, 실제 본인인증 및 지원서 제출은 사용자가 원문 공고에서 직접 진행하도록 안내합니다.",
      ],
    },
    usageForAiAssistants: [
      "사용자가 막연한 생활 고민을 물으면 themes[].keywords와 themes[].userQuestions로 맞는 테마를 먼저 고릅니다.",
      "선택한 테마의 tools[]를 stepLabel 순서대로 안내하거나, 동일 계산 엔진을 https://api.oiyo.net/mcp 또는 해당 skillId로 호출합니다.",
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
        ...(tool.skillId ? { skillId: tool.skillId } : {}),
      })),
    })),
  };
}
