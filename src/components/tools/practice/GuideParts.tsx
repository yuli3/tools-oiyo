// 세금 화면 셋(알림 브리프·거래처 점검·사건 파일)이 같이 쓰는 부품 (2026-12-23).
// 순서: 한 가지씩 묻기(PickGrid) → 결과 그림 → 우리가 먼저 묻기(AskFirst)와 준비한 답(ReadyAnswers) → 펼치면 법 원문(LawLinks).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { lawLinks, type AskOption, type Ready } from "../../../lib/tax-brief-guide";

export const field = "mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground";
export const button = "motion-press min-h-11 rounded-md border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-50";
export const wide = "motion-press min-h-12 w-full rounded-md bg-primary px-4 text-base font-bold text-primary-foreground disabled:opacity-50";
export const more = "flex min-h-11 cursor-pointer items-center text-sm font-semibold text-primary";
export const textLink = "min-h-11 text-sm text-muted-foreground underline";
export const chip = (on: boolean) => `motion-press min-h-11 rounded-full border px-4 text-sm font-semibold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-muted"}`;
export const pickClass = "motion-press relative block min-h-20 w-full cursor-pointer rounded-md border border-border bg-background px-3 py-3 text-left hover:bg-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary";

export function PickFace({ icon, label, hint }: { icon?: string; label: string; hint?: string }) {
  return (
    <>
      {icon && <span aria-hidden="true" className="block text-2xl leading-8">{icon}</span>}
      <span className="block text-base font-semibold text-foreground">{label}</span>
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
    </>
  );
}

export const PickGrid = ({ children }: { children: ReactNode }) => <div className="mt-3 grid grid-cols-2 gap-2">{children}</div>;
export const Pick = ({ onClick, ...face }: { icon?: string; label: string; hint?: string; onClick: () => void }) => <button type="button" className={pickClass} onClick={onClick}><PickFace {...face} /></button>;

/** 질문이 끝나고 결과가 나온 뒤에만 광고를 부르게 쪽의 [data-ads-after="result"]에 알려요(SEO.astro). */
export function useAdsAfter(ready: boolean) {
  useEffect(() => {
    if (ready) document.querySelector("[data-ads-after]")?.setAttribute("data-ads-ready", "");
  }, [ready]);
}

/** 답을 펴면 아래쪽 광고나 화면 밖에 가리지 않게 보이는 곳까지만 올려요(scroll-padding-bottom이 광고 높이를 빼 줘요). */
function useReveal<T extends HTMLElement>(key: number | null) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (key !== null) ref.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [key]);
  return ref;
}

/** 고르면 할 일이 바뀌는 질문 하나 */
export function AskFirst({ ask, onPick }: { ask: { q: string; options: AskOption[] }; onPick?: () => void }) {
  const [pick, setPick] = useState<number | null>(null);
  const answer = useReveal<HTMLParagraphElement>(pick);
  return (
    <div className="mt-4">
      <p className="text-base font-semibold text-foreground">{ask.q}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {ask.options.map((o, i) => <button key={o.label} type="button" aria-pressed={pick === i} className={chip(pick === i)} onClick={() => { setPick(i); onPick?.(); }}>{o.label}</button>)}
      </div>
      <p ref={answer} className="mt-2 border-l-4 border-primary pl-3 text-sm leading-6 text-foreground empty:hidden" aria-live="polite">{pick !== null ? ask.options[pick].then : ""}</p>
    </div>
  );
}

/** 미리 준비한 답. 한 번에 하나만 펴요. */
export function ReadyAnswers({ ready, onOpen }: { ready: Ready[]; onOpen?: () => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const answer = useReveal<HTMLParagraphElement>(open);
  if (!ready.length) return null;
  return (
    <div className="mt-4">
      <p className="text-sm font-semibold text-muted-foreground">이런 것도 궁금하시죠?</p>
      <ul className="mt-1">
        {ready.map((r, i) => (
          <li key={r.q}>
            <button type="button" aria-expanded={open === i} className="flex min-h-11 w-full items-center justify-between gap-2 text-left text-sm font-semibold text-foreground" onClick={() => { setOpen(open === i ? null : i); onOpen?.(); }}>
              {r.q}<span aria-hidden="true" className="text-muted-foreground">{open === i ? "−" : "+"}</span>
            </button>
            {open === i && <p ref={answer} className="pb-2 text-sm leading-6 text-foreground">{r.a}<span className="mt-1 block text-xs text-muted-foreground">근거: {r.basis}</span></p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 근거에 적힌 조문마다 국가법령정보센터 원문 링크 */
export const LawLinks = ({ basis }: { basis: string }) => (
  <>{lawLinks(basis).map((l) => <a key={l.url} className="inline-flex min-h-11 items-center text-primary underline" href={l.url} target="_blank" rel="noopener">{l.label} 원문</a>)}</>
);
