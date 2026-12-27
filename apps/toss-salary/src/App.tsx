import { ListRow, SegmentedControl, TextField } from "@toss/tds-mobile";
import { useEffect, useState, type ReactNode } from "react";
import { BASIS, salary, severance, weekly } from "./calc.ts";

type Tab = "salary" | "severance" | "weekly";
const STORE = "oiyo-salary:v1";

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const digits = (s: string) => Number(s.replace(/[^\d]/g, "").slice(0, 12)) || 0;
const fmt = (n: number) => (n ? n.toLocaleString("ko-KR") : "");

interface State {
  tab: Tab;
  amount: number;
  isAnnual: boolean;
  nonTaxable: number;
  dependents: number;
  sevMonthly: number;
  sevYears: number;
  sevMonths: number;
  sevBonus: number;
  hourly: number;
  days: number;
  hours: number;
}

const DEFAULTS: State = {
  tab: "salary",
  amount: 42_000_000,
  isAnnual: true,
  nonTaxable: 200_000,
  dependents: 1,
  sevMonthly: 3_200_000,
  sevYears: 3,
  sevMonths: 2,
  sevBonus: 0,
  hourly: 10_320,
  days: 5,
  hours: 8,
};

function load(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? "{}");
    return { ...DEFAULTS, ...saved };
  } catch {
    return DEFAULTS;
  }
}

