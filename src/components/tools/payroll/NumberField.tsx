import { useId } from "react";
import { useVizText } from "../viz/i18n";

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  step?: number;
  min?: number;
}

const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/** 숫자 입력 + −/＋ 단추(Number stepper). 직접 써도 되고, 단추로 step만큼 올리고 내려요. 누르면 살짝 눌려요. */
export default function NumberField({ label, value, onChange, suffix, step = 1, min = 0 }: Props) {
  const id = useId();
  const t = useVizText();
  const nudge = (dir: 1 | -1) => {
    const base = Number.isFinite(value) ? value : 0;
    const next = Number((base + dir * step).toFixed(decimals(step)));
    onChange(Math.max(min, next));
  };
  const btn =
    "motion-press inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-border bg-background text-lg font-semibold text-foreground hover:bg-muted disabled:opacity-40";
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-muted-foreground">
        {label}
      </label>
      <div className="mt-1 flex items-center gap-1">
        <button type="button" aria-label={`${label} ${t.less}`} disabled={Number.isFinite(value) && value <= min} onClick={() => nudge(-1)} className={btn}>
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          step={step}
          value={Number.isFinite(value) ? value : ""}
          onChange={(event) => onChange(Number(event.target.value))}
          className="min-h-11 w-full min-w-0 rounded-md border border-border bg-background px-3 font-mono text-base text-foreground focus:outline-2 focus:outline-offset-2 focus:outline-primary"
        />
        <button type="button" aria-label={`${label} ${t.more}`} onClick={() => nudge(1)} className={btn}>
          ＋
        </button>
        {suffix && <span className="ml-1 shrink-0 text-sm text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}
