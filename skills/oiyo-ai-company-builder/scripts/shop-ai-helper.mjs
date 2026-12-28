// GENERATED from tools-oiyo src/lib/shop-ai-helper.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// 우리 가게 AI 도입 도우미 (2026-12-22). 세운: "소규모 자영업자가 본인 장사에 AX를 하려고 한다면.
// 욕구 확인, 불명확하면 되묻기, 여러 가지 제안, 시안 보여주기, 템플릿·사용사례 보여주기."
// 흐름: 가게 정보·고민 고르기 → (모자라면) 되묻기 → 할 일 제안 순위 → 알맞은 형태 → 대시보드 시안 → 꾸러미(표·AI 지침·계획).
// 계산은 브라우저 안에서만 해요. 세금·법 판단을 하지 않고, 특정 유료 서비스를 소개하지 않아요.

export const SHOP_AS_OF = "2026-12-22";

                                                                                                                    
                                             
                                                                                                                                 
                                                                                    
                                              
                                                     
                                                                   

export const INDUSTRIES                                                    = {
  food: { label: "음식점·카페", noun: "가게" },
  retail: { label: "동네 가게·소매", noun: "가게" },
  online: { label: "온라인 판매", noun: "쇼핑몰" },
  beauty: { label: "미용·네일·피부", noun: "숍" },
  lesson: { label: "학원·교습·공방", noun: "교실" },
  stay: { label: "숙박·펜션", noun: "숙소" },
  service: { label: "수리·청소 같은 출장 일", noun: "업체" },
  office: { label: "1인 사무·전문 서비스", noun: "사무실" },
  other: { label: "기타", noun: "사업장" },
};

export const SIZES                                  = {
  solo: { label: "혼자" },
  small: { label: "2~4명" },
  team: { label: "5명 이상" },
};

export const PAINS                                                = {
  inquiry: { label: "손님 문의 답장", hint: "같은 질문(가격·위치·영업시간)에 하루 여러 번 답해요." },
  review: { label: "리뷰 답글·평판", hint: "배달앱·지도 리뷰에 답글을 못 달고 밀려요." },
  promo: { label: "홍보 글·사진", hint: "SNS·소식 글을 뭘 써야 할지 몰라 미뤄요." },
  stock: { label: "재고·발주", hint: "재료·상품이 떨어지거나 너무 많이 남아요." },
  noshow: { label: "예약·노쇼", hint: "예약 확인 연락과 노쇼 때문에 손해를 봐요." },
  money: { label: "매출·지출 정리", hint: "이번 달 얼마 남았는지 바로 모르겠어요." },
  tax: { label: "세금·신고 기한", hint: "부가세·종합소득세·원천세 기한을 놓칠까 걱정돼요." },
  staff: { label: "근무표·직원 교육", hint: "근무표·주휴수당·새 직원 교육에 시간이 들어요." },
  price: { label: "가격·원가", hint: "재료값이 올라 가격을 올려야 할지 모르겠어요." },
  repeat: { label: "단골 다시 오게 하기", hint: "한 번 온 손님이 다시 오지 않아요." },
  docs: { label: "안내문·계약서", hint: "안내문·환불 규정·계약서를 매번 새로 써요." },
};

export const CHANNELS                                     = {
  store: { label: "매장" },
  delivery: { label: "배달앱" },
  online: { label: "온라인몰·스마트스토어" },
  booking: { label: "예약(지도·앱)" },
  sns: { label: "인스타·블로그" },
  kakao: { label: "카카오톡 채널" },
};

export const LEVELS                                                 = {
  none: { label: "안 써 봤어요", hint: "대화창에 붙여 넣기만 하면 되는 것부터 드려요." },
  some: { label: "가끔 써요", hint: "가게 지침을 넣은 AI 비서와 표를 같이 써요." },
  daily: { label: "매일 써요", hint: "자동화와 표 연결까지 제안해요." },
};

export const BUDGETS                                                 = {
  free: { label: "무료로만", cap: 0 },
  low: { label: "월 3만 원까지", cap: 30000 },
  mid: { label: "월 10만 원까지", cap: 100000 },
  high: { label: "그 이상·지원사업 활용", cap: Number.POSITIVE_INFINITY },
};

export const FORMS                                                               = {
  assistant: {
    label: "AI 비서에 가게 지침 넣기",
    what: "쓰는 AI(ChatGPT·Claude·Gemini 등)에 가게 정보와 말투, 지킬 것을 한 번 넣어 두고 매일 답장·글·정리를 시켜요.",
    where: "ChatGPT 프로젝트, Claude 프로젝트, Gemini Gem처럼 지침을 저장하는 기능에 붙여 넣어요.",
  },
  sheet: {
    label: "구글 시트 하나로 만드는 대시보드",
    what: "매출·지출·예약·재고를 표 하나에 적고, 맨 위 요약 칸으로 오늘 볼 숫자만 봐요. AI에게는 이 표를 보여 주고 요약을 시켜요.",
    where: "아래 꾸러미의 CSV를 구글 시트나 엑셀에서 열어요.",
  },
  automation: {
    label: "자동 응답·알림 잇기",
    what: "카카오톡 채널 자동응답, 예약 확인 알림, 시트에 적으면 AI가 주간 요약을 쓰는 흐름처럼 사람이 안 눌러도 도는 일을 만들어요.",
    where: "이미 쓰는 서비스의 자동응답·알림 기능을 먼저 켜고, 모자란 곳만 AI로 채워요.",
  },
  device: {
    label: "기기·전용 서비스 들이기",
    what: "키오스크·서빙로봇·AI 전화 응대처럼 돈이 드는 장비나 서비스예요. 정부 지원사업으로 비용 일부를 받을 수 있어요.",
    where: "아래 공식 창구에서 그해 공고를 먼저 확인해요.",
  },
};

                          
             
                
                       
                
                
                          
                       
             
                                           
                        
                        
                      
                
               
                  
                 
                  
                   
                             
                 
 