function MoneyField({ label, value, onChange, help, suffix = "원" }: { label: string; value: number; onChange: (n: number) => void; help?: string; suffix?: string }) {
  return (
    <TextField
      variant="box"
      label={label}
      labelOption="sustain"
      inputMode="numeric"
      suffix={suffix}
      help={help}
      placeholder="0"
      value={fmt(value)}
      onChange={(e) => onChange(digits(e.target.value))}
    />
  );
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

function Split({ parts }: { parts: { label: string; value: number; tone: string }[] }) {
  const total = parts.reduce((a, x) => a + x.value, 0) || 1;
  return (
    <figure className="viz">
      <div className="split" role="img" aria-label={parts.map((x) => `${x.label} ${won(x.value)}`).join(", ")}>
        {parts.map((x) => (x.value > 0 ? <span key={x.label} className={x.tone} style={{ flexGrow: x.value / total }} /> : null))}
      </div>
      <ul className="legend">
        {parts.map((x) => (
          <li key={x.label}>
            <i className={x.tone} />
            {x.label}
            <b>{won(x.value)}</b>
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
      /* 저장 공간이 막혀도 계산은 그대로 돼요. */
    }
  }, [s]);

  return (
    <main className="page">
      <header className="head">
        <h1>실수령액 계산기</h1>
        <p>{BASIS} · 입력값은 이 기기에만 저장돼요</p>
      </header>

      <SegmentedControl size="large" value={s.tab} onChange={(v) => set({ tab: v as Tab })}>
        <SegmentedControl.Item value="salary">실수령액</SegmentedControl.Item>
        <SegmentedControl.Item value="severance">퇴직금</SegmentedControl.Item>
        <SegmentedControl.Item value="weekly">주휴수당</SegmentedControl.Item>
      </SegmentedControl>

      {s.tab === "salary" && <SalaryView s={s} set={set} />}
      {s.tab === "severance" && <SeveranceView s={s} set={set} />}
      {s.tab === "weekly" && <WeeklyView s={s} set={set} />}

      <footer className="foot">
        세금·보험료는 2026년 요율로 어림한 값이에요. 소득세는 국세청 간이세액표가 아니라 연간 세액을 12로 나눈 추정이라 실제 급여명세서와 조금 다를 수 있어요. 정확한 금액은 회사 급여 담당자나 고용노동부(국번 없이 1350)에 확인해 주세요.
      </footer>
    </main>
  );
}

type ViewProps = { s: State; set: (p: Partial<State>) => void };

function SalaryView({ s, set }: ViewProps) {
  const r = salary({ amount: s.amount, isAnnual: s.isAnnual, nonTaxable: s.nonTaxable, dependents: s.dependents });
  return (
    <>
      <div className="fields">
        <SegmentedControl value={s.isAnnual ? "y" : "m"} onChange={(v) => set({ isAnnual: v === "y" })}>
          <SegmentedControl.Item value="y">연봉으로 입력</SegmentedControl.Item>
          <SegmentedControl.Item value="m">월급으로 입력</SegmentedControl.Item>
        </SegmentedControl>
        <MoneyField label={s.isAnnual ? "연봉(세전)" : "월급(세전)"} value={s.amount} onChange={(amount) => set({ amount })} />
        <MoneyField label="비과세 금액(월)" value={s.nonTaxable} onChange={(nonTaxable) => set({ nonTaxable })} help="식대는 월 20만 원까지 비과세예요" />
        <MoneyField label="부양가족 수(본인 포함)" suffix="명" value={s.dependents} onChange={(n) => set({ dependents: Math.min(11, Math.max(1, n)) })} />
      </div>
      <Hero title="한 달 실수령액" amount={won(r.net)} sub={`1년이면 ${won(r.netYear)} · 공제율 ${r.effectiveRate}%`} />
      <Split
        parts={[
          { label: "받는 돈", value: r.net, tone: "t1" },
          { label: "4대 보험", value: r.rows.slice(0, 4).reduce((a, x) => a + x.value, 0), tone: "t2" },
          { label: "세금", value: r.rows.slice(4).reduce((a, x) => a + x.value, 0), tone: "t3" },
        ]}
      />
      <ul className="rows">
        <Row label="세전 월급" value={won(r.gross)} />
        {r.rows.map((row) => (
          <Row key={row.label} label={row.label} value={`− ${won(row.value)}`} />
        ))}
        <Row label="공제 합계" value={`− ${won(r.totalDed)}`} strong />
      </ul>
    </>
  );
}

function SeveranceView({ s, set }: ViewProps) {
  const r = severance({ monthly: s.sevMonthly, years: s.sevYears, months: s.sevMonths, bonus: s.sevBonus });
  return (
    <>
      <div className="fields">
        <MoneyField label="최근 3개월 평균 월급(세전)" value={s.sevMonthly} onChange={(sevMonthly) => set({ sevMonthly })} />
        <div className="two">
          <MoneyField label="일한 기간" suffix="년" value={s.sevYears} onChange={(n) => set({ sevYears: Math.min(50, n) })} />
          <MoneyField label="그리고" suffix="개월" value={s.sevMonths} onChange={(n) => set({ sevMonths: Math.min(11, n) })} />
        </div>
        <MoneyField label="1년 상여금(없으면 0)" value={s.sevBonus} onChange={(sevBonus) => set({ sevBonus })} />
      </div>
      {r.eligible ? (
        <Hero title="퇴직금(세후)" amount={won(r.net)} sub={`세전 ${won(r.gross)} · 퇴직소득세 ${won(r.tax)}`} />
      ) : (
        <Hero title="퇴직금" amount="아직 없어요" sub="1년 이상 일해야 퇴직금이 생겨요" />
      )}
      <ul className="rows">
        <Row label="1일 평균임금" value={won(r.daily)} />
        <Row label="퇴직금(세전)" value={won(r.gross)} />
        <Row label="퇴직소득세(지방세 포함)" value={`− ${won(r.tax)}`} />
        <Row label="받는 금액" value={won(r.net)} strong />
      </ul>
      <p className="note">1일 평균임금 × 30일 × 일한 기간으로 어림했어요. 퇴직 후 14일 안에 받아야 하고, 못 받으면 고용노동부에 진정할 수 있어요.</p>
    </>
  );
}

function WeeklyView({ s, set }: ViewProps) {
  const r = weekly({ hourly: s.hourly, days: s.days, hours: s.hours });
  return (
    <>
      <div className="fields">
        <MoneyField label="시급" value={s.hourly} onChange={(hourly) => set({ hourly })} />
        <div className="two">
          <MoneyField label="일주일에" suffix="일" value={s.days} onChange={(n) => set({ days: Math.min(7, n) })} />
          <MoneyField label="하루에" suffix="시간" value={s.hours} onChange={(n) => set({ hours: Math.min(24, n) })} />
        </div>
      </div>
      {r ? (
        <>
          <Hero
            title="일주일 주휴수당"
            amount={won(r.holidayPay)}
            sub={r.weeklyHours < 15 ? "주 15시간이 안 돼서 주휴수당이 없어요" : `주휴수당 포함 한 달 약 ${won(r.monthlyPay)}`}
          />
          <ul className="rows">
            <Row label="일주일 일하는 시간" value={`${r.weeklyHours}시간`} />
            <Row label="주휴 시간" value={`${Math.round(r.holidayHours * 10) / 10}시간`} />
            <Row label="일주일 급여(주휴 포함)" value={won(r.weeklyPay)} strong />
          </ul>
          {r.belowMinimumWage ? <p className="note warn">입력한 시급이 올해 최저임금보다 낮아요.</p> : null}
          <p className="note">그 주에 정해진 날을 모두 나와 일했을 때 받아요. 다음 주 근무가 예정되지 않은 마지막 주는 빠질 수 있어요.</p>
        </>
      ) : (
        <Hero title="일주일 주휴수당" amount="—" sub="시급·일수·시간을 넣어 주세요" />
      )}
    </>
  );
}
