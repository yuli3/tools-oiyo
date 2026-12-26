// 세금 알림 브리프 (2026-12-23). 클로드 듀엣·피클·뮤즈처럼 스스로 확인하고 먼저 말을 거는 AI가 부르는 엔진이에요.
// 답은 "오늘 알릴 것이 있나"(notify) 하나로 시작해요. 알릴 날에만 말하고, 다음에 알릴 날(nextAlertOn)을 알려 줘서
// AI가 날마다 확인하며 사용량을 쓰지 않게 해요. 새 세금 계산은 없고 일정(biz-checklist.ts)과 법정 요율·금액표(kr-value-ledger.ts)를 그대로 써요.
// 사람을 알아볼 정보는 받지 않아요. 사업 형태만 짧은 코드(OB1-IG-E-P25)에 담아 AI·웹·API가 같이 써요.
import { isKrNonBusinessDay } from "./kr-business-day.ts";
import { monthlyBackoffice, type MonthTask, type TaxProfile } from "./biz-checklist.ts";
import { guideFor, type Ready } from "./tax-brief-guide.ts";
import { KR_LEDGER, LEDGER_STATUS } from "../data/kr-value-ledger.ts";

export type BriefProfile = TaxProfile & { payday?: number };
/** 마감 며칠 전에 알리나 */
export const DUE_ALERT_DAYS = [7, 3, 1, 0];
/** 기준값이 바뀌기 며칠 전에 알리나 */
export const VALUE_ALERT_DAYS = [7, 0];
/** 지난 확인일(since)을 이보다 오래전으로 주면 여기까지만 거슬러 봐요. */
export const SINCE_MAX_DAYS = 31;

const ENTITY = { I: "indiv", C: "corp" } as const;
const VAT = { G: "general", S: "simple", X: "exempt" } as const;
const CODE = /^OB1-([IC])([GSX])(-E)?(-H)?(-R)?(?:-P([1-9]|[12]\d|3[01]))?$/;

export function encodeProfile(p: BriefProfile): string {
  const e = p.entity === "corp" ? "C" : "I";
  const v = p.vat === "general" ? "G" : p.vat === "simple" ? "S" : "X";
  return `OB1-${e}${v}${p.employer ? "-E" : ""}${p.employer && p.halfYearWithholding ? "-H" : ""}${p.sincere ? "-R" : ""}${p.employer && p.payday ? `-P${p.payday}` : ""}`;
}
export function decodeProfile(code: string): BriefProfile {
  const m = CODE.exec(code.trim().toUpperCase());
  if (!m) throw new Error("브리프 코드 모양이 아니에요. 예: OB1-IG-E-P25");
  const employer = !!m[3];
  return { entity: ENTITY[m[1] as "I"], vat: VAT[m[2] as "G"], employer, halfYearWithholding: employer && !!m[4], sincere: !!m[5], ...(employer && m[6] ? { payday: Number(m[6]) } : {}) };
}
export function profileLabel(p: BriefProfile): string {
  return [
    p.entity === "corp" ? "법인" : "개인사업자",
    p.vat === "general" ? "일반과세" : p.vat === "simple" ? "간이과세" : "면세",
    p.employer ? `직원·외주 지급 있음${p.halfYearWithholding ? "(원천세 반기 납부)" : ""}` : "지급 대상 없음",
    ...(p.sincere ? ["성실신고 대상"] : []),
    ...(p.employer && p.payday ? [`월급날 ${p.payday}일`] : []),
  ].join(" · ");
}

const DAY = 86_400_000;
const at = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const plus = (s: string, n: number) => new Date(at(s) + n * DAY).toISOString().slice(0, 10);
const gap = (from: string, to: string) => Math.round((at(to) - at(from)) / DAY);
const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(at(s)) && plus(s, 0) === s;
const shiftMonth = (s: string, n: number) => new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);

export interface BriefDue extends MonthTask {
  daysLeft: number;
  /** 사용자가 확인할 필요 없이 우리가 미리 본 것(예: 월급날이 쉬는 날) */
  headsUp?: string;
}
export interface BriefValue {
  label: string;
  value: string;
  from: string;
  daysLeft: number;
  status: string;
  basis: string;
  url: string;
}

/** 앞뒤 달까지 모아요. 휴일 때문에 다음 달로 밀린 기한과 다음 달 초 기한을 놓치지 않으려고요. */
function tasksAround(p: BriefProfile, today: string, monthsAhead: number): MonthTask[] {
  const seen = new Map<string, MonthTask>();
  for (let i = -1; i <= monthsAhead; i++) for (const t of monthlyBackoffice(shiftMonth(today, i), p).tasks) seen.set(`${t.due}|${t.title}`, t);
  return [...seen.values()].sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
}
/** 세금 기한은 이미 평일로 옮겨져 있고, 월급날만 쉬는 날에 걸릴 수 있어요. */
const withDays = (t: MonthTask, today: string): BriefDue => {
  const closed = /임금명세서/.test(t.title) && isKrNonBusinessDay(new Date(+t.due.slice(0, 4), +t.due.slice(5, 7) - 1, +t.due.slice(8, 10)));
  return { ...t, daysLeft: gap(today, t.due), ...(closed ? { headsUp: "이날은 쉬는 날이에요. 미리 줄지 다음 평일에 줄지는 근로계약서나 취업규칙에 적은 대로 하세요." } : {}) };
};
/** 알림 날(due - n일)이 (since, today] 안에 있으면 지금 알려요. 이미 지난 마감은 빼요. */
const crossed = (due: string, days: number[], since: string, today: string) => due >= today && days.some((n) => plus(due, -n) > since && plus(due, -n) <= today);

