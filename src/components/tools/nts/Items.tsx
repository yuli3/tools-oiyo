// 국세청 주제 5종 공용: 확인할 점 목록과 오늘 날짜(수화 뒤에만 읽어 SSR과 어긋나지 않게).
import { useEffect, useState } from "react";
import { useShellMode } from "../viz/CurveShell";

// 2026-12-22 OIYO 결: 글자는 모두 ink. 주의·좋음은 글자색 대신 왼쪽 가는 선과 기호로 알려요(색만으로 구분하지 않기, 노란 글자 대비 부족).
const TONE: Record<string, string> = { warn: "border-warning", info: "border-transparent", good: "border-success" };
const MARK: Record<string, string> = { warn: "!", good: "✓" };
export const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

/** Inside a CurveShell in easy mode: cautions first, at most 4 lines, no citations. */
export function Items({ items }: { items: { tone: string; text: string; cite: string }[] }) {
  const easy = useShellMode() === "easy";
  const shown = easy ? [...items.filter((i) => i.tone === "warn"), ...items.filter((i) => i.tone !== "warn")].slice(0, 4) : items;
  return (
    <ul className="mt-2 space-y-2">
      {shown.map((i, k) => (
        <li key={k} className={"border-l-2 pl-3 text-foreground " + (TONE[i.tone] ?? "border-transparent")}>
          {MARK[i.tone] && <span aria-hidden="true" className="mr-1 font-bold">{MARK[i.tone]}</span>}{i.text}{!easy && <span className="text-xs text-muted-foreground"> ({i.cite})</span>}
        </li>
      ))}
    </ul>
  );
}

export function useToday(): string | undefined {
  const [t, setT] = useState<string>();
  useEffect(() => {
    const d = new Date();
    setT(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  }, []);
  return t;
}
