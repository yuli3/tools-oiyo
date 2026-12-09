// GENERATED from tools-oiyo src/lib/second-brain-kit.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// 제2의 뇌 세팅 꾸러미 (2026-12-09). 세운: "옵시디언·노션·구글 시트 세팅을 도와주는 스킬과 도구.
//   Claude·Codex·ChatGPT·Gemini·Grok 등 어디서나 유저가 바로 세팅하고, 1인 사업자·비거주자·개인이 바로 쓸 수 있게."
// WHY 한 엔진: 웹 도구와 스킬이 같은 꾸러미를 만들어야 해요. 그래서 "누구 × 어디에 × AI가 일하는 방식"을 받아
//   파일 묶음(경로와 내용)을 돌려주는 순수 함수 하나로 두고, 웹은 zip으로, 스킬은 폴더로 써요.
// WHY AI를 제품 이름이 아니라 방식으로 나눔: 제품마다 기능이 자주 바뀌고 우리가 다 확인할 수 없어요.
//   ① 내 폴더를 직접 읽고 쓰는 AI ② 노션·드라이브 같은 앱에 연결된 AI ③ 대화만 하는 AI. 이 셋이면 어떤 제품이든 하나에 들어가요.
// 2026-12-09 추가: 세운 "피클·오픈워커·오픈닷츠는 AI 비서 서비스". 방식 3가지는 그대로 두고, 그 위에 "쓰는 AI 비서"를
//   고르면 맞는 방식을 미리 골라 주고 그 비서용 세팅 파일 하나와 순서를 더해요. 제품 기능은 확인한 날과 출처를 함께 적어요.
// 하지 않는 것: 계정 연결, 자동 동기화, 세금·법 판단. 신고 날짜는 장부 정리기의 검증된 일정 코드에서만 가져와요.
import { upcomingTasks } from "./bookkeeping-bridge-2026.mjs";

export const KIT_AS_OF = "2026-12-09";

                                               
                                                   
                                                    

export const WHO                                               = {
  person: { label: "개인", hint: "할 일, 메모, 고정지출, 서류 만료일" },
  solo: { label: "1인 사업자·프리랜서", hint: "거래처, 매출·지출, 신고 일정까지" },
  abroad: { label: "해외에 사는 사람(비거주자)", hint: "체류일, 나라별 계좌·세금, 서류 만료일" },
};
export const APPS                                               = {
  obsidian: { label: "옵시디언", hint: "내 컴퓨터에 글 파일로 보관" },
  notion: { label: "노션", hint: "표(데이터베이스)로 가져오기" },
  sheets: { label: "구글 시트", hint: "탭마다 표 하나" },
};
export const AI_MODES                                                  = {
  files: { label: "내 폴더를 직접 읽고 쓰는 AI", hint: "컴퓨터에서 도는 코딩·작업 에이전트" },
  connected: { label: "앱에 연결해 쓰는 AI", hint: "노션·드라이브 연결 기능이 있는 비서" },
  chat: { label: "대화만 하는 AI", hint: "붙여 넣고 답을 받아 옮기는 방식" },
};

                                                                                                                                        

                         
                
                                                         
                             
               
                                   
                             
                                  
                  
 

// 확인일 KIT_AS_OF. 출처에서 읽은 것만 적고, 확인 못 한 연결(예: 피클의 노션)은 "없다"가 아니라 "확인 못 함"으로 둬요.
export const ASSISTANTS                                   = {
  any: { label: "고르지 않음", group: "", hint: "방식만 고르면 어느 AI에서나 돼요", mode: () => "chat" },
  pickle: { label: "피클", group: "AI 비서", hint: "휴대폰 앱. 전화·예약·주문 대행, 구글 드라이브·지메일·캘린더 연결, 오래 기억", mode: (app) => (app === "sheets" ? "connected" : "chat"), source: "https://tilnote.io/pages/6aef8c9b5f81b6d13c613dbe" },
  openworker: { label: "오픈워커", group: "AI 비서", hint: "Mac·Windows 앱. 내 폴더에서 일하고, 노션·지메일·캘린더 연결, 정해진 시간에 자동 실행", mode: (app) => (app === "notion" ? "connected" : "files"), source: "https://github.com/andrewyng/openworker" },
  opendots: { label: "오픈닷츠", group: "AI 비서", hint: "직접 설치하는 오픈소스 비서(OpenDots). Dot마다 역할·지시·권한을 정하고 정기 실행", mode: () => "chat", source: "https://github.com/CopilotKit/OpenDots" },
  "chatgpt-dots": { label: "ChatGPT 닷츠", group: "AI 비서", hint: "ChatGPT 안의 비서. 고른 앱에만 연결, 할 일마다 허용·승인·차단 규칙", mode: (app) => (app === "obsidian" ? "chat" : "connected"), source: "https://openai.com/ko-KR/index/introducing-dots/" },
  muse: { label: "메타 뮤즈", group: "AI 비서", hint: "앱·웹·왓츠앱. 한 번 말한 것을 기억. 한국 출시는 아직 확인 안 됨", mode: () => "chat", source: "https://www.fonearena.com/blog/491913/meta-muse-personal-ai-agent-features.html" },
  claude: { label: "Claude", group: "AI", hint: "Claude Code·Cowork는 폴더를, 앱은 노션·드라이브 연결을 써요", mode: (app) => (app === "obsidian" ? "files" : "connected") },
  codex: { label: "Codex", group: "AI", hint: "폴더에서 AGENTS.md를 읽는 작업 AI", mode: () => "files" },
  gemini: { label: "Gemini", group: "AI", hint: "구글 시트·드라이브와 가까워요", mode: (app) => (app === "sheets" ? "connected" : "chat") },
  grok: { label: "Grok", group: "AI", hint: "지침을 붙여 넣고 대화로 써요", mode: () => "chat" },
};

