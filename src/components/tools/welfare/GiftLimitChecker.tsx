// 청탁금지법 선물·식사·경조사비 한도 확인 (2026-12-17). 계산: lib/kr-gift-limit.ts
import { GIFT_LIMIT_AS_OF, GIFT_LIMIT_SOURCES, KIND_LABEL, checkGifts, holidayWindows, limitFor, type GiftItem, type GiftKind } from "../../../lib/kr-gift-limit";
import ChoiceChips from "../payroll/ChoiceChips";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { exactWon } from "../viz/format";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, HowToApply, ResultCard, useSaved } from "./common";

const TOOL_ID = "gift-limit-checker";
type State = { date: string; items: GiftItem[] };
const today = () => new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);
const EXAMPLE: State = { date: "2027-02-01", items: [{ kind: "agri", amount: 200_000 }] };
const KINDS = (Object.keys(KIND_LABEL) as GiftKind[]).map((k) => ({ value: k, label: KIND_LABEL[k] }));
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

export default function GiftLimitChecker() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [s, setS, reset] = useSaved<State>("gift-limit", EXAMPLE);
  const easy = mode === "easy";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(s.date) ? s.date : today();
  const r = checkGifts(s.items, date);
  const setItem = (i: number, p: Partial<GiftItem>) => setS({ ...s, items: s.items.map((it, j) => (j === i ? { ...it, ...p } : it)) });
  const year = Number(date.slice(0, 4));
  const windows = [...holidayWindows(year), ...holidayWindows(year + 1)].filter((w) => w.to >= date).slice(0, 2);

  const bad = r.lines.filter((l) => !l.ok);
  const headline = s.items.every((it) => it.amount <= 0)
    ? "주려는 것과 금액을 넣어 주세요."
    : r.ok
      ? "넣은 금액은 모두 청탁금지법 가액 범위 안이에요."
      : bad.some((l) => l.kind === "money")
        ? "현금과 금액상품권(백화점·온누리·문화상품권 등)은 선물 예외가 없어요."
        : r.overCap
          ? "같은 사람에게서 한 번에 100만 원을 넘게 받으면 목적과 관계없이 안 돼요."
          : `범위를 넘는 것이 있어요: ${[...bad.map((l) => KIND_LABEL[l.kind]), ...(r.comboLimit && !r.comboLimit.ok ? ["축의금·조의금 + 화환·조화 합계"] : [])].join(", ")}.`;
  const reasons = [
    r.window ? `${date}은 ${r.window.name}(${r.window.day}) 기간(${r.window.from}~${r.window.to})이라 농수산물 선물 범위가 30만 원이에요.` : `${date}은 명절 기간이 아니라 농수산물 선물 범위는 15만 원이에요.`,
    "같은 종류는 모두 합친 금액으로 봐요(시행령 별표 1 비고 가).",
    "이 범위는 원활한 직무수행·사교·의례·부조 목적일 때만 예외예요. 직무와 직접 관련된 사람이 주면 범위 안이어도 안 될 수 있어요.",
  ];

  const memo = () =>
    [
      `[청탁금지법 한도 확인] 받는 날 ${date}${r.window ? ` (${r.window.name} 기간)` : ""}`,
      ...r.lines.map((l) => `- ${KIND_LABEL[l.kind]}: ${exactWon(l.sum)} / 범위 ${l.limit === null ? "예외 없음" : exactWon(l.limit)} → ${l.ok ? "안" : "넘음"}`),
      ...(r.comboLimit ? [`- 축의금·조의금+화환·조화 합계 ${exactWon(r.comboLimit.sum)} / 10만 원 → ${r.comboLimit.ok ? "안" : "넘음"}`] : []),
      `근거: 청탁금지법 제8조, 시행령 제17조·별표 1 (확인 ${GIFT_LIMIT_AS_OF})`,
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-4">
        <label className="block text-sm font-medium">
          {easy ? "받는(건네는) 날" : "수수일"}
          <input type="date" value={date} onChange={(e) => setS({ ...s, date: e.target.value })} className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base sm:w-56" />
        </label>
        {s.items.map((it, i) => (
          <div key={i} className="space-y-3 rounded-md border border-border px-3 py-3">
            <ChoiceChips<GiftKind> legend={`${i + 1}번째로 주는 것`} value={it.kind} options={KINDS} onChange={(v) => setItem(i, { kind: v })} />
            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-0 flex-1">
                <MoneyField label="금액(같이 먹었으면 1인분)" value={it.amount} onChange={(v) => setItem(i, { amount: v })} hint="예: 5만" />
              </div>
              {s.items.length > 1 && (
                <button type="button" onClick={() => setS({ ...s, items: s.items.filter((_, j) => j !== i) })} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
                  빼기
                </button>
              )}
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, items: [...s.items, { kind: "gift", amount: 0 }] })} className="min-h-11 rounded-md border border-border px-3 text-sm hover:bg-muted">
          하나 더 넣기
        </button>
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={reasons}
          easy={easy}
          stats={[
            { label: "식사·선물·축의금", value: "각 5만 원" },
            { label: "화환·조화", value: "10만 원" },
            { label: "농수산물 선물", value: r.window ? "30만 원(명절)" : "15만 원" },
          ]}
        />
        {r.lines.some((l) => l.limit !== null) && (
          <CompareBars
            title="넣은 금액과 범위"
            items={r.lines.flatMap((l) => (l.limit === null ? [] : [{ label: `${KIND_LABEL[l.kind].split("(")[0]} 합계`, value: l.sum, current: true }, { label: "범위", value: l.limit }]))}
            format={won}
          />
        )}
        {!easy && (
          <table className="w-full text-sm">
            <caption className="text-left text-xs text-muted-foreground">시행령 별표 1 가액 범위(받는 날 기준)</caption>
            <tbody>
              {(Object.keys(KIND_LABEL) as GiftKind[]).map((k) => (
                <tr key={k} className="border-t border-border">
                  <th scope="row" className="py-1 pr-2 text-left font-normal">{KIND_LABEL[k]}</th>
                  <td className="py-1 text-right tabular-nums">{limitFor(k, r.window !== null) === null ? "예외 없음" : won(limitFor(k, r.window !== null) as number)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {windows.length > 0 && (
          <p className="text-sm text-muted-foreground">
            다가오는 명절 기간: {windows.map((w) => `${w.name} ${w.from} ~ ${w.to}`).join(", ")} (설날·추석 전 24일부터 후 5일까지, 그 기간에 부쳐서 뒤에 받으면 받은 날까지)
          </p>
        )}
        {easy ? (
          <HowToApply
            title="헷갈리면 이렇게 해요"
            items={["받는 사람이 공무원·공공기관 직원·학교 교직원·언론인이면 이 법이 적용돼요.", "직무와 직접 관련된 일(심사·인허가·평가 등)이 걸려 있으면 금액이 작아도 주지 않는 게 안전해요.", "국민권익위원회 청탁금지제도과(044-200-7703)에 물어볼 수 있어요."]}
          />
        ) : (
          <div className="flex flex-wrap gap-2">
            <CopyMemo text={memo} />
            <button type="button" onClick={reset} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
              예시로 되돌리기
            </button>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          원문:{" "}
          {GIFT_LIMIT_SOURCES.map((src, i) => (
            <span key={src.url}>
              {i > 0 && " · "}
              <a className="underline" href={src.url} target="_blank" rel="noopener">
                {src.label}
              </a>
            </span>
          ))}{" "}
          (확인 {GIFT_LIMIT_AS_OF})
        </p>
      </div>
    </div>
  );
}
