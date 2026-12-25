import { ListRow, SegmentedControl, TextField } from "@toss/tds-mobile";
import { useEffect, useState, type ReactNode } from "react";
import { BASIS, daysTable, quitSummary, unemploymentSummary, type InsuredPeriod } from "./calc.ts";

type Tab = "unemployment" | "quit";
const STORE = "oiyo-unemployment:v1";
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const digits = (s: string) => Number(s.replace(/[^\d]/g, "").slice(0, 12)) || 0;
const fmt = (n: number) => (n ? n.toLocaleString("ko-KR") : "");

interface State {
  tab: Tab;
  monthlyWage: number;
  hoursPerDay: number;
  age50OrDisabled: boolean;
  period: InsuredPeriod;
  years: number;
  insuredYears: number;
  involuntary: boolean;
}

const DEFAULTS: State = {
  tab: "unemployment",
  monthlyWage: 3_500_000,
  hoursPerDay: 8,
  age50OrDisabled: false,
  period: "p3",
  years: 4,
  insuredYears: 4,
  involuntary: true,
};

function load(): State {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORE) ?? "{}") };
  } catch {
    return DEFAULTS;
  }
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <ListRow
      contents={<ListRow.Texts type="1RowTypeA" top={label} />}
      right={<ListRow.Texts type="Right1RowTypeA" top={strong ? <b>{value}</b> : value} />}
    />
  );
}

function Hero({ title, amount, sub }: { title: string; amount: string; sub?: ReactNode }) {
  return (
    <section className="hero" aria-live="polite">
      <p className="hero-title">{title}</p>
      <p className="hero-amount">{amount}</p>
      {sub ? <p className="hero-sub">{sub}</p> : null}
    </section>
  );
}

const man = (n: number) => (n >= 10_000 ? `${Math.round(n / 10_000).toLocaleString("ko-KR")}만원` : won(n));

/** 1일 급여가 하한과 상한 사이 어디쯤인지 보여 주는 눈금. */
function Gauge({ daily, floor, cap }: { daily: number; floor: number; cap: number }) {
  const pos = cap > floor ? Math.max(0, Math.min(1, (daily - floor) / (cap - floor))) : 1;
  const where = daily >= cap ? "상한액에 닿았어요" : daily <= floor ? "하한액이 적용됐어요" : "하한과 상한 사이예요";
  return (
    <figure className="viz">
      <figcaption>
        1일 급여 <b>{won(daily)}</b> · {where}
      </figcaption>
      <div className="gauge" role="img" aria-label={`하한 ${won(floor)}, 상한 ${won(cap)} 사이에서 1일 ${won(daily)}`}>
        <span className="gauge-dot" style={{ left: `${pos * 100}%` }} />
      </div>
      <div className="ends">
        <span>하한 {won(floor)}</span>
        <span>상한 {won(cap)}</span>
      </div>
    </figure>
  );
}

/** 받는 기간을 30일짜리 칸으로 나눠 달마다 얼마씩 들어오는지 보여 준다. */
function Months({ daily, days }: { daily: number; days: number }) {
  const cells = Array.from({ length: Math.ceil(days / 30) }, (_, i) => Math.min(30, days - i * 30));
  return (
    <figure className="viz">
      <figcaption>
        <b>{days}일</b> 동안 30일마다 약 <b>{man(daily * 30)}</b>
      </figcaption>
      <ol className="months" style={{ gridTemplateColumns: `repeat(${cells.length}, 1fr)` }}>
        {cells.map((d, i) => (
          <li key={i} aria-label={`${i + 1}번째 달 ${won(daily * d)}`}>
            <span className="month-fill" style={{ height: `${(d / 30) * 100}%` }} />
            <span className="month-no">{i + 1}</span>
          </li>
        ))}
      </ol>
      <div className="ends">
        <span>퇴사 후 1달째</span>
        <span>{cells.length}달째</span>
      </div>
    </figure>
  );
}