/** 비서를 고르면 쓰는 기본 방식. 화면은 이 값으로 방식을 미리 골라 두고, 사람이 바꿀 수 있어요. */
export const assistantMode = (assistant           , app     )         => ASSISTANTS[assistant].mode(app);

                        
             
               
                  
                    
                   
 
                          
               
                  
 
                           
           
           
             
                                       
                        
                                      
                
 

const TOOLS = "https://tools.oiyo.net";

function tables(who     , today        )          {
  const month = today.slice(0, 7);
  const base          = [
    { id: "inbox", name: "받은 것", purpose: "생각나는 것, 받은 링크·파일을 일단 여기에. 분류는 나중에 해요.", columns: ["날짜", "내용", "어디서", "처리"], rows: [[today, "예: 건강검진 예약하기", "문자", "아직"]] },
    { id: "todo", name: "할 일", purpose: "끝이 있는 일. 마감이 없으면 비워 둬요.", columns: ["할 일", "마감", "상태", "묶음", "메모"], rows: [["예: 여권 사진 찍기", "", "할 것", "서류", ""]] },
    { id: "log", name: "기록", purpose: "하루 메모, 통화·회의 내용, 결정한 것과 이유.", columns: ["날짜", "제목", "내용", "다음에 할 것"], rows: [[today, "예: 세팅한 날", "꾸러미를 받아 처음 열었어요.", "받은 것 3개 적기"]] },
    { id: "fixed", name: "고정지출", purpose: "달마다·해마다 빠져나가는 돈. 구독, 보험, 통신, 월세.", columns: ["이름", "금액", "주기", "빠지는 날", "결제 수단", "해지 방법"], rows: [["예: 음악 구독", "10900", "매월", "15", "카드", "앱 설정"]] },
    { id: "docs", name: "서류 만료일", purpose: "여권, 면허, 보험, 계약처럼 끝나는 날이 있는 것.", columns: ["서류", "만료일", "미리 알릴 날", "보관 위치", "메모"], rows: [["예: 여권", "", "만료 6개월 전", "서랍 / 스캔본 폴더", ""]] },
  ];
  if (who === "solo") {
    const tasks = /^\d{4}-\d{2}-\d{2}$/.test(today) ? upcomingTasks(today, ["all", "vat", "individual"], 6).slice(0, 6) : [];
    base.push(
      { id: "clients", name: "거래처", purpose: "누구와 무슨 일을 얼마에 하는지. 세금계산서를 주고받는 곳인지도 적어요.", columns: ["거래처", "담당자", "하는 일", "단가·조건", "세금계산서", "마지막 연락", "메모"], rows: [["예: 가람 스튜디오", "", "월 유지보수", "", "발행", today, ""]] },
      { id: "money", name: "매출·지출", purpose: "달마다 한 번, 통장·카드 내역을 정리한 결과만 옮겨 적어요.", columns: ["달", "들어온 돈", "쓴 돈", "카드 매입세액 후보", "확인할 거래 수", "메모"], rows: [[month, "", "", "", "", `${TOOLS}/ko/my-books-desk/ 에서 정리`]] },
      { id: "filing", name: "신고 일정", purpose: "다가오는 신고. 날짜는 공휴일을 반영해 계산한 값이에요. 해당하는 것만 남기세요.", columns: ["신고", "마감", "준비할 것", "상태"], rows: tasks.length ? tasks.map((t) => [t.label, t.due, t.steps[0] ?? "", "할 것"]) : [["", "", "", ""]] },
    );
  }
  if (who === "abroad") {
    base.push(
      { id: "stay", name: "체류일 기록", purpose: "나라별로 들어간 날과 나온 날. 거주자 판정과 비자 조건을 따질 때 근거가 돼요.", columns: ["나라", "들어간 날", "나온 날", "목적", "증빙(항공권·출입국 기록)"], rows: [["예: 한국", "", "", "가족 방문", ""]] },
      { id: "accounts", name: "나라별 계좌·세금", purpose: "어느 나라에 어떤 계좌와 신고 의무가 있는지. 계좌번호·비밀번호·납세자번호 전체는 적지 마세요.", columns: ["나라", "기관", "종류", "끝 4자리", "신고·보고 의무", "담당 창구", "메모"], rows: [["예: 한국", "", "예금", "", `해외금융계좌 신고 대상인지: ${TOOLS}/ko/foreign-account/`, "", ""]] },
      { id: "filing", name: "신고 일정", purpose: "사는 나라와 한국의 신고 날짜를 직접 확인해 적어요. 이 꾸러미는 날짜를 지어내지 않아요.", columns: ["나라", "신고", "마감", "확인한 출처", "상태"], rows: [["", "", "", "세무당국 공식 누리집", "확인할 것"]] },
    );
  }
  return base;
}

