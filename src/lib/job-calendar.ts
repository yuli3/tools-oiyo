// 공공일자리 달력 보기 (2026-12-24): 마감일 기준 월 달력과 보이는 공고를 한 파일로 받는 .ics.
// 화면(PublicJobs.tsx)은 이미 거른 목록을 넘기므로 여기선 거르지 않는다.
import type { Job } from "./daejeon-jobs.ts";

export type Month = { y: number; m: number }; // m: 1~12

export const monthOf = (day: string): Month => ({
  y: Number(day.slice(0, 4)),
  m: Number(day.slice(5, 7)),
});
export const addMonth = ({ y, m }: Month, n: number): Month => {
  const i = y * 12 + (m - 1) + n;
  return { y: Math.floor(i / 12), m: (i % 12) + 1 };
};
export const monthKey = ({ y, m }: Month) =>
  `${y}-${String(m).padStart(2, "0")}`;

/** 일요일부터 시작하는 주 단위 칸. 그 달 밖 칸은 null. */
export function monthGrid({ y, m }: Month): (string | null)[][] {
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = Array(first).fill(null);
  for (let d = 1; d <= days; d++)
    cells.push(`${monthKey({ y, m })}-${String(d).padStart(2, "0")}`);
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** 마감일별 묶음과 마감일 없는 공고. */
export function byDeadline<J extends Pick<Job, "applyEnd">>(jobs: J[]) {
  const days = new Map<string, J[]>();
  const none: J[] = [];
  for (const j of jobs) {
    if (!j.applyEnd) {
      none.push(j);
      continue;
    }
    const list = days.get(j.applyEnd);
    if (list) list.push(j);
    else days.set(j.applyEnd, [j]);
  }
  return { days, none };
}

/** 처음 열 달: 오늘 이후 가장 가까운 마감이 있는 달, 없으면 이번 달. */
export function startMonth(days: Map<string, unknown>, today: string): Month {
  const next = [...days.keys()].filter((d) => d >= today).sort()[0];
  return monthOf(next ?? today);
}

const esc = (s: string) =>
  s.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
const nextDay = (day: string) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + 86400000)
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "");

/** 마감일 있는 공고만 하루짜리 일정으로 담은 달력 파일(RFC 5545). 없는 공고는 뺀다. */
export function jobsIcs(
  jobs: Pick<Job, "id" | "org" | "title" | "url" | "applyEnd">[],
  now: string,
): string {
  const stamp = now.replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//tools.oiyo.net//public-jobs//KO",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:공공일자리 마감",
  ];
  for (const j of jobs) {
    if (!j.applyEnd) continue;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${j.id.replace(/[^\w-]/g, "-")}@tools.oiyo.net`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${j.applyEnd.replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${nextDay(j.applyEnd)}`,
      `SUMMARY:${esc(`[마감] ${j.org} · ${j.title}`)}`,
      `DESCRIPTION:${esc(`원문 공고: ${j.url}`)}`,
      `URL:${j.url}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR", "");
  return lines.join("\r\n");
}
