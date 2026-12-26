// 이직 손익: 연봉 차이를 세후 실수령으로 바꾸고, 못 받는 성과급·출퇴근 시간까지 넣어 몇 달 만에 본전인지 보여 줘요.
import { useState } from "react";
import { jobSwitchRoi } from "../../../lib/kr-life-roi-2026";
import MoneyField from "../viz/MoneyField";
import NumberField from "../payroll/NumberField";
import ModeToggle from "../viz/ModeToggle";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import SweepChart from "../viz/SweepChart";
import CompareBars from "../viz/CompareBars";
import { track } from "../viz/track";
import { InputBox, ResultBox, Headline, Foot, man, signedMan, won } from "./common";

const TOOL_ID = "job-switch-roi-calculator";

export default function JobSwitchRoi() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const expert = mode === "expert";
  const [cur, setCur] = useState(40_000_000);
  const [offer, setOffer] = useState(46_000_000);
  const [curMin, setCurMin] = useState(30);
  const [offMin, setOffMin] = useState(40);
  const [forfeited, setForfeited] = useState(0);
  const [signOn, setSignOn] = useState(0);
  const [oneTime, setOneTime] = useState(0);
  const [tenure, setTenure] = useState(24);
  const [hourValue, setHourValue] = useState(0);
  const [dependents, setDependents] = useState(1);
  const [years, setYears] = useState(3);
  const r = jobSwitchRoi({ currentSalary: cur, offerSalary: offer, dependents, currentCommuteMin: curMin, offerCommuteMin: offMin, signOnBonus: signOn, forfeited, oneTimeCost: oneTime, tenureMonths: tenure, hourValue, years });
  const t = <T,>(set: (v: T) => void) => (v: T) => { set(v); track("tool_calculate", { tool_id: TOOL_ID }, true); };

  return (
    <div className="space-y-4">
      <ModeToggle mode={mode} onChange={setMode} />
      <InputBox id="js-in">
        <div className="grid gap-3 sm:grid-cols-2">
          <MoneyField label="지금 연봉(세전)" value={cur} onChange={t(setCur)} quick={[1_000_000, 5_000_000]} />
          <MoneyField label="제안받은 연봉(세전)" value={offer} onChange={t(setOffer)} quick={[1_000_000, 5_000_000]} />
          <NumberField label="지금 출퇴근(편도)" suffix="분" value={curMin} step={5} onChange={t(setCurMin)} />
          <NumberField label="옮기면 출퇴근(편도)" suffix="분" value={offMin} step={5} onChange={t(setOffMin)} />
          <MoneyField label="옮기면 못 받는 성과급(세후)" value={forfeited} onChange={t(setForfeited)} hint="올해 받을 성과급, 아직 못 받은 스톡옵션 등" />
          <NumberField label="지금 회사 다닌 기간" suffix="개월" value={tenure} onChange={t(setTenure)} />
        </div>
        {expert && (
          <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
            <MoneyField label="입사 축하금(세후)" value={signOn} onChange={t(setSignOn)} />
            <MoneyField label="이사·공백기 등 한 번 드는 돈" value={oneTime} onChange={t(setOneTime)} />
            <MoneyField label="출퇴근 1시간의 값" value={hourValue} onChange={t(setHourValue)} hint="0이면 시간은 돈으로 치지 않아요. 최저임금은 10,320원이에요." />
            <NumberField label="공제대상 가족(본인 포함)" suffix="명" value={dependents} min={1} onChange={t(setDependents)} />
            <NumberField label="몇 년 다닐 생각" suffix="년" value={years} min={1} onChange={t(setYears)} />
          </div>
        )}
      </InputBox>

      <ResultBox id="js-out">
        <Headline>{r.years}년 다니면 {r.total >= 0 ? "약 " + man(r.total) + " 이득" : "약 " + man(-r.total) + " 손해"}</Headline>
        <p className="text-sm">
          연봉은 {man(offer - cur)} 차이지만, 세금·4대보험을 떼면 손에 쥐는 돈은 1년 <span className="font-semibold">{signedMan(r.netDiffYear)}</span> 달라져요.
          {r.breakEvenMonth === 0 && " 한 번 드는 돈이 없어 첫 달부터 이득이에요."}
          {r.breakEvenMonth !== null && r.breakEvenMonth > 0 && ` 못 받는 돈 ${man(r.oneTime)}은 ${r.breakEvenMonth}개월이면 메꿔요.`}
          {r.breakEvenMonth === null && " 이 조건이면 본전이 되는 날이 없어요."}
        </p>
        <CompareBars title="1년 세후 실수령" items={[{ label: "지금 회사", value: r.netNow }, { label: "옮긴 회사", value: r.netOffer, current: true }]} format={man} />
        <SweepChart
          title="옮긴 뒤 쌓이는 손익"
          caption="못 받는 성과급만큼 아래에서 시작해 매달 실수령 차이만큼 올라가요."
          points={r.curve}
          current={r.curve[r.curve.length - 1]}
          marks={r.breakEvenMonth ? [{ at: r.breakEvenMonth, label: "본전" }] : []}
          formatX={(m) => `${Math.round(m)}개월`}
          formatY={man}
          xLabel="옮긴 뒤"
          yLabel="쌓인 손익"
        />
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {r.warnings.map((w) => <li key={w}>{w}</li>)}
          {expert && r.commuteCostYear !== 0 && <li>출퇴근 시간 값 1년 {won(r.commuteCostYear)}을 손익에 넣었어요.</li>}
          {expert && <li>실수령은 국세청 간이세액표와 2026년 4대보험 요율로 월급마다 떼는 값(식대 20만 원 비과세)을 12번 더했어요. 연말정산 결과는 따로 달라질 수 있어요.</li>}
        </ul>
        <p className="text-sm">더 보기: <a className="underline underline-offset-4" href="/ko/salary-calculator/">연봉 실수령액</a> · <a className="underline underline-offset-4" href="/ko/severance-calculator/">퇴직금</a> · <a className="underline underline-offset-4" href="/ko/midyear-leaver-year-end-settlement/">중도 퇴사 연말정산</a></p>
      </ResultBox>
      <Foot>성과급·복지·연봉 인상률은 회사마다 달라 넣지 않았어요.</Foot>
    </div>
  );
}
