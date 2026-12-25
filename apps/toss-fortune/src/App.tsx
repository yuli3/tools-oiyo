import { SegmentedControl } from "@toss/tds-mobile";
import { useEffect, useMemo, useState } from "react";
import { ANIMALS, AXES, AXIS_LABEL, EMOJI, GRADE_LABEL, YEAR, ranking, today, year2027, zodiacYear } from "./fortune.ts";

type Tab = "today" | "year" | "rank";
const STORE = "oiyo-fortune:v1";

interface State {
  tab: Tab;
  birth: string;
}

function load(): State {
  try {
    return { tab: "today", birth: "", ...JSON.parse(localStorage.getItem(STORE) ?? "{}") };
  } catch {
    return { tab: "today", birth: "" };
  }
}

function dateLabel(d: Date): string {
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${"일월화수목금토"[d.getDay()]}요일`;
}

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

export default function App() {
  const [state, setState] = useState<State>(load);
  const now = useMemo(() => new Date(), []);
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
    } catch {
      /* 저장이 막혀 있어도 화면은 그대로 쓴다 */
    }
  }, [state]);

  const year = zodiacYear(state.birth);
  const mine = year === null ? null : today(year, now);
  const rows = useMemo(() => ranking(now), [now]);
  const card = mine ? year2027(mine.animal) : null;

  return (
    <main className="page">
      <header className="head">
        <h1>오늘의 띠 운세</h1>
        <p>생일을 한 번만 넣으면 매일 새 운세를 보여 드려요.</p>
      </header>

      <label className="birth">
        <span>생년월일</span>
        <input
          type="date"
          value={state.birth}
          min="1930-01-01"
          max="2026-12-31"
          onChange={(e) => setState((s) => ({ ...s, birth: e.target.value }))}
        />
      </label>

      <SegmentedControl value={state.tab} onChange={(v) => setState((s) => ({ ...s, tab: v as Tab }))}>
        <SegmentedControl.Item value="today">오늘</SegmentedControl.Item>
        <SegmentedControl.Item value="year">2027년</SegmentedControl.Item>
        <SegmentedControl.Item value="rank">띠 순위</SegmentedControl.Item>
      </SegmentedControl>

      {state.tab === "today" &&
        (mine ? (
          <>
            <section className="hero" aria-live="polite">
              <p className="hero-title">
                {dateLabel(now)} · {EMOJI[mine.animal]} {ANIMALS[mine.animal]}띠
              </p>
              <p className="hero-amount">
                {mine.scores.overall}
                <small>점</small> <span className={`grade ${mine.grade}`}>{GRADE_LABEL[mine.grade]}</span>
              </p>
              <p className="hero-sub">
                {mine.delta === 0 ? "어제와 같아요" : `어제보다 ${Math.abs(mine.delta)}점 ${mine.delta > 0 ? "올랐어요" : "내렸어요"}`} · 오늘의 낱말 「{mine.reading.keyword}」
              </p>
            </section>
            <p className="lead">{mine.reading.opening}</p>
            <ul className="bars">
              {AXES.map((a) => (
                <Bar key={a} label={AXIS_LABEL[a]} value={mine.scores[a]} />
              ))}
            </ul>
            <dl className="says">
              <dt>눈여겨볼 것</dt>
              <dd>{mine.reading.focus}</dd>
              <dt>이렇게 해 보세요</dt>
              <dd>{mine.reading.advice}</dd>
              <dt>조심할 것</dt>
              <dd>{mine.reading.caution}</dd>
            </dl>
            <h2 className="sub">오늘의 행운</h2>
            <ul className="lucky">
              <li>
                <span>색</span>
                <b>
                  <i style={{ background: mine.lucky.colorHex }} />
                  {mine.lucky.colorName}
                </b>
              </li>
              <li>
                <span>숫자</span>
                <b>{mine.lucky.number}</b>
              </li>
              <li>
                <span>방향</span>
                <b>{mine.lucky.direction}</b>
              </li>
              <li>
                <span>시간</span>
                <b>{mine.lucky.time}</b>
              </li>
              <li>
                <span>물건</span>
                <b>{mine.lucky.item}</b>
              </li>
            </ul>
            <p className="note">운세는 자정에 바뀌어요. 내일 다시 열어 보세요.</p>
          </>
        ) : (
          <p className="empty">위에 생년월일을 넣으면 오늘 운세가 나와요.</p>
        ))}

      {state.tab === "year" &&
        (mine && card ? (
          <>
            <section className="hero">
              <p className="hero-title">
                {YEAR.label}({YEAR.hanja}) · {EMOJI[mine.animal]} {ANIMALS[mine.animal]}띠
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
          </>
        ) : (
          <p className="empty">위에 생년월일을 넣으면 2027년 내 띠 풀이가 나와요.</p>
        ))}

      {state.tab === "rank" && (
        <>
          <h2 className="sub">{dateLabel(now)} 띠별 순위</h2>
          <ol className="rank">
            {rows.map((r) => (
              <li key={r.animal} className={mine?.animal === r.animal ? "me" : undefined}>
                <span className="rank-no">{r.rank}</span>
                <span className="rank-name">
                  {EMOJI[r.animal]} {ANIMALS[r.animal]}띠{mine?.animal === r.animal ? " (나)" : ""}
                </span>
                <span className={`grade ${r.grade}`}>{GRADE_LABEL[r.grade]}</span>
                <b className="rank-score">{r.score}</b>
              </li>
            ))}
          </ol>
          <p className="note">띠 전체를 한 줄로 세운 순위예요. 「오늘」 칸의 점수는 태어난 해까지 넣어 따로 낸 값이라 조금 달라요.</p>
        </>
      )}

      <p className="foot">
        띠와 오행의 전통 상징으로 재미있게 보는 운세예요. 사람이 쓴 문장을 날짜에 맞춰 골라 보여 드리고, 중요한 결정의 근거로 삼기에는 맞지 않아요. 1월 1일~2월 3일에 태어났으면 입춘 전이라 앞 해의 띠로 봐요. 넣은 생일은 이 기기에만 저장돼요.
      </p>
    </main>
  );
}