export const USE_CASES            = [
  {
    id: "review-reply",
    title: "리뷰 답글 초안",
    short: "리뷰 답글",
    pains: ["review"],
    channels: ["delivery", "booking", "online"],
    form: "assistant",
    difficulty: 1,
    monthlyCost: 0,
    saves: "리뷰 10개 답글 30분 → 10분 (추정)",
    what: "리뷰를 붙여 넣으면 가게 말투로 답글 초안을 써요. 불만 리뷰는 사과·사실 확인·다음 조치 순서로 써요.",
    steps: ["답글 안 단 리뷰를 복사해요.", "아래 문장과 함께 AI에 붙여 넣어요.", "숫자·약속(환불·서비스)은 직접 고친 뒤 올려요."],
    prompt: "아래는 우리 {noun} 리뷰야. 리뷰마다 답글 초안을 2~3문장으로 써 줘. 말투는 {tone}. 칭찬엔 구체적으로 고마워하고, 불만엔 변명 없이 사과하고 다음에 바꿀 점 하나를 말해 줘. 환불·무료 제공은 약속하지 마.\n\n[리뷰 붙여 넣기]",
    example: "(가상 예시) 혼자 하는 분식집. 배달앱 리뷰가 주 40개 쌓여 답글을 못 달던 곳이 마감 뒤 10분에 몰아서 답하게 됐어요.",
    caution: "손님 이름·주소·전화번호는 지우고 붙여 넣어요.",
  },
  {
    id: "inquiry-faq",
    title: "자주 묻는 질문 답변집과 자동응답",
    short: "문의 자동응답",
    pains: ["inquiry"],
    channels: ["kakao", "booking", "sns", "online"],
    form: "automation",
    difficulty: 2,
    monthlyCost: 0,
    saves: "같은 문의 답장 하루 20~40분 → 10분 (추정)",
    what: "지난 문의를 모아 질문 10개와 답을 만들고, 카카오톡 채널·예약 앱 자동응답에 넣어요. 모르는 질문만 사람이 답해요.",
    steps: ["지난 한 달 문의를 복사해 AI에 넣고 자주 나온 질문 10개를 뽑게 해요.", "답을 가게 사실(가격·시간·주차)로 고쳐요.", "카카오톡 채널 자동응답이나 예약 앱 안내문에 넣어요."],
    prompt: "아래는 우리 {noun}에 온 손님 문의 모음이야. 자주 나온 질문 10개를 뽑고, 아래 가게 정보만 써서 짧은 답을 만들어 줘. 정보에 없는 건 '[확인 필요]'로 남겨 줘.\n\n가게 정보: {profile}\n\n[문의 붙여 넣기]",
    example: "(가상 예시) 2인 네일숍. '주차 돼요?' '젤 제거 따로예요?' 같은 질문 12개를 자동응답에 넣고 밤늦은 문의 답장이 줄었어요.",
    links: [["https://business.kakao.com/", "카카오 비즈니스 (채널 관리)"]],
  },
  {
    id: "promo-post",
    title: "이번 주 홍보 글 세 가지",
    short: "홍보 글",
    pains: ["promo"],
    channels: ["sns", "kakao", "store"],
    form: "assistant",
    difficulty: 1,
    monthlyCost: 0,
    saves: "글 하나 30분 → 10분 (추정)",
    what: "이번 주 소식(신메뉴·휴무·이벤트)을 적으면 인스타·블로그·카톡 소식용 글을 길이와 말투를 달리해 세 가지로 써요.",
    steps: ["이번 주 소식을 한두 줄로 적어요.", "사진 설명도 한 줄 붙여요.", "고른 글을 고쳐 올려요."],
    prompt: "우리 {noun} 이번 주 소식: [소식]. 사진: [사진 설명]. 인스타(해시태그 5개 이내), 블로그 첫 문단, 카카오톡 소식(3줄) 세 가지로 써 줘. 말투는 {tone}. 과장(최고·1등)은 쓰지 마.",
    example: "(가상 예시) 동네 꽃집. 월요일 아침 10분에 그 주 글 세 개를 만들어 두고 요일마다 하나씩 올려요.",
    caution: "'최고·1등·100%' 같은 말은 표시광고법상 근거가 있어야 써요.",
  },
  {
    id: "menu-board",
    title: "메뉴판·가격표·외국어 안내",
    short: "메뉴판",
    pains: ["promo", "docs"],
    industries: ["food", "beauty", "stay", "retail", "lesson"],
    form: "assistant",
    difficulty: 1,
    monthlyCost: 0,
    saves: "안내문 새로 쓰기 1시간 → 15분 (추정)",
    what: "메뉴·가격·알레르기·원산지 안내를 읽기 쉽게 다듬고 영어·일본어·중국어 안내도 만들어요.",
    steps: ["지금 메뉴판 글을 그대로 붙여 넣어요.", "외국어가 필요하면 언어를 적어요.", "원산지·알레르기·가격은 직접 다시 확인해요."],
    prompt: "아래 우리 {noun} 메뉴판을 손님이 한눈에 읽게 다시 정리해 줘. 가격은 바꾸지 말고, 메뉴마다 한 줄 설명을 붙여 줘. 영어·일본어 안내도 같은 순서로 만들어 줘.\n\n[메뉴판 붙여 넣기]",
    example: "(가상 예시) 관광지 앞 카페. 영어·일본어 메뉴를 만들어 주문 때 손짓으로 설명하던 시간이 줄었어요.",
    caution: "원산지 표시는 농수산물 원산지 표시법을 따르니 AI가 쓴 글을 그대로 믿지 말고 확인해요.",
  },
  {
    id: "sales-dashboard",
    title: "매출·지출 한눈에 보는 대시보드",
    short: "매출 대시보드",
    pains: ["money"],
    form: "sheet",
    difficulty: 2,
    monthlyCost: 0,
    saves: "월말 정리 반나절 → 30분 (추정)",
    what: "하루 매출(매장·배달·온라인)과 지출을 한 표에 적으면 이번 주·이번 달 합계와 지난주 대비가 맨 위에 보여요.",
    steps: ["꾸러미의 매출·지출 표를 구글 시트에서 열어요.", "마감 때 매출 세 칸만 적어요.", "통장·카드 내역은 통장·카드 내역 자동 정리로 한 번에 분류해 지출 표에 붙여요."],
    prompt: "아래는 우리 {noun} 이번 달 매출·지출 표야. 이번 달 남은 돈, 지난달보다 크게 늘거나 준 항목 3개, 다음 달에 줄일 수 있는 지출 하나를 쉬운 말로 알려 줘. 계산은 표 숫자만 써.\n\n[표 붙여 넣기]",
    example: "(가상 예시) 1인 반찬가게. 배달앱 수수료가 매출의 몇 %인지 처음으로 보고, 직접 주문 할인을 만들었어요.",
    links: [["/ko/my-books-desk/", "통장·카드 내역 자동 정리"], ["/ko/vat-credit-calculator/", "부가세 매입세액 공제"]],
  },
  {
    id: "stock-order",
    title: "재고·발주 표와 부족 알림",
    short: "발주 알림",
    pains: ["stock"],
    industries: ["food", "retail", "online", "beauty"],
    form: "sheet",
    difficulty: 2,
    monthlyCost: 0,
    saves: "발주 실수·폐기 줄이기 (추정)",
    what: "품목마다 지금 양과 최소 양을 적으면 '발주 필요' 칸이 켜져요. AI에게 표를 주면 거래처별 발주 문자를 써요.",
    steps: ["자주 쓰는 품목 20개만 먼저 적어요.", "마감 때 지금 양을 고쳐요.", "'발주 필요'가 켜진 줄을 AI에 주고 발주 문자를 받아요."],
    prompt: "아래는 우리 {noun} 재고 표야. '지금 양'이 '최소 양'보다 적은 품목만 골라 거래처별로 발주 문자를 써 줘. 수량은 최소 양의 2배에서 지금 양을 뺀 만큼으로 해 줘.\n\n[표 붙여 넣기]",
    example: "(가상 예시) 2인 베이커리. 버터·생크림 부족으로 오후에 문 닫던 날이 없어졌어요.",
  },
  {
    id: "booking-noshow",
    title: "예약 확인 문자와 노쇼 줄이기",
    short: "예약 확인",
    pains: ["noshow", "inquiry"],
    industries: ["food", "beauty", "lesson", "stay", "service"],
    channels: ["booking", "kakao"],
    form: "automation",
    difficulty: 2,
    monthlyCost: 0,
    saves: "노쇼 손해 줄이기 (추정)",
    what: "예약 하루 전 확인 문자 문구와 취소·환불 규정을 만들고, 예약 앱의 알림 기능을 켜요. 예약 표에 '확인했나' 칸을 둬요.",
    steps: ["지금 쓰는 예약 앱에 예약 알림·리마인드 기능이 있는지 먼저 봐요.", "AI로 확인 문자와 취소 규정 문구를 만들어요.", "규정은 예약 화면과 매장에 같이 걸어요."],
    prompt: "우리 {noun} 예약 손님에게 하루 전에 보낼 확인 문자를 3가지 길이로 써 줘. 취소는 [몇 시간] 전까지 연락해 달라는 부탁을 넣고, 말투는 {tone}. 협박처럼 들리지 않게 해 줘.",
    example: "(가상 예시) 1인 피부관리숍. 전날 확인 문자를 보내고 '확인' 칸을 두자 빈 시간에 대기 손님을 넣을 수 있었어요.",
    caution: "예약금·위약금은 소비자분쟁해결기준과 미리 알린 규정 안에서만 받아요.",
  },
  {
    id: "tax-calendar",
    title: "세금 기한 달력과 AI에게 묻기",
    short: "세금 달력",
    pains: ["tax"],
    form: "automation",
    difficulty: 1,
    monthlyCost: 0,
    saves: "기한 놓쳐 내는 가산세 막기",
    what: "휴대폰 달력에 세금 기한을 구독해 두고, 헷갈리는 건 계산 도구를 붙인 AI에게 물어요. AI 답은 홈택스·국세청 안내로 다시 확인해요.",
    steps: ["세금 달력 구독 주소를 휴대폰 달력에 넣어요.", "AI에 OIYO 계산 MCP를 붙이면 가산세·간이과세 비교를 계산해요.", "신고는 홈택스에서 직접 하거나 세무 대리인에게 맡겨요."],
    prompt: "나는 {industry} {size} 개인사업자야. 다음 3달 동안 챙길 세금·신고 기한을 날짜 순서로 알려 주고, 각각 어디서(홈택스 메뉴) 하는지 적어 줘. 모르면 모른다고 하고 국세청 안내를 확인하라고 해 줘.",
    example: "(가상 예시) 1인 온라인 판매자. 부가세 기한 알림을 달력으로 받아 전날 밤에 몰아 하던 신고를 일주일 앞당겼어요.",
    links: [["/ko/calendar-subscribe/", "세금 기한 달력 구독"], ["/ko/tax-calendar/", "세금 신고 달력"], ["/ko/general-vs-simplified-vat-calculator/", "간이 vs 일반과세"], ["/ko/tax-office-ai-kit/", "AI에 붙이는 계산 MCP"]],
  },
  {
    id: "staff-schedule",
    title: "근무표와 주휴수당 점검",
    short: "근무표",
    pains: ["staff"],
    form: "sheet",
    difficulty: 2,
    monthlyCost: 0,
    saves: "근무표 짜기 1시간 → 20분 (추정)",
    minSize: "small",
    what: "직원별 가능한 시간을 적으면 AI가 근무표 초안을 짜고, 주 15시간 이상인 사람의 주휴수당과 최저임금을 계산기로 확인해요.",
    steps: ["직원마다 되는 요일·시간을 표에 적어요.", "AI에게 근무표 초안을 받아요.", "주휴수당·최저임금은 계산기로 다시 확인해요."],
    prompt: "아래는 우리 {noun} 직원별 가능 시간과 필요한 인원표야. 한 주 근무표 초안을 표로 짜 줘. 한 사람이 하루 8시간, 주 40시간을 넘지 않게 하고, 주 15시간 이상인 사람은 표시해 줘.\n\n[표 붙여 넣기]",
    example: "(가상 예시) 아르바이트 4명인 카페. 매주 단톡방에서 하던 근무 조율을 시트 하나로 끝내요.",
    caution: "근로계약서는 꼭 써서 주고, 휴게시간·주휴수당은 근로기준법 기준으로 확인해요.",
    links: [["/ko/weekly-holiday-pay-calculator/", "주휴수당 계산기"], ["/ko/employment-contract-checker/", "근로계약서 점검"], ["/ko/labor-cost-calculator/", "인건비 계산기"]],
  },
  {
    id: "price-margin",
    title: "원가·마진과 가격 시나리오",
    short: "원가·마진",
    pains: ["price", "money"],
    form: "sheet",
    difficulty: 2,
    monthlyCost: 0,
    saves: "가격 올릴지 판단 근거 만들기",
    what: "메뉴·상품마다 재료비·포장비·수수료를 적어 마진을 보고, 가격을 500원·1,000원 올리면 몇 개 덜 팔려도 되는지 계산해요.",
    steps: ["많이 팔리는 10개만 원가 표에 적어요.", "배달앱·카드 수수료율을 넣어요.", "AI에게 가격 시나리오와 손님 안내 문구를 받아요."],
    prompt: "아래는 우리 {noun} 상품별 판매가와 원가 표야. 상품마다 마진율을 계산하고, 가격을 500원 올리면 판매량이 몇 % 줄어도 이익이 같은지 알려 줘. 표 숫자만 써서 계산해 줘.\n\n[표 붙여 넣기]",
    example: "(가상 예시) 2인 국밥집. 배달 수수료를 넣고 보니 가장 많이 팔리는 메뉴가 배달로는 남는 게 거의 없다는 걸 알았어요.",
    links: [["/ko/business-toolkit/", "경영 도구 모음"]],
  },
  {
    id: "regulars",
    title: "단골 명단과 다시 오게 하는 메시지",
    short: "단골 안부",
    pains: ["repeat"],
    channels: ["kakao", "store", "booking"],
    form: "sheet",
    difficulty: 2,
    monthlyCost: 0,
    saves: "재방문 늘리기 (추정)",
    what: "메시지 받기에 동의한 손님만 별명·마지막 방문·좋아하는 것을 적고, 30일 넘게 안 온 손님에게 보낼 안부 문구를 AI가 써요.",
    steps: ["동의를 받은 손님만 적어요(카카오톡 채널 친구도 좋아요).", "한 달에 한 번 '30일 넘음' 줄을 골라요.", "AI 문구를 고쳐 보내요."],
    prompt: "우리 {noun}에 한 달 넘게 안 온 단골에게 보낼 안부 메시지를 3가지 써 줘. 할인보다 '그동안 바뀐 점' 하나를 알려 주는 방식으로, 말투는 {tone}. 끝에 수신 거부 방법을 한 줄 넣어 줘.",
    example: "(가상 예시) 1인 미용실. 두 달째 안 온 손님에게 새 디자이너 소식을 보내고 예약이 몇 건 돌아왔어요.",
    caution: "광고성 메시지는 미리 동의를 받아야 하고(정보통신망법 제50조), 손님 연락처를 AI 대화창에 넣지 마세요.",
    links: [["/ko/privacy-law-guide/", "개인정보 길잡이"]],
  },
  {
    id: "docs-contract",
    title: "안내문·환불 규정·계약서 초안",
    short: "안내문",
    pains: ["docs"],
    form: "assistant",
    difficulty: 1,
    monthlyCost: 0,
    saves: "문서 하나 1시간 → 20분 (추정)",
    what: "휴무 안내, 환불 규정, 수강·시술 동의서 같은 문서 초안을 쓰고, 계약서는 점검 도구로 빠진 항목을 봐요.",
    steps: ["필요한 문서와 꼭 들어갈 사실을 적어요.", "AI 초안을 받아 고쳐요.", "돈·책임이 걸린 계약은 점검 도구와 전문가 확인을 거쳐요."],
    prompt: "우리 {noun}에서 쓸 [문서 이름] 초안을 써 줘. 꼭 들어갈 내용: [사실]. 손님이 읽기 쉽게 짧은 문장으로 쓰고, 법적 효력이 애매한 부분은 '[확인 필요]'로 표시해 줘.",
    example: "(가상 예시) 공방 수업. 환불 규정을 수업 안내와 같이 보여 주자 환불 다툼이 줄었어요.",
    caution: "AI 초안은 법률 검토가 아니에요. 소비자분쟁해결기준과 실제 사정을 같이 봐요.",
    links: [["/ko/freelance-contract-check/", "용역 계약 점검"], ["/ko/franchise-contract-check/", "가맹 계약 점검"]],
  },
  {
    id: "weekly-brief",
    title: "월요일 아침 가게 브리핑",
    short: "월요일 브리핑",
    pains: ["money", "review", "stock", "repeat"],
    form: "sheet",
    difficulty: 3,
    monthlyCost: 0,
    saves: "한 주 숫자 훑기 1시간 → 10분 (추정)",
    what: "대시보드 표를 AI에 주면 지난주 매출·리뷰·재고·예약에서 볼 것 세 가지와 이번 주 할 일을 한 장으로 써요. 익숙해지면 정해진 시간에 돌게 해요.",
    steps: ["대시보드 표를 한 주 동안 채워요.", "월요일에 표를 AI에 붙여 넣고 브리핑을 받아요.", "매주 쓰게 되면 AI의 예약 작업 기능으로 돌려요."],
    prompt: "아래는 우리 {noun} 지난주 대시보드 표야. ①지난주보다 달라진 숫자 3개 ②이번 주 할 일 3개 ③그냥 둬도 되는 것 1개를 쉬운 말로 써 줘. 표에 없는 건 추측하지 마.\n\n[표 붙여 넣기]",
    example: "(가상 예시) 직원 5명인 고깃집 사장님이 월요일 출근길에 브리핑을 읽고 회의 없이 할 일을 단톡방에 나눠요.",
  },
  {
    id: "product-desc",
    title: "상품 상세설명·옵션 문구",
    short: "상품 설명",
    pains: ["promo"],
    industries: ["online", "retail"],
    channels: ["online"],
    form: "assistant",
    difficulty: 1,
    monthlyCost: 0,
    saves: "상품 하나 등록 40분 → 15분 (추정)",
    what: "상품 사실(소재·크기·구성)을 적으면 상세설명, 검색용 상품명 후보, 자주 묻는 질문을 만들어요.",
    steps: ["상품 사실을 표로 적어요.", "AI 초안을 받아요.", "효능·인증 표현은 근거가 있는 것만 남겨요."],
    prompt: "아래 상품 정보로 온라인몰 상세설명(5문단), 검색용 상품명 후보 5개, 자주 묻는 질문 5개를 써 줘. 정보에 없는 효능·인증은 쓰지 마.\n\n[상품 정보]",
    example: "(가상 예시) 1인 수제청 판매자. 신상품 등록이 하루에서 한 시간으로 줄었어요.",
    caution: "식품·화장품 효능 표현은 관련 법의 광고 기준을 따라요.",
  },
  {
    id: "onboarding-manual",
    title: "새 직원 교육 매뉴얼",
    short: "직원 교육표",
    pains: ["staff"],
    form: "assistant",
    difficulty: 1,
    monthlyCost: 0,
    saves: "같은 설명 반복 줄이기 (추정)",
    minSize: "small",
    what: "오픈·마감 순서, 자주 하는 실수, 손님 응대 말을 말로 적어 주면 체크리스트와 첫 주 교육표로 정리해요.",
    steps: ["오픈·마감 때 하는 일을 생각나는 대로 적어요.", "AI에게 체크리스트로 정리하게 해요.", "인쇄해 붙이고 직원이 고친 점을 다음 판에 넣어요."],
    prompt: "아래는 우리 {noun} 오픈·마감 때 하는 일을 내가 생각나는 대로 적은 거야. 새 직원용 체크리스트(시간 순서)와 첫 주 교육 일정표를 만들어 줘.\n\n[메모 붙여 넣기]",
    example: "(가상 예시) 아르바이트가 자주 바뀌는 편의점형 가게. 체크리스트를 붙여 두고 첫날 설명이 절반으로 줄었어요.",
  },
  {
    id: "support-apply",
    title: "스마트기술·AI 지원사업 확인",
    short: "지원사업",
    pains: ["inquiry", "staff", "noshow"],
    form: "device",
    difficulty: 3,
    monthlyCost: 1,
    saves: "장비·서비스 비용 일부를 지원받기",
    what: "키오스크·서빙로봇·스마트 오더 같은 기술은 소상공인시장진흥공단 스마트상점 기술보급사업으로 비용 일부를 지원받을 수 있어요. 그해 공고 조건을 먼저 확인해요.",
    steps: ["소상공인24·스마트상점 누리집에서 그해 공고를 봐요.", "우리 가게에 맞는 기술과 자부담을 계산해요.", "모르면 소상공인 콜센터(1357)나 지역센터에 물어요."],
    prompt: "나는 {industry} {size} 소상공인이야. 정부 소상공인 디지털·AI 지원사업을 알아보려고 해. 공고에서 확인할 것(대상, 지원 비율, 자부담, 기간, 제출 서류)을 체크리스트로 만들어 줘. 지원 금액은 추측하지 말고 공고를 보라고 해 줘.",
    example: "(가상 예시) 2026년 스마트상점 기술보급사업 2차 공고는 도입 비용의 최대 70%(우대 시 더 높게)를 지원한다고 알렸어요. 해마다 조건이 바뀌니 새 공고를 확인해요.",
    links: [["https://www.sbiz24.kr/", "소상공인24"], ["https://www.semas.or.kr/", "소상공인시장진흥공단"]],
  },
];

