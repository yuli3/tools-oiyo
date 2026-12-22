// GENERATED from tools-oiyo src/lib/company-blueprint.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// AI 회사 설계도 (2026-12-22). 세운: "대시보드, 데이터베이스, AI native 회사 같은 구조도 각자 쓰는 AI에서 생성하기 쉽게.
// Zoho 같은 서비스처럼 도구·스킬·MCP·플러그인·API를 공개해서 사람들이 쉽게 전환하도록."
// 우리 가게 AI 도입 도우미(shop-ai-helper.ts)와 같은 입력(업종·규모·고민)을 받아, 어느 AI에서나 그대로 만들 수 있는
// 설계도(표·칸·관계, 대시보드 칸과 수식, AI 직원 역할과 승인선, 옮겨 오기 순서, 만들기 문장)를 만들어요.
// 같은 코드를 Claude 스킬(oiyo-ai-company-builder)과 api.oiyo.net MCP 도구가 씁니다.
import { CHANNELS, INDUSTRIES, PAINS, SIZES,                                    } from "./shop-ai-helper.mjs";

export const BLUEPRINT_AS_OF = "2026-12-22";

                                                                                                  
                        
              
                
                  
                     
               
                     
                                       
                     
 
                        
             
                
                  
                  
 

const T = (id        , label        , purpose        , fields         )        => ({ id, label, purpose, fields });
const f = (key        , label        , type           , extra                 = {})        => ({ key, label, type, ...extra });

export const TABLES                        = {
  sales: T("sales", "매출", "하루 마감 때 들어온 돈을 판매 경로별로 적어요.", [
    f("date", "날짜", "date", { required: true }),
    f("channel", "경로", "select", { options: ["매장", "배달앱", "온라인", "예약", "기타"], required: true }),
    f("amount", "금액", "money", { required: true }),
    f("pay", "결제", "select", { options: ["카드", "현금", "계좌", "앱 정산"] }),
    f("memo", "메모", "text"),
  ]),
  expenses: T("expenses", "지출", "나간 돈과 증빙을 적어요. 통장·카드 내역을 붙여 넣어도 돼요.", [
    f("date", "날짜", "date", { required: true }),
    f("vendor", "쓴 곳", "text", { required: true }),
    f("amount", "금액", "money", { required: true }),
    f("account", "계정", "select", { options: ["재료·상품", "임차료", "인건비", "수수료", "광고", "공과금", "소모품", "기타"] }),
    f("proof", "증빙", "select", { options: ["카드", "세금계산서", "현금영수증", "없음"] }),
  ]),
  products: T("products", "상품·메뉴", "파는 것과 판매가·원가를 적어 마진을 봐요.", [
    f("name", "이름", "text", { required: true }),
    f("price", "판매가", "money", { required: true }),
    f("cost", "원가", "money"),
    f("fee_rate", "수수료율(%)", "number"),
    f("active", "판매 중", "bool"),
  ]),
  suppliers: T("suppliers", "거래처", "재료·상품을 사 오는 곳이에요.", [
    f("name", "이름", "text", { required: true }),
    f("contact", "연락처(사업장)", "text"),
    f("items", "주로 사는 것", "text"),
    f("order_day", "발주 요일", "text"),
  ]),
  inventory: T("inventory", "재고", "품목마다 지금 양과 최소 양을 적어 발주할 때를 알아요.", [
    f("item", "품목", "text", { required: true }),
    f("unit", "단위", "text"),
    f("qty", "지금 양", "number", { required: true }),
    f("min_qty", "최소 양", "number", { required: true }),
    f("supplier_id", "거래처", "ref", { ref: "suppliers" }),
  ]),
  customers: T("customers", "단골", "메시지 받기에 동의한 손님만 별명으로 적어요.", [
    f("nickname", "별명", "text", { required: true }),
    f("last_visit", "마지막 방문", "date"),
    f("likes", "좋아하는 것", "text"),
    f("consent", "메시지 동의", "bool", { required: true, personal: true }),
    f("consent_date", "동의 받은 날", "date", { personal: true }),
  ]),
  bookings: T("bookings", "예약", "예약과 확인 연락, 왔는지를 적어요.", [
    f("date", "날짜", "date", { required: true }),
    f("time", "시간", "time", { required: true }),
    f("customer_id", "손님", "ref", { ref: "customers" }),
    f("party", "인원·내용", "text"),
    f("confirmed", "확인 연락", "bool"),
    f("showed", "왔나", "select", { options: ["왔음", "안 옴", "취소"] }),
  ]),
  reviews: T("reviews", "리뷰", "리뷰와 답글, 고칠 점을 모아요.", [
    f("date", "날짜", "date", { required: true }),
    f("platform", "어디", "select", { options: ["배달앱", "지도", "온라인몰", "SNS", "기타"] }),
    f("rating", "별점", "number"),
    f("summary", "한 줄 요약", "text"),
    f("replied", "답글 했나", "bool"),
    f("fix", "고칠 점", "text"),
  ]),
  staff: T("staff", "직원", "함께 일하는 사람과 시급을 적어요.", [
    f("name", "이름", "text", { required: true, personal: true }),
    f("role", "맡은 일", "text"),
    f("hourly", "시급", "money"),
    f("contract", "근로계약서 줬나", "bool"),
  ]),
  shifts: T("shifts", "근무", "날마다 누가 몇 시간 일했는지 적어요.", [
    f("staff_id", "직원", "ref", { ref: "staff", required: true }),
    f("date", "날짜", "date", { required: true }),
    f("start", "시작", "time"),
    f("end", "끝", "time"),
    f("hours", "시간", "number", { required: true }),
  ]),
  posts: T("posts", "홍보", "올릴 글과 올린 날을 적어요.", [
    f("date", "올릴 날", "date", { required: true }),
    f("channel", "어디", "select", { options: ["인스타", "블로그", "카카오톡 채널", "지도 소식", "기타"] }),
    f("topic", "소식", "text"),
    f("done", "올렸나", "bool"),
  ]),
  tasks: T("tasks", "할 일", "사장님과 AI 직원이 나눠 맡는 일이에요. 승인이 필요한 일은 표시해요.", [
    f("title", "할 일", "text", { required: true }),
    f("owner", "담당", "select", { options: ["사장님", "AI 비서실장", "AI 응대", "AI 장부", "AI 홍보", "AI 재고", "AI 인사", "AI 문서", "직원"] }),
    f("due", "기한", "date"),
    f("status", "상태", "select", { options: ["할 일", "하는 중", "승인 기다림", "끝"] }),
    f("needs_approval", "사장님 승인 필요", "bool"),
  ]),
  decisions: T("decisions", "결정 기록", "누가 무엇을 왜 정했는지 남겨요. AI가 같은 질문을 다시 하지 않게 해요.", [
    f("date", "날짜", "date", { required: true }),
    f("question", "무엇을", "text", { required: true }),
    f("choice", "어떻게", "text", { required: true }),
    f("why", "왜", "text"),
    f("by", "누가", "select", { options: ["사장님", "AI(승인 받음)", "직원"] }),
  ]),
};

