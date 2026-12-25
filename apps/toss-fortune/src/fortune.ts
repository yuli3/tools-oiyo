// 화면이 쓰는 운세 값. 엔진(src/engine)은 oiyo.net과 같은 코드라 같은 날 같은 띠·별자리면 같은 값이 나온다.
import { relationsOf } from "./engine/branch-relations.ts";
import { animalOf, civilDay, elementOf, reading, seedHash, signOf, type FortuneReading } from "./engine/periodic.ts";
import { AXES, animalRanking, grade, lucky, scores, signRanking, type Axis, type Grade, type Lucky, type Scores } from "./engine/score.ts";
import { YEAR, ZODIAC_2027 } from "./engine/zodiac-2027-copy.mjs";

export type Kind = "animal" | "sign";
export const ANIMALS = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
export const ANIMAL_EMOJI = ["🐭", "🐮", "🐯", "🐰", "🐲", "🐍", "🐴", "🐑", "🐵", "🐔", "🐶", "🐷"];
export const SIGNS = ["양자리", "황소자리", "쌍둥이자리", "게자리", "사자자리", "처녀자리", "천칭자리", "전갈자리", "궁수자리", "염소자리", "물병자리", "물고기자리"];
export const SIGN_EMOJI = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
export const SIGN_DATES = ["3.21~4.19", "4.20~5.20", "5.21~6.21", "6.22~7.22", "7.23~8.22", "8.23~9.22", "9.23~10.22", "10.23~11.21", "11.22~12.21", "12.22~1.19", "1.20~2.18", "2.19~3.20"];
export const AXIS_LABEL: Record<Axis, string> = { overall: "총운", love: "애정", money: "금전", work: "일·공부", health: "건강" };
export const GRADE_LABEL: Record<Grade, string> = { great: "아주 좋아요", good: "좋아요", normal: "보통이에요", careful: "조심해요" };
/** 점수를 날씨로 바꿔 보여 준다. */
export const WEATHER: Record<Grade, { icon: string; word: string }> = {
  great: { icon: "☀️", word: "맑음" },
  good: { icon: "🌤️", word: "구름 조금" },
  normal: { icon: "☁️", word: "흐림" },
  careful: { icon: "☔", word: "우산 챙기기" },
};
export { AXES, YEAR };
export type { Axis, Grade };

export const nameOf = (kind: Kind, idx: number) => (kind === "animal" ? `${ANIMALS[idx]}띠` : SIGNS[idx]);
export const emojiOf = (kind: Kind, idx: number) => (kind === "animal" ? ANIMAL_EMOJI[idx] : SIGN_EMOJI[idx]);

export interface Birth { y: number; m: number; d: number }
export function daysIn(y: number, m: number): number {
  return new Date(y || 2000, m, 0).getDate();
}
export function validBirth(b: Partial<Birth>): b is Birth {
  const { y, m, d } = b;
  return !!y && !!m && !!d && y >= 1900 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= daysIn(y, m);
}
/**
 * 띠를 정하는 해. 띠는 입춘(2월 4일 무렵)에 바뀐다고 보는 것이 사주 쪽 관례라
 * 1월 1일~2월 3일에 태어났으면 앞 해의 띠로 본다. 입춘 시각까지는 따지지 않는다.
 */
export function zodiacYear(b: Birth): number {
  return b.m === 1 || (b.m === 2 && b.d < 4) ? b.y - 1 : b.y;
}
export const signIndex = (b: Birth) => signOf(b.m, b.d);

/** 원고 앞의 「조언:」「주의:」 머리말은 화면 소제목과 겹쳐서 뗀다. */
function plain(r: FortuneReading): FortuneReading {
  const cut = (t: string) => t.replace(/^(조언|주의|포인트|초점)\s*[:：]\s*/, "");
  return { ...r, focus: cut(r.focus), advice: cut(r.advice), caution: cut(r.caution) };
}
const dayShift = (at: Date, n: number) => new Date(at.getTime() + n * 86400000);

export interface Fortune {
  title: string;
  emoji: string;
  seed: string;
  scores: Scores;
  grade: Grade;
  delta: number;
  /** 내일 총운이 오늘보다 얼마나 오르내리는지. 숫자는 감추고 방향만 보여 준다. */
  tomorrow: number;
  reading: FortuneReading;
  lucky: Lucky;
  parts?: { kind: Kind; idx: number; score: number }[];
}

interface Source { base: string; element: number }
// 오행 색인은 oiyo.net 운세 벽(wall-data.ts)과 같은 식을 쓴다.
const groupSource = (kind: Kind, idx: number): Source =>
  kind === "animal" ? { base: `animal-${idx}`, element: (idx * 2 + 1) % 5 } : { base: `sign-${idx}`, element: (idx + 2) % 5 };

function blend(sources: Source[], at: Date): Scores {
  const all = sources.map((s) => scores(s.base, "today", at));
  const out = {} as Scores;
  for (const a of AXES) out[a] = Math.round(all.reduce((n, s) => n + s[a], 0) / all.length);
  return out;
}

