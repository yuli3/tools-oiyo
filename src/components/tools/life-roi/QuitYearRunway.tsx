// 퇴사 후 1년: 모아 둔 돈 + 퇴직금(세후) + 구직급여에서 생활비·건강보험료·국민연금을 빼며 통장이 몇 달 버티는지.
import { useState } from "react";
import { quitYearRunway } from "../../../lib/kr-life-roi-2026";
import MoneyField from "../viz/MoneyField";
import NumberField from "../payroll/NumberField";
import ModeToggle from "../viz/ModeToggle";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import SweepChart from "../viz/SweepChart";
import { track } from "../viz/track";
import { InputBox, ResultBox, Headline, Foot, MoneyTable, Check, man, won } from "./common";

const TOOL_ID = "quit-year-runway-calculator";

export default function QuitYearRunway() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const expert = mode === "expert";
  const [wage, setWage] = useState(3_500_000);
  const [tenure, setTenure] = useState(4);
  const [savings, setSavings] = useState(10_000_000);
  const [spend, setSpend] = useState(1_800_000);
  const [involuntary, setInvoluntary] = useState(false);
  const [insured, setInsured] = useState<number | null>(null);
  const [age50, setAge50] = useState(false);
  const [property, setProperty] = useState(0);
  const [pension, setPension] = useState(0);
  const [side, setSide] = useState(0);
  const r = quitYearRunway({ monthlyWage: wage, tenureYears: tenure, insuredYears: insured ?? tenure, age50OrDisabled: age50, involuntary, savings, monthlySpend: spend, propertyTaxBase: property, pensionMonthly: pension, sideMonthly: side });
  const t = <T,>(set: (v: T) => void) => (v: T) => { set(v); track("tool_calculate", { tool_id: TOOL_ID }, true); };
  const pts = r.timeline.map((p) => ({ x: p.month, y: p.balance }));

  return (
    <div className="space-y-4">
      <ModeToggle mode={mode} onChange={setMode} />
      <InputBox id="qy-in">
        <div className="grid gap-3 sm:grid-cols-2">
          <MoneyField label="지금 월급(세전)" value={wage} onChange={t(setWage)} quick={[100_000, 500_000]} />
          <NumberField label="다닌 기간" suffix="년" value={tenure} step={0.5} onChange={t(setTenure)} />
          <MoneyField label="모아 둔 돈" value={savings} onChange={t(setSavings)} quick={[1_000_000, 5_000_000]} />
          <MoneyField label="한 달 생활비(월세 포함)" value={spend} onChange={t(setSpend)} quick={[100_000, 500_000]} />
        </div>
        <Check label="권고사직·계약 만료 등 회사 사정으로 그만둬요(구직급여 대상)" value={involuntary} onChange={setInvoluntary} />
        {expert && (
          <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
            <NumberField label="고용보험 가입 기간(모든 직장)" suffix="년" value={insured ?? tenure} step={0.5} onChange={t(setInsured)} />
            <MoneyField label="집·땅 재산세 과세표준 + 전월세 평가액" value={property} onChange={t(setProperty)} hint="지역 건강보험료의 재산 몫. 전세 보증금은 30%로 평가돼요." />
            <MoneyField label="국민연금 계속 낼 월 금액" value={pension} onChange={t(setPension)} hint="0이면 납부예외를 신청한다고 봐요" />
            <MoneyField label="퇴사 뒤 월 소득(알바·부업)" value={side} onChange={t(setSide)} />
            <Check label="만 50세 이상이거나 장애인이에요" value={age50} onChange={setAge50} />
          </div>
        )}
      </InputBox>

      <ResultBox id="qy-out">
        <Headline>{r.runOutMonth === null ? `1년 뒤 약 ${man(r.endBalance)} 남아요` : `퇴사 ${r.runOutMonth}개월째에 통장이 바닥나요`}</Headline>
        <p className="text-sm">
          시작 돈은 모아 둔 돈 {man(savings)} + 세후 퇴직금 {man(r.plan.severanceNet)} = {man(r.start)}이에요. 매달 생활비와 건강보험료 {won(r.healthMonthly)}{pension > 0 ? `, 국민연금 ${won(pension)}` : ""}이 나가요.
          {r.ubTotal > 0 ? ` 구직급여는 둘째 달부터 월 약 ${man(r.ubMonthly)}씩 ${r.plan.unemploymentDays}일분, 모두 ${man(r.ubTotal)}이에요.` : " 구직급여는 없다고 봤어요."}
          {r.runOutMonth === null && r.extraMonthsAfter !== null && (r.extraMonthsAfter > 0 ? ` 그 뒤로는 약 ${r.extraMonthsAfter}개월 더 버텨요.` : " 1년이 지나면 곧 바닥나요.")}
        </p>
        <SweepChart
          title="달마다 남는 돈"
          caption="0 아래로 내려가는 달이 버틸 수 있는 끝이에요."
          points={pts}
          current={pts[pts.length - 1]}
          marks={r.runOutMonth ? [{ at: r.runOutMonth, label: "바닥" }] : []}
          formatX={(m) => `${Math.round(m)}개월`}
          formatY={man}
          xLabel="퇴사 뒤"
          yLabel="통장 잔액"
        />
        <MoneyTable
          caption="1년 동안 들어오고 나가는 돈"
          rows={[
            { label: "세후 퇴직금", value: r.plan.severanceNet },
            { label: "구직급여", value: r.ubTotal },
            ...(side > 0 ? [{ label: "알바·부업", value: side * 12 }] : []),
            { label: "생활비", value: -spend * 12 },
            { label: "건강보험료", value: -r.healthMonthly * 12 },
            ...(pension > 0 ? [{ label: "국민연금", value: -pension * 12 }] : []),
          ]}
        />
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>건강보험은 지역가입 월 {won(r.regionalHealth)}과 임의계속가입 월 {won(r.continuedHealth)} 중 싼 쪽({r.healthChoice === "regional" ? "지역가입" : "임의계속가입"})으로 계산했어요. 임의계속가입은 퇴사 뒤 첫 지역보험료 고지서 납부기한에서 2개월 안에 신청해요.</li>
          <li>구직급여는 퇴사 다음 날부터 12개월 안에 다 받아야 해요. 자진 퇴사라도 임금 체불·통근 곤란 같은 사유가 있으면 받을 수 있어요.</li>
          <li>국민연금은 소득이 없으면 납부예외를 신청할 수 있지만 그 기간은 가입 기간에 들어가지 않아요.</li>
          {expert && <li>퇴직금·퇴직소득세·구직급여는 「퇴사하면 얼마 받을까」와 같은 방식으로 계산해요. 지역 건보료는 직전 연봉을 근로소득으로 넣고(50% 반영) 재산을 더한 2026년 기준 어림이에요.</li>}
        </ul>
        <p className="text-sm">더 보기: <a className="underline underline-offset-4" href="/ko/quit-one-stop-calculator/">퇴사하면 얼마 받을까</a> · <a className="underline underline-offset-4" href="/ko/quit-date-calendar/">퇴사 날짜 달력</a> · <a className="underline underline-offset-4" href="/ko/voluntary-quit-unemployment-checker/">자진 퇴사 실업급여</a> · 공식: <a className="underline underline-offset-4" href="https://www.work24.go.kr/" target="_blank" rel="noopener">고용24(구직급여)</a> · <a className="underline underline-offset-4" href="https://www.nhis.or.kr/" target="_blank" rel="noopener">국민건강보험공단(1577-1000)</a> · <a className="underline underline-offset-4" href="https://www.nps.or.kr/" target="_blank" rel="noopener">국민연금공단(1355)</a></p>
      </ResultBox>
      <Foot>물가·이자·병원비 같은 뜻밖의 지출은 넣지 않았어요.</Foot>
    </div>
  );
}