const PAIN_TABLES                         = {
  money: ["sales", "expenses"],
  tax: ["expenses"],
  price: ["products"],
  stock: ["inventory", "suppliers"],
  noshow: ["bookings", "customers"],
  inquiry: ["bookings"],
  review: ["reviews"],
  promo: ["posts"],
  repeat: ["customers"],
  staff: ["staff", "shifts"],
  docs: [],
};

                                                        
                                                                              

export const BUILDS                                                 = {
  db: { label: "데이터베이스(표)", hint: "무엇을 어디에 적을지 정해요." },
  dashboard: { label: "대시보드", hint: "오늘 볼 숫자와 그래프를 정해요." },
  org: { label: "AI 직원 구조", hint: "AI에게 맡길 역할과 사장님 승인선을 정해요." },
  move: { label: "옮겨 오기", hint: "쓰던 엑셀·서비스에서 데이터를 옮기는 순서예요." },
};

export const TARGETS                                                  = {
  sheets: { label: "구글 시트·엑셀", hint: "가장 쉬워요. 표마다 시트 한 장." },
  notion: { label: "노션", hint: "표마다 데이터베이스, 관계로 이어요." },
  airtable: { label: "에어테이블", hint: "표마다 테이블, 링크 칸으로 이어요." },
  sqlite: { label: "SQLite(내 컴퓨터)", hint: "파일 하나짜리 데이터베이스." },
  supabase: { label: "Supabase(Postgres)", hint: "여럿이 쓰는 온라인 데이터베이스." },
};

                                                   
                   
                  
                                        
                
 

export function pickTables(input                )          {
  const ids = new Set        (["sales", "expenses"]);
  for (const p of input.pains) for (const id of PAIN_TABLES[p]) ids.add(id);
  if ((input.builds ?? []).includes("org")) {
    ids.add("tasks");
    ids.add("decisions");
  }
  // ref가 가리키는 표가 빠지지 않게 채워요.
  for (const id of [...ids]) for (const fl of TABLES[id].fields) if (fl.ref) ids.add(fl.ref);
  return Object.values(TABLES).filter((t) => ids.has(t.id));
}

                      
             
                
                
                
                 
              
 