export const OFFICIAL                             = [
  ["소상공인24", "https://www.sbiz24.kr/", "소상공인 지원사업 신청·조회 창구"],
  ["소상공인시장진흥공단", "https://www.semas.or.kr/", "스마트상점 기술보급, 지역센터 상담"],
  ["소상공인 콜센터 1357", "tel:1357", "중소벤처기업부 통합 콜센터(지원사업 문의)"],
  ["중소벤처기업부", "https://www.mss.go.kr/", "소상공인 정책·예산 발표 원문"],
  ["대한민국 정책브리핑: 2026 소상공인 지원사업", "https://www.korea.kr/multi/visualNewsView.do?newsId=148957296", "2026년 AI 활용지원(144억 원) 등 사업 목록"],
  ["국세청 홈택스", "https://hometax.go.kr/", "세금 신고·조회 원본"],
  ["개인정보보호위원회", "https://www.pipc.go.kr/", "손님 정보를 다룰 때 지킬 기준"],
];

                        
                     
             
                
                      
               
                 
                    
                
 

                           
             
              
              
                                             
                  
 

/** 고민이 비었거나 너무 많을 때, 결론을 바꾸는 질문을 먼저 되물어요. */
export const DIAG             = [
  {
    id: "after-close",
    ask: "문 닫고 나서 가장 오래 붙잡고 있는 일은요?",
    why: "시간을 가장 많이 먹는 일부터 덜어야 효과가 바로 보여요.",
    options: [
      { label: "문의·예약 답장", adds: ["inquiry", "noshow"] },
      { label: "영수증·장부 정리", adds: ["money"] },
      { label: "내일 준비·발주", adds: ["stock"] },
      { label: "SNS·리뷰", adds: ["promo", "review"] },
    ],
  },
  {
    id: "customer-says",
    ask: "손님에게 가장 자주 듣는 말은요?",
    why: "반복되는 말은 AI 답변집으로 줄일 수 있어요.",
    options: [
      { label: "예약 돼요? 몇 시까지 해요?", adds: ["inquiry", "noshow"] },
      { label: "지난번 그거 또 주세요", adds: ["repeat"] },
      { label: "리뷰 보고 왔어요", adds: ["review", "promo"] },
      { label: "가격이 좀 올랐네요", adds: ["price"] },
    ],
  },
  {
    id: "money-worry",
    ask: "돈 때문에 가장 불안한 순간은요?",
    why: "숫자를 보는 칸을 먼저 만들지, 기한 알림을 먼저 만들지가 갈려요.",
    options: [
      { label: "세금 낼 때", adds: ["tax"] },
      { label: "월말에 남는 게 없을 때", adds: ["money", "price"] },
      { label: "직원 월급날", adds: ["staff", "money"] },
      { label: "재료값이 오를 때", adds: ["price", "stock"] },
    ],
  },
  {
    id: "extra-hour",
    ask: "하루에 한 시간이 더 생기면 뭘 하고 싶어요?",
    why: "아낀 시간을 어디에 쓸지가 AI로 바꿀 일의 순서를 정해요.",
    options: [
      { label: "손님 늘리기", adds: ["promo", "repeat"] },
      { label: "새 메뉴·상품 만들기", adds: ["price", "docs"] },
      { label: "직원 가르치기", adds: ["staff"] },
      { label: "그냥 쉬기", adds: ["inquiry", "money"] },
    ],
  },
];

