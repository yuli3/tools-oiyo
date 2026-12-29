import BarTrack from "./BarTrack";
import ChartFrame from "./ChartFrame";
import { useVizText } from "./i18n";

interface Item {
  label: string;
  value: number;
  current?: boolean;
}

/** 전후 비교: 두세 경우를 나란히 놓고 차이를 강조해요. */
export default function CompareBars({ title, caption, items, format, currentNote }: { title: string; caption?: string; items: Item[]; format: (n: number) => string; /** "(지금)" 대신 붙일 말 */ currentNote?: string }) {
  const max = Math.max(1, ...items.map((i) => Math.abs(i.value)));
  const diff = items.length === 2 ? items[1].value - items[0].value : null;
  const t = useVizText();
  return (
    <ChartFrame title={title} caption={caption} table={[t.caseHead, ...items.map((i) => [i.label, format(i.value)])]}>
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i.label}>
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className={i.current ? "font-semibold text-foreground" : "text-muted-foreground"}>
                {i.label}
                {i.current && (currentNote ?? t.now)}
              </span>
              <span className="tabular-nums text-foreground">{format(i.value)}</span>
            </div>
            <BarTrack segments={[{ from: 0, to: (Math.abs(i.value) / max) * 100, tone: i.current ? "primary" : "muted" }]} />
          </li>
        ))}
      </ul>
      {diff !== null && diff !== 0 && (
        <p className="mt-2 text-xs font-semibold text-foreground">
          {t.diff} {diff > 0 ? "+" : "−"}
          {format(Math.abs(diff))}
        </p>
      )}
    </ChartFrame>
  );
}
