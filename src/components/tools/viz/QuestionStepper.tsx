import { useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useVizText } from "./i18n";

export interface Question<K extends string> {
  title: string;
  keys: readonly K[];
  body: ReactNode;
}

/** 쉬운 설명 모드의 질문 카드: 한 번에 하나, 이전·잘 모르겠어요·다음. 답할 때마다 아래 결과가 바로 바뀌어요. */
export default function QuestionStepper<K extends string>({ questions, onUnknown, resultRef, tags }: { questions: Question<K>[]; onUnknown: (keys: readonly K[]) => void; resultRef?: RefObject<HTMLElement | null>; tags?: Partial<Record<K, "example" | "guess" | null>> }) {
  const [q, setQ] = useState(0);
  const i = Math.min(q, questions.length - 1);
  const cur = questions[i];
  const last = i === questions.length - 1;
  const t = useVizText();
  return (
    <section aria-label={t.questions} className="rounded-md border border-border bg-background px-4 py-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-primary">
          {t.question(i + 1, questions.length)}
        </p>
        <div className="flex gap-1" aria-hidden="true">
          {questions.map((_, n) => (
            <span key={n} className={"motion-dot h-2 rounded-full " + (n === i ? "w-5 bg-primary" : n < i ? "w-2 bg-muted-foreground" : "w-2 bg-border")} />
          ))}
        </div>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div className="motion-bar h-full w-(--progress) rounded-full bg-primary" style={{ "--progress": `${((i + 1) / questions.length) * 100}%` } as CSSProperties} />
      </div>
      <div key={i} className="motion-step-in">
        <h2 className="mt-3 text-lg font-semibold text-foreground">
          {cur.title}
          {/* 2026-12-15: 아직 예시 값인 칸이면 질문 옆에 작은 꼬리표만 붙여요. */}
          {tags && cur.keys.some((k) => tags[k] === "example") && <span className="ml-2 whitespace-nowrap rounded-sm bg-warning px-1 align-middle text-xs font-semibold text-warning-foreground">{t.tagExample}</span>}
        </h2>
        <div className="mt-3">{cur.body}</div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={i === 0} onClick={() => setQ(i - 1)} className="motion-press min-h-11 rounded-md border border-border px-3 text-sm text-foreground disabled:opacity-40">
          {t.prev}
        </button>
        <button type="button" onClick={() => onUnknown(cur.keys)} className="motion-press min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
          {t.unknown}
        </button>
        <button
          type="button"
          onClick={() => (last ? resultRef?.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }) : setQ(i + 1))}
          className="motion-press ml-auto min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          {last ? t.seeResult : t.next} <span aria-hidden="true" className="motion-nudge inline-block">→</span>
        </button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{t.stepperNote}</p>
    </section>
  );
}
