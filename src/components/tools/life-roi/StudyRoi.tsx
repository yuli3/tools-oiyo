// 자격증·대학원 본전: 드는 돈(학비 − 지원 − 교육비 세액공제 + 쉬는 동안 못 버는 돈)을 오른 연봉의 세후 몫으로 몇 년에 돌려받는지.
import { useState } from "react";
import { studyRoi, netAnnual } from "../../../lib/kr-life-roi-2026";
import MoneyField from "../viz/MoneyField";
import NumberField from "../payroll/NumberField";
import ModeToggle from "../viz/ModeToggle";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import SweepChart from "../viz/SweepChart";
import { track } from "../viz/track";
import { InputBox, ResultBox, Headline, Foot, MoneyTable, Check, man } from "./common";

const TOOL_ID = "study-payback-calculator";

export default function StudyRoi() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const expert = mode === "expert";
  const [cost, setCost] = useState(20_000_000);
  const [support, setSupport] = useState(0);
  const [months, setMonths] = useState(24);
  const [working, setWorking] = useState(true);
  const [salary, setSalary] = useState(45_000_000);
  const [raise, setRaise] = useState(5_000_000);
  const [prob, setProb] = useState(70);
  const [lossOverride, setLossOverride] = useState<number | null>(null);
  const [dependents, setDependents] = useState(1);
  const [horizon, setHorizon] = useState(10);
  const [discount, setDiscount] = useState(3);
  const autoLoss = working ? 0 : Math.round(netAnnual(salary, dependents) / 12);
  const loss = lossOverride ?? autoLoss;
  const r = studyRoi({ cost, support, studyMonths: months, incomeLossMonthly: loss, salaryNow: salary, raise, probability: prob / 100, dependents, workingWhileStudy: working, horizonYears: horizon, discountRate: discount / 100 });
  const t = <T,>(set: (v: T) => void) => (v: T) => { set(v); track("tool_calculate", { tool_id: TOOL_ID }, true); };
  const be = r.breakEvenYears;

  return (
    <div className="space-y-4">
      <ModeToggle mode={mode} onChange={setMode} />
      <InputBox id="st-in">
        <div className="grid gap-3 sm:grid-cols-2">
          <MoneyField label="학비·교재·시험비 합계" value={cost} onChange={t(setCost)} quick={[1_000_000, 5_000_000]} />
          <NumberField label="공부 기간" suffix="개월" value={months} onChange={t(setMonths)} />
          <MoneyField label="지금 연봉(세전)" value={salary} onChange={t(setSalary)} quick={[1_000_000, 5_000_000]} />
          <MoneyField label="따고 나서 오를 연봉(세전, 1년)" value={raise} onChange={t(setRaise)} hint="승진·수당·이직으로 기대하는 차이" />
          <NumberField label="그렇게 오를 가능성" suffix="%" value={prob} step={10} onChange={(v) => t(setProb)(Math.min(100, v))} />
        </div>
        <Check label="회사를 다니면서 공부해요(그만두지 않아요)" value={working} onChange={(b) => { setWorking(b); setLossOverride(null); }} />
        {expert && (
          <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
            <MoneyField label="국비·회사 지원금" value={support} onChange={t(setSupport)} hint="내일배움카드, 회사 학자금 등" />
            <MoneyField label="공부하는 동안 줄어드는 월 소득(세후)" value={loss} onChange={(v) => t(setLossOverride)(v)} hint="그만두면 지금 월 실수령을 넣어 둬요" />
            <NumberField label="오른 연봉을 받을 기간" suffix="년" value={horizon} min={1} onChange={t(setHorizon)} />
            <NumberField label="할인율(돈의 시간 가치)" suffix="%" value={discount} step={0.5} onChange={t(setDiscount)} />
            <NumberField label="공제대상 가족(본인 포함)" suffix="명" value={dependents} min={1} onChange={t(setDependents)} />
          </div>
        )}
      </InputBox>

      <ResultBox id="st-out">
        <Headline>{be === null ? "이 조건이면 본전을 찾지 못해요" : be <= horizon ? `시작하고 약 ${be.toFixed(1)}년 뒤 본전` : `본전까지 약 ${be.toFixed(1)}년, ${horizon}년 안에는 못 찾아요`}</Headline>
        <p className="text-sm">
          연봉이 {man(raise)} 오르면 세후로는 1년 {man(r.extraNetYear)}이 늘어요. 가능성 {prob}%를 곱하면 1년 기대 이득 {man(r.expectedYear)}이고, 드는 돈은 모두 {man(r.totalCost)}이에요.
        </p>
        <MoneyTable
          caption="드는 돈"
          rows={[
            { label: "학비 등(지원금 뺀 내 몫)", value: r.ownCost },
            ...(r.incomeLoss > 0 ? [{ label: "공부하는 동안 못 버는 돈", value: r.incomeLoss }] : []),
            ...(r.eduCredit > 0 ? [{ label: "교육비 세액공제로 돌려받음", value: -r.eduCredit }] : []),
          ]}
          total={{ label: "합계", value: r.totalCost }}
        />
        <SweepChart
          title="해마다 쌓이는 손익"
          caption={`공부가 끝난 뒤(${(months / 12).toFixed(1)}년)부터 기대 이득이 쌓여요.`}
          points={r.curve}
          current={r.curve[r.curve.length - 1]}
          marks={be !== null && be <= horizon ? [{ at: be, label: "본전" }] : []}
          formatX={(y) => `${y.toFixed(0)}년`}
          formatY={man}
          xLabel="시작부터"
          yLabel="쌓인 손익"
        />
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>가장 크게 흔드는 가정은 "오를 연봉"과 "가능성"이에요. 같은 직군 채용 공고의 연봉 범위로 확인해 보세요.</li>
          {working && r.eduCredit > 0 && <li>본인 대학원·직업능력개발훈련 학비는 15% 세액공제(본인은 한도 없음)를 받아요. 낸 근로소득세를 넘지 못해서 {man(r.eduCredit)}으로 계산했어요(소득세법 제59조의4③).</li>}
          {!working && <li>그만두고 공부하면 근로소득세가 없어 교육비 세액공제를 받기 어려워요. 그래서 0원으로 계산했어요.</li>}
          {expert && <li>{horizon}년 동안 받는 기대 이득을 연 {discount}%로 할인한 순현재가치(NPV)는 {man(r.npv)}이에요.</li>}
        </ul>
        <p className="text-sm">공식 사이트: <a className="underline underline-offset-4" href="https://www.work24.go.kr/" target="_blank" rel="noopener">고용24(국민내일배움카드)</a> · <a className="underline underline-offset-4" href="https://www.q-net.or.kr/" target="_blank" rel="noopener">Q-Net(국가자격 시험 일정·응시료)</a> · <a className="underline underline-offset-4" href="https://www.hometax.go.kr/" target="_blank" rel="noopener">홈택스(교육비 공제)</a></p>
      </ResultBox>
      <Foot>연봉 인상은 기대치예요. 실제로 오를지는 직장·직군에 따라 크게 달라요.</Foot>
    </div>
  );
}
