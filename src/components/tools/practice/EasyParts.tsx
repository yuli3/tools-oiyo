// 세금 화면의 쉬운 부품 (2026-12-27): 큰 달력, 숫자 단추, 할 일 통장, 큰 글씨·전화 단추.
// 기준: 금융위 고령자 친화 모바일 금융앱 지침(한 번에 적게, 지금 몇 번째인지, 왜 묻는지). 카드 안에 카드를 두지 않고 줄로만 나눠요.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { koFull } from "../../../lib/tax-easy";

export const bigMain = "motion-press min-h-14 w-full rounded-xl bg-primary px-4 text-xl font-bold text-primary-foreground disabled:opacity-50";
export const bigSub = "motion-press inline-flex min-h-14 w-full items-center justify-center rounded-xl border-2 border-border bg-background px-4 text-lg font-bold text-foreground hover:bg-muted";
const step = "motion-press h-14 w-14 shrink-0 rounded-xl border-2 border-border bg-background text-3xl font-bold text-foreground hover:bg-muted disabled:opacity-40";

/** 화면이 바뀌면 새 제목으로 옮겨 줘요. 첫 화면에서는 움직이지 않아요. */
export function useHeadingFocus(key: string) {
  const ref = useRef<HTMLHeadingElement>(null);
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (last.current !== null && last.current !== key && ref.current) {
      ref.current.focus({ preventScroll: true });
      const top = ref.current.getBoundingClientRect().top;
      if (top < 80 || top > innerHeight * 0.6) ref.current.scrollIntoView({ block: "start" });
    }
    last.current = key;
  }, [key]);
  return ref;
}

/** 큰 글씨는 위쪽 메뉴의 「가+」와 같은 설정이에요. */
export function HelpBar({ tel = "126", name = "국세상담센터" }: { tel?: string; name?: string }) {
  const [big, setBig] = useState(false);
  useEffect(() => setBig(document.documentElement.classList.contains("simple-xl")), []);
  const toggle = () => {
    document.querySelector<HTMLButtonElement>("[data-text-scale-toggle]")?.click();
    setBig(document.documentElement.classList.contains("simple-xl"));
  };
  return (
    <div className="grid grid-cols-2 gap-2">
      <button type="button" aria-pressed={big} className={bigSub} onClick={toggle}>{big ? "글씨 작게" : "글씨 더 크게"}</button>
      <a className={bigSub} href={`tel:${tel}`} aria-label={`${name} ${tel}에 전화하기`}>{tel} 전화</a>
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");
/** 날짜를 눌러서 고르고, 고른 날을 한 번 더 확인해요. */
export function BigCalendar({ value, today, onAnswer }: { value?: string; today: string; onAnswer: (iso: string) => void }) {
  const [picked, setPicked] = useState(value ?? "");
  const [[y, m], setMonth] = useState(() => (value || today).split("-").map(Number));
  const move = (n: number) => { const d = new Date(Date.UTC(y, m - 1 + n, 1)); setMonth([d.getUTCFullYear(), d.getUTCMonth() + 1]); };
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const nav = "motion-press min-h-12 whitespace-nowrap rounded-xl px-1 text-lg font-bold text-primary hover:bg-muted";
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between">
        <button type="button" className={nav} onClick={() => move(-1)}>‹ 이전 달</button>
        <p className="whitespace-nowrap text-lg font-bold text-foreground" aria-live="polite">{y}년 {m}월</p>
        <button type="button" className={nav} onClick={() => move(1)}>다음 달 ›</button>
      </div>
      <div className="mt-2 grid grid-cols-7 text-center">
        {[..."일월화수목금토"].map((d) => <span key={d} aria-hidden="true" className="py-1 text-base text-muted-foreground">{d}</span>)}
        {Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const iso = `${y}-${pad(m)}-${pad(i + 1)}`;
          const on = iso === picked;
          return <button key={iso} type="button" aria-pressed={on} aria-label={`${m}월 ${i + 1}일`} onClick={() => setPicked(iso)} className={`h-12 rounded-xl text-xl tabular-nums ${on ? "bg-primary font-bold text-primary-foreground" : iso === today ? "font-bold text-primary underline" : "text-foreground hover:bg-muted"}`}>{i + 1}</button>;
        })}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <button type="button" className={nav} onClick={() => move(-12)}>« 1년 전</button>
        <button type="button" className={nav} onClick={() => move(12)}>1년 뒤 »</button>
      </div>
      <button type="button" className={`mt-3 ${bigMain}`} disabled={!picked} onClick={() => onAnswer(picked)}>{picked ? `${koFull(picked, today)} 맞아요` : "날짜를 눌러 주세요"}</button>
    </div>
  );
}

