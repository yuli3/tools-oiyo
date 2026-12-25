import { ListRow, SegmentedControl, TextField } from "@toss/tds-mobile";
import { useEffect, useState, type ReactNode } from "react";
import { BASIS, leavePay, leaveSummary } from "./calc.ts";

type Tab = "days" | "pay";
const STORE = "oiyo-leave:v1";
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const digits = (s: string) => Number(s.replace(/[^\d]/g, "").slice(0, 12)) || 0;
const fmt = (n: number) => (n ? n.toLocaleString("ko-KR") : "");

interface State {
  tab: Tab;
  startDate: string;
  asOfDate: string;
  usedDays: number;
  unusedDays: number;
  monthlyOrdinary: number;
  dailyHours: number;
}

const DEFAULTS: State = {
  tab: "days",
  startDate: "2024-03-02",
  asOfDate: "2026-12-18",
  usedDays: 5,
  unusedDays: 5,
  monthlyOrdinary: 3_200_000,
  dailyHours: 8,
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

/** 연차 하루를 점 하나로. 쓴 날은 회색, 남은 날은 파랑. */
function Dots({ total, used, usedLabel, leftLabel }: { total: number; used: number; usedLabel?: string; leftLabel: string }) {
  const n = Math.min(40, Math.ceil(total));
  if (n <= 0) return null;
  return (
    <figure className="viz">
      <ul className="dots" role="img" aria-label={`전체 ${total}일 중 ${usedLabel ? `${usedLabel} ${used}일, ` : ""}${leftLabel} ${total - used}일`}>
        {Array.from({ length: n }, (_, i) => (
          <li key={i} className={i < used ? "used" : undefined} />
        ))}
      </ul>
      <ul className="legend">
        {usedLabel ? (
          <li>
            <i className="g" />
            {usedLabel} <b>{used}일</b>
          </li>
        ) : null}
        <li>
          <i className="b" />
          {leftLabel} <b>{total - used}일</b>
        </li>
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

  const summary = leaveSummary({ startDate: s.startDate, asOfDate: s.asOfDate, usedDays: s.usedDays });
  const pay = leavePay({ unusedDays: s.unusedDays, monthlyOrdinary: s.monthlyOrdinary, dailyHours: s.dailyHours });

  return (
    <main className="page">
      <header className="head">
        <h1>연차·수당 계산기</h1>
        <p>입사일만 넣으면 생긴 연차와 못 쓴 연차의 수당을 보여 드려요.</p>
      </header>
      <SegmentedControl
        value={s.tab}
        onChange={(v) => set({ tab: v as Tab })}
        alignment="fluid"
      >
        <SegmentedControl.Item value="days">연차 일수</SegmentedControl.Item>
        <SegmentedControl.Item value="pay">미사용 수당</SegmentedControl.Item>
      </SegmentedControl>

      {s.tab === "days" ? (
        <>
          <Hero
            title="남은 연차"
            amount={summary ? `${summary.remaining}일` : "날짜 확인"}
            sub={summary ? `발생 ${summary.current}일 · 사용 ${summary.used}일 (${summary.currentKind === "yearly" ? `${summary.completedYears}년 근속` : `1년 미만 ${summary.completedMonths}개월`})` : "입사일이 기준일보다 앞서야 해요"}
          />
          {summary ? <Dots total={summary.current} used={summary.used} usedLabel="쓴 연차" leftLabel="남은 연차" /> : null}
          <div className="fields">
            <TextField variant="box" label="입사일 (YYYY-MM-DD)" labelOption="sustain" value={s.startDate} onChange={(e) => set({ startDate: e.target.value })} />
            <TextField variant="box" label="기준일 (YYYY-MM-DD)" labelOption="sustain" value={s.asOfDate} onChange={(e) => set({ asOfDate: e.target.value })} />
            <TextField variant="box" label="이미 쓴 연차" labelOption="sustain" inputMode="numeric" suffix="일" value={fmt(s.usedDays)} onChange={(e) => set({ usedDays: digits(e.target.value) })} />
          </div>
          {summary ? (
            <section className="list">
              <Row label="발생 연차" value={`${summary.current}일`} strong />
              <Row label="다음 연차 발생일" value={summary.next.date} />
              <Row label="다음 발생 일수" value={`${summary.next.days}일`} />
            </section>
          ) : null}
        </>
      ) : (
        <>
          <Hero
            title="예상 미사용 연차수당"
            amount={won(pay.pay)}
            sub={`1일 통상임금 약 ${won(pay.dailyWage)} × ${s.unusedDays}일`}
          />
          <Dots total={Math.max(0, Math.floor(s.unusedDays || 0))} used={0} leftLabel={`하루 ${won(pay.dailyWage)}씩`} />
          <div className="fields">
            <TextField variant="box" label="남은 연차 일수" labelOption="sustain" inputMode="numeric" suffix="일" value={fmt(s.unusedDays)} onChange={(e) => set({ unusedDays: digits(e.target.value) })} />
            <TextField variant="box" label="월 통상임금 (기본급+고정수당)" labelOption="sustain" inputMode="numeric" suffix="원" value={fmt(s.monthlyOrdinary)} onChange={(e) => set({ monthlyOrdinary: digits(e.target.value) })} />
            <TextField variant="box" label="하루 소정근로시간" labelOption="sustain" inputMode="numeric" suffix="시간" value={fmt(s.dailyHours)} onChange={(e) => set({ dailyHours: digits(e.target.value) })} />
          </div>
          <section className="list">
            <Row label="통상시급 (월÷209h)" value={won(pay.hourlyWage)} />
            <Row label="1일 통상임금" value={won(pay.dailyWage)} />
            <Row label="미사용 연차수당 (세전 추정)" value={won(pay.pay)} strong />
          </section>
        </>
      )}

      <footer className="foot">
        <p>{BASIS} · 상시 5인 이상 사업장 기준 추정치이며 실제 지급액은 회사 취업규칙·급여명세서를 확인하세요.</p>
      </footer>
    </main>
  );
}