function build(title: string, emoji: string, sources: Source[], now: Date): Fortune {
  const at = civilDay(now);
  const s = blend(sources, at);
  const g = grade(s.overall);
  const seed = sources.map((x) => x.base).join("+");
  const lead = sources[0];
  return {
    title,
    emoji,
    seed,
    scores: s,
    grade: g,
    delta: s.overall - blend(sources, dayShift(at, -1)).overall,
    tomorrow: blend(sources, dayShift(at, 1)).overall - s.overall,
    reading: plain(reading(lead.element, "today", seed, "ko", at, g)),
    lucky: lucky(seed, "today", "ko", at),
  };
}

/** 생일 없이 띠나 별자리 하나만 골라 보는 운세. */
export function groupFortune(kind: Kind, idx: number, now: Date = new Date()): Fortune {
  return build(nameOf(kind, idx), emojiOf(kind, idx), [groupSource(kind, idx)], now);
}

/** 생일로 보는 운세: 띠(태어난 해까지 넣은 값)와 별자리를 반반 섞는다. */
export function personalFortune(b: Birth, now: Date = new Date()): Fortune & { animal: number; sign: number } {
  const year = zodiacYear(b);
  const animal = animalOf(year);
  const sign = signIndex(b);
  const mine: Source = { base: `animal-${animal}-y${year}`, element: elementOf(year) };
  const star = groupSource("sign", sign);
  const at = civilDay(now);
  const f = build(`${ANIMALS[animal]}띠 × ${SIGNS[sign]}`, `${ANIMAL_EMOJI[animal]}${SIGN_EMOJI[sign]}`, [mine, star], now);
  return {
    ...f,
    animal,
    sign,
    parts: [
      { kind: "animal", idx: animal, score: scores(mine.base, "today", at).overall },
      { kind: "sign", idx: sign, score: scores(star.base, "today", at).overall },
    ],
  };
}

export interface RankRow { idx: number; score: number; rank: number; grade: Grade }
export function ranking(kind: Kind, now: Date = new Date()): RankRow[] {
  const rows = kind === "animal" ? animalRanking("today", civilDay(now)) : signRanking("today", civilDay(now));
  return rows.map((r) => ({ idx: r.idx, score: r.score, rank: r.rank, grade: grade(r.score) }));
}

/**
 * 오늘의 짝꿍 띠와 한 발 물러설 띠. 전통 관계표(삼합·육합 = 잘 맞음, 충 = 부딪힘)에서 고르고,
 * 잘 맞는 띠가 여럿이면 오늘 점수가 가장 높은 띠를 짝꿍으로 삼는다.
 */
export function buddies(animal: number, now: Date = new Date()): { best: number; bestWhy: string; careful: number } {
  const rel = relationsOf(animal);
  const score = new Map(ranking("animal", now).map((r) => [r.idx, r.score]));
  const friends = [...rel.pair.map((i) => ({ i, why: "육합" })), ...rel.trine.map((i) => ({ i, why: "삼합" }))];
  const top = friends.sort((a, b) => (score.get(b.i) ?? 0) - (score.get(a.i) ?? 0) || a.i - b.i)[0];
  return { best: top.i, bestWhy: top.why, careful: rel.clash[0] };
}

export interface DrawCard { kind: "mission" | "word" | "charm"; label: string; text: string }
/**
 * 오늘의 카드 세 장. 내용은 오늘의 행운·풀이에서 만들고, 놓이는 순서만 날마다 섞는다.
 * 한 장만 뒤집을 수 있게 하는 것은 화면 쪽 규칙이다.
 */
export function drawCards(f: Fortune, now: Date = new Date()): DrawCard[] {
  const at = civilDay(now);
  const day = `${at.getUTCFullYear()}-${at.getUTCMonth() + 1}-${at.getUTCDate()}`;
  const h = seedHash(`${f.seed}|draw|${day}`);
  const missions = [
    `${f.lucky.colorName} 물건 하나를 눈에 보이는 곳에 두기`,
    `${f.lucky.direction}으로 열 걸음 걷고 크게 숨 쉬기`,
    `숫자 ${f.lucky.number}이(가) 보이면 작은 소원 하나 빌기`,
    `${f.lucky.time}에 3분만 아무것도 안 하기`,
    `「${f.lucky.item}」을(를) 챙겼는지 확인하기`,
  ];
  const cards: DrawCard[] = [
    { kind: "mission", label: "오늘의 미션", text: missions[h % missions.length] },
    { kind: "word", label: "오늘의 낱말", text: `「${f.reading.keyword}」을(를) 하루에 한 번 떠올려 보세요.` },
    { kind: "charm", label: "오늘의 한마디", text: f.reading.advice },
  ];
  const order = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]][(h >>> 8) % 6];
  return order.map((i) => cards[i]);
}

export interface YearCard { tag: string; hook: string; body: string[]; tip: string; years: string }
export function year2027(animal: number): YearCard {
  const z = ZODIAC_2027[animal];
  return { tag: z.tag, hook: z.hook, body: z.body, tip: z.tip, years: z.years };
}

/** 연속 방문 도장. 어제 왔으면 +1, 하루라도 건너뛰면 1부터. */
export function nextStreak(prev: { last: string; count: number } | undefined, today: string): { last: string; count: number } {
  if (!prev || !prev.last) return { last: today, count: 1 };
  if (prev.last === today) return prev;
  const gap = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${prev.last}T00:00:00Z`)) / 86400000);
  return { last: today, count: gap === 1 ? prev.count + 1 : 1 };
}