export function BigNumber({ value, unit, onAnswer }: { value?: number; unit: string; onAnswer: (n: number) => void }) {
  const [n, setN] = useState<number | undefined>(value);
  return (
    <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); if (n !== undefined) onAnswer(n); }}>
      <div className="flex items-center gap-3">
        <button type="button" aria-label="하나 빼기" className={step} disabled={!n} onClick={() => setN(Math.max(0, (n ?? 0) - 1))}>−</button>
        <label className="flex min-w-0 flex-1 items-baseline justify-center gap-2 text-xl text-foreground">
          <input aria-label={`숫자 (${unit})`} type="number" min={0} step="any" inputMode="decimal" value={n ?? ""} onChange={(e) => setN(e.target.value === "" ? undefined : Math.max(0, Number(e.target.value)))} className="h-14 w-24 rounded-xl border-2 border-border bg-background text-center text-3xl font-bold tabular-nums text-foreground" />
          {unit}
        </label>
        <button type="button" aria-label="하나 더하기" className={step} onClick={() => setN((n ?? 0) + 1)}>+</button>
      </div>
      <button type="submit" className={bigMain} disabled={n === undefined}>다음</button>
    </form>
  );
}

export interface BookRow { id: string; left: ReactNode; label: string; hint?: string }
/** 할 일 통장: 날짜 | 할 일 | 도장. 줄을 누르면 아래에 그 일의 설명이 나와요. */
export function Passbook({ rows, done, current, onSelect, onStamp }: { rows: BookRow[]; done: string[]; current?: string; onSelect: (id: string) => void; onStamp: (id: string) => void }) {
  return (
    <ul className="border-y-2 border-primary">
      {rows.map((r) => {
        const ok = done.includes(r.id), on = r.id === current;
        return (
          <li key={r.id} className={`flex items-center gap-2 border-t border-border py-2 first:border-t-0 ${on ? "bg-primary/10" : ""}`}>
            <button type="button" aria-current={on ? "step" : undefined} className="flex min-h-14 min-w-0 flex-1 items-center gap-2 pl-2 text-left" onClick={() => onSelect(r.id)}>
              <span className={`w-24 shrink-0 text-lg font-bold leading-6 tabular-nums ${ok ? "text-muted-foreground" : "text-primary"}`}>{r.left}</span>
              <span className="min-w-0">
                <span className={`block text-lg leading-7 ${ok ? "text-muted-foreground line-through" : "font-bold text-foreground"}`}>{r.label}</span>
                {r.hint && <span className="block text-base text-muted-foreground">{r.hint}</span>}
              </span>
            </button>
            <button type="button" aria-pressed={ok} aria-label={`${r.label}, ${ok ? "했어요. 누르면 되돌려요" : "했으면 누르세요"}`} className={`motion-press mr-1 h-14 w-14 shrink-0 rounded-full border-2 text-base font-bold leading-5 ${ok ? "-rotate-12 border-destructive text-destructive" : "border-dashed border-border text-muted-foreground"}`} onClick={() => onStamp(r.id)}>{ok ? <>했어<br />요</> : "도장"}</button>
          </li>
        );
      })}
    </ul>
  );
}
