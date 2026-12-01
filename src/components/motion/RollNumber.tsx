import type { CSSProperties } from "react";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * 숫자 굴림(Word roll): 결과 숫자가 바뀌면 자리마다 0~9 띠가 굴러가 멈춰요.
 * designbookmark Motion "Word roll"의 동작만 참고해 새로 지었어요(원본 코드 없음).
 * 화면 낭독기는 숨긴 원문 한 줄만 읽고, 모션 감소 설정이면 바로 바뀌어요(global.css).
 */
export default function RollNumber({ value, className }: { value: string | number; className?: string }) {
  const text = typeof value === "number" ? value.toLocaleString() : String(value);
  const chars = [...text];
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="motion-roll">
        {chars.map((ch, i) => {
          const d = DIGITS.indexOf(ch);
          // 오른쪽부터 자리를 세어 key로 써요: 자릿수가 늘어도 일·십·백 자리 띠가 그대로 이어져요.
          const pos = chars.length - i;
          if (d < 0) return <span key={`c${pos}${ch}`}>{ch}</span>;
          return (
            <span key={`d${pos}`} className="motion-roll-digit">
              <span className="motion-roll-col" style={{ "--d": d } as CSSProperties}>
                {DIGITS.map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
