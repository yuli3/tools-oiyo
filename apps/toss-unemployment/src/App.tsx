import { ListRow, SegmentedControl, TextField } from "@toss/tds-mobile";
import { useEffect, useState, type ReactNode } from "react";
import { BASIS, quitSummary, unemploymentSummary, type InsuredPeriod } from "./calc.ts";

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
