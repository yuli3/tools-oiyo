// 인생 손익 계산기 공용 화면 조각. 카드 한 겹(입력 칸 하나, 결과 칸 하나)만 써요.
import type { ReactNode } from "react";
import { LIFE_ROI_AS_OF } from "../../../lib/kr-life-roi-2026";

export const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
/** 쉬운 표기: 1,234만 원 / 1.2억 원 */
export const man = (n: number) => {
  const a = Math.abs(n);
  const s = a >= 1e8 ? `${(a / 1e8).toFixed(a >= 1e9 ? 0 : 1)}억 원` : `${Math.round(a / 1e4).toLocaleString("ko-KR")}만 원`;
  return n < 0 ? `−${s}` : s;
};
export const signedMan = (n: number) => (n > 0 ? `+${man(n)}` : man(n));

export function InputBox({ id, title = "넣을 값", children }: { id: string; title?: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-md border border-border bg-card px-4 py-4" aria-labelledby={id}>
      <h2 id={id} className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function ResultBox({ id, title = "손익 결과", children }: { id: string; title?: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-md border border-border bg-muted px-4 py-4" aria-live="polite" aria-labelledby={id}>
      <h2 id={id} className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** 결과 한 문장: "약 … (추정)" */
export function Headline({ children }: { children: ReactNode }) {
  return <p className="text-xl font-bold leading-snug">{children} <span className="text-sm font-normal text-muted-foreground">(추정)</span></p>;
}

export function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (b: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center gap-2 text-sm">
      <input type="checkbox" className="size-5" checked={value} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** 표 한 장: 왼쪽 항목, 오른쪽 금액 */
export function MoneyTable({ caption, rows, total }: { caption: string; rows: { label: string; value: number }[]; total?: { label: string; value: number } }) {
  return (
    <table className="w-full text-sm">
      <caption className="mb-1 text-left text-sm font-semibold">{caption}</caption>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className="border-b border-border">
            <th scope="row" className="py-1.5 text-left font-normal text-muted-foreground">{r.label}</th>
            <td className="py-1.5 text-right tabular-nums">{won(r.value)}</td>
          </tr>
        ))}
        {total && (
          <tr>
            <th scope="row" className="py-1.5 text-left font-semibold">{total.label}</th>
            <td className="py-1.5 text-right font-semibold tabular-nums">{won(total.value)}</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

export function Foot({ children }: { children?: ReactNode }) {
  return (
    <p className="text-xs leading-5 text-muted-foreground">
      {children} 2026년 요율·세법으로 계산한 어림이고, 결정을 대신하지 않아요. 기준일 {LIFE_ROI_AS_OF}. 입력값은 서버로 보내지 않아요.{" "}
      <a className="underline underline-offset-4" href="/ko/life-roi/">인생 손익 계산기 6종 보기</a>
    </p>
  );
}
