// 상병수당 시범사업 계산기 (2026-12-17). 계산: lib/kr-sickness-benefit.ts
import {
  EXCLUSION_NAME,
  MAX_DAYS,
  REGION_NAME,
  SICKNESS_AS_OF,
  SICKNESS_LEAFLET_URL,
  SICKNESS_SOURCE_URL,
  WAITING_DAYS,
  sicknessBenefit,
  stageOf,
  type Exclusion,
  type Region,
} from "../../../lib/kr-sickness-benefit";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, ResultCard, useSaved } from "./common";

const TOOL_ID = "sickness-benefit-calculator";
type State = { region: Region; age: number; income: "yes" | "no"; employee: "yes" | "no"; wage3m: number; days3m: number; daysOff: number; usedDays: number; exclusions: Exclusion[] };
const EXAMPLE: State = { region: "anyang", age: 45, income: "yes", employee: "no", wage3m: 0, days3m: 92, daysOff: 20, usedDays: 0, exclusions: [] };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const REGIONS = (Object.keys(REGION_NAME) as Region[]).map((value) => ({ value, label: REGION_NAME[value] }));
const YESNO = [
  { value: "yes" as const, label: "네" },
  { value: "no" as const, label: "아니요" },
];

export default function SicknessBenefit() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [s, setS, reset] = useSaved<State>("sickness-benefit", EXAMPLE, { sensitive: true });
  const easy = mode === "easy";
  const stage = stageOf(s.region);
  const r = sicknessBenefit({
    region: s.region,
    age: s.age,
    incomeUnder120: s.income === "yes",
    employee: s.employee === "yes",
    wage3m: s.wage3m,
    days3m: s.days3m,
    daysOff: s.daysOff,
    usedDays: s.usedDays,
    exclusions: s.exclusions,
  });
  const toggle = (e: Exclusion) => setS({ ...s, exclusions: s.exclusions.includes(e) ? s.exclusions.filter((x) => x !== e) : [...s.exclusions, e] });
  const headline = r.eligible ? `상병수당 약 ${won(r.total)}을 받을 수 있어요(${r.payDays}일 × ${won(r.daily)}).` : "지금 입력으로는 받기 어려워요.";

  const memo = () =>
    [
      `[상병수당 ${REGION_NAME[s.region]}${stage ? ` · ${stage}단계` : ""}]`,
      `일 못 한 날 ${s.daysOff}일 − 대기 ${WAITING_DAYS}일 = ${r.payDays}일`,
      `하루 ${won(r.daily)} (${r.dailyBasis})`,
      r.eligible ? `합계 약 ${won(r.total)}` : `받기 어려운 이유: ${r.why.join(" ")}`,
      "문의: 국민건강보험공단 1577-1000",
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-3">
        <ChoiceChips legend="살거나 일하는 곳" value={s.region} options={REGIONS} onChange={(v) => setS({ ...s, region: v })} />
        <NumberField label="만 나이" value={s.age} onChange={(v) => setS({ ...s, age: v })} suffix="세" />
        {stage === 2 && <ChoiceChips legend="가구 소득이 기준 중위소득 120% 이하인가요?" value={s.income} options={YESNO} onChange={(v) => setS({ ...s, income: v })} />}
        {stage === 3 && <ChoiceChips legend="회사에 다니는 건강보험 직장가입자인가요?" value={s.employee} options={YESNO} onChange={(v) => setS({ ...s, employee: v })} />}
        {stage === 3 && s.employee === "yes" && (
          <>
            <MoneyField label="아프기 전 3개월 동안 받은 임금 합계" value={s.wage3m} onChange={(v) => setS({ ...s, wage3m: v })} hint="예: 900만" />
            {!easy && <NumberField label="그 3개월의 달력 일수" value={s.days3m} onChange={(v) => setS({ ...s, days3m: v })} suffix="일" quick={[89, 90, 91, 92]} />}
          </>
        )}
        <NumberField label="아파서 일을 못 한(못 할) 날" value={s.daysOff} onChange={(v) => setS({ ...s, daysOff: v })} suffix="일" quick={[10, 20, 30, 60]} />
        {!easy && <NumberField label="시범사업 기간에 이미 받은 날" value={s.usedDays} onChange={(v) => setS({ ...s, usedDays: v })} suffix="일" />}
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">해당하면 골라요(하나라도 있으면 제외돼요)</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(EXCLUSION_NAME) as Exclusion[]).map((e) => (
              <label key={e} className="flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm">
                <input type="checkbox" checked={s.exclusions.includes(e)} onChange={() => toggle(e)} className="size-5" />
                {EXCLUSION_NAME[e]}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={
            r.eligible
              ? [
                  `처음 ${WAITING_DAYS}일은 대기기간이라 빼고, 8일째부터 하루 ${won(r.daily)}이 나와요.`,
                  `하루 금액: ${r.dailyBasis}.`,
                  `시범사업 기간 동안 최대 ${MAX_DAYS}일까지 받아요.`,
                ]
              : r.why
          }
          easy={easy}
          stats={[
            { label: "받는 날", value: `${r.payDays}일` },
            { label: "하루", value: won(r.daily) },
            { label: "합계", value: won(r.total) },
          ]}
        />
        {r.eligible && (
          <CompareBars
            title="일 못 한 날 나누기"
            items={[
              { label: "대기기간(지급 안 함)", value: Math.min(WAITING_DAYS, s.daysOff) },
              { label: "상병수당 받는 날", value: r.payDays },
            ]}
            format={(n) => `${n}일`}
          />
        )}
        <div className="flex flex-wrap gap-2">
          <CopyMemo text={memo} />
          <button type="button" onClick={reset} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
            예시로 되돌리기
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          기준:{" "}
          <a className="underline" href={SICKNESS_SOURCE_URL} target="_blank" rel="noopener">
            보건복지부 「상병수당 시범사업」
          </a>
          ,{" "}
          <a className="underline" href={SICKNESS_LEAFLET_URL} target="_blank" rel="noopener">
            국민건강보험공단 2단계 안내문
          </a>
          (확인 {SICKNESS_AS_OF}). 취업자 요건(가입 기간·자영업 매출 등)과 의료인증 심사는 공단이 따로 봐요. 시범사업이라 내용이 바뀔 수 있어요.
        </p>
      </div>
    </div>
  );
}