/** 가입 기간이 길수록 받는 날이 얼마나 늘어나는지. */
function PeriodBars({ over, period }: { over: boolean; period: InsuredPeriod }) {
  const rows = daysTable(over);
  const max = Math.max(...rows.map((r) => r.days));
  return (
    <figure className="viz">
      <figcaption>가입 기간별 받는 날 ({over ? "50세 이상·장애인" : "50세 미만"})</figcaption>
      <ul className="pbars">
        {rows.map((r) => (
          <li key={r.id} className={r.id === period ? "on" : undefined}>
            <b>{r.days}일</b>
            <span className="pbar" style={{ height: `${(r.days / max) * 72}px` }} />
            <small>{r.label}</small>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** 퇴직금과 실업급여가 합계에서 차지하는 몫. */
function Split({ parts }: { parts: { label: string; value: number; tone: string }[] }) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  return (
    <figure className="viz">
      <div className="split" role="img" aria-label={parts.map((p) => `${p.label} ${won(p.value)}`).join(", ")}>
        {parts.map((p) => (p.value > 0 ? <span key={p.label} className={p.tone} style={{ flexGrow: p.value / total }} /> : null))}
      </div>
      <ul className="legend">
        {parts.map((p) => (
          <li key={p.label}>
            <i className={p.tone} />
            {p.label}
            <b>{man(p.value)}</b>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export default function App() {
  const [s, setS] = useState<State>(load);
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(s));
    } catch {
      // ignore storage quota errors in restricted webviews
    }
  }, [s]);

  const ub = unemploymentSummary({
    monthlyWage: s.monthlyWage,
    hoursPerDay: s.hoursPerDay,
    age50OrDisabled: s.age50OrDisabled,
    period: s.period,
  });
  const quit = quitSummary({
    monthlyWage: s.monthlyWage,
    years: s.years,
    insuredYears: s.insuredYears,
    age50OrDisabled: s.age50OrDisabled,
    involuntary: s.involuntary,
  });

  return (
    <main className="page">
      <header className="head">
        <h1>실업급여 계산기</h1>
        <p>월급과 가입 기간만 넣으면 받을 실업급여를 바로 보여 드려요.</p>
      </header>
      <SegmentedControl value={s.tab} onChange={(v) => set({ tab: v as Tab })} alignment="fluid">
        <SegmentedControl.Item value="unemployment">실업급여</SegmentedControl.Item>
        <SegmentedControl.Item value="quit">퇴사 원스톱</SegmentedControl.Item>
      </SegmentedControl>

      {s.tab === "unemployment" ? (
        <>
          <Hero
            title="예상 실업급여 총액"
            amount={won(ub.total)}
            sub={`1일 ${won(ub.daily)} × ${ub.days}일 (30일 기준 약 ${won(ub.monthly30)})`}
          />
          <div className="fields">
            <TextField variant="box" label="퇴직 전 월 평균급여 (세전)" labelOption="sustain" inputMode="numeric" suffix="원" value={fmt(s.monthlyWage)} onChange={(e) => set({ monthlyWage: digits(e.target.value) })} />
            <TextField variant="box" label="하루 소정근로시간 (1~8시간)" labelOption="sustain" inputMode="numeric" suffix="시간" value={fmt(s.hoursPerDay)} onChange={(e) => set({ hoursPerDay: digits(e.target.value) })} />
            <p className="pick">나이</p>
            <SegmentedControl value={s.age50OrDisabled ? "over" : "under"} onChange={(v) => set({ age50OrDisabled: v === "over" })} alignment="fluid">
              <SegmentedControl.Item value="under">50세 미만</SegmentedControl.Item>
              <SegmentedControl.Item value="over">50세 이상·장애인</SegmentedControl.Item>
            </SegmentedControl>
            <p className="pick">고용보험 가입 기간 (년)</p>
            <div className="narrow">
            <SegmentedControl value={s.period} onChange={(v) => set({ period: v as InsuredPeriod })} alignment="fluid">
                <SegmentedControl.Item value="p1">~1</SegmentedControl.Item>
                <SegmentedControl.Item value="p2">1~3</SegmentedControl.Item>
                <SegmentedControl.Item value="p3">3~5</SegmentedControl.Item>
                <SegmentedControl.Item value="p4">5~10</SegmentedControl.Item>
                <SegmentedControl.Item value="p5">10~</SegmentedControl.Item>
              </SegmentedControl>
            </div>
          </div>
          <Gauge daily={ub.daily} floor={ub.floor} cap={ub.cap} />
          <Months daily={ub.daily} days={ub.days} />
          <PeriodBars over={s.age50OrDisabled} period={s.period} />
          <section className="list">
            <Row label="1일 구직급여액" value={won(ub.daily)} strong />
            <Row label="소정급여일수" value={`${ub.days}일`} />
            <Row label="30일 환산 월 수령액" value={won(ub.monthly30)} />
            <Row label="예상 총 수급액" value={won(ub.total)} strong />
          </section>
        </>
      ) : (
        <>
          <Hero
            title="퇴직금(세후) + 실업급여 합계"
            amount={quit ? won(quit.combinedTotal) : "급여 입력"}
            sub={quit ? `퇴직금 실수령 ${won(quit.severanceNet)} + 실업급여 ${won(quit.unemploymentTotal)}` : "퇴직 전 월 평균급여를 입력하세요"}
          />
          <div className="fields">
            <TextField variant="box" label="퇴직 전 월 평균급여 (세전)" labelOption="sustain" inputMode="numeric" suffix="원" value={fmt(s.monthlyWage)} onChange={(e) => set({ monthlyWage: digits(e.target.value) })} />
            <TextField variant="box" label="현 직장 근속연수" labelOption="sustain" inputMode="numeric" suffix="년" value={fmt(s.years)} onChange={(e) => set({ years: digits(e.target.value) })} />
            <TextField variant="box" label="고용보험 총 가입기간" labelOption="sustain" inputMode="numeric" suffix="년" value={fmt(s.insuredYears)} onChange={(e) => set({ insuredYears: digits(e.target.value) })} />
            <SegmentedControl value={s.involuntary ? "yes" : "no"} onChange={(v) => set({ involuntary: v === "yes" })} alignment="fluid">
              <SegmentedControl.Item value="yes">비자발적 퇴사</SegmentedControl.Item>
              <SegmentedControl.Item value="no">자진 퇴사</SegmentedControl.Item>
            </SegmentedControl>
          </div>
          {quit ? (
            <Split
              parts={[
                { label: "퇴직금 (세후)", value: quit.severanceNet, tone: "t1" },
                { label: "실업급여", value: quit.unemploymentTotal, tone: "t2" },
                { label: "퇴직소득세 (빠지는 돈)", value: quit.severanceTax, tone: "t3" },
              ]}
            />
          ) : null}
          {quit ? (
            <section className="list">
              <Row label="세전 예상 퇴직금" value={won(quit.severanceGross)} />
              <Row label="퇴직소득세 (지방세 포함)" value={won(quit.severanceTax)} />
              <Row label="세후 예상 퇴직금" value={won(quit.severanceNet)} strong />
              <Row label="예상 실업급여 총액" value={won(quit.unemploymentTotal)} strong />
            </section>
          ) : null}
        </>
      )}

      <footer className="foot">
        <p>{BASIS} · 모의 계산 추정치이며 실제 수급 자격과 금액은 고용24·관할 고용센터에서 확인하세요.</p>
      </footer>
    </main>
  );
}