export const NARROW_MAX = 4;

export function clarify(input       )                                                   {
  if (input.pains.length === 0) return { questions: DIAG, reason: "고민을 아직 안 골랐어요. 아래 네 가지에 답하면 제가 골라 드려요." };
  if (input.pains.length > NARROW_MAX) {
    return {
      questions: [{
        id: "narrow",
        ask: "고른 고민 중 이번 달 안에 꼭 덜고 싶은 두 가지는요?",
        why: `한꺼번에 ${input.pains.length}가지를 바꾸면 하나도 자리 잡기 어려워요. 두 가지부터 해요.`,
        multi: true,
        options: input.pains.map((p) => ({ label: PAINS[p].label, adds: [p] })),
      }],
      reason: "고민이 많아요. 먼저 두 가지로 좁혀요.",
    };
  }
  return null;
}

/** 되묻기 답에서 고민을 모아요. 많이 나온 순서로 최대 3개. */
export function painsFromAnswers(answers                          , questions             = DIAG)         {
  const count = new Map              ();
  for (const q of questions) {
    for (const i of answers[q.id] ?? []) {
      for (const p of q.options[i]?.adds ?? []) count.set(p, (count.get(p) ?? 0) + 1);
    }
  }
  const limit = questions.length === 1 && questions[0].id === "narrow" ? 2 : 3;
  return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([p]) => p);
}