const csvCell = (v        ) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
export const tableCsv = (t       ) => [t.columns, ...t.rows].map((r) => r.map(csvCell).join(",")).join("\n") + "\n";
const tableMd = (t       ) => [`| ${t.columns.join(" | ")} |`, `| ${t.columns.map(() => "---").join(" | ")} |`, ...t.rows.map((r) => `| ${r.map((c) => c.replace(/\|/g, "/")).join(" | ")} |`)].join("\n");

const FOLDER                         = { inbox: "00 받은 것", todo: "10 할 일", log: "20 기록", fixed: "30 돈", money: "30 돈", filing: "30 돈", clients: "30 돈", stay: "30 돈", accounts: "30 돈", docs: "40 서류" };

const links = (who     ) =>
  [
    who === "solo" ? `- 통장·카드 파일 정리: ${TOOLS}/ko/my-books-desk/` : null,
    who === "solo" ? `- 세금 달력: ${TOOLS}/ko/tax-calendar/` : null,
    who === "abroad" ? `- 해외금융계좌 신고 대상 자가진단: ${TOOLS}/ko/foreign-account/` : null,
    who === "abroad" ? `- 출국·이주 세금 점검(영문): ${TOOLS}/en/leaving-country-tax-checklist/` : null,
    who === "person" ? `- 구독 점검: ${TOOLS}/ko/subscription-audit/` : null,
    who === "person" ? `- 가계 재무 건강검진: ${TOOLS}/ko/household-money-checkup/` : null,
    `- 법령 길잡이: ${TOOLS}/ko/law-guide/`,
  ].filter((x)              => x !== null);

/** 일을 대신 해 주는 비서에게만 더하는 규칙. 대신 한 일도 보관소에 남겨야 다음 주간 점검에서 보여요. */
function assistantRules(a           , who     )           {
  if (ASSISTANTS[a].group !== "AI 비서") return [];
  const out = [
    `- 나 대신 연락·예약·주문·신청을 했으면 끝난 뒤 "기록"에 날짜, 한 일, 결과, 다음에 할 것을 한 줄로 남겨.`,
    `- 돈이 나가거나, 계약·해지·신청서 제출처럼 되돌리기 어려운 일은 하기 직전에 나에게 한 번 더 물어.`,
    `- "서류 만료일"에서 60일 안에 끝나는 것이 생기면 먼저 알려 줘.`,
  ];
  if (a === "pickle") out.push(`- 전화를 걸 때는 "할 일"의 메모 칸에 적힌 조건(원하는 날짜·시간, 예산)만 말하고, 주민등록번호·카드번호는 말하지 마.`);
  if (a === "openworker" || a === "opendots") out.push(`- 정해진 시간에 혼자 돌 때는 읽고 알려 주기만 하고, 표를 지우거나 옮기지는 마. 고칠 것은 목록으로 남겨 내가 확인하게 해.`);
  if (who === "solo") out.push(`- 거래처에 연락했으면 "거래처"의 마지막 연락 칸도 고쳐.`);
  return out;
}

