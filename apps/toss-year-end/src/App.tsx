import { ListRow, SegmentedControl, TextField } from "@toss/tds-mobile";
import { useEffect, useState, type ReactNode } from "react";
import { BASIS, preview, schedule, type Form } from "./calc.ts";

type Tab = "result" | "more" | "dates";
const STORE = "oiyo-yearend:v1";
const won = (n: number) => `${Math.round(Math.abs(n)).toLocaleString("ko-KR")}원`;
const digits = (s: string) => Number(s.replace(/[^\d]/g, "").slice(0, 12)) || 0;
const fmt = (n: number) => (n ? n.toLocaleString("ko-KR") : "");

interface State extends Form {
  tab: Tab;
}

const DEFAULTS: State = {
  tab: "result",
  salary: 50_000_000,
  persons: 1,
  children: 0,
  withheld: 0,
  credit: 15_000_000,
  debit: 6_000_000,
  pension: 0,
  medical: 0,
  rent: 0,
  rentOk: false,
};

function load(): State {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORE) ?? "{}") };
  } catch {
    return DEFAULTS;
  }
}

/** 기기 날짜(한국 시간 기준)를 YYYY-MM-DD로. */
function todayKst(): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date());
}

function Row({ label, value, strong, sub }: { label: string; value: string; strong?: boolean; sub?: string }) {
  return (
    <ListRow
      contents={sub ? <ListRow.Texts type="2RowTypeA" top={label} bottom={sub} /> : <ListRow.Texts type="1RowTypeA" top={label} />}
      right={<ListRow.Texts type="Right1RowTypeA" top={strong ? <b>{value}</b> : value} />}
    />
  );
}

function Hero({ title, amount, sub, minus }: { title: string; amount: string; sub?: ReactNode; minus?: boolean }) {
  return (
    <section className="hero" aria-live="polite">
      <p className="hero-title">{title}</p>
      <p className={minus ? "hero-amount minus" : "hero-amount"}>{amount}</p>
      {sub ? <p className="hero-sub">{sub}</p> : null}
    </section>
  );
}

