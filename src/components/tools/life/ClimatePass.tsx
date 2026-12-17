// 서울 기후동행패스 대상·혜택 확인 (2026-12-17). 계산: lib/kr-climate-pass.ts (환급은 lib/kr-transit-refund.ts)
import { useEffect, useState } from "react";
import { BIKE_PASS, CLIMATE_AS_OF, CLIMATE_NEWS_URL, CLIMATE_QA_URL, VETERAN_APPLY_FROM, VETERAN_FROM, climateMonth } from "../../../lib/kr-climate-pass";
import { GROUP_NAME, METHOD_NAME, MIN_TRIPS, REGION_NAME, TRANSIT_RULE_URL, type Region } from "../../../lib/kr-transit-refund";
import { kstIsoDate } from "../../../lib/local-date";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, HowToApply, ResultCard, YES_NO, useSaved } from "../welfare/common";

const TOOL_ID = "climate-pass-checker";
type YN = "yes" | "no";
type Kids = "0" | "2" | "3";
type State = { seoul: YN; age: number; vet: YN; months: number; kids: Kids; low: YN; region: Region; spend: number; trips: number; over: number; peak: number; bike: YN };
const EXAMPLE: State = { seoul: "yes", age: 37, vet: "no", months: 18, kids: "0", low: "no", region: "capital", spend: 90_000, trips: 44, over: 0, peak: 0, bike: "yes" };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const KIDS = [
  { value: "0", label: "해당 없음" },
  { value: "2", label: "2자녀" },
  { value: "3", label: "3자녀 이상" },
] as const;
const REGIONS = (Object.keys(REGION_NAME) as Region[]).map((value) => ({ value, label: REGION_NAME[value] }));

