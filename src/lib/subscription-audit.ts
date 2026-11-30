// 내 구독료 정리 (2026-12-01). 카드·통장 내역을 붙여 넣으면 매달 빠지는 돈을 찾아요.
// 세운이 가져온 "Claude Code 활용 29가지" 영상의 '구독료 분석해서 줄이기' 사례에서. 브라우저 안에서만 계산해요.

export interface Txn { date: string; ym: string; merchant: string; amount: number }
export interface Service { key: string; name: string; words: string[]; cancel: string }
export interface Recurring { key: string; name: string; known: boolean; months: string[]; monthly: number; yearly: number; cancel?: string; count: number }

/** 이름에 이 낱말이 들어가면 그 서비스로 봐요. 해지 경로는 앱 안 메뉴 이름만 적어요(바뀔 수 있어요). */
export const SERVICES: Service[] = [
  { key: "netflix", name: "넷플릭스", words: ["넷플릭스", "netflix"], cancel: "넷플릭스 → 계정 → 멤버십 해지" },
  { key: "youtube", name: "유튜브 프리미엄", words: ["유튜브", "youtube", "google youtube"], cancel: "유튜브 → 프로필 → 구매 항목 및 멤버십" },
  { key: "coupang", name: "쿠팡 와우", words: ["쿠팡와우", "와우멤버십", "coupang wow", "쿠팡(와우"], cancel: "쿠팡 → 마이쿠팡 → 와우 멤버십 → 해지" },
  { key: "disney", name: "디즈니+", words: ["디즈니", "disney"], cancel: "디즈니+ → 계정 → 구독" },
  { key: "tving", name: "티빙", words: ["티빙", "tving"], cancel: "티빙 → 마이 → 이용권 관리" },
  { key: "wavve", name: "웨이브", words: ["웨이브", "wavve"], cancel: "웨이브 → MY → 이용권 관리" },
  { key: "coupangplay", name: "쿠팡플레이", words: ["쿠팡플레이"], cancel: "쿠팡 와우 해지와 같이 확인" },
  { key: "watcha", name: "왓챠", words: ["왓챠", "watcha"], cancel: "왓챠 → 설정 → 이용권" },
  { key: "melon", name: "멜론", words: ["멜론", "melon", "카카오엔터"], cancel: "멜론 → 내 정보 → 이용권 관리" },
  { key: "genie", name: "지니뮤직", words: ["지니뮤직", "genie"], cancel: "지니 → 마이 → 이용권" },
  { key: "flo", name: "플로", words: ["드림어스", "flo music", "플로 이용권"], cancel: "플로 → 설정 → 이용권 관리" },
  { key: "spotify", name: "스포티파이", words: ["스포티파이", "spotify"], cancel: "spotify.com 계정 → 플랜 관리" },
  { key: "naver", name: "네이버플러스 멤버십", words: ["네이버플러스", "네이버 멤버십", "naver plus", "네이버파이낸셜(멤버십"], cancel: "네이버 → 네이버플러스 멤버십 → 해지" },
  { key: "baemin", name: "배민클럽", words: ["배민클럽", "배달의민족 클럽"], cancel: "배민 → 마이배민 → 배민클럽" },
  { key: "yogiyo", name: "요기패스", words: ["요기패스"], cancel: "요기요 → 마이 → 요기패스" },
  { key: "kurly", name: "컬리멤버스", words: ["컬리멤버스"], cancel: "컬리 → 마이컬리 → 컬리멤버스" },
  { key: "millie", name: "밀리의 서재", words: ["밀리의서재", "밀리의 서재"], cancel: "밀리 → 내 서재 → 설정 → 구독 관리" },
  { key: "ridi", name: "리디셀렉트", words: ["리디", "ridi"], cancel: "리디 → 마이리디 → 결제 관리" },
  { key: "chatgpt", name: "ChatGPT", words: ["openai", "chatgpt"], cancel: "ChatGPT → 설정 → 구독 관리" },
  { key: "claude", name: "Claude", words: ["anthropic", "claude.ai"], cancel: "Claude → 설정 → 결제" },
  { key: "icloud", name: "iCloud·애플 구독", words: ["apple.com/bill", "애플코리아", "icloud", "apple"], cancel: "아이폰 설정 → 내 이름 → 구독" },
  { key: "googleone", name: "Google One·구글 플레이", words: ["google one", "google play", "구글플레이", "google storage"], cancel: "구글 플레이 → 프로필 → 결제 및 정기 결제" },
  { key: "microsoft", name: "마이크로소프트 365", words: ["microsoft", "마이크로소프트"], cancel: "account.microsoft.com → 서비스 및 구독" },
  { key: "adobe", name: "어도비", words: ["adobe", "어도비"], cancel: "어도비 계정 → 플랜 관리 (중도 해지 위약금 확인)" },
  { key: "telecom", name: "통신 부가서비스", words: ["부가서비스", "컬러링", "v컬러링", "링투유"], cancel: "통신사 앱 → 가입 상품 → 부가서비스" },
  { key: "gym", name: "헬스장·운동", words: ["피트니스", "헬스", "필라테스", "요가"], cancel: "센터에 직접 (환불 규정 확인)" },
];

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export function matchService(merchant: string): Service | undefined {
  const m = norm(merchant);
  return SERVICES.find((s) => s.words.some((w) => m.includes(w.toLowerCase())));
}

