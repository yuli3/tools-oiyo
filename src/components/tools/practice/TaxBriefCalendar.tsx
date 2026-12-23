// 마감 달력 (2026-12-23, 세운: 「비주얼라이즈 중요, 인지 부하 없이」). 채운 칸은 마감, 점은 AI가 말을 거는 날, 나머지는 조용한 날이에요.
import { useState } from "react";
import type { BriefDue } from "../../../lib/tax-brief";

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
const two = (n: number) => String(n).padStart(2, "0");

export default function TaxBriefCalendar({ months, due, alertDays, today, selected, onSelect }: { months: string[]; due: BriefDue[]; alertDays: string[]; today: string; selected?: string; onSelect: (day: string) => void }) {
  const [page, setPage] = useState<number | null>(null);
  // 처음에는 고른(다음) 마감이 있는 달을 펴요.
  const found = months.indexOf(selected?.slice(0, 7) ?? "");
  const i = page ?? Math.max(0, found);
  const month = months[i];
  const [y, m] = month.split("-").map(Number);
  const blanks = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const counts = new Map<string, number>();
  for (const t of due) counts.set(t.due, (counts.get(t.due) ?? 0) + 1);
  const alerts = new Set(alertDays);
  const nav = "motion-press min-h-11 min-w-11 rounded-md border border-border text-foreground disabled:opacity-40";
  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" className={nav} disabled={i === 0} aria-label="이전 달" onClick={() => setPage(i - 1)}>‹</button>
        <p className="text-base font-semibold text-foreground" aria-live="polite">{y}년 {m}월</p>
        <button type="button" className={nav} disabled={i === months.length - 1} aria-label="다음 달" onClick={() => setPage(i + 1)}>›</button>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center">
        {WEEK.map((w) => <span key={w} className="py-1 text-xs text-muted-foreground" aria-hidden="true">{w}</span>)}
        {Array.from({ length: blanks }, (_, n) => <span key={`b${n}`} aria-hidden="true" />)}
        {Array.from({ length: last }, (_, n) => {
          const day = `${month}-${two(n + 1)}`;
          const count = counts.get(day) ?? 0;
          const ring = day === today ? " ring-1 ring-foreground" : "";
          if (count) {
            return (
              <button key={day} type="button" aria-pressed={selected === day} aria-label={`${m}월 ${n + 1}일 마감 ${count}건`} onClick={() => onSelect(day)}
                className={`motion-press min-h-11 rounded-md text-sm font-bold tabular-nums ${selected === day ? "bg-primary text-primary-foreground" : "bg-warning text-warning-foreground"}${ring}`}>
                {n + 1}
              </button>
            );
          }
          return (
            <span key={day} className={`flex min-h-11 flex-col items-center justify-center rounded-md text-sm tabular-nums ${day < today ? "text-muted-foreground/50" : "text-muted-foreground"}${ring}`}>
              {n + 1}
              {alerts.has(day) && <span className="h-1.5 w-1.5 rounded-full bg-primary"><span className="sr-only">AI가 알려 주는 날</span></span>}
            </span>
          );
        })}
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><span aria-hidden="true" className="h-3 w-3 rounded-sm bg-warning" />마감 (눌러 보기)</span>
        <span className="inline-flex items-center gap-1"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />AI가 먼저 말하는 날</span>
        <span>그 밖의 날은 조용해요</span>
      </p>
    </div>
  );
}
