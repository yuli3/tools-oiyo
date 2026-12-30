import { ListRow, SegmentedControl, TextField } from "@toss/tds-mobile";
import { useEffect, useState, type ReactNode } from "react";
import { BOK_BASE_RATE } from "../../../src/lib/kr-home-scenarios.ts";
import type { HouseCount } from "../../../src/lib/kr-real-estate-tax.ts";
import { localIsoDate } from "../../../src/lib/local-date.ts";
import { roughWon } from "../../../src/lib/scenario.ts";
import { buyHome, convert, fee, rateCurve, rentMove } from "./calc.ts";

const STORE = "oiyo-home-cost:v1";
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const pct = (r: number) => `${Number((r * 100).toFixed(2))}%`;
const digits = (s: string) => Number(s.replace(/[^\d]/g, "").slice(0, 11)) || 0;
const decimal = (s: string) => s.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 5);

const SECTIONS = [
  { id: "rent", label: "세 얻기" },
  { id: "buy", label: "집 사기" },
  { id: "convert", label: "전세를 월세로" },
  { id: "fee", label: "복비" },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

const DEFAULTS = {
  section: "rent" as SectionId,
  deposit: 10_000_000, rent: 600_000, salary: 36_000_000, eligible: false,
  price: 500_000_000, houses: 1 as HouseCount, regulated: false, temporaryTwo: false, over85: false,
  jeonse: 300_000_000, keep: 50_000_000, rate: "4.5", baseRate: String(BOK_BASE_RATE.rate * 100),
  feeKind: "sale" as "sale" | "lease", feePrice: 500_000_000, feeDeposit: 300_000_000, feeRent: 0,
};
type State = typeof DEFAULTS;
type ViewProps = { s: State; set: (p: Partial<State>) => void };

function load(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? "{}");
    // 기준금리는 바뀌는 값이라 저장해 둔 옛 값을 쓰지 않아요.
    return { ...DEFAULTS, ...saved, baseRate: DEFAULTS.baseRate };
  } catch {
    return DEFAULTS;
  }
}

function Money({ label, value, onChange, help }: { label: string; value: number; onChange: (n: number) => void; help?: string }) {
  return (
    <TextField
      variant="box" aria-label={label} label={label} labelOption="sustain" inputMode="numeric" suffix="원" placeholder="0"
      help={help ?? (value >= 10_000 ? readWon(value) : undefined)}
      value={value ? value.toLocaleString("ko-KR") : ""}
      onChange={(e) => onChange(digits(e.target.value))}
    />
  );
}

function Percent({ label, value, onChange, help }: { label: string; value: string; onChange: (v: string) => void; help?: string }) {
  return <TextField variant="box" aria-label={label} label={label} labelOption="sustain" inputMode="decimal" suffix="%" placeholder="0" help={help} value={value} onChange={(e) => onChange(decimal(e.target.value))} />;
}

function Pick({ title, value, options, onChange }: { title: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="pick">
      <p>{title}</p>
      <SegmentedControl value={value} onChange={onChange} alignment="fluid">
        {options.map(([v, label]) => (
          <SegmentedControl.Item key={v} value={v}>{label}</SegmentedControl.Item>
        ))}
      </SegmentedControl>
    </div>
  );
}
/** 큰 금액을 읽기 쉽게: 543,210,000 → 5억 4,321만 원 */
function readWon(n: number) {
  if (n < 10_000) return won(n);
  const eok = Math.floor(n / 100_000_000);
  const man = Math.floor((n % 100_000_000) / 10_000);
  return `${eok ? `${eok.toLocaleString("ko-KR")}억${man ? " " : ""}` : ""}${man ? `${man.toLocaleString("ko-KR")}만` : ""} 원`;
}
const YN: [string, string][] = [["n", "아니요"], ["y", "예"]];