/** 어느 AI에든 그대로 붙여 넣는 지침. AGENTS.md와 "AI 지침.md"의 본문이에요. */
export function aiInstructions(input          )         {
  const { who, app, ai } = input;
  const ts = tables(who, input.today);
  const where = app === "obsidian" ? "옵시디언 보관함(글 파일 폴더)" : app === "notion" ? "노션의 표(데이터베이스)" : "구글 시트 파일(탭마다 표 하나)";
  const how =
    ai === "files"
      ? "너는 이 폴더의 파일을 직접 읽고 고칠 수 있어. 고치기 전에 그 파일을 먼저 읽고, 고친 파일 이름을 끝에 알려 줘."
      : ai === "connected"
        ? `너는 연결 기능으로 ${APPS[app].label} 자료를 읽고 쓸 수 있어. 연결이 안 되어 있으면 추측하지 말고 연결이 필요하다고 말해 줘.`
        : "너는 내 자료를 직접 볼 수 없어. 내가 붙여 넣은 내용만 보고, 내가 그대로 옮겨 적을 수 있게 표의 줄이나 글 형태로 답해 줘.";
  const extra = assistantRules(input.assistant ?? "any", who);
  return [
    `# 내 기록 보관소 사용 지침`,
    ``,
    `나는 ${WHO[who].label}이고, 기록을 ${where}에 모아 둬. 너는 이 보관소를 정리해 주는 비서야.`,
    how,
    ...(extra.length ? [``, `## 비서로 일할 때`, ...extra] : []),
    ``,
    `## 보관소 구조`,
    ...ts.map((t) => `- ${app === "obsidian" ? `${FOLDER[t.id]}/${t.name}.md` : t.name}: ${t.purpose} (칸: ${t.columns.join(", ")})`),
    ``,
    `## 일하는 순서`,
    `1. 내가 무언가를 던지면 먼저 "받은 것"에 날짜와 함께 한 줄로 적어.`,
    `2. 끝이 있는 일이면 "할 일"로, 날짜가 있는 서류면 "서류 만료일"로, 돈이 정기적으로 나가면 "고정지출"로 옮겨. 옮긴 뒤 "받은 것"의 처리 칸을 "옮김"으로 바꿔.`,
    `3. 결정한 것과 이유는 "기록"에 남겨. 다음에 할 것이 있으면 "할 일"에도 넣어.`,
    `4. 내가 "주간 점검"이라고 하면: 처리 안 된 받은 것, 이번 주 마감, 60일 안에 끝나는 서류, 이번 달 고정지출 합계를 순서대로 보여 줘.`,
    who === "solo" ? `5. 내가 "월마감"이라고 하면: 지난달 통장·카드 내역을 정리했는지 묻고, "매출·지출"에 한 줄을 채우고, "신고 일정"에서 45일 안에 오는 것을 알려 줘.` : null,
    who === "abroad" ? `5. 내가 나라를 오갔다고 하면 "체류일 기록"에 들어간 날과 나온 날을 적고, 올해 나라별 머문 날 수를 세어 줘.` : null,
    ``,
    `## 지킬 것`,
    `- 날짜는 YYYY-MM-DD, 금액은 숫자만 적어.`,
    `- 모르는 것은 지어내지 말고 빈칸으로 두고 나에게 물어.`,
    `- 지우기 전에는 꼭 먼저 물어. 지우는 대신 "보관"으로 옮기는 것을 먼저 권해.`,
    `- 주민등록번호, 여권번호, 계좌번호 전체, 비밀번호, 카드번호는 적지 마. 내가 붙여 넣으면 가리고 적어.`,
    `- 세금·법 문제는 네가 결론을 내리지 말고, 확인할 것과 날짜를 정리한 뒤 공식 안내나 아래 도구로 연결해 줘.`,
    ``,
    `## 같이 쓰는 무료 도구`,
    ...links(who),
    ``,
    `기준일 ${KIT_AS_OF}.`,
  ]
    .filter((x)              => x !== null)
    .join("\n");
}

