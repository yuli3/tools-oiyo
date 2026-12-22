import { useId } from "react";
import { useVizText } from "../viz/i18n";

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  step?: number;
  min?: number;
  /** 금액 칩(2026-12-02): 누르면 그만큼 더해요. 큰 금액을 휴대폰에서 빨리 넣게 해요. */
  quick?: number[];
}

const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/** 숫자 입력 + −/＋ 단추(Number stepper). 직접 써도 되고, 단추로 step만큼 올리고 내려요. 누르면 살짝 눌려요. */
export default function NumberField({ label, value, onChange, suffix, step = 1, min = 0, quick }: Props) {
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
          className="min-h-11 w-full min-w-0 rounded-md border border-border bg-background px-3 tabular-nums text-base text-foreground focus:outline-2 focus:outline-offset-2 focus:outline-primary"
        />
        <button type="button" aria-label={`${label} ${t.more}`} onClick={() => nudge(1)} className={btn}>
          ＋
        </button>
        {suffix && <span className="ml-1 shrink-0 text-sm text-muted-foreground">{suffix}</span>}
      </div>
      {quick && quick.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {quick.map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${label} +${n.toLocaleString()}`}
              onClick={() => onChange(Math.max(min, (Number.isFinite(value) ? value : 0) + n))}
              className="motion-press inline-flex min-h-11 items-center rounded-full border border-border bg-background px-3 tabular-nums text-sm font-semibold text-foreground hover:bg-muted"
            >
              +{n.toLocaleString()}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
