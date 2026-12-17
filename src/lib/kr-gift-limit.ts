// 청탁금지법 선물·식사·경조사비 한도 확인 (2026-12-17).
// 근거(국가법령정보센터 원문을 2026-12-17에 읽음):
// - 청탁금지법 제8조①: 같은 사람에게서 1회 100만 원, 한 회계연도 300만 원을 넘게 받으면 목적과 관계없이 안 돼요.
// - 제8조③2호: 원활한 직무수행·사교·의례·부조 목적의 음식물·경조사비·선물은 시행령 가액 범위 안에서만 예외예요.
//   농수산물·농수산가공품 선물은 설날·추석을 포함한 기간에 범위를 두 배로 해요.
// - 시행령 제17조②: 그 기간은 설날·추석 전 24일부터 후 5일까지예요(그 기간에 우편으로 보내 뒤에 받으면 받은 날까지).
// - 시행령 별표 1(2024-08-27 개정): 음식물 5만, 축의금·조의금 5만, 화환·조화 10만(함께 받으면 합쳐 10만, 각각 범위도 지켜요),
//   선물 5만(물품·용역상품권 포함), 농수산물·농수산가공품(원료 50% 넘게)과 그 상품권 15만(명절 기간 30만).
//   금전, 유가증권, 백화점·온누리·지역사랑·문화상품권 같은 금액상품권은 선물에서 빠져요. 각 범위는 같은 종류를 모두 합친 금액이에요.
import { getHolidays } from "./kr-calendar.mjs";

export const GIFT_LIMIT_AS_OF = "2026-12-17";
export const GIFT_LIMIT_SOURCES = [
  { label: "청탁금지법 제8조", url: "https://www.law.go.kr/법령/부정청탁및금품등수수의금지에관한법률/제8조" },
  { label: "청탁금지법 시행령 제17조·별표 1", url: "https://www.law.go.kr/법령/부정청탁및금품등수수의금지에관한법률시행령" },
] as const;

export type GiftKind = "meal" | "cash" | "wreath" | "gift" | "agri" | "money";
export const KIND_LABEL: Record<GiftKind, string> = {
  meal: "식사·술·음료(같이 먹은 것)",
  cash: "축의금·조의금",
  wreath: "화환·조화",
  gift: "선물(물건, 물품·용역 상품권)",
  agri: "농수산물·농수산가공품 선물(그 상품권 포함)",
  money: "현금·백화점·온누리·문화상품권 같은 금액상품권",
};

export type GiftItem = { kind: GiftKind; amount: number };
export type HolidayWindow = { name: "설날" | "추석"; day: string; from: string; to: string };
export type Line = { kind: GiftKind; sum: number; limit: number | null; ok: boolean };
export type GiftCheck = {
  lines: Line[];
  window: HolidayWindow | null;
  comboLimit: { sum: number; limit: number; ok: boolean } | null;
  overCap: boolean;
  ok: boolean;
};

const DAY = 86_400_000;
const shift = (iso: string, days: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);

/** 그해 설날·추석 기간(시행령 제17조②). 공휴일 표에 없는 해는 빈 목록이에요. */
export function holidayWindows(year: number): HolidayWindow[] {
  let list: { date: string; name: string }[] = [];
  try {
    list = getHolidays(year);
  } catch {
    return [];
  }
  return list
    .filter((h) => h.name === "설날" || h.name === "추석")
    .map((h) => ({ name: h.name as "설날" | "추석", day: h.date, from: shift(h.date, -24), to: shift(h.date, 5) }));
}

/** 받은 날이 명절 기간이면 그 기간을 돌려줘요. 연말·연초에 걸친 경우를 위해 앞뒤 해도 봐요. */
export function windowFor(date: string): HolidayWindow | null {
  const y = Number(date.slice(0, 4));
  for (const w of [...holidayWindows(y - 1), ...holidayWindows(y), ...holidayWindows(y + 1)]) {
    if (date >= w.from && date <= w.to) return w;
  }
  return null;
}

export function limitFor(kind: GiftKind, inWindow: boolean): number | null {
  switch (kind) {
    case "meal":
    case "cash":
    case "gift":
      return 50_000;
    case "wreath":
      return 100_000;
    case "agri":
      return inWindow ? 300_000 : 150_000;
    case "money":
      return null;
  }
}

export function checkGifts(items: GiftItem[], date: string): GiftCheck {
  const window = windowFor(date);
  const sums = new Map<GiftKind, number>();
  for (const it of items) if (it.amount > 0) sums.set(it.kind, (sums.get(it.kind) ?? 0) + it.amount);
  const lines: Line[] = [...sums].map(([kind, sum]) => {
    const limit = limitFor(kind, window !== null);
    return { kind, sum, limit, ok: limit !== null && sum <= limit };
  });
  const cash = sums.get("cash") ?? 0;
  const wreath = sums.get("wreath") ?? 0;
  const comboLimit = cash > 0 && wreath > 0 ? { sum: cash + wreath, limit: 100_000, ok: cash + wreath <= 100_000 } : null;
  const total = [...sums.values()].reduce((a, b) => a + b, 0);
  const overCap = total > 1_000_000;
  const ok = lines.every((l) => l.ok) && (comboLimit?.ok ?? true) && !overCap;
  return { lines, window, comboLimit, overCap, ok };
}
