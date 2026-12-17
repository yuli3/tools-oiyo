// 세뱃돈 계산기 (2026-12-17). 계산: lib/sebae-money.ts
import { BOK_EXCHANGE_URL, NOTES, SEBAE_AS_OF, fitBudget, overBokLimit, sebaeTotal, type SebaeGroup } from "../../../lib/sebae-money";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { roughWon } from "../viz/format";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, ResultCard, useSaved } from "../welfare/common";

const TOOL_ID = "sebae-money-calculator";
type State = { groups: SebaeGroup[]; budget: number };
const EXAMPLE: State = {
  groups: [
    { label: "미취학", count: 2, amount: 10_000 },
    { label: "초등학생", count: 3, amount: 30_000 },
    { label: "중·고등학생", count: 2, amount: 50_000 },
    { label: "대학생", count: 1, amount: 100_000 },
    { label: "부모님", count: 2, amount: 200_000 },
  ],
  budget: 0,
};
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const NOTE_NAME: Record<number, string> = { 50000: "5만 원권", 10000: "1만 원권", 5000: "5천 원권", 1000: "1천 원권" };

export default function SebaeMoney() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [s, setS, reset] = useSaved<State>("sebae-money", EXAMPLE);
  const easy = mode === "easy";
  const r = sebaeTotal(s.groups);
  const over = overBokLimit(r.notes);
  const setGroup = (i: number, p: Partial<SebaeGroup>) => setS({ ...s, groups: s.groups.map((g, j) => (j === i ? { ...g, ...p } : g)) });
  const overBudget = s.budget > 0 && r.total > s.budget;
  const headline = r.people === 0 ? "받을 사람 수와 금액을 넣어 주세요." : `${r.people}명에게 모두 ${won(r.total)}이 필요해요${overBudget ? `. 예산보다 ${won(r.total - s.budget)} 많아요` : ""}.`;
  const noteLine = NOTES.filter((n) => r.notes[n] > 0).map((n) => `${NOTE_NAME[n]} ${r.notes[n]}장`).join(", ");

  const memo = () =>
    [
      "[세뱃돈 계산]",
      ...r.rows.map((x) => `- ${x.label} ${x.count}명 × ${won(x.amount)} = ${won(x.subtotal)}`),
      `합계 ${won(r.total)} / 바꿀 지폐: ${noteLine || "없음"}`,
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-3">
        {s.groups.map((g, i) => (
          <div key={i} className="grid gap-2 rounded-md border border-border px-3 py-3 sm:grid-cols-4 sm:items-end">
            <label className="block text-sm font-medium">
              누구
              <input value={g.label} onChange={(e) => setGroup(i, { label: e.target.value })} className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base" />
            </label>
            <NumberField label="몇 명" value={g.count} onChange={(v) => setGroup(i, { count: v })} suffix="명" />
            <MoneyField label="한 사람에" value={g.amount} onChange={(v) => setGroup(i, { amount: v })} hint="예: 3만" />
            <button type="button" onClick={() => setS({ ...s, groups: s.groups.filter((_, j) => j !== i) })} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
              빼기
            </button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, groups: [...s.groups, { label: "조카", count: 1, amount: 30_000 }] })} className="min-h-11 rounded-md border border-border px-3 text-sm hover:bg-muted">
          한 줄 더 넣기
        </button>
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1 sm:max-w-xs">
            <MoneyField label={easy ? "쓸 수 있는 돈(없으면 0)" : "예산"} value={s.budget} onChange={(v) => setS({ ...s, budget: v })} hint="예: 50만" />
          </div>
          {overBudget && (
            <button type="button" onClick={() => setS({ ...s, groups: fitBudget(s.groups, s.budget) })} className="min-h-11 rounded-md border border-border px-3 text-sm hover:bg-muted">
              예산에 맞게 같은 비율로 줄이기
            </button>
          )}
        </div>
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={[
            noteLine ? `은행에서 바꿀 지폐: ${noteLine}.` : "바꿀 지폐가 없어요.",
            ...(r.rest > 0 ? [`1천 원보다 작은 ${won(r.rest)}은 지폐로 못 나눠요.`] : []),
            ...(over.length ? [`${over.map((n) => NOTE_NAME[n]).join(", ")}은 한국은행 서울 본부의 명절 신권 하루 교환 한도를 넘어요. 은행 창구나 다른 날로 나눠 바꾸세요.`] : []),
          ]}
          easy={easy}
          stats={[
            { label: "모두", value: easy ? roughWon(r.total) : won(r.total) },
            { label: "사람 수", value: `${r.people}명` },
            { label: "봉투", value: `${r.people}장` },
          ]}
        />
        {r.rows.length > 0 && (
          <CompareBars title="누구에게 얼마나 나가나" items={r.rows.map((x) => ({ label: `${x.label} ${x.count}명`, value: x.subtotal }))} format={won} />
        )}
        {!easy && (
          <table className="w-full text-sm">
            <caption className="text-left text-xs text-muted-foreground">권종별 장수와 금액</caption>
            <tbody>
              {NOTES.map((n) => (
                <tr key={n} className="border-t border-border">
                  <th scope="row" className="py-1 pr-2 text-left font-normal">{NOTE_NAME[n]}</th>
                  <td className="py-1 text-right tabular-nums">{r.notes[n]}장</td>
                  <td className="py-1 text-right tabular-nums">{won(r.notes[n] * n)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="flex flex-wrap gap-2">
          <CopyMemo text={memo} />
          <button type="button" onClick={reset} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
            예시로 되돌리기
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          금액은 예시예요. 집집마다 정하면 돼요. 신권(제조화폐) 교환 기간과 한도는{" "}
          <a className="underline" href={BOK_EXCHANGE_URL} target="_blank" rel="noopener">
            한국은행 「화폐교환 한도」
          </a>
          에서 명절마다 알려요(확인 {SEBAE_AS_OF}).
        </p>
      </div>
    </div>
  );
}