const SIZE_RANK                       = { solo: 0, small: 1, team: 2 };
const LEVEL_MAX_DIFF                        = { none: 1, some: 2, daily: 3 };

                         
                   
                
                
 

export function rankUseCases(input       )           {
  const out           = [];
  for (const u of USE_CASES) {
    if (u.minSize && SIZE_RANK[input.size] < SIZE_RANK[u.minSize]) continue;
    if (u.industries && !u.industries.includes(input.industry)) continue;
    const matched = u.pains.filter((p) => input.pains.includes(p));
    if (matched.length === 0) continue;
    const why           = [`고른 고민: ${matched.map((p) => PAINS[p].label).join(", ")}`];
    // 첫 고민이 맞으면 3점, 더 맞을 때마다 1점. 여러 고민을 한꺼번에 건드리는 큰 일이 쉬운 일을 밀어내지 않게.
    let score = 3 + (matched.length - 1);
    const ch = (u.channels ?? []).filter((c) => input.channels.includes(c));
    if (ch.length) {
      score += 1;
      why.push(`쓰는 곳: ${ch.map((c) => CHANNELS[c].label).join(", ")}`);
    }
    const over = u.difficulty - LEVEL_MAX_DIFF[input.level];
    if (over > 0) {
      score -= over * 1.5;
      why.push("지금 AI 경험보다 한 단계 어려워요. 나중 단계로 둬요.");
    } else if (u.difficulty === 1) {
      score += 0.5;
      why.push("오늘 바로 시작할 수 있어요.");
    }
    if (u.form === "device") {
      if (input.budget === "free") score -= 2;
      else if (input.budget === "high") score += 1;
    }
    out.push({ useCase: u, score, why });
  }
  return out.sort((a, b) => b.score - a.score || a.useCase.difficulty - b.useCase.difficulty);
}

                           
             
              
               
 

