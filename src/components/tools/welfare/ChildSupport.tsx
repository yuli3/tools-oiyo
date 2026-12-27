// 양육비 계산기 (2026-12-17). 계산: lib/kr-child-support.ts
import { AGE_BANDS, CHILD_SUPPORT_AS_OF, CHILD_SUPPORT_SOURCE, INCOME_FLOORS, TABLE, childSupport, incomeLabel, type SupportInput } from "../../../lib/kr-child-support";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { roughWon } from "../viz/format";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, HowToApply, ResultCard, useSaved } from "./common";

const TOOL_ID = "child-support-calculator";
const EXAMPLE: SupportInput = { childAges: [7], custodialIncome: 2_000_000, otherIncome: 3_000_000, adjustPct: 0 };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

export default function ChildSupport() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [input, setInput, reset] = useSaved<SupportInput>("child-support", EXAMPLE, { sensitive: true });
  const easy = mode === "easy";
  const r = childSupport(input);
  const edit = (p: Partial<SupportInput>) => setInput({ ...input, ...p });
  const money = easy ? roughWon : won;
  const headline = input.childAges.length === 0 ? "자녀 나이를 넣어 주세요." : `같이 살지 않는 부모가 한 달 약 ${roughWon(r.pay)}을 내는 것이 산정기준표 기준이에요(추정).`;

  const memo = () =>
    [
      `[양육비 산정기준표 계산] 기준 2021 서울가정법원 표 (확인 ${CHILD_SUPPORT_AS_OF})`,
      `부모 합산 월소득 ${won(r.combined)} → ${incomeLabel(r.incomeBand)} 구간`,
      ...r.children.map((ch) => `- 자녀 만 ${ch.age}세(${AGE_BANDS[ch.band]}): 표준양육비 ${won(ch.avg)} (구간 ${won(ch.min)}~${ch.max ? won(ch.max) : "이상"})`),
      `표준양육비 합 ${won(r.standard)}${input.adjustPct ? `, 가산·감산 ${input.adjustPct}%` : ""} → 총액 ${won(r.total)}`,
      `비양육자 소득 비율 ${Math.round(r.share * 100)}% → 월 ${won(r.pay)}`,
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-4">
        <div className="space-y-2">
          {input.childAges.map((age, i) => (
            <div key={i} className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <NumberField label={`${i + 1}번째 자녀 만 나이`} value={age} onChange={(v) => edit({ childAges: input.childAges.map((a, j) => (j === i ? Math.min(18, v) : a)) })} suffix="세" />
              </div>
              {input.childAges.length > 1 && (
                <button type="button" onClick={() => edit({ childAges: input.childAges.filter((_, j) => j !== i) })} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
                  빼기
                </button>
              )}
            </div>
          ))}
          <button type="button" onClick={() => edit({ childAges: [...input.childAges, 3] })} className="min-h-11 rounded-md border border-border px-3 text-sm hover:bg-muted">
            자녀 더하기
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <MoneyField label={easy ? "아이를 키우는 부모의 한 달 소득(세전)" : "양육자 월 세전소득"} value={input.custodialIncome} onChange={(v) => edit({ custodialIncome: v })} hint="예: 250만" />
          <MoneyField label={easy ? "같이 살지 않는 부모의 한 달 소득(세전)" : "비양육자 월 세전소득"} value={input.otherIncome} onChange={(v) => edit({ otherIncome: v })} hint="예: 400만" />
        </div>
        {!easy && <NumberField label="가산·감산(%, 지역·자녀 수·치료비·교육비 등)" value={input.adjustPct} onChange={(v) => edit({ adjustPct: v })} suffix="%" min={-50} />}
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={[
            `부모 합산 월소득 ${money(r.combined)}은 ${incomeLabel(r.incomeBand)} 구간이에요.`,
            `자녀 ${r.children.length}명 표준양육비를 합치면 ${money(r.standard)}${input.adjustPct ? `, 가산·감산 ${input.adjustPct}%를 더해 ${money(r.total)}` : ""}이에요.`,
            `같이 살지 않는 부모의 소득이 합산 소득의 ${Math.round(r.share * 100)}%라 그만큼 나눠 내요.`,
            "표준양육비는 자녀 2명인 4인 가구 기준이에요. 자녀가 1명이면 더하고 3명 이상이면 빼는 등 법원이 사정을 보고 정해요.",
          ]}
          easy={easy}
          stats={[
            { label: "비양육자가 낼 몫(월)", value: money(r.pay) },
            { label: "양육비 총액(월)", value: money(r.total) },
            { label: "양육자 몫(월)", value: money(r.custodialPart) },
          ]}
        />
        <CompareBars
          title="한 달 양육비 나누기"
          items={[
            { label: "비양육자", value: r.pay, current: true },
            { label: "양육자", value: r.custodialPart },
          ]}
          format={won}
        />
        {!easy && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-96 text-xs">
              <caption className="text-left text-muted-foreground">2021 양육비 산정기준표 평균(원), 지금 구간 열</caption>
              <thead>
                <tr>
                  <th scope="col" className="py-1 text-left font-normal">자녀 나이</th>
                  {[Math.max(0, r.incomeBand - 1), r.incomeBand, Math.min(INCOME_FLOORS.length - 1, r.incomeBand + 1)].filter((v, i, a) => a.indexOf(v) === i).map((b) => (
                    <th key={b} scope="col" className={`py-1 text-right font-normal ${b === r.incomeBand ? "text-foreground" : "text-muted-foreground"}`}>{incomeLabel(b)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TABLE.map((row, ai) => (
                  <tr key={ai} className="border-t border-border">
                    <th scope="row" className="py-1 text-left font-normal">{AGE_BANDS[ai]}</th>
                    {[Math.max(0, r.incomeBand - 1), r.incomeBand, Math.min(INCOME_FLOORS.length - 1, r.incomeBand + 1)].filter((v, i, a) => a.indexOf(v) === i).map((b) => (
                      <td key={b} className="py-1 text-right tabular-nums">{row[b].avg.toLocaleString("ko-KR")}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {easy ? (
          <HowToApply
            title="정할 때는 이렇게 해요"
            items={["부모가 합의하면 그 금액으로 정할 수 있어요. 합의가 어려우면 가정법원에 청구해요(민법 제837조).", "정한 양육비를 안 주면 이행명령·감치를 신청할 수 있어요.", "양육비이행관리원이 상담과 받아내기를 도와요."]}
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
          출처: 서울가정법원 2021년 양육비 산정기준표(2022-03-01 시행), 산정 순서는{" "}
          <a className="underline" href={CHILD_SUPPORT_SOURCE} target="_blank" rel="noopener">
            찾기쉬운 생활법령정보 「양육비 결정」
          </a>{" "}
          (확인 {CHILD_SUPPORT_AS_OF}). 법적 구속력은 없는 가이드라인이에요.
        </p>
      </div>
    </div>
  );
}