const KPIS                              = [
  { id: "week-sales", needs: "sales", label: "이번 주 매출", table: "sales", plain: "매출 표에서 이번 주(월~일) 금액 합계", sheets: "=SUMIFS(매출!C:C, 매출!A:A, \">=\"&(TODAY()-WEEKDAY(TODAY(),3)))", sql: "SELECT SUM(amount) FROM sales WHERE date >= date('now','weekday 1','-7 days');" },
  { id: "month-margin", needs: "expenses", label: "이번 달 남은 돈", table: "sales·expenses", plain: "이번 달 매출 합계 − 지출 합계", sheets: "=SUMIFS(매출!C:C, 매출!A:A, \">=\"&EOMONTH(TODAY(),-1)+1) - SUMIFS(지출!C:C, 지출!A:A, \">=\"&EOMONTH(TODAY(),-1)+1)", sql: "SELECT (SELECT IFNULL(SUM(amount),0) FROM sales WHERE date >= date('now','start of month')) - (SELECT IFNULL(SUM(amount),0) FROM expenses WHERE date >= date('now','start of month'));" },
  { id: "no-proof", needs: "expenses", label: "증빙 없는 지출", table: "expenses", plain: "지출 표에서 증빙이 '없음'인 줄 수", sheets: "=COUNTIF(지출!E:E, \"없음\")", sql: "SELECT COUNT(*) FROM expenses WHERE proof = '없음';" },
  { id: "low-stock", needs: "inventory", label: "발주 필요", table: "inventory", plain: "재고 표에서 지금 양이 최소 양보다 적은 품목 수", sheets: "=SUMPRODUCT((재고!C2:C<재고!D2:D)*(재고!A2:A<>\"\"))", sql: "SELECT COUNT(*) FROM inventory WHERE qty < min_qty;" },
  { id: "unconfirmed", needs: "bookings", label: "내일 예약 중 확인 안 된 것", table: "bookings", plain: "예약 표에서 날짜가 내일이고 확인 연락이 꺼진 줄 수", sheets: "=COUNTIFS(예약!A:A, TODAY()+1, 예약!E:E, FALSE)", sql: "SELECT COUNT(*) FROM bookings WHERE date = date('now','+1 day') AND confirmed = 0;" },
  { id: "unreplied", needs: "reviews", label: "답글 안 단 리뷰", table: "reviews", plain: "리뷰 표에서 답글 했나가 꺼진 줄 수", sheets: "=COUNTIFS(리뷰!E:E, FALSE, 리뷰!A:A, \"<>\")", sql: "SELECT COUNT(*) FROM reviews WHERE replied = 0;" },
  { id: "dormant", needs: "customers", label: "30일 넘게 안 온 단골(동의한 분)", table: "customers", plain: "단골 표에서 동의했고 마지막 방문이 30일보다 오래된 줄 수", sheets: "=COUNTIFS(단골!D:D, TRUE, 단골!B:B, \"<\"&(TODAY()-30))", sql: "SELECT COUNT(*) FROM customers WHERE consent = 1 AND last_visit < date('now','-30 days');" },
  { id: "week-hours", needs: "shifts", label: "이번 주 근무 시간", table: "shifts", plain: "근무 표에서 이번 주 시간 합계", sheets: "=SUMIFS(근무!E:E, 근무!B:B, \">=\"&(TODAY()-WEEKDAY(TODAY(),3)))", sql: "SELECT SUM(hours) FROM shifts WHERE date >= date('now','weekday 1','-7 days');" },
  { id: "posts-left", needs: "posts", label: "이번 주 안 올린 글", table: "posts", plain: "홍보 표에서 이번 주 날짜이고 올렸나가 꺼진 줄 수", sheets: "=COUNTIFS(홍보!A:A, \">=\"&(TODAY()-WEEKDAY(TODAY(),3)), 홍보!A:A, \"<\"&(TODAY()-WEEKDAY(TODAY(),3)+7), 홍보!D:D, FALSE)", sql: "SELECT COUNT(*) FROM posts WHERE done = 0 AND date >= date('now','weekday 1','-7 days') AND date < date('now','weekday 1');" },
  { id: "low-margin", needs: "products", label: "마진 30% 아래 상품", table: "products", plain: "상품 표에서 (판매가 − 원가 − 판매가×수수료율) ÷ 판매가가 0.3보다 작은 상품 수", sheets: "=SUMPRODUCT((상품·메뉴!B2:B>0)*(((상품·메뉴!B2:B-상품·메뉴!C2:C-상품·메뉴!B2:B*상품·메뉴!D2:D/100)/상품·메뉴!B2:B)<0.3))", sql: "SELECT COUNT(*) FROM products WHERE price > 0 AND (price - IFNULL(cost,0) - price*IFNULL(fee_rate,0)/100) / price < 0.3;" },
  { id: "approvals", needs: "tasks", label: "사장님 승인 기다리는 일", table: "tasks", plain: "할 일 표에서 상태가 '승인 기다림'인 줄 수", sheets: "=COUNTIF('할 일'!D:D, \"승인 기다림\")", sql: "SELECT COUNT(*) FROM tasks WHERE status = '승인 기다림';" },
];

