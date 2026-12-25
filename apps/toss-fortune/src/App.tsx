import { SegmentedControl } from "@toss/tds-mobile";
import { useEffect, useMemo, useState } from "react";
import {
  ANIMALS,
  AXES,
  AXIS_LABEL,
  GRADE_LABEL,
  SIGN_DATES,
  WEATHER,
  YEAR,
  buddies,
  daysIn,
  drawCards,
  emojiOf,
  groupFortune,
  nameOf,
  nextStreak,
  personalFortune,
  ranking,
  validBirth,
  year2027,
  type Birth,
  type Fortune,
  type Kind,
} from "./fortune.ts";

type Tab = "today" | "year" | "rank";
const STORE = "oiyo-fortune:v2";

interface State {
  tab: Tab;
  birth: Partial<Birth>;
  pick: { kind: Kind; idx: number } | null;
  browse: Kind;
  streak?: { last: string; count: number };
  /** 날짜별로 뒤집은 카드 자리. 하루에 한 장만 뒤집는다. */
  drawn?: { day: string; seed: string; at: number };
}
const EMPTY: State = { tab: "today", birth: {}, pick: null, browse: "animal" };

function load(): State {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(STORE) ?? "{}") };
  } catch {
    return EMPTY;
  }
}
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dateLabel = (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일 ${"일월화수목금토"[d.getDay()]}요일`;
const YEARS = Array.from({ length: 2026 - 1930 + 1 }, (_, i) => 2026 - i);

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <li className="bar">
      <span className="bar-label">{label}</span>
      <span className="bar-track" role="img" aria-label={`${label} ${value}점`}>
        <span className="bar-fill" style={{ width: `${value}%` }} />
      </span>
      <span className="bar-num">{value}</span>
    </li>
  );
}

/** 0에서 점수까지 빠르게 올라가는 숫자. 움직임을 줄이라고 설정한 기기에서는 바로 보여 준다. */
function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(value);
  useEffect(() => {
    if (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(value);
    let frame = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 600);
      setN(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{n}</>;
}

function Chips({ kind, now, mine, onPick }: { kind: Kind; now: Date; mine?: number; onPick: (idx: number) => void }) {
  const score = useMemo(() => new Map(ranking(kind, now).map((r) => [r.idx, r])), [kind, now]);
  return (
    <ul className="chips">
      {Array.from({ length: 12 }, (_, idx) => (
        <li key={idx}>
          <button type="button" className={mine === idx ? "chip me" : "chip"} onClick={() => onPick(idx)} aria-label={`${nameOf(kind, idx)} 오늘 운세 보기`}>
            <span className="chip-emoji" aria-hidden="true">{emojiOf(kind, idx)}</span>
            <span className="chip-name">{nameOf(kind, idx)}</span>
            <span className="chip-sub">{kind === "sign" ? SIGN_DATES[idx] : `${score.get(idx)?.rank}위`}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Draw({ fortune, now, drawn, onDraw }: { fortune: Fortune; now: Date; drawn: State["drawn"]; onDraw: (at: number) => void }) {
  const cards = useMemo(() => drawCards(fortune, now), [fortune, now]);
  const opened = drawn && drawn.day === dayKey(now) && drawn.seed === fortune.seed ? drawn.at : -1;
  return (
    <section>
      <h2 className="sub">오늘의 카드 한 장</h2>
      <p className="hint">{opened < 0 ? "세 장 중 끌리는 한 장만 뒤집을 수 있어요." : "오늘 고른 카드예요. 나머지 두 장은 내일 새로 섞여요."}</p>
      <ul className="cards">
        {cards.map((c, i) =>
          opened === i ? (
            <li key={i} className="card open" aria-live="polite">
              <b>{c.label}</b>
              <span>{c.text}</span>
            </li>
          ) : (
            <li key={i}>
              <button type="button" className="card back" disabled={opened >= 0} onClick={() => onDraw(i)} aria-label={`${i + 1}번째 카드 뒤집기`}>
                {opened >= 0 ? "🔒" : "?"}
              </button>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}

function Reading({ f, now, state, set, animal }: { f: Fortune; now: Date; state: State; set: (p: Partial<State>) => void; animal: number | null }) {
  const w = WEATHER[f.grade];
  const pals = animal === null ? null : buddies(animal, now);
  return (
    <>
      <section className="hero" aria-live="polite">
        <p className="hero-title">
          {dateLabel(now)} · {f.title}
        </p>
        <p className="hero-amount">
          <span className="weather" aria-hidden="true">{w.icon}</span>
          <CountUp value={f.scores.overall} />
          <small>점</small> <span className={`grade ${f.grade}`}>{w.word}</span>
        </p>
        <p className="hero-sub">
          {f.delta === 0 ? "어제와 같아요" : `어제보다 ${Math.abs(f.delta)}점 ${f.delta > 0 ? "올랐어요" : "내렸어요"}`} · {GRADE_LABEL[f.grade]}
        </p>
        {f.parts ? (
          <p className="parts">
            {f.parts.map((p) => (
              <span key={p.kind}>
                {emojiOf(p.kind, p.idx)} {nameOf(p.kind, p.idx)} <b>{p.score}</b>
              </span>
            ))}
          </p>
        ) : null}
      </section>
      <p className="lead">{f.reading.opening}</p>
      <ul className="bars">
        {AXES.map((a) => (
          <Bar key={a} label={AXIS_LABEL[a]} value={f.scores[a]} />
        ))}
      </ul>

      <Draw fortune={f} now={now} drawn={state.drawn} onDraw={(at) => set({ drawn: { day: dayKey(now), seed: f.seed, at } })} />

      <dl className="says">
        <dt>눈여겨볼 것</dt>
        <dd>{f.reading.focus}</dd>
        <dt>조심할 것</dt>
        <dd>{f.reading.caution}</dd>
      </dl>

      {pals ? (
        <>
          <h2 className="sub">오늘의 띠 궁합</h2>
          <ul className="pals">
            <li>
              <span className="pal-emoji" aria-hidden="true">{emojiOf("animal", pals.best)}</span>
              <span>
                <b>{ANIMALS[pals.best]}띠와 짝꿍</b>
                <small>{pals.bestWhy}으로 묶이는 띠 가운데 오늘 기운이 가장 좋아요.</small>
              </span>
            </li>
            <li>
              <span className="pal-emoji" aria-hidden="true">{emojiOf("animal", pals.careful)}</span>
              <span>
                <b>{ANIMALS[pals.careful]}띠와는 한 발 천천히</b>
                <small>서로 마주 보는 충 관계라 말이 엇갈리기 쉬워요.</small>
              </span>
            </li>
          </ul>
        </>
      ) : null}

      <h2 className="sub">오늘의 행운</h2>
      <ul className="lucky">
        <li>
          <span>색</span>
          <b>
            <i style={{ background: f.lucky.colorHex }} />
            {f.lucky.colorName}
          </b>
        </li>
        <li>
          <span>숫자</span>
          <b>{f.lucky.number}</b>
        </li>
        <li>
          <span>방향 · 시간</span>
          <b>
            {f.lucky.direction} · {f.lucky.time}
          </b>
        </li>
        <li>
          <span>물건</span>
          <b>{f.lucky.item}</b>
        </li>
      </ul>

      <section className="tomorrow">
        <span aria-hidden="true">{f.tomorrow > 3 ? "📈" : f.tomorrow < -3 ? "🌙" : "➡️"}</span>
        <p>
          <b>내일 예고</b>
          {f.tomorrow > 3 ? "오늘보다 오를 기미가 보여요." : f.tomorrow < -3 ? "쉬어 가는 날이 될 것 같아요." : "오늘과 비슷한 흐름이에요."} 점수는 자정에 열려요.
        </p>
      </section>
    </>
  );
}

export default function App() {
  const [state, setState] = useState<State>(load);
  const now = useMemo(() => new Date(), []);
  const set = (p: Partial<State>) => setState((s) => ({ ...s, ...p }));

  useEffect(() => {
    setState((s) => ({ ...s, streak: nextStreak(s.streak, dayKey(now)) }));
  }, [now]);
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
    } catch {
      /* 저장이 막혀 있어도 화면은 그대로 쓴다 */
    }
  }, [state]);

  const b = state.birth;
  const mine = validBirth(b) ? personalFortune(b, now) : null;
  const picked = !mine && state.pick ? groupFortune(state.pick.kind, state.pick.idx, now) : null;
  const fortune = mine ?? picked;
  const animal = mine ? mine.animal : state.pick?.kind === "animal" ? state.pick.idx : null;
  const card = animal === null ? null : year2027(animal);
  const tops = useMemo(() => ({ animal: ranking("animal", now)[0], sign: ranking("sign", now)[0] }), [now]);
  const rows = useMemo(() => ranking(state.browse, now), [state.browse, now]);
  const days = daysIn(b.y ?? 2000, b.m ?? 1);
  const setBirth = (p: Partial<Birth>) => {
    const next = { ...b, ...p };
    if (next.d && next.m && next.d > daysIn(next.y ?? 2000, next.m)) next.d = undefined;
    set({ birth: next });
  };
  const count = state.streak?.count ?? 1;

  return (
    <main className="page">
      <header className="head">
        <div className="head-row">
          <h1>오늘의 띠 운세</h1>
          <span className="streak" aria-label={`${count}일째 방문`}>
            {count >= 2 ? "🔥" : "👋"} {count}일째
          </span>
        </div>
        <p>띠와 별자리로 보는 {dateLabel(now)}의 운세예요.</p>
      </header>

      <fieldset className="birth">
        <legend>생년월일 (양력)</legend>
        <select aria-label="태어난 해" value={b.y ?? ""} onChange={(e) => setBirth({ y: Number(e.target.value) || undefined })}>
          <option value="">년</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>
              {y}년
            </option>
          ))}
        </select>
        <select aria-label="태어난 달" value={b.m ?? ""} onChange={(e) => setBirth({ m: Number(e.target.value) || undefined })}>
          <option value="">월</option>
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1}월
            </option>
          ))}
        </select>
        <select aria-label="태어난 날" value={b.d ?? ""} onChange={(e) => setBirth({ d: Number(e.target.value) || undefined })}>
          <option value="">일</option>
          {Array.from({ length: days }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1}일
            </option>
          ))}
        </select>
      </fieldset>

      <SegmentedControl value={state.tab} onChange={(v) => set({ tab: v as Tab })}>
        <SegmentedControl.Item value="today">오늘</SegmentedControl.Item>
        <SegmentedControl.Item value="year">2027년</SegmentedControl.Item>
        <SegmentedControl.Item value="rank">순위</SegmentedControl.Item>
      </SegmentedControl>

      {state.tab === "today" &&
        (fortune ? (
          <>
            <Reading f={fortune} now={now} state={state} set={set} animal={animal} />
            {picked ? (
              <button type="button" className="link" onClick={() => set({ pick: null })}>
                다른 띠·별자리 보기
              </button>
            ) : null}
            {picked ? <p className="note">생년월일을 넣으면 띠와 별자리를 합친 나만의 운세가 나와요.</p> : null}
          </>
        ) : (
          <>
            <section className="hero">
              <p className="hero-title">{dateLabel(now)} 오늘의 1등</p>
              <p className="tops">
                <span>
                  {emojiOf("animal", tops.animal.idx)} {nameOf("animal", tops.animal.idx)} <b>{tops.animal.score}</b>
                </span>
                <span>
                  {emojiOf("sign", tops.sign.idx)} {nameOf("sign", tops.sign.idx)} <b>{tops.sign.score}</b>
                </span>
              </p>
              <p className="hero-sub">생일 없이도 볼 수 있어요. 내 띠나 별자리를 눌러 보세요.</p>
            </section>
            <SegmentedControl value={state.browse} onChange={(v) => set({ browse: v as Kind })}>
              <SegmentedControl.Item value="animal">띠</SegmentedControl.Item>
              <SegmentedControl.Item value="sign">별자리</SegmentedControl.Item>
            </SegmentedControl>
            <Chips kind={state.browse} now={now} onPick={(idx) => set({ pick: { kind: state.browse, idx } })} />
          </>
        ))}

      {state.tab === "year" &&
        (animal !== null && card ? (
          <>
            <section className="hero">
              <p className="hero-title">
                {YEAR.label}({YEAR.hanja}) · {emojiOf("animal", animal)} {ANIMALS[animal]}띠
              </p>
              <p className="hero-hook">{card.hook}</p>
              <p className="hero-sub">양띠 해와의 관계: {card.tag}</p>
            </section>
            {card.body.map((line) => (
              <p className="lead" key={line}>
                {line}
              </p>
            ))}
            <dl className="says">
              <dt>올해의 한마디</dt>
              <dd>{card.tip}</dd>
            </dl>
            <p className="note">같은 띠: {card.years}년생. 띠끼리의 전통 관계(삼합·육합·충·원진 등)로 본 풀이예요.</p>
            {!mine ? (
              <button type="button" className="link" onClick={() => set({ pick: null })}>
                다른 띠 보기
              </button>
            ) : null}
          </>
        ) : (
          <>
            <p className="hint top">2027년 정미년, 내 띠를 눌러 보세요.</p>
            <Chips kind="animal" now={now} onPick={(idx) => set({ pick: { kind: "animal", idx } })} />
          </>
        ))}

      {state.tab === "rank" && (
        <>
          <div className="gap" />
          <SegmentedControl value={state.browse} onChange={(v) => set({ browse: v as Kind })}>
            <SegmentedControl.Item value="animal">띠</SegmentedControl.Item>
            <SegmentedControl.Item value="sign">별자리</SegmentedControl.Item>
          </SegmentedControl>
          <ol className="rank">
            {rows.map((r) => {
              const me = mine ? (state.browse === "animal" ? mine.animal : mine.sign) === r.idx : state.pick?.kind === state.browse && state.pick.idx === r.idx;
              return (
                <li key={r.idx} className={me ? "me" : undefined}>
                  <span className="rank-no">{r.rank <= 3 ? ["🥇", "🥈", "🥉"][r.rank - 1] : r.rank}</span>
                  <span className="rank-name">
                    {emojiOf(state.browse, r.idx)} {nameOf(state.browse, r.idx)}
                    {me ? " (나)" : ""}
                  </span>
                  <span className={`grade ${r.grade}`}>{WEATHER[r.grade].word}</span>
                  <b className="rank-score">{r.score}</b>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <p className="foot">
        띠·별자리·오행의 전통 상징으로 재미있게 보는 운세예요. 사람이 쓴 문장을 날짜에 맞춰 골라 보여 드리고, 중요한 결정의 근거로 삼기에는 맞지 않아요. 생일로 볼 때는 띠와 별자리 점수를 반씩 섞어요. 1월 1일~2월 3일에 태어났으면 입춘 전이라 앞 해의 띠로 봐요. 넣은 생일은 이 기기에만 저장돼요.
      </p>
    </main>
  );
}