const LABOR = ["wage", "pension", "health", "employment"];
const valuesFor = (p: BriefProfile) => KR_LEDGER.filter((e) => p.employer || !LABOR.includes(e.group)).filter((e) => e.group !== "leave");

export function taxBrief(p: BriefProfile, today: string, since?: string) {
  if (!isDay(today)) throw new Error("today: YYYY-MM-DD");
  if (since !== undefined && (!isDay(since) || since > today)) throw new Error("since: today와 같거나 앞선 YYYY-MM-DD");
  const oldest = plus(today, -SINCE_MAX_DAYS);
  // since와 today가 같으면 오늘 이미 확인한 것이라 새로 알릴 것이 없어요.
  const from = since === undefined ? plus(today, -1) : since < oldest ? oldest : since;
  const tasks = tasksAround(p, today, 3).filter((t) => t.due >= today);
  const row = (t: MonthTask) => withDays(t, today);
  const due = tasks.filter((t) => crossed(t.due, DUE_ALERT_DAYS, from, today)).map(row);
  const ledger = valuesFor(p);
  const values: BriefValue[] = ledger.filter((e) => crossed(e.from, VALUE_ALERT_DAYS, from, today))
    .map((e) => ({ label: e.label, value: e.value, from: e.from, daysLeft: gap(today, e.from), status: LEDGER_STATUS[e.status], basis: e.basis, url: e.url }));
  const alerts = [...tasks.flatMap((t) => DUE_ALERT_DAYS.map((n) => plus(t.due, -n))), ...ledger.flatMap((e) => VALUE_ALERT_DAYS.map((n) => plus(e.from, -n)))]
    .filter((d) => d > today).sort();
  const notify = due.length + values.length > 0;
  // 가장 가까운 마감 하나만 먼저 물어요. 한 번에 여러 개를 물으면 사용자가 대답하지 않아요.
  const guide = due.map((t) => ({ t, g: guideFor(t.title) })).find((x) => x.g);
  const askFirst = guide?.g ? { about: guide.t.title, due: guide.t.due, ...guide.g.ask } : null;
  const readyAnswers: Ready[] = guide?.g?.ready ?? [];
  const when = (n: number) => (n === 0 ? "오늘" : n === 1 ? "내일" : `${n}일 뒤`);
  const lines = [
    ...due.map((t) => `- ${when(t.daysLeft)} (${t.due}) ${t.title}: ${t.where}${t.headsUp ? `. ${t.headsUp}` : ""}`),
    ...values.map((v) => `- ${v.from}부터 ${v.label} ${v.value} [${v.status}]`),
  ];
  return {
    notify, today, since: from, code: encodeProfile(p), profile: profileLabel(p),
    headline: due.length ? `${when(due[0].daysLeft)} 마감: ${due[0].title}${due.length > 1 ? ` 외 ${due.length - 1}건` : ""}` : values.length ? `기준값 ${values.length}개가 바뀌어요` : "오늘 알릴 것이 없어요",
    message: notify ? lines.join("\n") : "",
    due, values, askFirst, readyAnswers,
    upcoming: tasks.filter((t) => !due.some((d) => d.due === t.due && d.title === t.title)).slice(0, 5).map(row),
    nextAlertOn: alerts[0] ?? null,
  };
}
export type TaxBrief = ReturnType<typeof taxBrief>;

/** 달력 그림용: 오늘부터 monthsAhead달 뒤 말일까지의 마감과, AI가 말을 거는 날. */
export function briefCalendar(p: BriefProfile, today: string, monthsAhead = 3) {
  const end = `${shiftMonth(today, monthsAhead)}-31`;
  const due = tasksAround(p, today, monthsAhead + 1).filter((t) => t.due >= today).map((t) => withDays(t, today));
  const dates = [...due.flatMap((t) => DUE_ALERT_DAYS.map((n) => plus(t.due, -n))), ...valuesFor(p).flatMap((e) => VALUE_ALERT_DAYS.map((n) => plus(e.from, -n)))];
  return { months: Array.from({ length: monthsAhead + 1 }, (_, i) => shiftMonth(today, i)), due: due.filter((t) => t.due <= end), alertDays: [...new Set(dates)].filter((d) => d > today && d <= end).sort() };
}