export const CHARTS                                                              = [
  { id: "weekly-sales", needs: "sales", label: "주별 매출 막대(최근 12주)", how: "매출 표를 주 단위로 묶어 금액 합계" },
  { id: "channel-share", needs: "sales", label: "경로별 매출 비율", how: "이번 달 매출을 경로(매장·배달앱·온라인…)로 묶어 비율" },
  { id: "expense-mix", needs: "expenses", label: "계정별 지출", how: "이번 달 지출을 계정으로 묶어 합계" },
  { id: "rating-trend", needs: "reviews", label: "주별 평균 별점", how: "리뷰 표를 주 단위로 묶어 별점 평균" },
];

export function pickDashboard(tables         ) {
  const have = new Set(tables.map((t) => t.id));
  return { kpis: KPIS.filter((k) => have.has(k.needs)).map(({ needs: _n, ...k }) => k), charts: CHARTS.filter((c) => have.has(c.needs)).map(({ needs: _n, ...c }) => c) };
}

                       
             
                
                 
                 
                  
                   
                  
                       
 

const ROLES                               = [
  { id: "owner", label: "사장님(결정자)", human: true, pains: [], does: ["목표와 우선순위를 정해요.", "승인 기다리는 일만 보고 고르거나 고쳐요."], reads: ["tasks", "decisions"], writes: ["decisions"], routine: "매일 5분 승인 목록, 월요일 브리핑 읽기", asksBefore: [] },
  { id: "chief", label: "AI 비서실장", human: false, pains: [], does: ["월요일 아침 숫자를 읽고 달라진 점 3개·이번 주 할 일 3개를 써요.", "할 일을 역할별로 나누고, 승인이 필요한 일을 모아 올려요."], reads: ["sales", "expenses", "tasks", "decisions"], writes: ["tasks"], routine: "매주 월요일, 매일 마감 뒤", asksBefore: ["새 역할 추가", "목표 바꾸기"] },
  { id: "front", label: "AI 응대 담당", human: false, pains: ["inquiry", "review", "noshow"], does: ["문의 답장·리뷰 답글·예약 확인 문자 초안을 써요.", "자주 묻는 질문 답변집을 고쳐요."], reads: ["bookings", "reviews"], writes: ["reviews", "bookings"], routine: "하루 두 번(점심 전, 마감 뒤)", asksBefore: ["환불·보상 약속", "처음 한 달은 보내기 전 모두"] },
  { id: "books", label: "AI 장부 담당", human: false, pains: ["money", "tax", "price"], does: ["통장·카드 내역을 지출 표로 정리하고 증빙 없는 줄을 표시해요.", "세금 기한 2주 전에 할 일을 올려요.", "원가가 바뀌면 마진 낮은 상품을 알려요."], reads: ["sales", "expenses", "products"], writes: ["expenses", "tasks"], routine: "매주 금요일, 신고 기한 2주 전", asksBefore: ["돈이 나가는 모든 일", "가격 바꾸기", "신고서 제출(사장님이나 세무 대리인이 해요)"] },
  { id: "promo", label: "AI 홍보 담당", human: false, pains: ["promo", "repeat"], does: ["이번 주 소식으로 SNS·카톡 글 초안을 써요.", "동의한 단골 가운데 오래 안 온 분께 보낼 안부 글을 써요."], reads: ["posts", "customers", "products"], writes: ["posts"], routine: "매주 월요일", asksBefore: ["광고성 메시지 보내기", "할인·이벤트 약속"] },
  { id: "stock", label: "AI 재고 담당", human: false, pains: ["stock"], does: ["발주 필요 품목을 거래처별 발주 문자로 묶어요."], reads: ["inventory", "suppliers"], writes: ["tasks"], routine: "발주 요일 전날", asksBefore: ["발주 보내기(돈이 나가요)"] },
  { id: "people", label: "AI 인사 담당", human: false, pains: ["staff"], does: ["가능 시간으로 근무표 초안을 짜요.", "주 15시간 넘는 사람과 근로계약서 빠진 사람을 표시해요."], reads: ["staff", "shifts"], writes: ["shifts", "tasks"], routine: "매주 목요일(다음 주 근무표)", asksBefore: ["근무표 확정", "급여·계약 바꾸기"] },
  { id: "docs", label: "AI 문서 담당", human: false, pains: ["docs"], does: ["안내문·환불 규정·동의서 초안을 써요."], reads: ["decisions"], writes: ["tasks"], routine: "필요할 때", asksBefore: ["계약서·규정 확정(전문가 확인 권장)"] },
];