/** 세팅 순서. 메뉴 이름은 제품이 바꾸기 쉬워서 "무엇을 하는지"만 적어요. */
export function setupSteps(input          )           {
  const { app, ai } = input;
  const appSteps =
    app === "obsidian"
      ? ["zip을 풀어 나온 폴더를 문서 폴더처럼 오래 둘 곳에 옮겨요.", "옵시디언에서 '폴더를 보관함으로 열기'로 그 폴더를 열어요.", "'처음 읽기' 노트를 열고 '받은 것'에 세 줄만 적어 보세요."]
      : app === "notion"
        ? ["zip을 풀어요.", "노션에서 새 페이지를 만들고 가져오기에서 CSV를 골라 표 파일을 하나씩 올려요. 파일 하나가 표 하나가 돼요.", "'처음 읽기.md'도 가져오기로 올려 맨 위에 두세요."]
        : ["zip을 풀어요.", "구글 시트에서 새 파일을 만들고 가져오기로 CSV를 올려요. 올릴 때 '새 시트 삽입'을 고르면 탭이 하나씩 늘어요.", "탭 이름을 파일 이름과 같게 맞추세요. AI 지침이 그 이름으로 찾아요."];
  const aiSteps =
    ai === "files"
      ? ["AI 에이전트를 이 폴더에서 시작하세요. 폴더 맨 위의 AGENTS.md(Claude는 CLAUDE.md)를 읽고 규칙을 따라요.", "'주간 점검'이라고 말해 보세요."]
      : ai === "connected"
        ? [`쓰는 AI의 연결(커넥터) 설정에서 ${APPS[app].label} 연결을 켜세요. 옵시디언은 내 컴퓨터 파일이라, 폴더를 읽는 AI가 아니면 연결할 수 없어요.`, "'AI 지침.md'의 내용을 그 AI의 맞춤 지침이나 프로젝트 지침 칸에 붙여 넣으세요.", "'주간 점검'이라고 말해 보세요."]
        : ["'AI 지침.md'의 내용을 그 AI의 맞춤 지침 칸이나 대화 첫머리에 붙여 넣으세요.", "정리할 내용을 붙여 넣고, AI가 준 줄을 표에 옮겨 적으세요."];
  const a = input.assistant ?? "any";
  return [...appSteps, ...(ASSISTANT_STEPS[a]?.(app, ai) ?? aiSteps)];
}

const pasteRule = "'AI 지침.md'의 내용을";
/** 비서별 세팅 순서. 메뉴 경로는 지어내지 않고 하는 일만 적어요. 없는 비서는 방식별 순서를 써요. */
const ASSISTANT_STEPS                                                                 = {
  pickle: (app, ai) => [
    "피클 앱(아이폰·안드로이드, 초대 베타일 수 있어요)을 열어요.",
    ai === "connected" && app === "sheets" ? "앱의 연결에서 구글 계정(드라이브)을 켜고, 올린 시트 이름을 피클에게 알려 주세요." : `피클은 ${APPS[app].label}에 직접 연결되는지 확인하지 못했어요. 대화로 쓰고, 피클이 준 줄을 표에 옮겨 적으세요.`,
    "'피클 세팅.md'의 '처음 보낼 말'을 피클에게 그대로 보내세요. 피클은 오래 기억해서 한 번이면 돼요.",
    "'주간 점검'이라고 말하거나, 할 일에서 전화·예약할 것을 골라 맡겨 보세요.",
  ],
  openworker: (app, ai) => [
    ai === "files" ? "오픈워커 앱에서 새 작업(세션)에 이 폴더를 넣어요. 폴더 맨 위 AGENTS.md를 먼저 읽으라고 말하세요." : `오픈워커의 연결(통합)에서 ${APPS[app].label}을 켜고, ${pasteRule} 첫 메시지로 보내세요.`,
    "'오픈워커 세팅.md'의 자동 실행 문장을 오픈워커의 일정(자동화)에 넣어요. 앱이 켜져 있을 때만 돌아요.",
    "'주간 점검'이라고 말해 보세요.",
  ],
  opendots: () => [
    "OpenDots를 설치한 주소에 들어가 새 Dot을 만들어요(설치는 깃허브 안내대로, 직접 하거나 아는 사람에게 부탁해요).",
    "'오픈닷츠 세팅.md'에 적힌 이름·역할·지시를 Dot 설정에 붙여 넣고, 권한은 파일·메모리만 켜세요. 셸은 끄세요.",
    "표 파일을 Dot의 파일에 올리거나, 내용을 붙여 넣고 '주간 점검'이라고 말해 보세요.",
  ],
  "chatgpt-dots": (app, ai) => [
    "ChatGPT에서 dot을 열어요. Pro 또는 Business Premium 요금제에서, 지원 지역부터 열려요.",
    ai === "connected" ? `dot이 쓸 앱에서 ${APPS[app].label} 쪽(노션 또는 구글 드라이브)이 보이면 켜세요. 안 보이면 방식을 '대화만 하는 AI'로 바꾸세요.` : "옵시디언은 내 컴퓨터 파일이라 대화로 써요. 노트 내용을 붙여 넣으세요.",
    `${pasteRule} dot에게 첫 메시지로 보내고, '닷츠 세팅.md'의 허용·승인·차단 규칙대로 설정하세요.`,
    "'주간 점검'이라고 말해 보세요.",
  ],
  muse: () => [
    "메타 뮤즈는 12월 9일 기준 미국 등 일부 나라에서만 열려 있어요. 쓸 수 있는 계정이면 앱·웹·왓츠앱 중 편한 곳에서 열어요.",
    `${pasteRule} 첫 메시지로 보내고 "이 규칙을 기억해 줘"라고 덧붙이세요.`,
    "정리할 내용을 보내고, 뮤즈가 준 줄을 표에 옮겨 적으세요.",
  ],
};

