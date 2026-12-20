import { useVizText } from "./i18n";
/** 결과 맨 위: 핵심 문장, 가장 크게 흔드는 가정, 예시·가정 경고. 화면 낭독기가 바뀔 때마다 읽어요. */
export default function PlainSummary({ headline, driver, hasExample, hasGuess }: { headline: string; driver?: string | null; hasExample: boolean; hasGuess: boolean }) {
  const t = useVizText();
  return (
    <div aria-live="polite">
      <p className="text-lg font-semibold leading-7 text-foreground">{headline}</p>
      {driver && <p className="mt-2 text-sm leading-6 text-foreground">{driver}</p>}
      {(hasExample || hasGuess) && (
        // 2026-12-15: 진한 주황 띠가 결과보다 먼저 눈에 들어와서, 작은 「예시」 꼬리표 + 흐린 한 줄로 낮췄어요.
        <p data-example-note className="mt-2 text-xs leading-5 text-muted-foreground">
          {hasExample && <span className="mr-1 whitespace-nowrap rounded-sm bg-warning px-1 font-semibold text-warning-foreground">{t.tagExample}</span>}
          {hasExample ? t.hasExample : ""}
          {hasGuess ? t.hasGuess : ""}
          {t.improve}
        </p>
      )}
    </div>
  );
}

export function ReasonList({ reasons }: { reasons: string[] }) {
  if (reasons.length === 0) return null;
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
      {reasons.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

export function AskAdviser({ items, title: given }: { items: string[]; title?: string }) {
  const t = useVizText();
  const title = given ?? t.askTitle;
  return (
    <section aria-label={title} className="border-l-4 border-primary bg-background/70 px-4 py-3">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-foreground">
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-muted-foreground">{t.askNote}</p>
    </section>
  );
}