export const GATES = [
  "돈이 나가는 일(발주, 환불, 결제, 이체)",
  "손님이나 거래처에 처음 보내는 메시지와 광고성 메시지",
  "가격·근무표·계약 확정",
  "세금 신고, 행정 신청, 계약서 서명",
  "개인정보 내보내기·지우기",
];

export const LADDER = [
  { step: 1, label: "초안만", what: "AI는 초안과 표 정리만 하고, 사장님이 보고 보내요." },
  { step: 2, label: "정해진 일은 혼자", what: "결정 기록에 있는 일(같은 질문 답장, 확인 문자)은 AI가 바로 하고 사후 보고해요." },
  { step: 3, label: "제안까지", what: "AI가 숫자를 보고 새 할 일과 개선을 제안해요. 승인선은 그대로예요." },
];

export function pickOrg(input                , tables         )         {
  const have = new Set(tables.map((t) => t.id));
  return ROLES.filter((r) => r.pains.length === 0 || r.pains.some((p) => input.pains.includes(p)))
    .filter((r) => !(r.id === "people" && input.size === "solo"))
    .map(({ pains: _p, ...r }) => ({ ...r, reads: r.reads.filter((t) => have.has(t)), writes: r.writes.filter((t) => have.has(t)) }));
}

/** 업무 흐름 한 줄: 신호 → AI 비서 → 사장님(결정) → 결과. 화면 흐름도와 만들기 문장이 같이 써요. */
                       
               
                
                 
             
                        
                
               
                                
                 
 

const DAILY = [0, 1, 2, 3, 4, 5, 6];
const FLOWS         = [
  { role: "chief", label: "한 주 시작", signal: "월요일 아침", ai: "숫자 요약", owner: "할 일 고르기", done: "담당에게 배정", days: [1] },
  { role: "front", label: "손님 응대", signal: "새 문의·리뷰", ai: "답장 초안", owner: "보내기 확인", done: "답장 끝", days: DAILY },
  { role: "books", label: "장부", signal: "통장·카드 내역", ai: "장부 정리", owner: "빠진 증빙 찾기", done: "남은 돈 확인", days: [5] },
  { role: "promo", label: "홍보", signal: "이번 주 소식", ai: "글 초안", owner: "올리기 확인", done: "글 올림", days: [1] },
  { role: "stock", label: "재고", signal: "최소 양 아래", ai: "발주서 초안", owner: "발주 확인", done: "발주 끝", days: [2] },
  { role: "people", label: "근무표", signal: "가능한 시간", ai: "근무표 초안", owner: "근무표 확정", done: "직원 공유", days: [4] },
  { role: "docs", label: "문서", signal: "필요한 안내", ai: "문서 초안", owner: "내용 확정", done: "안내 게시", days: [] },
];

export function pickFlows(org        )         {
  const ids = new Set(org.map((r) => r.id));
  return FLOWS.filter((f) => ids.has(f.role));
}

                                                              
export const METHOD_STAGES                                       = [
  { id: "find", label: "문제 찾기" },
  { id: "look", label: "나눠 보기" },
  { id: "choose", label: "먼저 할 일" },
  { id: "grow", label: "키우기" },
];

                         
                                                                                      
                     
                    
                   
              
               
             
                   
                           
                 
                   
              
 