export default function ClimatePass() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [s, setS, reset] = useSaved<State>("climate-pass", EXAMPLE);
  const [today, setToday] = useState(CLIMATE_AS_OF);
  useEffect(() => setToday(kstIsoDate()), []);
  const easy = mode === "easy";
  const seoul = s.seoul === "yes";
  const r = climateMonth({
    seoul,
    age: s.age,
    serviceMonths: s.vet === "yes" ? s.months : 0,
    kids: Number(s.kids) as 0 | 2 | 3,
    lowIncome: s.low === "yes",
    region: s.region,
    date: today,
    monthlySpend: s.spend,
    trips: s.trips,
    spendOver3000: easy ? 0 : s.over,
    peakSpend: easy ? 0 : s.peak,
    bike: s.bike === "yes",
  });
  const g = r.group;
  const extra = Math.max(0, r.refund.refund - r.generalRefund);
  const headline = !g.eligible
    ? g.why
    : !r.refund.qualified
      ? `${GROUP_NAME[g.group]} 기준이에요. 한 달 ${MIN_TRIPS}회 이상 타야 돌려받아요(지금 ${s.trips}회).`
      : `${GROUP_NAME[g.group]} 기준으로 다음 달 ${won(r.refund.refund)}을 돌려받아요${extra > 0 ? `. 일반 기준보다 ${won(extra)} 더 받아요` : ""}.`;
  const vetPending = seoul && s.vet === "yes" && today < VETERAN_FROM && s.age > 39 && s.age <= 42;

  const memo = () =>
    [
      `[기후동행패스 혜택 확인 ${today}]`,
      `${seoul ? "서울" : REGION_NAME[s.region]} 만 ${s.age}세 → ${g.eligible ? GROUP_NAME[g.group] : "대상 아님"} (${g.why})`,
      `한 달 ${won(s.spend)}, ${s.trips}회 → 환급 ${won(r.refund.refund)} (${METHOD_NAME[r.refund.best]})`,
      r.bikeSaving > 0 ? `따릉이 30일 정기권 ${won(BIKE_PASS.discounted)} (정상가 ${won(BIKE_PASS.normal)})` : "",
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ]
      .filter(Boolean)
      .join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-3">
        <ChoiceChips legend="서울에 살아요?" value={s.seoul} options={YES_NO} onChange={(v) => setS({ ...s, seoul: v })} />
        {!seoul && <ChoiceChips legend="사는 지역 구분" value={s.region} options={REGIONS} onChange={(v) => setS({ ...s, region: v })} />}
        <NumberField label="만 나이" value={s.age} onChange={(v) => setS({ ...s, age: v })} suffix="세" quick={[17, 30, 37, 41, 66]} />
        <ChoiceChips legend="의무복무를 마친 제대군인이에요?" value={s.vet} options={YES_NO} onChange={(v) => setS({ ...s, vet: v })} />
        {s.vet === "yes" && <NumberField label="복무 기간" value={s.months} onChange={(v) => setS({ ...s, months: v })} suffix="개월" quick={[11, 18, 21, 24]} />}
        <ChoiceChips legend="미성년 자녀를 포함한 다자녀 부모예요?" value={s.kids} options={KIDS} onChange={(v) => setS({ ...s, kids: v })} />
        <ChoiceChips legend="기초생활수급자·차상위예요?" value={s.low} options={YES_NO} onChange={(v) => setS({ ...s, low: v })} />
        <MoneyField label="한 달 대중교통비" value={s.spend} onChange={(v) => setS({ ...s, spend: v })} hint="예: 9만" />
        <NumberField label="한 달에 탄 횟수(환승은 1회)" value={s.trips} onChange={(v) => setS({ ...s, trips: v })} suffix="회" quick={[15, 22, 44, 60]} />
        {seoul && <ChoiceChips legend="따릉이 정기권을 살 거예요?" value={s.bike} options={YES_NO} onChange={(v) => setS({ ...s, bike: v })} />}
        {!easy && (
          <>
            <MoneyField label="그중 한 번에 3,000원 이상인 수단(광역버스·GTX 등)" value={s.over} onChange={(v) => setS({ ...s, over: v })} hint="없으면 0" />
            <MoneyField label="그중 시차 출퇴근 시간에 탄 금액" value={s.peak} onChange={(v) => setS({ ...s, peak: v })} hint="없으면 0" />
          </>
        )}
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={[
            g.why,
            seoul ? "기후동행패스는 따로 사는 카드가 아니라, 서울시민이 모두의카드를 쓰면 자동으로 붙는 서울시 혜택이에요." : "서울시민이 아니면 서울시 특화 혜택(청년 만 39세, 따릉이 할인)은 빠지고 모두의카드 기본 기준만 적용돼요.",
            vetPending ? `제대군인 연령 연장은 ${VETERAN_FROM}부터 적용돼요. ${VETERAN_APPLY_FROM}부터 모두의카드 앱 「제대군인 혜택 신청」에서 미리 신청할 수 있어요.` : "다자녀·저소득·제대군인 혜택은 모두의카드 앱·누리집에서 따로 신청해 '적용 중'이어야 해요.",
          ]}
          easy={easy}
          stats={[
            { label: "적용 기준", value: g.eligible ? GROUP_NAME[g.group] : "대상 아님" },
            { label: "청년 인정 나이", value: `만 ${g.youthMax}세까지` },
            { label: "돌려받는 돈", value: won(r.refund.refund) },
            ...(seoul ? [{ label: "따릉이 30일권", value: r.bikeSaving > 0 ? won(BIKE_PASS.discounted) : today < BIKE_PASS.from ? `${BIKE_PASS.from}부터 할인` : won(BIKE_PASS.normal) }] : []),
          ]}
        />
        <CompareBars
          title="같은 교통비, 기준별 환급금"
          items={[
            { label: "일반 기준", value: r.generalRefund, current: g.group === "general" },
            ...(g.group !== "general" ? [{ label: `${GROUP_NAME[g.group]} 기준`, value: r.refund.refund, current: true }] : []),
          ]}
          format={won}
        />
        {easy && (
          <HowToApply
            items={[
              "모두의카드(신용·체크·선불)를 발급받아요. 청소년(만 13~18세)도 발급할 수 있어요.",
              "모두의카드 앱이나 누리집(korea-pass.kr)에 카드를 등록하고 개인정보를 넣어요. 서울시민은 기후동행패스 혜택이 자동으로 붙어요.",
              seoul ? `따릉이 할인은 ${BIKE_PASS.from}부터 티머니GO 앱에서 기후동행패스 이용을 확인하고 30일 정기권을 사요. 첫 달은 횟수와 관계없고, 다음 달부터는 월 ${MIN_TRIPS}회 이상 타야 해요.` : "지역 추가 혜택은 사는 시·도의 모두의카드 안내를 확인해요(경기도는 더경기패스).",
            ]}
            note="문의: 다산콜센터 02-120, 모두의카드 고객센터 031-427-4415"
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
          <a className="underline" href={CLIMATE_QA_URL} target="_blank" rel="noopener">
            서울시 기후동행패스 Q&amp;A
          </a>
          ,{" "}
          <a className="underline" href={CLIMATE_NEWS_URL} target="_blank" rel="noopener">
            따릉이·제대군인·청소년 혜택 확대
          </a>
          ,{" "}
          <a className="underline" href={TRANSIT_RULE_URL} target="_blank" rel="noopener">
            모두의카드 「환급기준」
          </a>
          (확인 {CLIMATE_AS_OF}).
        </p>
      </div>
    </div>
  );
}
