import CopyButton from "../../motion/CopyButton";
import { useVizText } from "../viz/i18n";

export interface NextLink {
  href: string;
  label: string;
}

interface Props {
  steps: string[];
  next: NextLink[];
}

// The answer card's lower half: how the number was reached, then where to go next.
// 계산 과정은 차례로 나타나고(stagger), 한 번에 복사할 수 있어요. 다음 칩은 화살표가 살짝 밀려요.
export default function ResultSteps({ steps, next }: Props) {
  const t = useVizText();
  const asText = () => [...steps.map((s, i) => `${i + 1}. ${s}`), typeof location === "undefined" ? "" : location.href].filter(Boolean).join("\n");
  return (
    <div className="mt-4 space-y-4 text-cjk">
      <details open className="rounded-md border border-border bg-background px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-foreground">{t.howCalc}</summary>
        <ol className="motion-stagger mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-muted-foreground tabular-nums">
          {steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
        {steps.length > 0 && (
          <div className="mt-3">
            <CopyButton text={asText} label={t.copySteps} done={t.copied} />
          </div>
        )}
      </details>
      {next.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-foreground">{t.nextCheck}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {next.map((link) => (
              <a key={link.href} href={link.href} className="motion-press inline-flex min-h-11 items-center gap-1 rounded-full border border-border bg-background px-3 text-sm text-foreground hover:bg-muted">
                {link.label}
                <span aria-hidden="true" className="motion-nudge">→</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