/** 경영 기법. 이름을 몰라도 질문으로 고르고, 계산과 정리는 AI가 표를 읽고 해요. */
export const METHODS           = [
  { id: "tree", stage: "find", question: "매출이 왜 달라졌지?", name: "로직 트리", tables: ["sales"], needs: "손님 수(결제 건수)", ask: "매출을 손님 수 × 한 번에 쓰는 돈으로 나누고, 지난달과 견줘 어느 쪽이 달라졌는지 나무 그림으로 보여 줘." },
  { id: "breakeven", stage: "find", question: "하루 몇 명 와야 남지?", name: "손익분기점", tables: ["sales", "expenses"], needs: "한 번에 쓰는 돈, 한 달 영업일", ask: "지출을 매달 나가는 돈과 팔 때마다 드는 돈으로 나눠 손익분기점(하루 손님 수)을 계산하고 그래프로 보여 줘." },
  { id: "products", stage: "look", question: "뭘 밀고 뭘 뺄까?", name: "상품 포트폴리오", tables: ["products"], needs: "상품별 판매 수", ask: "상품을 팔린 수와 남는 돈으로 네 칸에 나누고, 칸마다 할 일을 하나씩 제안해 줘." },
  { id: "regulars", stage: "look", question: "누구를 다시 부를까?", name: "RFM 단골 분석", tables: ["customers"], needs: "방문 횟수", ask: "메시지에 동의한 단골만 마지막 방문과 방문 횟수로 나누고, 먼저 안부를 전할 묶음을 표시해 줘." },
  { id: "priority", stage: "choose", question: "무엇부터 맡길까?", name: "우선순위 매트릭스", tables: ["tasks"], ask: "할 일을 효과와 쉬움으로 네 칸에 나누고, 이번 주에 할 일 두 가지만 골라 줘." },
  { id: "swot", stage: "grow", question: "우리 가게 무기는?", name: "SWOT", tables: ["reviews", "sales"], needs: "근처 경쟁 가게", ask: "강점·약점은 우리 표에서, 기회·위협은 나에게 물어서 네 칸을 채우고, 강점으로 기회를 잡는 일 하나를 제안해 줘." },
  { id: "ansoff", stage: "grow", question: "다음엔 어디로 넓힐까?", name: "앤소프 매트릭스", tables: ["products", "customers"], ask: "지금 상품·새 상품과 지금 손님·새 손님 네 칸에 할 수 있는 일을 하나씩 넣고, 위험이 작은 것부터 순서를 매겨 줘." },
];

/** 손익분기점: 매달 나가는 돈 ÷ (한 번에 쓰는 돈 − 팔 때 드는 돈). 남는 게 없으면 null. */
export function breakEven(i                                                                  ) {
  const unit = i.ticket * (1 - i.costPct / 100);
  if (!(unit > 0) || !(i.days > 0) || !(i.fixed >= 0)) return null;
  const month = Math.ceil(i.fixed / unit);
  return { unit, month, day: Math.ceil(month / i.days), sales: month * i.ticket };
}

const SQL_TYPE                            = { text: "TEXT", number: "REAL", money: "INTEGER", date: "DATE", time: "TEXT", bool: "BOOLEAN", select: "TEXT", ref: "INTEGER" };

export function toSql(tables         , dialect                        = "sqlite")         {
  const id = dialect === "postgres" ? "id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY" : "id INTEGER PRIMARY KEY AUTOINCREMENT";
  const out = [`-- AI 회사 설계도 ${BLUEPRINT_AS_OF} (tools.oiyo.net/ko/ai-company-blueprint/)`, ""];
  for (const t of tables) {
    const cols = [`  ${id}`];
    for (const fl of t.fields) {
      let col = `  ${fl.key} ${fl.type === "ref" && dialect === "postgres" ? "BIGINT" : SQL_TYPE[fl.type]}`;
      if (fl.required) col += " NOT NULL";
      if (fl.type === "select" && fl.options) col += ` CHECK (${fl.key} IN (${fl.options.map((o) => `'${o.replace(/'/g, "''")}'`).join(", ")}))`;
      if (fl.ref) col += ` REFERENCES ${fl.ref}(id)`;
      cols.push(col);
    }
    const personal = t.fields.filter((fl) => fl.personal).map((fl) => fl.key);
    out.push(`-- ${t.label}: ${t.purpose}${personal.length ? ` (개인정보 칸: ${personal.join(", ")})` : ""}`, `CREATE TABLE ${t.id} (`, cols.join(",\n"), ");", "");
  }
  if (dialect === "postgres") out.push("-- Supabase라면 표마다 Row Level Security를 켜고, 로그인한 우리 가게 사람만 읽게 정책을 더하세요.", ...tables.map((t) => `ALTER TABLE ${t.id} ENABLE ROW LEVEL SECURITY;`), "");
  return out.join("\n");
}

const csvCell = (c        ) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c);
export const toCsvHeader = (t       ) => t.fields.map((fl) => csvCell(fl.label)).join(",") + "\n";

const TYPE_WORD                                            = {
  sheets: { text: "글", number: "숫자", money: "숫자(원)", date: "날짜", time: "시간", bool: "체크박스", select: "드롭다운", ref: "다른 시트 이름에서 고르는 드롭다운" },
  notion: { text: "텍스트", number: "숫자", money: "숫자(원)", date: "날짜", time: "텍스트(HH:MM)", bool: "체크박스", select: "선택", ref: "관계" },
  airtable: { text: "Single line text", number: "Number", money: "Currency(₩)", date: "Date", time: "Single line text(HH:MM)", bool: "Checkbox", select: "Single select", ref: "Link to another record" },
  sqlite: SQL_TYPE,
  supabase: SQL_TYPE,
};

