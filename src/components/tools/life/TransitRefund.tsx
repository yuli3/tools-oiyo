// 모두의카드(K-패스) 교통비 환급 계산기 (2026-12-17). 계산: lib/kr-transit-refund.ts
import {
  GROUP_NAME,
  METHOD_NAME,
  MIN_TRIPS,
  PEAK_HOURS,
  REGION_NAME,
  THRESHOLD,
  TRANSIT_AS_OF,
  TRANSIT_CALC_URL,
  TRANSIT_RULE_URL,
  transitRefund,
  type Group,
  type Method,
  type Region,
} from "../../../lib/kr-transit-refund";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, ResultCard, useSaved } from "../welfare/common";

const TOOL_ID = "transit-refund-calculator";
type State = { group: Group; region: Region; spend: number; over: number; peak: number; trips: number };
const EXAMPLE: State = { group: "general", region: "capital", spend: 90_000, over: 0, peak: 0, trips: 44 };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const GROUPS = (Object.keys(GROUP_NAME) as Group[]).map((value) => ({ value, label: GROUP_NAME[value] }));
const REGIONS = (Object.keys(REGION_NAME) as Region[]).map((value) => ({ value, label: REGION_NAME[value] }));
const METHODS: Method[] = ["basic", "standard", "plus"];

export default function TransitRefund() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [s, setS, reset] = useSaved<State>("transit-refund", EXAMPLE);
  const easy = mode === "easy";
  const r = transitRefund({ group: s.group, region: s.region, monthlySpend: s.spend, spendOver3000: easy ? 0 : s.over, peakSpend: easy ? 0 : s.peak, trips: s.trips });
  const [stdTh, plusTh] = THRESHOLD[s.group][s.region];
  const headline = r.qualified
    ? `다음 달에 ${won(r.refund)}을 돌려받아요(${METHOD_NAME[r.best]}). 실제 교통비는 ${won(r.netCost)}이에요.`
    : `한 달 ${MIN_TRIPS}회 이상 타야 돌려받아요. 지금 ${s.trips}회예요.`;

  const memo = () =>
    [
      `[모두의카드 환급 ${GROUP_NAME[s.group]} · ${REGION_NAME[s.region]}]`,
      `한 달 ${won(s.spend)}, ${s.trips}회`,
      ...METHODS.map((m) => `- ${METHOD_NAME[m]}: ${won(r.byMethod[m])}`),
      `받는 돈 ${won(r.refund)}, 실제 교통비 ${won(r.netCost)}`,
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-3">
        <ChoiceChips legend="나는 어디에 해당해요?" value={s.group} options={GROUPS} onChange={(v) => setS({ ...s, group: v })} />
        <ChoiceChips legend="사는 지역 구분" value={s.region} options={REGIONS} onChange={(v) => setS({ ...s, region: v })} />
        <MoneyField label="한 달 대중교통비" value={s.spend} onChange={(v) => setS({ ...s, spend: v })} hint="예: 9만" />
        <NumberField label="한 달에 탄 횟수(환승은 1회)" value={s.trips} onChange={(v) => setS({ ...s, trips: v })} suffix="회" quick={[15, 22, 44, 60]} />
        {!easy && (
          <>
            <MoneyField label="그중 한 번에 3,000원 이상인 수단(광역버스·GTX 등)" value={s.over} onChange={(v) => setS({ ...s, over: v })} hint="없으면 0" />
            <MoneyField label={`그중 시차 출퇴근 시간에 탄 금액`} value={s.peak} onChange={(v) => setS({ ...s, peak: v })} hint="없으면 0" />
          </>
        )}
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={[
            `세 방식 중 가장 큰 환급이 자동으로 적용돼요. 기준금액은 일반형 ${won(stdTh)}, 플러스형 ${won(plusTh)}이에요.`,
            "일반형은 3,000원 미만 수단 이용금액에서 기준금액을 뺀 만큼, 플러스형은 모든 이용금액에서 기준금액을 뺀 만큼 돌려줘요.",
            easy ? "광역버스·GTX를 타거나 시차 출퇴근 시간에 타면 전문가 모드에서 나눠 넣어 보세요." : `시차 출퇴근 시간은 ${PEAK_HOURS}이에요.`,
          ]}
          easy={easy}
          stats={[
            { label: "돌려받는 돈", value: won(r.refund) },
            { label: "실제 교통비", value: won(r.netCost) },
            { label: "적용 방식", value: METHOD_NAME[r.best] },
          ]}
        />
        <CompareBars title="방식별 환급금" items={METHODS.map((m) => ({ label: METHOD_NAME[m], value: r.byMethod[m], current: r.qualified && m === r.best }))} format={won} />
        <div className="flex flex-wrap gap-2">
          <CopyMemo text={memo} />
          <button type="button" onClick={reset} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
            예시로 되돌리기
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          기준:{" "}
          <a className="underline" href={TRANSIT_RULE_URL} target="_blank" rel="noopener">
            모두의카드 「환급기준」
          </a>
          ,{" "}
          <a className="underline" href={TRANSIT_CALC_URL} target="_blank" rel="noopener">
            「적립안내」
          </a>
          (한국교통안전공단, 확인 {TRANSIT_AS_OF}). 지자체 추가 혜택(경기·인천·서울 등)은 빠져 있어요. 내 지역 구분은 누리집 「지역 구분」에서 시·도를 골라 확인하세요.
        </p>
      </div>
    </div>
  );
}