/** 비서별 세팅 파일. 비서가 없거나 일반 AI면 만들지 않아요. */
function assistantFile(input          )                 {
  const a = input.assistant ?? "any";
  const info = ASSISTANTS[a];
  if (info.group !== "AI 비서") return null;
  const checked = `확인: ${KIT_AS_OF}, ${info.source}. 제품 기능은 자주 바뀌어요. 다르면 화면에 보이는 대로 하세요.`;
  const weekly = `매주 월요일 아침: 내 기록 보관소에서 처리 안 된 '받은 것', 이번 주 마감 '할 일', 60일 안에 끝나는 '서류 만료일', 이번 달 '고정지출' 합계를 정리해서 알려 줘. 지우거나 옮기지는 말고 알려 주기만 해.`;
  const monthly = input.who === "solo" ? `매월 1일 아침: 지난달 월마감을 했는지 묻고, '신고 일정'에서 45일 안에 오는 것을 알려 줘.` : input.who === "abroad" ? `매월 1일 아침: 올해 나라별 머문 날 수를 '체류일 기록'으로 세어 알려 줘.` : `매월 1일 아침: '고정지출'에서 석 달 넘게 안 쓴 구독이 있는지 물어봐 줘.`;
  if (a === "pickle") {
    return {
      path: "피클 세팅.md",
      content: [
        `# 피클 세팅`,
        ``,
        `피클은 휴대폰에서 전화·예약·주문을 대신 해 주는 AI 비서예요. 이 보관소에서는 '받은 것'을 모으고, 할 일 중 전화·예약할 것을 맡기는 데 써요.`,
        ``,
        `## 처음 보낼 말 (그대로 복사)`,
        "```",
        `앞으로 내 기록 보관소 비서도 해 줘. 규칙을 기억해 줘.`,
        aiInstructions(input),
        "```",
        ``,
        `## 이렇게 맡겨 보세요`,
        `- "받은 것: 다음 주 치과 예약" → 피클이 받은 것에 적고, 원하면 예약 전화까지 해요.`,
        `- "할 일에서 전화할 것 골라서 오늘 해 줘" → 끝나면 결과를 '기록'에 남겨 달라고 지침에 적어 뒀어요.`,
        `- 월요일 아침에 "주간 점검"이라고 보내면 마감·만료·고정지출을 한 번에 정리해 줘요.`,
        ``,
        `## 조심할 것`,
        `- 전화는 피클이 받은 별도 번호로 걸려요. 상대가 모르는 번호로 볼 수 있어요.`,
        `- 무료 사용량은 하루 단위로 정해져 있어요(한국 계정 기준). 긴 정리는 나눠서 맡기세요.`,
        input.app === "sheets" ? `- 구글 드라이브를 연결하면 시트를 직접 볼 수 있어요. 연결은 내가 앱에서 켜요.` : `- ${APPS[input.app].label} 직접 연결은 확인하지 못했어요. 피클이 준 줄을 내가 옮겨 적어요.`,
        ``,
        checked,
      ].join("\n") + "\n",
    };
  }
  if (a === "openworker") {
    return {
      path: "오픈워커 세팅.md",
      content: [
        `# 오픈워커 세팅`,
        ``,
        `오픈워커(OpenWorker)는 내 컴퓨터에서 도는 AI 동료 앱이에요. 작업마다 넣어 준 폴더 안에서만 일하고, 정해진 시간에 자동으로 돌릴 수 있어요.`,
        ``,
        `## 처음 할 일`,
        input.ai === "files" ? `1. 새 작업에 이 폴더를 넣고 "AGENTS.md를 읽고 그 규칙대로 일해 줘"라고 보내요.` : `1. 연결에서 ${APPS[input.app].label}을 켜고 'AI 지침.md' 내용을 첫 메시지로 보내요.`,
        `2. 아래 자동 실행 문장을 일정(자동화)에 넣어요.`,
        ``,
        `## 자동 실행 (그대로 복사)`,
        `- ${weekly}`,
        `- ${monthly}`,
        ``,
        `## 조심할 것`,
        `- 앱이 켜져 있을 때만 일정이 돌아요. 컴퓨터를 켤 때 앱이 같이 켜지게 두세요.`,
        `- 자동 실행에는 지우기·옮기기를 맡기지 마세요. 알려 주기만 하게 지침에 적어 뒀어요.`,
        `- 명령을 실행해도 되는지 묻는 창이 뜨면 내용을 읽고 허락하세요. 모르는 명령은 거절해도 돼요.`,
        input.app === "sheets" ? `- 구글 드라이브 연결은 확인하지 못했어요. CSV 폴더를 오픈워커가 정리하고, 바뀐 표만 시트에 다시 가져오세요.` : null,
        ``,
        checked,
      ].filter((x)              => x !== null).join("\n") + "\n",
    };
  }
  if (a === "opendots") {
    return {
      path: "오픈닷츠 세팅.md",
      content: [
        `# 오픈닷츠 세팅`,
        ``,
        `OpenDots는 직접 설치해서 쓰는 오픈소스 AI 비서예요. 비서 하나하나를 Dot이라고 부르고, Dot마다 이름·역할·지시·쓸 수 있는 도구를 정해요.`,
        ``,
        `## Dot 설정 (그대로 붙여 넣기)`,
        `- 이름: 기록 보관소 비서`,
        `- 역할: ${WHO[input.who].label}의 기록 보관소를 정리하고 주간 점검을 해 주는 비서`,
        `- 지시: 이 폴더의 'AI 지침.md' 내용 전체`,
        `- 권한: 파일 켜기, 메모리 켜기, 브라우저는 필요할 때만, 셸 끄기`,
        ``,
        `## 정기 실행 (그대로 복사)`,
        `- ${weekly}`,
        `- ${monthly}`,
        ``,
        `## 조심할 것`,
        `- Dot의 컴퓨터는 기본으로 인터넷에 막힘 없이 나갈 수 있어요. 계좌·신분증 사진은 올리지 마세요.`,
        `- 대화 기록 보관 기간은 쓰는 요금제에 따라 짧을 수 있어요(무료 개발자 요금제 3일). 남길 것은 보관소 표에 적게 하세요.`,
        `- 슬랙에 연결하면 허용한 사람만 부를 수 있게 하세요.`,
        ``,
        checked,
      ].join("\n") + "\n",
    };
  }
  if (a === "chatgpt-dots") {
    return {
      path: "닷츠 세팅.md",
      content: [
        `# ChatGPT 닷츠 세팅`,
        ``,
        `닷츠(dots)는 ChatGPT 안에서 오래 맡겨 두는 비서예요. 쓸 앱을 내가 고르고, 할 일마다 혼자 해도 되는지 정할 수 있어요.`,
        ``,
        `## 허용·승인·차단 규칙 (권장)`,
        `- 혼자 해도 됨: 보관소 읽기, 주간 점검 정리, 받은 것에 새 줄 추가`,
        `- 나에게 묻고: 표의 줄 옮기기·고치기, 메일 보내기, 예약`,
        `- 막기: 지우기, 결제, 계약·해지·신청서 제출`,
        ``,
        `## 처음 보낼 말`,
        `'AI 지침.md' 내용 전체를 보내고 "이 규칙대로 일해 줘"라고 덧붙이세요.`,
        ``,
        `## 조심할 것`,
        `- 첫 dot은 Pro 또는 Business Premium 요금제에 들어 있어요. 지원 지역부터 순서대로 열려요.`,
        `- 혼자 조사할 때는 연결한 앱을 읽기만 해요. 고칠 때는 위 규칙대로 물어보게 하세요.`,
        ``,
        checked,
      ].join("\n") + "\n",
    };
  }
  return {
    path: "뮤즈 세팅.md",
    content: [
      `# 메타 뮤즈 세팅`,
      ``,
      `뮤즈(Muse)는 메타의 개인 AI 비서예요. 앱, 웹, 왓츠앱에서 메시지로 쓰고, 한 번 말한 것을 기억해요. 12월 9일 기준 미국 등 일부 나라에서만 열려 있어요.`,
      ``,
      `## 처음 보낼 말`,
      `'AI 지침.md' 내용 전체를 보내고 "이 규칙을 기억해 줘"라고 덧붙이세요.`,
      ``,
      `## 조심할 것`,
      `- 메일을 연결할 때 '읽기만'과 '대신 보내기' 중 고를 수 있어요. 처음에는 읽기만 고르세요.`,
      `- 잊게 하고 싶은 것은 "이건 잊어 줘"라고 말하면 돼요.`,
      ``,
      checked,
    ].join("\n") + "\n",
  };
}

