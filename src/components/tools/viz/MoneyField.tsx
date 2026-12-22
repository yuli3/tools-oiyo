import { useEffect, useId, useState } from "react";
import { parseKoreanAmount, roughWon } from "../../../lib/scenario";

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
  allowNegative?: boolean;
  hint?: string;
  /** 누르면 그만큼 더해지는 금액 단추(원 단위). 자주 쓰는 큰 금액 입력을 한 번에 끝내요. */
  quick?: number[];
}

/** 칩 글자: 5000만 원 미만은 만, 1억부터 억으로 짧게 적어요. */
const chip = (n: number) => (n >= 1e8 ? `${(n / 1e8).toLocaleString("ko-KR")}억` : `${(n / 1e4).toLocaleString("ko-KR")}만`);
const show = (n: number) => (Number.isFinite(n) ? Math.round(n).toLocaleString("ko-KR") : "");

/** 금액 입력: 쉼표로 보여 주고 "6억 3천만"처럼 써도 읽어요. 아래에 억·만 단위로 다시 보여 줘요. */
export default function MoneyField({ label, value, onChange, allowNegative = false, hint, quick }: Props) {
  const id = useId();
  const [text, setText] = useState(show(value));
  const [focused, setFocused] = useState(false);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    if (!focused) setText(show(value));
  }, [value, focused]);

  const commit = (raw: string) => {
    setText(raw);
    const n = parseKoreanAmount(raw);
    if (n === null || (!allowNegative && n < 0)) {
      setBad(raw.trim() !== "");
      return;
    }
    setBad(false);
    onChange(n);
  };

  return (
    <div className="block">
      <label htmlFor={id} className="text-sm font-medium text-muted-foreground">{label}</label>
      <div className="mt-1 flex items-center gap-2">
        <input
          id={id}
          type="text"
          inputMode="text"
          autoComplete="off"
          value={text}
          aria-invalid={bad}
          aria-describedby={`${id}-read`}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            setBad(false);
            setText(show(value));
          }}
          onChange={(e) => commit(e.target.value)}
          className="min-h-11 w-full rounded-md border border-border bg-background px-3 tabular-nums text-base text-foreground focus:outline-2 focus:outline-offset-2 focus:outline-primary"
        />
        <span className="shrink-0 text-sm text-muted-foreground">원</span>
      </div>
      <span id={`${id}-read`} className={"mt-1 block text-xs " + (bad ? "text-destructive" : "text-muted-foreground")}>
        {bad ? `"6억 3천만", "-2억"처럼 써 주세요${allowNegative ? "" : " (0 이상)"}` : `= ${roughWon(value)}${hint ? ` · ${hint}` : ""}`}
      </span>
      {quick && quick.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {quick.map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${label} +${chip(n)} 원`}
              onClick={() => onChange((Number.isFinite(value) ? value : 0) + n)}
              className="motion-press inline-flex min-h-11 items-center rounded-full border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-muted"
            >
              +{chip(n)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
