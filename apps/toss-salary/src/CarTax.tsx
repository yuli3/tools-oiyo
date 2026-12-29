import { ListRow, SegmentedControl, TextField } from "@toss/tds-mobile";
import { useEffect, useState } from "react";
// 계산은 tools.oiyo.net 자동차세 연납 계산기와 같은 함수예요.
import { AUTO_TAX_AS_OF, defaultTaxYear, nextPrepayMonth, prepayPlan, type FuelKind, type Half, type PrepayMonth } from "../../../src/lib/kr-auto-tax.ts";
import { localIsoDate } from "../../../src/lib/local-date.ts";

const STORE = "oiyo-cartax:v1";
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const digits = (s: string) => Number(s.replace(/[^\d]/g, "").slice(0, 5)) || 0;
const day = (iso: string) => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일`;

interface State { fuel: FuelKind; cc: number; regYear: string; regHalf: Half }
const DEFAULTS: State = { fuel: "engine", cc: 1998, regYear: "2023", regHalf: "first" };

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

export default function CarTax() {
  const [s, setS] = useState<State>(load);
  const [picked, setPicked] = useState<PrepayMonth | null>(null);
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(s));
    } catch {
      /* 저장이 안 돼도 화면은 그대로 써요. */
    }
  }, [s]);

  const today = localIsoDate();
  const taxYear = defaultTaxYear(today);
  const year = Number(s.regYear);
  const ok = year >= 1980 && year < taxYear && (s.fuel === "electric" || s.cc > 0);
  const { base, options } = prepayPlan({ fuel: s.fuel, cc: s.cc, taxYear, regYear: ok ? year : taxYear - 1, regHalf: s.regHalf });
  const month = picked ?? nextPrepayMonth(today, options);
  const pick = options.find((o) => o.month === month) ?? options[0];
  const over = pick.closes < today;
  const max = Math.max(1, ...options.map((o) => o.saving));

  return (
    <main className="page">
      <header className="head">
        <h1>자동차세 연납 계산기</h1>
        <p>1년 세금을 한 번에 내면 얼마나 덜 내는지 보여 드려요.</p>
      </header>
      <section className="hero" aria-live="polite">
        <p className="hero-title">{taxYear}년 {pick.month}월에 한 번에 내면</p>
        <p className="hero-amount">{ok ? over ? "신청 기간이 지났어요" : `${won(pick.saving)} 덜 내요` : "차 정보를 확인해 주세요"}</p>
        <p className="hero-sub">{ok ? over ? `${day(pick.closes)}에 끝났어요. 다른 달을 눌러 보세요.` : `1년 세금 ${won(base.total)} → ${won(pick.total)}` : `${taxYear - 1}년까지 등록한 차를 계산해요. ${taxYear}년에 산 차는 날짜로 나눠 내요.`}</p>
      </section>
      {ok ? (
        <figure className="viz">
          <figcaption>막대를 누르면 달이 바뀌어요. <b>빨리 낼수록 더 깎여요.</b></figcaption>
          <div className="bars">
            {options.map((o) => (
              <button key={o.month} type="button" className={[o.month === pick.month ? "on" : "", o.closes < today ? "over" : ""].join(" ").trim() || undefined} aria-pressed={o.month === pick.month} onClick={() => setPicked(o.month)}>
                <span className="m">{o.month}월</span>
                <span className="track"><span className="fill" style={{ width: `${(o.saving / max) * 100}%` }} /></span>
                <span className="v">{o.closes < today ? "지났어요" : won(o.saving)}</span>
              </button>
            ))}
          </div>
        </figure>
      ) : null}
      <div className="fields">
        <SegmentedControl value={s.fuel} onChange={(v) => set({ fuel: v as FuelKind })} alignment="fluid">
          <SegmentedControl.Item value="engine">기름·하이브리드</SegmentedControl.Item>
          <SegmentedControl.Item value="electric">전기·수소</SegmentedControl.Item>
        </SegmentedControl>
        {s.fuel === "engine" ? (
          <TextField variant="box" label="배기량 (자동차등록증에 있어요)" labelOption="sustain" inputMode="numeric" suffix="cc" value={s.cc ? String(s.cc) : ""} onChange={(e) => set({ cc: digits(e.target.value) })} />
        ) : null}
        <TextField variant="box" label="처음 등록한 해" labelOption="sustain" inputMode="numeric" suffix="년" value={s.regYear} onChange={(e) => set({ regYear: e.target.value.replace(/[^\d]/g, "").slice(0, 4) })} />
        <SegmentedControl value={s.regHalf} onChange={(v) => set({ regHalf: v as Half })} alignment="fluid">
          <SegmentedControl.Item value="first">1~6월 등록</SegmentedControl.Item>
          <SegmentedControl.Item value="second">7~12월 등록</SegmentedControl.Item>
        </SegmentedControl>
      </div>
      {ok ? (
        <section className="list">
          <Row label={pick.automatic ? "신청 없이 저절로 깎여요" : "신청하고 내는 기간"} value={pick.automatic ? `${day(pick.closes)}까지` : `${day(pick.opens)}~${day(pick.closes)}`} strong />
          <Row label="6월분 자동차세" value={won(base.periods[0].tax)} />
          <Row label="12월분 자동차세" value={won(base.periods[1].tax)} />
          <Row label="지방교육세 (30%)" value={won(base.educationTax)} />
        </section>
      ) : null}
      <footer className="foot">
        <p>자가용 승용차 기준 추정치예요. 영업용·승합·화물차와 경차·장애인 감면은 넣지 않았어요. 신청은 위택스(서울은 이택스)나 시·군·구청에서 하고, 정확한 금액은 고지서로 확인하세요.</p>
        <p>근거: 지방세법 제127조·제128조·제151조, 시행령 제122조·제125조, 지방세기본법 제24조 · {AUTO_TAX_AS_OF} 확인</p>
      </footer>
    </main>
  );
}