function readme(input          , ts         )         {
  const { who, app } = input;
  return [
    `# 처음 읽기`,
    ``,
    `${WHO[who].label}용 기록 보관소예요. 규칙은 하나예요. **일단 '받은 것'에 적고, 나중에 옮겨요.**`,
    ``,
    `## 무엇이 어디에`,
    ...ts.map((t) => (app === "obsidian" ? `- [[${t.name}]]: ${t.purpose}` : `- ${t.name}: ${t.purpose}`)),
    ``,
    `## 세팅 순서`,
    ...setupSteps(input).map((s, i) => `${i + 1}. ${s}`),
    ``,
    `## 주간 점검 (10분)`,
    `1. '받은 것'을 비워요. 할 일, 서류, 고정지출, 기록 중 하나로 옮기거나 지워요.`,
    `2. 이번 주 마감인 할 일을 봐요.`,
    `3. 60일 안에 끝나는 서류가 있는지 봐요.`,
    who === "solo" ? `4. 달이 바뀌었으면 통장·카드 내역을 정리해 '매출·지출'에 한 줄 적어요.` : who === "abroad" ? `4. 나라를 오갔으면 '체류일 기록'에 적어요.` : `4. 이번 달 고정지출에 안 쓰는 구독이 있는지 봐요.`,
    ``,
    `## 적지 말 것`,
    `주민등록번호, 여권번호, 계좌번호 전체, 비밀번호, 카드번호. 클라우드나 AI에 올라갈 수 있는 곳에는 끝 4자리와 보관 위치만 적어요.`,
    ``,
    `## 같이 쓰는 무료 도구`,
    ...links(who),
    ``,
    `기준일 ${KIT_AS_OF}. 이 꾸러미는 정리 틀이에요. 세금·법 판단은 하지 않아요.`,
  ].join("\n");
}

