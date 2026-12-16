// "무엇을 하고 싶으세요?" 길잡이 (2026-12-16, 세운 "실무 오피스를 이걸로 교체").
// 업무 범위 지도(src/data/world-pro-scope.ts)의 한 칸을 사용자가 하려는 일에 맞춘 한 문장으로 바꿔요.
// 새 사실을 만들지 않아요. 칸이 없으면 "아직 못 읽었어요", 직접 하기는 데이터가 없어서 "아직 정리 전"으로만 답해요.
import { CELLS, COUNTRIES, STATUS_LABEL, TASKS, afterHireFor, boundaryFor, registersFor, selfHelpFor, sourcesFor, statusOf, type CountryId, type AfterHire, type Boundary, type Register, type SelfHelp, type Source, type Status, type TaskId } from "../data/world-pro-scope.ts";

export type Intent = "hire" | "earn" | "self";
export const INTENTS: { id: Intent; label: string }[] = [
  { id: "hire", label: "맡기고 싶어요" },
  { id: "earn", label: "이 일로 돈을 벌고 싶어요" },
  { id: "self", label: "내 일을 직접 하고 싶어요" },
];

/** 받침이 있으면 a(은·을), 없으면 b(는·를) */
export const josa = (w: string, a: string, b: string) => {
  const c = w.charCodeAt(w.length - 1) - 0xac00;
  return w + (c >= 0 && c < 11172 && c % 28 ? a : b);
};

export type GuideAnswer = {
  status: Status | "none";
  statusLabel: string;
  title: string;
  /** 찾을 사람(hire) 또는 필요한 자격·등록(earn) 이름 */
  whoLabel?: string;
  who: string[];
  body: string;
  caution?: string;
  cite?: string;
  gap?: string;
  /** 맡기기 전에 등록 여부를 확인하는 공식 명부 */
  registers: Register[];
  /** 내 일을 직접 하거나 무료로 도움받는 공식 창구 */
  selfHelp: SelfHelp[];
  /** 근거 원문 주소 */
  sources: Source[];
  /** 맡긴 뒤 문제가 생기면 찾을 공식 창구 */
  afterHire: AfterHire[];
  /** 자격 사이 경계를 법원이 정한 판례 */
  boundary: Boundary[];
};

const HIRE: Record<Status, (c: string, t: string) => string> = {
  licensed: (c, t) => `${c}에서 ${josa(t, "은", "는")} 자격·등록자에게만 맡기세요`,
  partial: (c, t) => `${c}에서 ${josa(t, "은", "는")} 조건을 갖춘 사람에게 맡기면 돼요`,
  open: (c, t) => `${c}에서 ${josa(t, "은", "는")} 자격 없는 사람에게 맡겨도 법으로 막히지 않아요`,
  half: (c, t) => `${c}에서 ${josa(t, "은", "는")} 보통 이 자격자가 해요`,
};
const EARN: Record<Status, (c: string, t: string) => string> = {
  licensed: (c, t) => `${c}에서 돈을 받고 ${josa(t, "을", "를")} 하려면 자격이나 등록이 있어야 해요`,
  partial: (c, t) => `${c}에서 돈을 받고 ${josa(t, "을", "를")} 하려면 조건을 갖춰야 해요`,
  open: (c, t) => `${c}에서 ${josa(t, "은", "는")} 자격 없이도 할 수 있어요`,
  half: (c, t) => `${c}에서 ${josa(t, "은", "는")} 이 자격의 업무예요. 자격 없이 해도 되는지는 아직 못 읽었어요`,
};

export function guideAnswer(intent: Intent, country: CountryId, task: TaskId): GuideAnswer {
  const c = COUNTRIES.find((x) => x.id === country)!.name;
  const t = TASKS.find((x) => x.id === task)!.name;
  const x = CELLS[country][task];
  const status = statusOf(country, task);
  const base = { status, statusLabel: STATUS_LABEL[status], who: x?.who ?? [], cite: x?.cite, gap: x?.gap, registers: [] as Register[], selfHelp: [] as SelfHelp[], sources: x ? sourcesFor(country, task) : [], afterHire: [] as AfterHire[], boundary: x ? boundaryFor(country, task) : [] };
  const help = intent === "self" ? selfHelpFor(country, task) : [];
  if (help.length) {
    return { ...base, who: [], selfHelp: help, title: `${c}에서 내 ${josa(t, "은", "는")} 이 공식 창구에서 직접 할 수 있어요`, body: x ? `남이 대신할 때의 규칙도 함께 보세요. ${x.ko}` : "남이 대신할 때의 규칙은 아직 원문을 읽지 못했어요." };
  }
  if (!x) return { ...base, title: `${c}의 ${t} 규칙은 아직 원문을 읽지 못했어요`, body: "읽기 전에는 답을 적지 않아요. 아래에서 같은 일을 다른 나라와 비교해 볼 수 있어요." };
  if (intent === "self") {
    return { ...base, who: [], title: `${c}에서 내 ${josa(t, "을", "를")} 직접 하는 규칙은 아직 정리하지 않았어요`, body: `지도는 남을 대신해 하는 일의 규칙만 담고 있어요. 참고로 남이 대신할 때는 이래요. ${x.ko}` };
  }
  const s = x.s;
  return {
    ...base,
    title: (intent === "hire" ? HIRE : EARN)[s](c, t),
    whoLabel: intent === "hire" ? "찾을 사람" : "필요한 자격·등록",
    body: x.ko,
    caution: intent === "hire" && s === "licensed" ? "자격 없는 사람에게 돈을 주고 맡기면 그 사람이 법을 어기는 일이 될 수 있어요. 맡기기 전에 등록 명부에서 확인하세요." : undefined,
    registers: intent === "hire" ? registersFor(country, task) : [],
    afterHire: intent === "hire" ? afterHireFor(country, task) : [],
  };
}

/** 상태별 칸 수(전체 또는 한 나라·한 일) */
export function statusCounts(cells: { c: CountryId; t: TaskId }[]) {
  const n: Record<Status | "none", number> = { licensed: 0, partial: 0, open: 0, half: 0, none: 0 };
  for (const { c, t } of cells) n[statusOf(c, t)]++;
  return n;
}
export const allCells = () => COUNTRIES.flatMap((c) => TASKS.map((t) => ({ c: c.id, t: t.id })));