/** 가맹점 이름을 묶기 좋게 다듬어요: 괄호·숫자·지점명 꼬리·결제대행사 앞머리를 지워요. */
export function merchantKey(merchant: string): string {
  return norm(merchant)
    .replace(/^(kcp|kg이니시스|이니시스|nhn|토스페이먼츠|다날|페이코|네이버페이|카카오페이|nicepay|나이스페이)[\s_\-*:/()]*/i, "")
    .replace(/\([^)]*\)|\[[^\]]*\]/g, "")
    .replace(/[0-9*#_\-.,:/]+/g, " ")
    .replace(/(주식회사|㈜|\(주\)|코리아|korea|점$)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const DATE_RES: [RegExp, (m: RegExpExecArray, y: number) => [number, number, number]][] = [
  [/(20\d{2})[.\-/년\s]+(\d{1,2})[.\-/월\s]+(\d{1,2})/, (m) => [+m[1], +m[2], +m[3]]],
  [/\b(\d{2})[.\-/](\d{1,2})[.\-/](\d{1,2})\b/, (m) => [2000 + +m[1], +m[2], +m[3]]],
  [/\b(\d{1,2})[./-](\d{1,2})\b/, (m, y) => [y, +m[1], +m[2]]],
  [/(\d{1,2})월\s*(\d{1,2})일/, (m, y) => [y, +m[1], +m[2]]],
];

/** 붙여 넣은 내역을 한 줄씩 읽어요. 한 줄에 날짜와 금액이 있어야 거래로 봐요. 쉼표·탭 구분 CSV도 그대로 읽어요. */
export function parseStatement(text: string, year = new Date().getFullYear()): Txn[] {
  const out: Txn[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/"/g, " ").trim();
    if (!line) continue;
    let date: [number, number, number] | null = null, rest = line;
    for (const [re, f] of DATE_RES) {
      const m = re.exec(line);
      if (m) { const d = f(m, year); if (d[1] >= 1 && d[1] <= 12 && d[2] >= 1 && d[2] <= 31) { date = d; rest = line.replace(m[0], " "); break; } }
    }
    if (!date) continue;
    // 시각(12:30) 지우기
    rest = rest.replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, " ");
    const amounts = [...rest.matchAll(/(-?\d{1,3}(?:,\d{3})+|-?\d{3,})\s*원?/g)].map((m) => ({ s: m[0], v: Number(m[1].replace(/,/g, "")) }));
    const usable = amounts.filter((a) => a.v !== 0 && Math.abs(a.v) < 10_000_000);
    if (!usable.length) continue;
    // 금액이 여럿이면(결제금액·잔액 등) 원 표시가 붙은 것, 없으면 처음 것.
    const pick = usable.find((a) => /원/.test(a.s)) ?? usable[0];
    if (pick.v < 0) continue; // 취소·환불
    let merchant = rest;
    for (const a of amounts) merchant = merchant.replace(a.s, " ");
    merchant = merchant.replace(/[,\t|]+/g, " ").replace(/(일시불|할부|\d+개월|승인|정상|국내|해외|신용|체크|결제)/g, " ").replace(/\s+/g, " ").trim();
    if (!merchant) continue;
    const [y, mo, d] = date;
    const p = (n: number) => String(n).padStart(2, "0");
    out.push({ date: `${y}-${p(mo)}-${p(d)}`, ym: `${y}-${p(mo)}`, merchant, amount: pick.v });
  }
  return out;
}

const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y); const i = s.length >> 1; return s.length % 2 ? s[i] : Math.round((s[i - 1] + s[i]) / 2); };

/** 같은 곳에 서로 다른 두 달 이상, 비슷한 금액(중앙값 ±15%)이 빠졌으면 정기 결제로 봐요. 알려진 구독 서비스는 한 번만 나와도 보여 줘요. */
export function findRecurring(txns: Txn[]): Recurring[] {
  const groups = new Map<string, { name: string; svc?: Service; list: Txn[] }>();
  for (const t of txns) {
    const svc = matchService(t.merchant);
    const key = svc ? svc.key : merchantKey(t.merchant);
    if (!key) continue;
    const g = groups.get(key) ?? { name: svc?.name ?? t.merchant, svc, list: [] };
    g.list.push(t);
    groups.set(key, g);
  }
  const out: Recurring[] = [];
  for (const [key, g] of groups) {
    const med = median(g.list.map((t) => t.amount));
    const near = g.list.filter((t) => Math.abs(t.amount - med) <= med * 0.15);
    const months = [...new Set(near.map((t) => t.ym))].sort();
    if (months.length < 2 && !g.svc) continue;
    if (!g.svc && near.length > months.length * 2) continue; // 한 달에 여러 번(편의점·식당)은 구독이 아님
    const monthly = median(near.map((t) => t.amount));
    out.push({ key, name: g.name, known: !!g.svc, months, monthly, yearly: monthly * 12, cancel: g.svc?.cancel, count: near.length });
  }
  return out.sort((a, b) => b.monthly - a.monthly);
}

export function totals(list: Recurring[]) {
  const monthly = list.reduce((a, r) => a + r.monthly, 0);
  return { monthly, yearly: monthly * 12 };
}