/** 꾸러미 파일 묶음. 웹은 이걸 zip으로, 스킬은 폴더로 써요. */
export function buildKit(input          ) {
  if (!(input.who in WHO) || !(input.app in APPS) || !(input.ai in AI_MODES) || !((input.assistant ?? "any") in ASSISTANTS)) throw new Error("누구·어디에·AI 방식을 골라 주세요.");
  const ts = tables(input.who, input.today);
  const instructions = aiInstructions(input);
  const root = `내 기록 보관소 (${WHO[input.who].label.split("·")[0].split("(")[0]} · ${APPS[input.app].label})`;
  const files            = [{ path: "처음 읽기.md", content: readme(input, ts) }];
  if (input.app === "obsidian") {
    for (const t of ts) files.push({ path: `${FOLDER[t.id]}/${t.name}.md`, content: `# ${t.name}\n\n${t.purpose}\n\n${tableMd(t)}\n` });
    files.push(
      { path: "90 보관/보관.md", content: "# 보관\n\n끝났지만 지우기 아까운 것을 여기로 옮겨요. 지우는 것보다 옮기는 것이 안전해요.\n" },
      { path: "템플릿/하루 메모.md", content: "# {{date}}\n\n## 오늘 한 일\n- \n\n## 결정한 것과 이유\n- \n\n## 다음에 할 것\n- [ ] \n" },
      { path: "템플릿/통화·회의 메모.md", content: "# {{date}} 누구와\n\n- 주제: \n- 정한 것: \n- 내가 할 일: \n- 상대가 할 일: \n- 다음 연락: \n" },
    );
    if (input.who === "solo") files.push({ path: "템플릿/월마감 점검.md", content: `# {{date}} 월마감\n\n- [ ] 통장·카드 내역 내려받기\n- [ ] ${TOOLS}/ko/my-books-desk/ 에서 분류하고 확인할 거래 고치기\n- [ ] '매출·지출'에 한 줄 적기\n- [ ] 세금계산서 발행·수취 빠진 것 확인\n- [ ] '신고 일정'에서 45일 안에 오는 것 준비\n` });
    if (input.who === "abroad") files.push({ path: "템플릿/나라 이동 메모.md", content: "# {{date}} 이동\n\n- 나온 나라와 날짜: \n- 들어간 나라와 날짜: \n- 목적: \n- 증빙(항공권, 출입국 기록) 보관 위치: \n- [ ] '체류일 기록'에 옮겨 적기\n" });
  } else {
    for (const t of ts) files.push({ path: `${t.name}.csv`, content: tableCsv(t) });
  }
  // 폴더를 읽는 AI는 맨 위의 AGENTS.md를 규칙으로 읽어요. Claude는 CLAUDE.md를 읽으므로 같은 내용을 가리키게 둬요.
  if (input.ai === "files") files.push({ path: "AGENTS.md", content: instructions + "\n" }, { path: "CLAUDE.md", content: "이 폴더의 규칙은 AGENTS.md에 있어요. 먼저 그 파일을 읽고 따라 주세요.\n" });
  files.push({ path: "AI 지침.md", content: instructions + "\n" });
  const af = assistantFile(input);
  if (af) files.push(af);
  return { root, files, tables: ts, instructions, steps: setupSteps(input), asOf: KIT_AS_OF };
}

                                              