// ───────── AI마다 붙이는 법 (2026-12-23 확인) ─────────
export const BRIEF_MCP = "https://api-oiyo.861106.workers.dev/mcp/assistant";
export interface BriefApp {
  id: string;
  name: string;
  /** ok = 한국에서 쓸 수 있음, chat = 대화로 연결을 부탁, us = 미국 계정만 */
  fit: "ok" | "chat" | "us";
  status: string;
  steps: string[];
  source: { label: string; url: string };
}
export const BRIEF_APPS: BriefApp[] = [
  { id: "duet", name: "클로드 듀엣", fit: "ok", status: "한국 유료 요금제(Pro·Max·Ultra·Team)", steps: ["Claude 설정의 커넥터에서 「커스텀 커넥터 추가」를 누르고 연결 주소를 넣어요.", "듀엣에 아래 부탁 글을 붙여 넣어요. Claude에 연결한 앱을 듀엣이 이어받아요."], source: { label: "Claude 도움말", url: "https://support.claude.com/en/articles/17631495-get-started-with-claude-duet" } },
  { id: "pickle", name: "피클", fit: "chat", status: "대화로 연결 (이용 사례 글 기준)", steps: ["피클 대화창에 아래 부탁 글을 붙여 넣어요. 연결 주소가 글 안에 들어 있어요.", "연결했다고 답하면 「지금 한 번 확인해 줘」로 시험해요."], source: { label: "비즈스프링 연결 사례", url: "https://blog.bizspring.co.kr/%ED%99%9C%EC%9A%A9-%EB%B0%A9%EB%B2%95-%EC%82%AC%EB%A1%80/pickle-ai-agent-connect-guide/" } },
  { id: "muse", name: "메타 뮤즈", fit: "chat", status: "대화로 커스텀 커넥터를 만들어 달라고 부탁", steps: ["뮤즈 대화창에 아래 부탁 글을 붙여 넣어요.", "반복 알림은 말로 정하고, 「예정」 탭에서 확인해요."], source: { label: "Meta 도움말", url: "https://www.meta.com/help/superintelligence/1687253048996149/" } },
  { id: "gemini", name: "제미나이", fit: "us", status: "커스텀 앱은 미국·영어·개인 계정만", steps: ["gemini.google.com 설정의 연결된 앱에서 커스텀 앱을 추가해요.", "한국 계정이면 아직 안 돼요. 「일정표 복사」로 마감일을 붙여 넣고 물어보세요."], source: { label: "Google 도움말", url: "https://support.google.com/gemini/answer/17209137?hl=en&co=GENIE.Platform%3DDesktop" } },
  { id: "other", name: "다른 AI", fit: "ok", status: "원격 MCP(Streamable HTTP)를 받는 앱", steps: ["연결 주소를 넣어요. 로그인과 키는 없어요.", "예약 실행이 되면 아래 부탁 글을 매일 아침 실행으로 걸어요."], source: { label: "OIYO API 문서", url: "https://api.oiyo.net/docs" } },
];

/** AI에 붙여 넣는 부탁 글. 스킬 파일을 못 넣는 앱에서도 같은 규칙으로 움직이게 해요. */
export function briefPrompt(p: BriefProfile, watch = ""): string {
  const word = watch.trim().slice(0, 40);
  return [
    "내 사업의 세금·급여 마감을 챙겨 줘.",
    `1. 이 MCP 서버를 연결해 줘(로그인 없음): ${BRIEF_MCP}`,
    `2. 매일 아침 8시(한국 시간)에 get_kr_tax_brief를 불러 줘. profile_code는 ${encodeProfile(p)}, since는 지난번에 확인한 날짜.`,
    "3. notify가 false면 나에게 아무 말도 하지 마. nextAlertOn 날짜까지는 다시 확인하지 않아도 돼.",
    "4. notify가 true면 message를 세 줄 안으로 알려 줘. 날짜와 근거는 바꾸지 마.",
    "5. 알린 뒤에는 askFirst 질문 하나만 먼저 물어봐 줘. 내가 고르면 then대로 할 일을 짧게 정리해 줘.",
    "6. 내가 더 물으면 readyAnswers로 답하고 근거 조문을 붙여 줘. 거기 없으면 모른다고 하고 찾아봐 줘.",
    ...(word ? [`7. 월요일에는 list_new_nts_rulings(query: "${word}", days: 7)도 불러서 새 국세청 해석이 있을 때만 문서번호와 링크를 알려 줘.`] : []),
    "신고·납부·송금은 하지 말고, 홈택스 비밀번호나 주민등록번호는 묻지 마.",
  ].join("\n");
}

export function scheduleText(p: BriefProfile, today: string): string {
  const rows = tasksAround(p, today, 3).filter((t) => t.due >= today);
  return [`${today} 기준 마감 일정 (${profileLabel(p)})`, ...rows.map((t) => `${t.due} ${t.title} (${t.basis})`)].join("\n");
}
