// 차 사기 vs 장기렌트: 사면 드는 돈(감가·취득세·공채·자동차세·보험·정비·이자)과 렌트 월 대여료를 같은 기간으로 비교해요.
import { useState } from "react";
import { carBuyVsRent, type CarInput } from "../../../lib/kr-life-roi-2026";
import { CAR_BOND_REGIONS, SIZE_CLASSES } from "../../../lib/car-bond-2026.mjs";
import MoneyField from "../viz/MoneyField";
import NumberField from "../payroll/NumberField";
import ModeToggle from "../viz/ModeToggle";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import SweepChart from "../viz/SweepChart";
import CompareBars from "../viz/CompareBars";
import { track } from "../viz/track";
import { InputBox, ResultBox, Headline, Foot, MoneyTable, Check, man, won } from "./common";

const TOOL_ID = "car-buy-vs-rent-calculator";
type Size = CarInput["sizeClass"];

export default function CarBuyVsRent() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const expert = mode === "expert";
  const [price, setPrice] = useState(33_000_000);
  const [years, setYears] = useState(5);
  const [rent, setRent] = useState(550_000);
  const [deposit, setDeposit] = useState(0);
  const [refundable, setRefundable] = useState(true);
  const [compact, setCompact] = useState(false);
  const [electric, setElectric] = useState(false);
  const [cc, setCc] = useState(1598);
  const [evRelief, setEvRelief] = useState(0);
  const [region, setRegion] = useState("seoul");
  const [size, setSize] = useState<Size>("small");
  const [cash, setCash] = useState(33_000_000);
  const [loanRate, setLoanRate] = useState(6);
  const [insurance, setInsurance] = useState(1_000_000);
  const [maint, setMaint] = useState(500_000);
  // null = 탈 기간에 맞춰 자동(5년 50%, 1년에 8%p씩). 직접 고치면 그 값을 그대로 써요.
  const [resaleEdit, setResale] = useState<number | null>(null);
  const resale = resaleEdit ?? Math.min(100, Math.max(0, 50 - (years - 5) * 8));
  const [savingsRate, setSavingsRate] = useState(3);
  const input = (y: number): CarInput => ({
    price, years: y, compact, electric, cc, evRelief, regionId: region, sizeClass: size, bondDiscount: 0.05, cash, loanRate: loanRate / 100,
    insuranceYear: insurance, maintenanceYear: maint, resaleRatio: Math.min(100, Math.max(0, resale - (y - years) * 8)) / 100, rentMonthly: rent, rentDeposit: deposit, depositRefundable: refundable, savingsRate: savingsRate / 100,
  });
  const r = carBuyVsRent(input(years));
  const sweepPts = Array.from({ length: 8 }, (_, i) => i + 1).map((y) => ({ x: y, y: carBuyVsRent(input(y)).buySaves }));
  const t = <T,>(set: (v: T) => void) => (v: T) => { set(v); track("tool_calculate", { tool_id: TOOL_ID }, true); };
  const buyCheaper = r.buySaves >= 0;

  return (
    <div className="space-y-4">
      <ModeToggle mode={mode} onChange={setMode} />
      <InputBox id="car-in">
        <div className="grid gap-3 sm:grid-cols-2">
          <MoneyField label="차값(부가세 포함)" value={price} onChange={(v) => { if (cash >= price) setCash(v); t(setPrice)(v); }} quick={[1_000_000, 5_000_000]} />
          <NumberField label="탈 기간" suffix="년" value={years} min={1} onChange={t(setYears)} />
          <MoneyField label="장기렌트 월 대여료" value={rent} onChange={t(setRent)} quick={[10_000, 50_000]} hint="견적서 금액(보험·자동차세·정비 포함)" />
          <MoneyField label="렌트 보증금·선납금" value={deposit} onChange={t(setDeposit)} />
          <div>
            <NumberField label="탈 기간 뒤 되팔 값(차값 대비)" suffix="%" value={resale} step={5} onChange={(v) => t(setResale)(Math.min(100, v))} />
            {resaleEdit === null && <p className="mt-1 text-xs text-muted-foreground">탈 기간을 바꾸면 되팔 값도 1년에 8%p씩 같이 바뀌어요. 직접 넣으면 그 값을 써요.</p>}
          </div>
          <MoneyField label="1년 자동차보험료(살 때)" value={insurance} onChange={t(setInsurance)} />
        </div>
        <div className="flex flex-wrap gap-x-6">
          <Check label="경차예요" value={compact} onChange={(b) => { setCompact(b); if (b) { setSize("compact"); setCc(998); } }} />
          <Check label="전기차예요" value={electric} onChange={setElectric} />
          <Check label="렌트 보증금은 끝나면 돌려받아요" value={refundable} onChange={setRefundable} />
        </div>
        {expert && (
          <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
            <MoneyField label="현금으로 내는 돈" value={cash} onChange={t(setCash)} hint="나머지는 할부·대출(원리금 균등)" />
            <NumberField label="할부·대출 금리" suffix="%" value={loanRate} step={0.5} onChange={t(setLoanRate)} />
            <NumberField label="현금을 굴렸을 때 이자" suffix="%" value={savingsRate} step={0.5} onChange={t(setSavingsRate)} />
            <MoneyField label="1년 정비·소모품" value={maint} onChange={t(setMaint)} />
            {!electric && <NumberField label="배기량" suffix="cc" value={cc} step={100} onChange={t(setCc)} />}
            {electric && <MoneyField label="전기차 취득세 감면액" value={evRelief} onChange={t(setEvRelief)} hint="2027년 감면 한도(현행 140만 원 → 90만 원 안)는 국회 처리 중이라 직접 넣어요" />}
            <label className="text-sm font-medium text-muted-foreground">
              등록 지역(공채)
              <select className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-2 text-base text-foreground" value={region} onChange={(e) => t(setRegion)(e.target.value)}>
                {CAR_BOND_REGIONS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </label>
            {!compact && (
              <label className="text-sm font-medium text-muted-foreground">
                차 크기(공채)
                <select className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-2 text-base text-foreground" value={size} onChange={(e) => t(setSize)(e.target.value as Size)}>
                  {SIZE_CLASSES.filter((s) => s.id !== "compact").map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </label>
            )}
          </div>
        )}
      </InputBox>

      <ResultBox id="car-out">
        <Headline>{r.years}년 타면 {buyCheaper ? "사는 쪽" : "렌트가"} 약 {man(Math.abs(r.buySaves))} 덜 들어요</Headline>
        <p className="text-sm">한 달로 나누면 사면 {won(r.buyMonthly)}, 렌트는 {won(r.rentMonthly)}이에요. 오래 탈수록 사는 쪽이 유리해지는 게 보통이에요.</p>
        <CompareBars title={`${r.years}년 동안 드는 돈`} items={[{ label: "사기", value: r.buyTotal, current: buyCheaper }, { label: "장기렌트", value: r.rentTotal, current: !buyCheaper }]} format={man} />
        <SweepChart
          title="몇 년 타느냐에 따라"
          caption="위로 갈수록 사는 쪽이 덜 들고, 0 아래면 렌트가 덜 들어요. 되팔 값은 1년에 8%p씩 줄어든다고 봤어요."
          points={sweepPts}
          current={{ x: r.years, y: r.buySaves }}
          formatX={(y) => `${Math.round(y)}년`}
          formatY={(v) => (v >= 0 ? `사기 ${man(v)} 이득` : `렌트 ${man(-v)} 이득`)}
          xLabel="탈 기간"
          yLabel="사는 쪽 이득"
        />
        <MoneyTable caption="사면 드는 돈" rows={r.buyRows.filter((x) => x.value !== 0)} total={{ label: "합계", value: r.buyTotal }} />
        <MoneyTable caption="렌트하면 드는 돈" rows={r.rentRows.filter((x) => x.value !== 0)} total={{ label: "합계", value: r.rentTotal }} />
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>취득세는 부가세를 뺀 차값의 {compact ? "4%에서 경차 감면 75만 원을 뺀 값이에요" : "7%예요"}(지방세법 제12조{compact ? ", 지방세특례제한법 제67조" : ""}).{electric && " 전기차 감면은 넣은 금액만 뺐어요."}</li>
          <li>공채는 {r.bond.status === "exempt" ? "이 지역·크기에서 면제예요" : r.bond.status === "unknown" ? "이 지역 값을 확인하지 못해 0원으로 넣었어요" : `${won(r.bond.bondAmount ?? 0)}을 사서 바로 팔 때 할인 5%(${won(r.bondCost)})만 비용으로 봤어요`}.</li>
          <li>장기렌트 차 취득세·자동차세를 자가용 수준으로 올리는 지방세법 개정안이 2026-12-21 국회 행정안전위원회를 통과했어요(본회의 전). 통과되면 렌트료가 오를 수 있어요.</li>
          {expert && <li>렌트 계약의 주행거리 한도·중도 해지 위약금·만기 인수 가격은 넣지 않았어요. 견적서에서 꼭 확인하세요.</li>}
        </ul>
        <p className="text-sm">더 보기: <a className="underline underline-offset-4" href="/ko/car-bond-refund-calculator/">자동차 공채</a> · <a className="underline underline-offset-4" href="/ko/auto-tax-calculator/">자동차세</a> · <a className="underline underline-offset-4" href="/ko/business-car-expense-calculator/">업무용 승용차 비용</a> · 공식: <a className="underline underline-offset-4" href="https://www.wetax.go.kr/" target="_blank" rel="noopener">위택스(취득세·자동차세)</a></p>
      </ResultBox>
      <Foot>보험료·되팔 값·렌트 견적은 차와 사람마다 크게 달라요. 실제 견적으로 바꿔 넣으세요.</Foot>
    </div>
  );
}
