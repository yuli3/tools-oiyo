// 부업 시작: 부업 수입에서 경비·늘어나는 종합소득세·건강보험(보수 외 소득)을 빼고 시간당 실제로 남는 돈을 보여 줘요.
import { useState } from "react";
import { sideHustleRoi } from "../../../lib/kr-life-roi-2026";
import MoneyField from "../viz/MoneyField";
import NumberField from "../payroll/NumberField";
import ModeToggle from "../viz/ModeToggle";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import SweepChart from "../viz/SweepChart";
import { track } from "../viz/track";
import { InputBox, ResultBox, Headline, Foot, MoneyTable, Check, man, won } from "./common";

const TOOL_ID = "side-hustle-roi-calculator";

export default function SideHustleRoi() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const expert = mode === "expert";
  const [salary, setSalary] = useState(45_000_000);
  const [monthly, setMonthly] = useState(1_000_000);
  const [hours, setHours] = useState(8);
  const [expensePct, setExpensePct] = useState(10);
  const [useSimple, setUseSimple] = useState(false);
  const [dependents, setDependents] = useState(1);
  const revenue = monthly * 12;
  const calc = (rev: number) => sideHustleRoi({ salary, revenue: rev, expenseRate: useSimple ? "simple" : expensePct / 100, hoursPerWeek: hours, dependents });
  const r = calc(revenue);
  const maxRev = Math.max(60_000_000, revenue * 1.5);
  const pts = Array.from({ length: 25 }, (_, i) => (maxRev * i) / 24).map((v) => ({ x: v, y: calc(v).hourly }));
  const t = <T,>(set: (v: T) => void) => (v: T) => { set(v); track("tool_calculate", { tool_id: TOOL_ID }, true); };
  const belowMin = r.hourly < r.minimumWage;

  return (
    <div className="space-y-4">
      <ModeToggle mode={mode} onChange={setMode} />
      <InputBox id="sh-in">
        <div className="grid gap-3 sm:grid-cols-2">
          <MoneyField label="본업 연봉(세전)" value={salary} onChange={t(setSalary)} quick={[1_000_000, 5_000_000]} />
          <MoneyField label="부업 월 수입(3.3% 떼기 전)" value={monthly} onChange={t(setMonthly)} quick={[100_000, 500_000]} />
          <NumberField label="부업에 쓰는 시간(주)" suffix="시간" value={hours} onChange={t(setHours)} />
          {!useSimple && <NumberField label="경비(재료·장비·수수료)" suffix="%" value={expensePct} step={5} onChange={(v) => t(setExpensePct)(Math.min(100, v))} />}
        </div>
        {expert && (
          <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
            <Check label="장부 없이 단순경비율(64.1%)로 신고해요" value={useSimple} onChange={setUseSimple} />
            <NumberField label="공제대상 가족(본인 포함)" suffix="명" value={dependents} min={1} onChange={t(setDependents)} />
          </div>
        )}
      </InputBox>

      <ResultBox id="sh-out">
        <Headline>1년에 약 {man(r.net)} 남고, 시간당 {won(r.hourly)}</Headline>
        <p className="text-sm">
          부업 1년 수입 {man(revenue)} 가운데 세금이 {man(r.extraTax)} 늘어요(늘어난 소득의 약 {Math.round(r.marginalRate * 100)}%).
          {belowMin ? ` 시간당으로는 최저임금(${won(r.minimumWage)})보다 적어요.` : ` 최저임금(${won(r.minimumWage)})의 ${(r.hourly / r.minimumWage).toFixed(1)}배예요.`}
        </p>
        <MoneyTable caption="1년 부업 돈 흐름" rows={[{ label: "부업 수입", value: r.revenue }, ...r.rows.slice(0, 3).map((x) => ({ ...x, value: -x.value }))]} total={{ label: "손에 남는 돈", value: r.net }} />
        <SweepChart
          title="부업 수입이 늘면 시간당 남는 돈"
          caption="같은 시간을 쓸 때 수입별 시간당 실수령이에요. 세금 구간을 넘으면 기울기가 완만해져요."
          points={pts}
          current={{ x: revenue, y: r.hourly }}
          marks={[{ at: 20_000_000 / (1 - (useSimple ? 0.641 : expensePct / 100) || 1), label: "건보 추가" }].filter((m) => m.at > 0 && m.at < maxRev)}
          formatX={(v) => `연 ${man(v)}`}
          formatY={won}
          xLabel="부업 1년 수입"
          yLabel="시간당"
        />
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>받을 때 3.3%({man(r.withheld)})를 먼저 떼고, 다음 해 5월 종합소득세 신고 때 {r.mayBalance >= 0 ? `약 ${man(r.mayBalance)}을 더 내요` : `약 ${man(-r.mayBalance)}을 돌려받아요`}. 본업 연봉과 합쳐 세금을 다시 계산하기 때문이에요.</li>
          <li>{r.healthYear > 0 ? `부업 소득(수입 − 경비)이 연 2,000만 원을 넘어 넘는 몫에 건강보험료가 붙어요(1년 약 ${man(r.healthYear)}).` : "부업 소득(수입 − 경비)이 연 2,000만 원 이하라 건강보험료는 늘지 않아요."}</li>
          <li>회사 취업규칙에 겸업 금지가 있는지 먼저 확인하세요. 계속 반복해서 벌면 사업자 등록 대상이 될 수 있어요.</li>
          {expert && <li>세금은 근로소득과 사업소득을 합친 종합소득세(기본공제·국민연금 공제·근로소득세액공제·표준세액공제만)로 부업 전후를 비교했어요. 다른 공제가 많으면 덜 늘어요.</li>}
        </ul>
        <p className="text-sm">더 보기: <a className="underline underline-offset-4" href="/ko/freelancer-tax-calculator/">3.3% 프리랜서 세금</a> · <a className="underline underline-offset-4" href="/ko/comprehensive-income-tax-calculator/">종합소득세</a> · 공식: <a className="underline underline-offset-4" href="https://www.hometax.go.kr/" target="_blank" rel="noopener">홈택스(종합소득세 신고)</a> · <a className="underline underline-offset-4" href="https://www.nhis.or.kr/" target="_blank" rel="noopener">국민건강보험공단</a></p>
      </ResultBox>
      <Foot>부업 종류(강의·원고료 같은 기타소득, 임대소득)에 따라 세금 계산이 달라요. 여기서는 사업소득(3.3%)으로 봤어요.</Foot>
    </div>
  );
}