export function recommendForm(input       , ranked          )           {
  const score                       = { assistant: 1, sheet: 0, automation: 0, device: -1 };
  ranked.slice(0, 4).forEach((s, i) => (score[s.useCase.form] += 4 - i));
  if (input.level === "none") {
    score.assistant += 2;
    score.automation -= 1;
  }
  if (input.level === "daily") score.automation += 1;
  if (input.size === "team") score.sheet += 1;
  if (input.budget === "free") score.device -= 3;
  if (input.budget === "high") score.device += 1;
  const order = (Object.keys(score)          ).sort((a, b) => score[b] - score[a]);
  const form = order[0];
  const reasons                       = {
    assistant: input.level === "none" ? "AI를 처음 쓰시니 가입만 하면 되는 대화형 비서에 가게 지침을 넣는 데서 시작해요. 설치·연결이 없어요." : "고른 일 대부분이 글 쓰기·답장이라, 가게 지침을 저장한 AI 비서 하나로 가장 많이 덜어요.",
    sheet: "고른 일이 숫자(매출·재고·근무)를 보는 일이라, 표 하나를 먼저 만들고 AI는 그 표를 읽고 요약하게 해요.",
    automation: "같은 답장·알림이 반복돼요. 이미 쓰는 서비스의 자동응답·알림을 켜고 모자란 곳만 AI로 채워요.",
    device: "사람 손이 모자라 장비나 전용 서비스가 필요해 보여요. 지원사업 공고부터 확인하고 들여요.",
  };
  return { form, why: reasons[form], also: order.slice(1).filter((f) => score[f] > 0).slice(0, 2) };
}

                       
             
                
                
               
 