function Hero({ title, amount, sub }: { title: string; amount: string; sub?: ReactNode }) {
  return (
    <section className="hero" aria-live="polite">
      <p className="hero-title">{title}</p>
      <p className="hero-amount">{amount}</p>
      {sub ? <p className="hero-sub">{sub}</p> : null}
    </section>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return <ListRow contents={<ListRow.Texts type="1RowTypeA" top={label} />} right={<ListRow.Texts type="Right1RowTypeA" top={strong ? <b>{value}</b> : value} />} />;
}

function Legend({ parts }: { parts: { label: string; value: string; tone: string }[] }) {
  return (
    <ul className="legend">
      {parts.map((x) => (
        <li key={x.label}><i className={x.tone} />{x.label}<b>{x.value}</b></li>
      ))}
    </ul>
  );
}

function RentView({ s, set }: ViewProps) {
  const year = Math.max(2026, Number(localIsoDate().slice(0, 4)));
  const r = rentMove(s, year);
  const top = Math.max(1, ...r.months.map((m) => m.rent + m.fee));
  const todo = [
    ...(r.reportRequired
      ? [{ when: "계약하고 30일 안", what: "전월세 신고", more: "정부24나 주민센터에서 해요. 확정일자도 함께 받아져요. 군 지역 등 일부는 신고하지 않아도 돼요." }]
      : []),
    { when: "이사한 날", what: r.reportRequired ? "전입신고" : "전입신고와 확정일자", more: "보증금을 지키려면 이사한 날 바로 하세요. 늦어도 14일 안이에요." },
    ...(s.rent > 0 ? [{ when: "다음 해 1월", what: "연말정산에 월세 넣기", more: "계약서 사본과 월세를 보낸 내역을 챙겨 두세요." }] : []),
  ];
  return (
    <>
      <div className="fields">
        <Money label="보증금" value={s.deposit} onChange={(deposit) => set({ deposit })} />
        <Money label="월세 (전세면 0)" value={s.rent} onChange={(rent) => set({ rent })} />
      </div>
      <Hero
        title="첫해에 드는 돈"
        amount={won(r.firstYear)}
        sub={`복비 ${won(r.feeTotal)}${s.rent > 0 ? ` + 월세 12달 ${won(r.rentYear)}` : ""}. 보증금은 돌려받는 돈이라 뺐어요.`}
      />
      <figure className="viz">
        <figcaption>{s.rent > 0 ? <>첫 달은 복비까지 <b>{won(r.months[0].rent + r.months[0].fee)}</b>이 나가요.</> : <>전세는 이사할 때 <b>복비만</b> 나가요.</>}</figcaption>
        <div className="cols" role="img" aria-label={`첫 달 ${won(r.months[0].rent + r.months[0].fee)}, 둘째 달부터 ${won(s.rent)}`}>
          {r.months.map((m, i) => (
            <span key={i} className="col">
              <span className="stack">
                <span className="t2" style={{ height: `${(m.fee / top) * 100}%` }} />
                <span className="t1" style={{ height: `${(m.rent / top) * 100}%` }} />
              </span>
              <small>{i % 3 === 0 || i === 11 ? `${i + 1}달` : ""}</small>
            </span>
          ))}
        </div>
        <Legend parts={[{ label: "복비 (부가세 포함, 가장 많이 낼 때)", value: won(r.feeTotal), tone: "t2" }, ...(s.rent > 0 ? [{ label: "월세 한 달", value: won(s.rent), tone: "t1" }] : [])]} />
      </figure>
      {s.rent > 0 ? (
        <section className="block">
          <h2>월세로 세금 줄이기</h2>
          <div className="fields"><Money label="연봉 (세전)" value={s.salary} onChange={(salary) => set({ salary })} /></div>
          <label className="check">
            <input type="checkbox" checked={s.eligible} onChange={(e) => set({ eligible: e.target.checked })} />
            집이 없는 세대주이고, 살 집이 85㎡ 이하거나 기준시가 4억 원 이하예요
          </label>
          <p className="answer">
            {r.creditState === "no" ? "연봉이 8,000만 원을 넘어 받을 수 없어요." : r.creditState === "check" ? "위 조건이 맞으면 눌러 주세요. 줄어드는 세금을 보여 드려요." : <>1년에 약 <b>{won(r.credit)}</b> 덜 내요.</>}
          </p>
        </section>
      ) : null}
      <section className="block">
        <h2>이사할 때 할 일</h2>
        <ol className="steps">
          {todo.map((t) => (
            <li key={t.what}><small>{t.when}</small><b>{t.what}</b><span>{t.more}</span></li>
          ))}
        </ol>
      </section>
      <p className="note">
        복비는 법으로 정한 가장 높은 요율({pct(r.feeRate)})로 계산했어요. 계약하기 전에 깎아 달라고 할 수 있어요.
        {s.rent > 0 ? ` 줄어드는 세금은 혼자 사는 직장인이 4대 보험만 낸 경우로 어림했고, ${year}년에 낸 월세 기준이에요.` : ""}
      </p>
    </>
  );
}

const CURVE_MAX = 1_500_000_000;
function RateCurve({ s }: { s: State }) {
  const curve = rateCurve(s, CURVE_MAX);
  const top = Math.max(0.03, ...curve.map((c) => c.rate)) * 1.15;
  const x = (p: number) => (Math.min(p, CURVE_MAX) / CURVE_MAX) * 300;
  const y = (r: number) => 100 - (r / top) * 100;
  const now = buyHome(s).rate;
  const left = (x(s.price) / 300) * 100;
  return (
    <figure className="viz">
      <figcaption>집값에 따른 취득세율. 지금은 <b>{pct(now)}</b>예요.</figcaption>
      <div className="plot" role="img" aria-label={`집값 ${roughWon(s.price)}일 때 취득세율 ${pct(now)}`}>
        <svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon points={`0,100 ${curve.map((c) => `${x(c.price)},${y(c.rate)}`).join(" ")} 300,100`} className="area" />
          <polyline points={curve.map((c) => `${x(c.price)},${y(c.rate)}`).join(" ")} className="line" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="dot" style={{ left: `${left}%`, top: `${y(now)}%` }} />
      </div>
      <div className="axis"><span style={{ left: "0%" }}>0</span><span style={{ left: "40%" }}>6억</span><span style={{ left: "60%" }}>9억</span><span style={{ left: "100%" }}>15억</span></div>
    </figure>
  );
}

function BuyView({ s, set }: ViewProps) {
  const r = buyHome(s);
  const parts = [
    { label: `취득세 (${pct(r.rate)})`, n: r.tax, tone: "t1" },
    { label: "지방교육세", n: r.education, tone: "t3" },
    { label: "농어촌특별세", n: r.rural, tone: "t4" },
    { label: "복비 (부가세 포함, 가장 많이 낼 때)", n: r.feeTotal, tone: "t2" },
  ].filter((p) => p.n > 0);
  return (
    <>
      <div className="fields">
        <Money label="집값 (계약서 금액)" value={s.price} onChange={(price) => set({ price })} />
        <Pick title="이 집까지 우리 집은 몇 채인가요?" value={String(s.houses)} options={[["1", "1채"], ["2", "2채"], ["3", "3채"], ["4", "4채+"]]} onChange={(v) => set({ houses: Number(v) as HouseCount })} />
        {s.houses === 2 || s.houses === 3 ? <Pick title="사는 집이 조정대상지역에 있나요?" value={s.regulated ? "y" : "n"} options={YN} onChange={(v) => set({ regulated: v === "y" })} /> : null}
        {s.houses === 2 && s.regulated ? <Pick title="예전 집을 정해진 기간 안에 팔 건가요?" value={s.temporaryTwo ? "y" : "n"} options={YN} onChange={(v) => set({ temporaryTwo: v === "y" })} /> : null}
        <Pick title="전용면적이 85㎡를 넘나요? (흔한 34평은 넘지 않아요)" value={s.over85 ? "y" : "n"} options={YN} onChange={(v) => set({ over85: v === "y" })} />
      </div>
      <Hero title="집값 말고 더 드는 돈" amount={won(r.extra)} sub={s.price > 0 ? `세금 ${won(r.total)} + 복비 ${won(r.feeTotal)}. 집값의 ${pct(r.extra / s.price)}예요.` : "집값을 넣어 주세요."} />
      <figure className="viz">
        <div className="split" role="img" aria-label={parts.map((p) => `${p.label} ${won(p.n)}`).join(", ")}>
          {parts.map((p) => <span key={p.label} className={p.tone} style={{ flexGrow: p.n / Math.max(1, r.extra) }} />)}
        </div>
        <Legend parts={parts.map((p) => ({ label: p.label, value: won(p.n), tone: p.tone }))} />
      </figure>
      <RateCurve s={s} />
      <p className="note">취득세는 잔금을 낸 날부터 60일 안에 신고하고 내요. 태어나서 처음 사는 집이면 200만 원까지(조건에 따라 300만 원) 깎아 주는데, 이 금액에는 넣지 않았어요. 법무사 비용·채권·인지세·이사비도 따로 들어요.</p>
    </>
  );
}

function ConvertView({ s, set }: ViewProps) {
  const r = convert({ jeonse: s.jeonse, deposit: s.keep, rate: Number(s.rate) || 0, baseRate: Number(s.baseRate) || 0 });
  const top = Math.max(1, r.rentAtZero, r.capAtZero);
  const share = s.jeonse > 0 ? r.deposit / s.jeonse : 0;
  const step = Math.max(1_000_000, Math.round(s.jeonse / 100 / 1_000_000) * 1_000_000);
  return (
    <>
      <div className="fields">
        <Money label="지금 전세금" value={s.jeonse} onChange={(jeonse) => set({ jeonse })} />
        <Money label="바꾼 뒤 보증금" value={r.deposit} onChange={(keep) => set({ keep })} />
      </div>
      <Hero title="매달 낼 월세" amount={won(r.rent)} sub={`보증금 ${readWon(Math.max(0, s.jeonse - r.deposit))}을 돌려받고 월세로 바꿀 때`} />
      <figure className="viz">
        <figcaption>막대를 밀어 보세요. <b>보증금을 많이 남길수록</b> 월세가 줄어요.</figcaption>
        <div className="plot" role="img" aria-label={`보증금 ${roughWon(r.deposit)}일 때 월세 ${won(r.rent)}, 법으로 정한 상한 ${won(r.capRent)}`}>
          <svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
            <polygon points={`0,100 0,${100 - (r.rentAtZero / top) * 92} 300,100`} className="area" />
            <line x1="0" y1={100 - (r.capAtZero / top) * 92} x2="300" y2="100" className="cap" vectorEffect="non-scaling-stroke" />
            <line x1="0" y1={100 - (r.rentAtZero / top) * 92} x2="300" y2="100" className="line" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="dot" style={{ left: `${share * 100}%`, top: `${100 - (r.rent / top) * 92}%` }} />
        </div>
        <input className="slide" type="range" aria-label="바꾼 뒤 보증금" min={0} max={s.jeonse} step={step} value={r.deposit} onChange={(e) => set({ keep: Number(e.target.value) })} />
        <div className="ends"><span>보증금 0원</span><span>전세 그대로</span></div>
        <Legend parts={[{ label: `지금 전환율 ${s.rate || 0}%`, value: won(r.rent), tone: "t1" }, { label: `법으로 정한 상한 ${pct(r.cap)}`, value: won(r.capRent), tone: "t5" }]} />
      </figure>
      {r.overCap ? <p className="note warn">전환율이 상한보다 높아요. 살고 있는 집을 계약 중이나 갱신할 때 바꾸는 거라면 한 달 {won(r.capRent)}까지만 내면 돼요.</p> : null}
      <div className="fields two">
        <Percent label="전월세 전환율" value={s.rate} onChange={(rate) => set({ rate })} help="집주인이 말한 비율" />
        <Percent label="한국은행 기준금리" value={s.baseRate} onChange={(baseRate) => set({ baseRate })} help={`${BOK_BASE_RATE.asOf.replace(/-/g, ".")} 결정`} />
      </div>
      <p className="note">상한은 기준금리에 2%포인트를 더한 값과 10% 가운데 낮은 쪽이에요. 살던 집의 전세를 월세로 바꿀 때 적용되고, 새로 맺는 계약에는 상한이 없어요.</p>
    </>
  );
}

function FeeView({ s, set }: ViewProps) {
  const r = fee({ kind: s.feeKind, price: s.feePrice, deposit: s.feeDeposit, rent: s.feeRent });
  const top = Math.max(...r.bands.map((b) => b.rate));
  return (
    <>
      <div className="fields">
        <SegmentedControl value={s.feeKind} onChange={(v) => set({ feeKind: v as State["feeKind"] })} alignment="fluid">
          <SegmentedControl.Item value="sale">사고팔 때</SegmentedControl.Item>
          <SegmentedControl.Item value="lease">전세·월세</SegmentedControl.Item>
        </SegmentedControl>
        {s.feeKind === "sale" ? (
          <Money label="집값" value={s.feePrice} onChange={(feePrice) => set({ feePrice })} />
        ) : (
          <>
            <Money label="보증금" value={s.feeDeposit} onChange={(feeDeposit) => set({ feeDeposit })} />
            <Money label="월세 (전세면 0)" value={s.feeRent} onChange={(feeRent) => set({ feeRent })} />
          </>
        )}
      </div>
      <Hero title="내가 낼 복비, 많아도" amount={won(r.total)} sub={`복비 ${won(r.fee)} + 부가세 ${won(r.vat)}`} />
      <figure className="viz">
        <figcaption>금액마다 가장 높은 요율이 달라요. 지금은 <b>{pct(r.rate)}</b>예요.</figcaption>
        <ul className="bands">
          {r.bands.map((b) => (
            <li key={b.label} className={b.on ? "on" : undefined}>
              <span>{b.label}</span>
              <span className="track"><span className="fill" style={{ width: `${(b.rate / top) * 100}%` }} /></span>
              <span className="v">{pct(b.rate)}</span>
            </li>
          ))}
        </ul>
      </figure>
      <section className="list">
        <Row label="계산에 쓴 금액" value={won(r.base)} />
        <Row label={`요율 ${pct(r.rate)}${r.cap !== null ? ` (한도 ${roughWon(r.cap)})` : ""}`} value={won(r.fee)} />
        <Row label="부가세 10%" value={won(r.vat)} />
      </section>
      <p className="note">집을 내놓은 쪽과 구하는 쪽이 각자 내요. 이 금액 안에서 중개사와 정하는 거라 계약 전에 깎아 달라고 할 수 있어요. 간이과세 중개사무소는 부가세가 더 적거나 없어요. {s.feeKind === "lease" ? "월세는 보증금 + 월세 × 100으로 계산하고, 5천만 원이 안 되면 월세 × 70으로 다시 계산해요. " : ""}주택 기준이라 오피스텔·상가·땅은 요율이 달라요.</p>
    </>
  );
}

const VIEWS = { rent: RentView, buy: BuyView, convert: ConvertView, fee: FeeView };
const HEAD: Record<SectionId, [string, string]> = {
  rent: ["전세·월세 구할 때 드는 돈", "복비부터 첫해 월세까지 한 번에 보여 드려요."],
  buy: ["집 살 때 더 드는 돈", "집값 말고 세금과 복비가 얼마인지 보여 드려요."],
  convert: ["전세를 월세로 바꾸면", "보증금을 돌려받는 만큼 월세가 얼마인지 보여 드려요."],
  fee: ["복비 계산", "공인중개사에게 주는 중개보수가 많아야 얼마인지 보여 드려요."],
};
const LAW: Record<SectionId, string> = {
  rent: "공인중개사법 시행규칙 제20조·별표 1, 조세특례제한법 제95조의2, 부동산거래신고법 제6조의2, 주민등록법 제16조",
  buy: "지방세법 제11조·제13조의2·제20조·제151조, 농어촌특별세법 제5조, 공인중개사법 시행규칙 별표 1",
  convert: "주택임대차보호법 제7조의2, 시행령 제9조",
  fee: "공인중개사법 시행규칙 제20조·별표 1",
};

export default function App() {
  const [s, setS] = useState<State>(load);
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(s));
    } catch {
      /* 저장이 안 돼도 계산은 그대로 돼요. */
    }
  }, [s]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [s.section]);
  const section: SectionId = s.section in VIEWS ? s.section : "rent";
  const View = VIEWS[section];

  return (
    <>
      <nav className="menu" aria-label="계산기 고르기">
        {SECTIONS.map((x) => (
          <button key={x.id} type="button" className={x.id === section ? "on" : undefined} aria-pressed={x.id === section} onClick={() => set({ section: x.id })}>{x.label}</button>
        ))}
      </nav>
      <main className="page">
        <header className="head">
          <h1>{HEAD[section][0]}</h1>
          <p>{HEAD[section][1]}</p>
        </header>
        <View s={s} set={set} />
        <footer className="foot">
          <p>어림한 금액이에요. 정확한 금액은 중개사무소, 구청 세무과, 홈택스에서 확인하세요. 넣은 값은 이 기기에만 저장돼요.</p>
          <p>근거: {LAW[section]} · 2026.12.30 확인</p>
        </footer>
      </main>
    </>
  );
}