function Bars({ withheld, total }: { withheld: number; total: number }) {
  const max = Math.max(withheld, total, 1);
  return (
    <figure className="bars" role="img" aria-label={`회사가 뗀 세금 ${won(withheld)}, 확정될 세금 ${won(total)}`}>
      <div>
        회사가 뗀 세금
        <i><span style={{ width: `${(withheld / max) * 100}%` }} /></i>
      </div>
      <div>
        확정될 세금
        <i><span className={total > withheld ? "r" : "b"} style={{ width: `${(total / max) * 100}%` }} /></i>
      </div>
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

  const p = preview(s);
  const dates = schedule(todayKst());
  const money = (key: keyof Form, label: string) => (
    <TextField
      variant="box"
      label={label}
      labelOption="sustain"
      inputMode="numeric"
      placeholder="0"
      suffix="원"
      value={fmt(s[key] as number)}
      onChange={(e) => set({ [key]: digits(e.target.value) } as Partial<State>)}
    />
  );
  const count = (key: "persons" | "children", label: string) => (
    <TextField
      variant="box"
      label={label}
      labelOption="sustain"
      inputMode="numeric"
      placeholder="0"
      suffix="명"
      value={fmt(s[key])}
      onChange={(e) => set({ [key]: Math.min(20, digits(e.target.value)) } as Partial<State>)}
    />
  );

  return (
    <main className="page">
      <header className="head">
        <h1>연말정산 환급계산</h1>
        <p>연봉과 쓴 돈만 넣으면 돌려받을지, 더 낼지 바로 보여 드려요.</p>
      </header>

      <SegmentedControl value={s.tab} onChange={(v) => set({ tab: v as Tab })} alignment="fluid">
        <SegmentedControl.Item value="result">미리보기</SegmentedControl.Item>
        <SegmentedControl.Item value="more">더 받기</SegmentedControl.Item>
        <SegmentedControl.Item value="dates">일정</SegmentedControl.Item>
      </SegmentedControl>

      {s.tab === "result" ? (
        <>
          <Hero
            title={p.refund >= 0 ? "돌려받을 것으로 보이는 돈" : "더 낼 것으로 보이는 돈"}
            amount={won(p.refund)}
            minus={p.refund < 0}
            sub={p.guessed ? "회사가 뗀 세금을 어림해서 계산했어요. 정확한 값을 넣으면 더 맞아요." : "지방소득세까지 더한 금액이에요."}
          />
          <Bars withheld={p.withheldLocal} total={p.totalTax} />
          <div className="fields">
            {money("salary", "올해 연봉 (비과세 빼고)")}
            <div className="two">
              {count("persons", "부양가족 (본인 포함)")}
              {count("children", "9~20세 자녀")}
            </div>
            {money("credit", "신용카드로 쓴 돈")}
            {money("debit", "체크카드·현금영수증")}
            {money("pension", "연금저축·IRP에 넣은 돈")}
            {money("medical", "의료비")}
            {money("rent", "1년 월세")}
            <label className="check">
              <input type="checkbox" checked={s.rentOk} onChange={(e) => set({ rentOk: e.target.checked })} />
              <span>무주택 세대주이고 월세 공제 요건(총급여 8천만 원 이하, 국민주택 규모 또는 기준시가 4억 원 이하, 전입신고)에 맞아요</span>
            </label>
            {money("withheld", "회사가 뗀 소득세 (모르면 비워 두세요)")}
          </div>
          <ul className="rows">
            <Row label="회사가 뗀 세금" value={won(p.withheldLocal)} sub={p.guessed ? "간이세액표로 어림 · 지방소득세 포함" : "지방소득세 포함"} />
            <Row label="올해 확정될 세금" value={won(p.totalTax)} sub="결정세액 + 지방소득세" />
            <Row label={p.refund >= 0 ? "돌려받을 돈" : "더 낼 돈"} value={won(p.refund)} strong />
          </ul>
          {p.credits.length || p.cardDeduction ? (
            <>
              <h2 className="sub">이만큼 줄었어요</h2>
              <ul className="rows">
                {p.cardDeduction ? <Row label="카드 소득공제" value={won(p.cardDeduction)} sub="세금이 아니라 소득에서 빼는 금액" /> : null}
                {p.credits.map(([label, value]) => (
                  <Row key={label} label={label} value={won(value)} />
                ))}
              </ul>
            </>
          ) : null}
        </>
      ) : null}

      {s.tab === "more" ? (
        <>
          <Hero
            title="지금 입력에서 더 줄일 수 있는 세금"
            amount={won(p.bestSaved)}
            sub={p.bestSaved > 0 ? `아래 방법을 모두 쓰면 ${won(p.bestExtra)}을 더 넣고 이만큼 줄어요.` : "더 줄일 방법을 찾지 못했어요. 이미 낼 세금이 없거나 한도를 다 채웠어요."}
          />
          <ul className="rows">
            {p.levers.map((l) => (
              <Row
                key={l.id}
                label={l.label}
                value={`−${won(l.saved)}`}
                sub={l.extra > 0 ? `${won(l.extra)} 더 넣으면 · ${l.keeps ? "넣은 돈은 내 계좌에 남아요" : "기부라 돌아오지 않아요"}` : "돈을 더 쓰지 않아도 돼요"}
              />
            ))}
          </ul>
          <p className="note">2026년 12월 31일까지 넣거나 쓴 것만 이번 연말정산에 잡혀요. 해가 바뀐 뒤에는 내년 계획으로 봐 주세요. 연금저축·IRP는 55세 전에 찾으면 받은 공제를 돌려내야 할 수 있어요.</p>
        </>
      ) : null}

      {s.tab === "dates" ? (
        <>
          <Hero
            title="다음 일정"
            amount={dates[0] ? (dates[0].daysLeft === 0 ? "오늘" : `${dates[0].daysLeft}일 남음`) : "남은 일정 없음"}
            sub={dates[0] ? `${dates[0].date} · ${dates[0].label}` : "날짜가 정해진 일정이 모두 지났어요."}
          />
          <ul className="rows">
            {dates.map((e) => (
              <Row key={e.id} label={e.label} value={e.date.slice(5).replace("-", ".")} sub={e.note || e.cite} />
            ))}
          </ul>
          <p className="note">간소화 자료 조회가 열리는 날과 회사에 서류를 내는 날은 국세청 공지와 회사 안내를 따라 주세요.</p>
        </>
      ) : null}

      <footer className="foot">
        <p>{BASIS}. 핵심 항목만으로 어림한 값이라 실제 연말정산 결과와 다를 수 있어요. 정확한 금액은 홈택스 간소화 자료와 회사 안내로 확인하세요. 문의는 국세상담센터 126.</p>
      </footer>
    </main>
  );
}
