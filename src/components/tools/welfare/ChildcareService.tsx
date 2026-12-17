// 아이돌봄 서비스 본인부담 계산기 (2026-12-17). 계산: lib/kr-childcare-service.ts
import {
  CHILDCARE_AS_OF,
  CHILDCARE_SOURCE_URL,
  INCOME_NAME,
  SERVICE_NAME,
  childGroupFor,
  childcareCost,
  copayByIncome,
  type IncomeType,
  type ServiceKind,
} from "../../../lib/kr-childcare-service";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import { roughWon } from "../viz/format";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, ResultCard, useSaved } from "./common";

const TOOL_ID = "childcare-service-fee-calculator";
type State = { kind: ServiceKind; income: IncomeType; birthYear: number; hours: number };
const EXAMPLE: State = { kind: "hourlyBasic", income: "na", birthYear: 2021, hours: 60 };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const KINDS = (Object.keys(SERVICE_NAME) as ServiceKind[]).map((value) => ({ value, label: SERVICE_NAME[value] }));
const INCOMES = (Object.keys(INCOME_NAME) as IncomeType[]).map((value) => ({ value, label: INCOME_NAME[value] }));
const SHORT: Record<IncomeType, string> = { ga: "가형", na: "나형", da: "다형", ra: "라형", ma: "마형" };

export default function ChildcareService() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [s, setS, reset] = useSaved<State>("childcare-service-fee", EXAMPLE);
  const easy = mode === "easy";
  const group = childGroupFor(s.birthYear);
  const r = childcareCost({ kind: s.kind, incomeType: s.income, group, hoursPerMonth: s.hours });
  const headline = `${SERVICE_NAME[s.kind]} 한 달 ${r.hours}시간이면 내가 낼 돈은 ${won(r.monthlyCopay)}이에요. 나라가 ${won(r.monthlySupport)}을 내줘요.`;

  const memo = () =>
    [
      `[아이돌봄 본인부담 ${SERVICE_NAME[s.kind]} · ${INCOME_NAME[s.income]}]`,
      `시간당 ${won(r.fee)} 중 정부 ${won(r.support)}, 본인 ${won(r.copay)}`,
      `한 달 ${r.hours}시간: 본인 ${won(r.monthlyCopay)}, 정부 ${won(r.monthlySupport)}`,
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-3">
        <ChoiceChips legend="어떤 서비스?" value={s.kind} options={KINDS} onChange={(v) => setS({ ...s, kind: v })} />
        <ChoiceChips legend={easy ? "우리 집 소득(정부지원 판정 결과)" : "소득유형(기준 중위소득)"} value={s.income} options={INCOMES} onChange={(v) => setS({ ...s, income: v })} />
        <NumberField label="아이 태어난 해" value={s.birthYear} onChange={(v) => setS({ ...s, birthYear: v })} suffix="년" min={2000} />
        <NumberField label="한 달에 쓸 시간" value={s.hours} onChange={(v) => setS({ ...s, hours: v })} suffix="시간" quick={[20, 40, 60, 120]} />
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={[
            `시간당 요금 ${won(r.fee)} 중 정부가 ${won(r.support)}(${Math.round(r.supportShare * 100)}%), 내가 ${won(r.copay)}을 내요.`,
            s.kind === "infant"
              ? "영아종일제는 아이 출생연도와 관계없이 같은 표를 써요."
              : group === "A"
                ? "2019년 1월 1일 이후 태어난 아이라서 A형 지원을 받아요."
                : "2018년 12월 31일 이전 태어난 아이라서 B형 지원을 받아요(A형보다 조금 적어요).",
          ]}
          easy={easy}
          stats={[
            { label: "내가 낼 돈(한 달)", value: easy ? roughWon(r.monthlyCopay) : won(r.monthlyCopay) },
            { label: "나라 지원(한 달)", value: easy ? roughWon(r.monthlySupport) : won(r.monthlySupport) },
            { label: "시간당 본인부담", value: won(r.copay) },
          ]}
        />
        <CompareBars
          title="소득유형마다 시간당 본인부담"
          items={copayByIncome(s.kind, group).map((x) => ({ label: SHORT[x.type], value: x.copay, current: x.type === s.income }))}
          format={won}
        />
        <div className="flex flex-wrap gap-2">
          <CopyMemo text={memo} />
          <button type="button" onClick={reset} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
            예시로 되돌리기
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          요금·지원:{" "}
          <a className="underline" href={CHILDCARE_SOURCE_URL} target="_blank" rel="noopener">
            찾기쉬운 생활법령정보 「서비스 이용요금」
          </a>
          (성평등가족부 2026년 고시, 확인 {CHILDCARE_AS_OF}). 2027년부터는 소득을 건강보험료가 아니라 소득·재산 조사로 판정해요(아이돌봄서비스 누리집 공지 2026-12-15). 긴급돌봄은 건당 3,000원이 더 붙어요.
        </p>
      </div>
    </div>
  );
}