export function fieldsText(tables         , target        )         {
  return tables.map((t) => [`### ${t.label} (${t.id})`, t.purpose, ...t.fields.map((fl) => `- ${fl.label} (${fl.key}): ${TYPE_WORD[target][fl.type]}${fl.options ? ` [${fl.options.join(", ")}]` : ""}${fl.ref ? ` → ${TABLES[fl.ref].label}` : ""}${fl.required ? ", 꼭 채움" : ""}${fl.personal ? ", 개인정보" : ""}`)].join("\n")).join("\n\n");
}

export const dayText = (days          ) => (days.length === 7 ? "매일" : days.length ? days.map((d) => "일월화수목금토"[d] + "요일").join("·") : "필요할 때");

export function buildPrompt(input                , tables         , target        )         {
  const name = input.shopName?.trim() || `우리 ${INDUSTRIES[input.industry].noun}`;
  const dash = pickDashboard(tables);
  const flows = (input.builds ?? []).includes("org") ? pickFlows(pickOrg(input, tables)) : [];
  const how                         = {
    sheets: "표마다 시트 한 장을 만들고 첫 줄에 칸 이름을 넣어 줘. 드롭다운 칸은 데이터 확인으로 목록을 걸고, 체크박스 칸은 체크박스로 해 줘. 맨 앞에 '대시보드' 시트를 만들고 아래 숫자 칸을 수식으로 넣어 줘.",
    notion: "표마다 데이터베이스를 만들고 칸 종류를 아래대로 맞춰 줘. 관계 칸은 서로 이어 줘. '대시보드' 페이지에 각 데이터베이스의 필터 보기와 숫자 칸(롤업·수식)을 넣어 줘.",
    airtable: "표마다 테이블을 만들고 필드 종류를 아래대로 맞춰 줘. 링크 필드로 서로 이어 줘. 인터페이스에 대시보드 페이지를 만들고 아래 숫자를 요약 숫자 요소로 넣어 줘.",
    sqlite: "아래 SQL로 데이터베이스 파일을 만들고, 대시보드 숫자 SQL을 views로 만들어 줘. 그다음 이 파일을 읽는 HTML 한 장짜리 대시보드 화면을 만들어 줘.",
    supabase: "아래 SQL(Postgres)로 표를 만들고 Row Level Security 정책을 우리 가게 사람만 읽고 쓰게 걸어 줘. 대시보드 숫자 SQL은 views로 만들어 줘.",
  };
  return [
    `너는 ${name}의 데이터와 업무 구조를 만드는 도우미야. 아래 설계도대로 ${TARGETS[target].label}에 만들어 줘.`,
    "",
    `가게: ${INDUSTRIES[input.industry].label}, ${SIZES[input.size].label}, 손님을 만나는 곳 ${input.channels.map((c) => CHANNELS[c].label).join("·") || "매장"}`,
    `덜고 싶은 일: ${input.pains.map((p) => PAINS[p].label).join(", ") || "아직 안 정함"}`,
    "",
    "## 만드는 법",
    how[target],
    "모르는 것은 지어내지 말고 나에게 물어봐. 다 만든 뒤에는 무엇을 만들었는지 표로 보여 주고, 예시 줄을 한 줄씩 넣어 시험해 줘.",
    "",
    "## 표와 칸",
    fieldsText(tables, target),
    "",
    "## 대시보드 숫자",
    ...dash.kpis.map((k) => `- ${k.label}: ${k.plain}${target === "sheets" ? `\n  수식: ${k.sheets}` : target === "sqlite" || target === "supabase" ? `\n  SQL: ${k.sql}` : ""}`),
    ...(dash.charts.length ? ["", "## 그래프", ...dash.charts.map((c) => `- ${c.label}: ${c.how}`)] : []),
    ...(flows.length ? ["", "## 비서가 도는 순서 (신호 → AI → 사장님 → 결과)", ...flows.map((f) => `- ${f.label}: ${f.signal} → ${f.ai} → [사장님] ${f.owner} → ${f.done}${f.days.length ? ` (${dayText(f.days)})` : ""}`)] : []),
    "",
    "## 경영 점검 (내가 질문하면 이 방법으로)",
    ...METHODS.map((m) => `- "${m.question}" ${m.name}: ${m.ask}${m.needs ? ` 표에 없는 것(${m.needs})은 먼저 물어봐.` : ""}`),
    "",
    "## 나에게 말하는 법",
    "- 나는 결정만 해. 내가 할 일은 한 번에 세 개까지만 알려 줘.",
    "- 긴 글 대신 표·흐름도·달력·그래프로 먼저 보여 주고, 자세한 설명은 내가 물을 때만 해 줘.",
    ...(flows.length ? ["- 승인이 필요한 일은 할 일 표에 '승인 기다림'으로 올려 줘."] : []),
    "",
    "## 지킬 것",
    "- 개인정보 칸(이름·동의)은 꼭 필요한 것만 두고, 주민등록번호·카드번호·비밀번호 칸은 만들지 마.",
    "- 수식이나 SQL이 내 프로그램에서 안 되면 같은 뜻으로 고쳐서 알려 줘.",
  ].join("\n");
}