/** 대시보드 시안 칸. 숫자는 모두 예시예요. */
export function dashboardTiles(input       )         {
  const all                     = {
    money: { id: "money", label: "이번 주 매출", value: "1,284,000원", note: "지난주보다 +8% (예시)" },
    review: { id: "review", label: "답글 안 단 리뷰", value: "6개", note: "별점 3 이하 1개 먼저 (예시)" },
    noshow: { id: "noshow", label: "내일 예약", value: "9건", note: "확인 문자 안 간 2건 (예시)" },
    stock: { id: "stock", label: "발주 필요", value: "3품목", note: "우유·컵뚜껑·원두 (예시)" },
    tax: { id: "tax", label: "다음 신고 기한", value: "D-34", note: "부가세 확정신고 (예시)" },
    staff: { id: "staff", label: "이번 주 근무", value: "96시간", note: "주 15시간 이상인 사람 3명 (예시)" },
    repeat: { id: "repeat", label: "30일 넘게 안 온 단골", value: "14명", note: "동의한 손님만 (예시)" },
    promo: { id: "promo", label: "이번 주 올릴 글", value: "2 / 3", note: "목요일 글 남음 (예시)" },
    inquiry: { id: "inquiry", label: "답 못한 문의", value: "4건", note: "자동응답으로 11건 처리 (예시)" },
    price: { id: "price", label: "마진 낮은 상품", value: "2개", note: "배달 판매 기준 (예시)" },
    docs: { id: "docs", label: "고칠 안내문", value: "1개", note: "설 연휴 휴무 안내 (예시)" },
  };
  const picked = input.pains.map((p) => all[p]);
  if (!input.pains.includes("money")) picked.unshift(all.money);
  return picked.slice(0, 6);
}

                            
               
                  
 

const csv = (rows            ) => rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(",")).join("\n") + "\n";

const SHEETS                                                                    = {
  sales: { name: "매출", pains: ["money", "price"], rows: [["날짜", "매장", "배달", "온라인", "합계", "메모"], ["2027-01-04", "420000", "180000", "0", "=SUM(B2:D2)", "예시 줄은 지우세요"]] },
  costs: { name: "지출", pains: ["money", "tax", "price"], rows: [["날짜", "쓴 곳", "금액", "계정(재료·임차료·수수료 등)", "증빙(카드·세금계산서·현금영수증·없음)"], ["2027-01-04", "OO식자재", "86000", "재료", "카드"]] },
  stock: { name: "재고", pains: ["stock"], rows: [["품목", "단위", "지금 양", "최소 양", "거래처", "발주 필요"], ["우유", "팩", "4", "6", "OO유통", "=IF(C2<D2,\"발주\",\"\")"]] },
  booking: { name: "예약", pains: ["noshow", "inquiry"], rows: [["날짜", "시간", "별명(실명 대신)", "인원·내용", "확인 문자", "왔나"], ["2027-01-05", "18:30", "창가 손님", "2명", "보냄", ""]] },
  reviews: { name: "리뷰", pains: ["review"], rows: [["날짜", "어디(배달앱·지도·몰)", "별점", "한 줄 요약", "답글 했나", "고칠 점"], ["2027-01-04", "배달앱", "3", "국물이 식어서 왔어요", "", "포장 바꾸기"]] },
  regulars: { name: "단골", pains: ["repeat"], rows: [["별명", "마지막 방문", "좋아하는 것", "메시지 동의(예·아니오)", "동의 받은 날"], ["단골 A", "2026-12-01", "아메리카노 연하게", "예", "2026-11-10"]] },
  staff: { name: "근무", pains: ["staff"], rows: [["이름", "월", "화", "수", "목", "금", "토", "일", "주 합계(시간)", "주 15시간 이상"], ["직원 A", "4", "4", "", "4", "4", "", "", "=SUM(B2:H2)", "=IF(I2>=15,\"주휴\",\"\")"]] },
  posts: { name: "홍보", pains: ["promo"], rows: [["올릴 날", "어디", "소식", "사진", "올렸나"], ["2027-01-07", "인스타", "신메뉴 출시", "메뉴 사진 1장", ""]] },
};

