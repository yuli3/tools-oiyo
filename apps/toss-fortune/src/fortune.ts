// 화면이 쓰는 운세 값. 엔진(src/engine)은 oiyo.net과 같은 코드라 같은 날 같은 띠면 같은 값이 나온다.
import { animalOf, civilDay, elementOf, reading, type FortuneReading } from "./engine/periodic.ts";
import { AXES, animalRanking, delta, grade, lucky, scores, type Axis, type Grade, type Lucky, type Scores } from "./engine/score.ts";
import { YEAR, ZODIAC_2027 } from "./engine/zodiac-2027-copy.mjs";

export const ANIMALS = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
export const EMOJI = ["🐭", "🐮", "🐯", "🐰", "🐲", "🐍", "🐴", "🐑", "🐵", "🐔", "🐶", "🐷"];
export const AXIS_LABEL: Record<Axis, string> = { overall: "총운", love: "애정", money: "금전", work: "일·공부", health: "건강" };
export const GRADE_LABEL: Record<Grade, string> = { great: "아주 좋아요", good: "좋아요", normal: "보통이에요", careful: "조심해요" };
export { AXES, YEAR };
export type { Axis, Grade };

/**
 * 띠를 정하는 해. 띠는 입춘(2월 4일 무렵)에 바뀐다고 보는 것이 사주 쪽 관례라
 * 1월 1일~2월 3일에 태어났으면 앞 해의 띠로 본다. 입춘 시각까지는 따지지 않는다.
 */
export function zodiacYear(birth: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birth);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (y < 1900 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return mo === 1 || (mo === 2 && d < 4) ? y - 1 : y;
}

export interface Today {
  animal: number;
  year: number;
  scores: Scores;
  grade: Grade;
  delta: number;
  reading: FortuneReading;
  lucky: Lucky;
}

export function today(year: number, now: Date = new Date()): Today {
  const at = civilDay(now);
  const animal = animalOf(year);
  const base = `animal-${animal}-y${year}`;
  const s = scores(base, "today", at);
  const g = grade(s.overall);
  return {
    animal,
    year,
    scores: s,
    grade: g,
    delta: delta(base, "today", at),
    reading: plain(reading(elementOf(year), "today", base, "ko", at, g)),
    lucky: lucky(base, "today", "ko", at),
  };
}

/** 원고 앞의 「조언:」「주의:」 머리말은 화면 소제목과 겹쳐서 뗀다. */
function plain(r: FortuneReading): FortuneReading {
  const cut = (t: string) => t.replace(/^(조언|주의|포인트|초점)\s*[:：]\s*/, "");
  return { ...r, focus: cut(r.focus), advice: cut(r.advice), caution: cut(r.caution) };
}

export interface RankRow { animal: number; score: number; rank: number; grade: Grade }
export function ranking(now: Date = new Date()): RankRow[] {
  return animalRanking("today", civilDay(now)).map((r) => ({ animal: r.idx, score: r.score, rank: r.rank, grade: grade(r.score) }));
}

export interface YearCard { tag: string; hook: string; body: string[]; tip: string; years: string }
export function year2027(animal: number): YearCard {
  const z = ZODIAC_2027[animal];
  return { tag: z.tag, hook: z.hook, body: z.body, tip: z.tip, years: z.years };
}