export function movePlan(input                , tables         ) {
  const from = input.from?.trim() || "지금 쓰는 엑셀·서비스";
  const steps = [
    `${from}에서 표마다 CSV(또는 엑셀)로 내보내요. 원본 파일은 따로 보관해요.`,
    "아래 '옮기기 문장'과 함께 머리글과 첫 다섯 줄만 AI에 붙여 넣어 칸 대응표를 받아요. 손님 연락처 같은 개인정보 줄은 붙이지 않아요.",
    "대응표대로 새 표에 붙여 넣고, 합계(매출·지출)가 옛 자료와 같은지 맞춰 봐요.",
    "2주 동안 옛것과 새것을 같이 쓰고, 다른 점이 없으면 옛것을 읽기 전용으로 둬요.",
    "결정 기록 표에 '언제 무엇을 옮겼는지' 한 줄 남겨요.",
  ];
  const prompt = [
    `아래는 ${from}에서 내보낸 표의 머리글과 첫 다섯 줄이야. 내 새 설계도의 어느 표·칸에 들어가는지 대응표를 만들어 줘.`,
    "형식: 옛 칸 이름 | 새 표 | 새 칸 | 바꿀 점(날짜 형식, 단위, 선택지 이름). 맞는 칸이 없으면 '메모 칸에 넣기' 또는 '버리기'로 표시하고 이유를 한 줄 써 줘.",
    "",
    "새 설계도의 표와 칸:",
    ...tables.map((t) => `- ${t.label}: ${t.fields.map((fl) => fl.label).join(", ")}`),
    "",
    "[머리글과 첫 다섯 줄 붙여 넣기]",
  ].join("\n");
  return { steps, prompt };
}

export function orgText(roles        )         {
  return [
    "# AI 직원 구조",
    "",
    ...roles.flatMap((r) => [
      `## ${r.label}`,
      ...r.does.map((d) => `- ${d}`),
      r.reads.length ? `- 읽는 표: ${r.reads.map((t) => TABLES[t].label).join(", ")}` : "",
      r.writes.length ? `- 쓰는 표: ${r.writes.map((t) => TABLES[t].label).join(", ")}` : "",
      `- 언제: ${r.routine}`,
      ...(r.asksBefore.length ? [`- 사장님께 먼저 묻는 일: ${r.asksBefore.join(", ")}`] : []),
      "",
    ].filter((l) => l !== "")),
    "## 모든 AI 직원의 승인선",
    ...GATES.map((g) => `- ${g}`),
    "",
    "## 맡기는 단계",
    ...LADDER.map((s) => `${s.step}. ${s.label}: ${s.what}`),
  ].join("\n");
}

export function buildBlueprint(input                ) {
  const builds = input.builds?.length ? input.builds : (["db", "dashboard", "org"]           );
  const target = input.target ?? "sheets";
  const full                 = { ...input, builds, target };
  const tables = pickTables(full);
  const dashboard = pickDashboard(tables);
  const org = builds.includes("org") ? pickOrg(full, tables) : [];
  const flows = pickFlows(org);
  const move = builds.includes("move") ? movePlan(full, tables) : null;
  const prompt = buildPrompt(full, tables, target);
  const files                                      = [
    { path: "만들기-문장.md", content: prompt + "\n" },
    { path: "설계도.json", content: JSON.stringify({ asOf: BLUEPRINT_AS_OF, source: "https://tools.oiyo.net/ko/ai-company-blueprint/", target, tables, dashboard, org, flows, methods: METHODS, gates: org.length ? GATES : [] }, null, 2) + "\n" },
    { path: "schema.sql", content: toSql(tables, target === "supabase" ? "postgres" : "sqlite") },
    ...tables.map((t) => ({ path: `표/${t.label}.csv`, content: toCsvHeader(t) })),
  ];
  if (org.length) files.push({ path: "AI-직원-구조.md", content: orgText(org) + "\n" });
  if (move) files.push({ path: "옮겨-오기.md", content: ["# 옮겨 오기", "", ...move.steps.map((s, i) => `${i + 1}. ${s}`), "", "## 옮기기 문장", "", move.prompt, ""].join("\n") });
  return { builds, target, tables, dashboard, org, flows, move, prompt, files };
}