export function sheetFiles(input       )              {
  const want = new Set        (["sales", "costs"]);
  for (const [id, s] of Object.entries(SHEETS)) if (s.pains.some((p) => input.pains.includes(p))) want.add(id);
  return [...want].map((id) => ({ path: `표/${SHEETS[id].name}.csv`, content: csv(SHEETS[id].rows) }));
}

const fill = (template        , input       ) => {
  const noun = input.shopName?.trim() || INDUSTRIES[input.industry].noun;
  const profile = `${INDUSTRIES[input.industry].label}, ${SIZES[input.size].label}, 쓰는 곳: ${input.channels.map((c) => CHANNELS[c].label).join("·") || "매장"}`;
  return template
    .replaceAll("{noun}", noun)
    .replaceAll("{tone}", input.tone?.trim() || "친절하고 짧게, 해요체")
    .replaceAll("{industry}", INDUSTRIES[input.industry].label)
    .replaceAll("{size}", SIZES[input.size].label === "혼자" ? "혼자 하는" : `직원 포함 ${SIZES[input.size].label}인`)
    .replaceAll("{profile}", profile);
};

export const promptFor = (u         , input       ) => fill(u.prompt, input);

/** AI 비서(프로젝트·Gem)에 붙여 넣을 가게 지침. */
export function assistantInstructions(input       , ranked          )         {
  const name = input.shopName?.trim() || `우리 ${INDUSTRIES[input.industry].noun}`;
  const top = ranked.slice(0, 4).map((s) => s.useCase);
  return [
    `# ${name} AI 비서 지침`,
    "",
    "## 가게",
    `- 업종: ${INDUSTRIES[input.industry].label}`,
    `- 규모: ${SIZES[input.size].label}`,
    `- 손님을 만나는 곳: ${input.channels.map((c) => CHANNELS[c].label).join(", ") || "매장"}`,
    `- 말투: ${input.tone?.trim() || "친절하고 짧게, 해요체"}`,
    "- 영업시간·주소·가격: [여기에 직접 적어 주세요]",
    "",
    "## 네가 도와줄 일",
    ...top.map((u, i) => `${i + 1}. ${u.title}: ${u.what}`),
    "",
    "## 지킬 것",
    "- 가게 정보에 없는 사실(가격·영업시간·재고)을 지어내지 말고 '[확인 필요]'로 남겨.",
    "- 표나 숫자를 받으면 그 숫자만 써서 계산하고, 계산 과정을 한 줄로 보여 줘.",
    "- 세금·노무·법 질문은 기한과 공식 창구(홈택스, 고용노동부, 소상공인24)를 알려 주고, 확정 판단은 하지 마.",
    "- 손님 이름·전화번호·주소가 들어오면 지우고 쓰라고 알려 줘.",
    "- 광고 글에 '최고·1등·100%' 같은 근거 없는 말을 쓰지 마.",
    "- 답은 짧게, 바로 복사해 쓸 수 있는 형태로.",
    "",
    "## 매주 월요일",
    "- 내가 표를 붙여 넣으면 달라진 숫자 3개, 이번 주 할 일 3개를 알려 줘.",
  ].join("\n");
}

                       
                   
                    
                    
 

export function roadmap(ranked          )       {
  const list = ranked.slice(0, 6).map((s) => s.useCase);
  const easy = list.filter((u) => u.difficulty === 1);
  const week1 = (easy.length ? easy : list).slice(0, 2);
  const rest = list.filter((u) => !week1.includes(u));
  return { week1, month1: rest.filter((u) => u.difficulty <= 2).slice(0, 2), month3: rest.filter((u) => u.difficulty === 3).slice(0, 2) };
}

export function planMarkdown(input       , ranked          , pick          )         {
  const plan = roadmap(ranked);
  const line = (u         ) => `- ${u.title} (${u.saves})`;
  return [
    `# AI 도입 계획 · ${input.shopName?.trim() || INDUSTRIES[input.industry].label}`,
    `만든 날 ${SHOP_AS_OF} · tools.oiyo.net/ko/shop-ai-helper/`,
    "",
    `## 추천 형태: ${FORMS[pick.form].label}`,
    pick.why,
    "",
    "## 이번 주",
    ...plan.week1.map(line),
    "",
    "## 한 달 안에",
    ...(plan.month1.length ? plan.month1.map(line) : ["- 이번 주 것이 손에 익으면 다음 고민을 골라 다시 돌려 보세요."]),
    "",
    "## 석 달 안에",
    ...(plan.month3.length ? plan.month3.map(line) : ["- 매주 쓰는 일만 자동화로 옮겨요."]),
    "",
    "## 일마다 쓸 문장",
    ...ranked.slice(0, 6).flatMap((s) => ["", `### ${s.useCase.title}`, "```", promptFor(s.useCase, input), "```"]),
    "",
    "시간 절약은 추정이에요. 세금·노무·계약의 최종 판단은 공식 창구와 전문가에게 확인하세요.",
  ].join("\n");
}

export function buildKit(input       ) {
  const ranked = rankUseCases(input);
  const pick = recommendForm(input, ranked);
  const instructions = assistantInstructions(input, ranked);
  const files              = [
    { path: "AI-비서-지침.md", content: instructions + "\n" },
    { path: "도입-계획.md", content: planMarkdown(input, ranked, pick) + "\n" },
    ...sheetFiles(input),
  ];
  return { ranked, pick, plan: roadmap(ranked), tiles: dashboardTiles(input), instructions, files };
}
