// 신용카드 등 소득공제 계산기(2026 귀속, 2026-11-30). 계산: lib/kr-card-deduction-2026.ts → kr-year-end-2026 엔진
import { useMemo } from "react";
import { CARD } from "../../../lib/kr-year-end-2026";
import { CARD_ASSUMPTIONS, CARD_EXAMPLE, cardEffect, cardPlain, cardSaved, type CardInput } from "../../../lib/kr-card-deduction-2026";
import NumberField from "../payroll/NumberField";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { exactWon, roughWon } from "../viz/format";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, HowToApply, ResultCard, ScenarioBlock, useSaved } from "../welfare/common";

const TOOL_ID = "card-income-deduction-calculator";

export default function CardDeduction() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [input, setInput, reset] = useSaved<CardInput>("nts-card-deduction", CARD_EXAMPLE);
  const easy = mode === "easy";
  const money = easy ? roughWon : exactWon;
  const edit = (p: Partial<CardInput>) => setInput({ ...input, ...p });
  const e = cardEffect(input);
  const plain = cardPlain(input, e);
  const assumptions = useMemo(() => CARD_ASSUMPTIONS(input), [input.salary, input.debit, input.culture, input.market, input.transit]);
  const le70 = input.salary <= CARD.salaryCut;

  const memo = () =>
    [
      "[신용카드 등 소득공제 추정] 2026년 귀속",
      `총급여 ${exactWon(input.salary)}, 문턱(25%) ${exactWon(e.card.threshold)}, 쓴 돈 합계 ${exactWon(e.spent)}`,
      `신용 ${exactWon(input.credit)} · 체크·현금 ${exactWon(input.debit)} · 문화체육 ${exactWon(input.culture)} · 전통시장 ${exactWon(input.market)} · 대중교통 ${exactWon(input.transit)}`,
      `공제 가능액 ${exactWon(e.card.gross)}, 기본한도 ${exactWon(e.card.limit)}, 추가 ${exactWon(e.card.extra)} → 공제 ${exactWon(e.card.deduction)}`,
      `줄어드는 세금(지방세 포함, 다른 공제 없다고 본 추정) ${exactWon(e.saved)}`,
      "근거: 조세특례제한법 제126조의2.",
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <MoneyField label={easy ? "1년 연봉(비과세 빼고)" : "총급여"} value={input.salary} onChange={(v) => edit({ salary: v })} />
          <NumberField label={easy ? "나 포함 부양가족 수" : "기본공제 인원(본인 포함)"} value={input.persons} onChange={(v) => { const p = Math.max(1, Math.round(v)); edit({ persons: p, children: Math.min(input.children, p - 1) }); }} suffix="명" min={1} />
          <NumberField label={easy ? "그중 20세 이하 자녀" : "기본공제 자녀 수(한도 상향)"} value={input.children} onChange={(v) => edit({ children: Math.max(0, Math.min(input.persons - 1, Math.round(v))) })} suffix="명" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <MoneyField label="신용카드" value={input.credit} onChange={(v) => edit({ credit: v })} hint="15%" />
          <MoneyField label="체크카드·현금영수증" value={input.debit} onChange={(v) => edit({ debit: v })} hint="30%" />
          <MoneyField label="전통시장" value={input.market} onChange={(v) => edit({ market: v })} hint="40%" />
          <MoneyField label="대중교통" value={input.transit} onChange={(v) => edit({ transit: v })} hint="40%" />
          <MoneyField label="도서·공연·박물관·영화·체육시설" value={input.culture} onChange={(v) => edit({ culture: v })} hint={le70 ? "30%(총급여 7천만 원 이하)" : "총급여 7천만 원 초과는 결제수단 공제율"} />
        </div>
        {easy && <p className="text-xs text-muted-foreground">간소화 자료나 카드사 앱의 &lsquo;소득공제 사용액&rsquo;을 넣으면 정확해요. 12월에는 지금까지 쓴 돈에 남은 달 예상액을 더해요.</p>}
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4">
        <ResultCard
          headline={plain.headline}
          reasons={plain.reasons}
          easy={easy}
          stats={[
            { label: "공제 문턱(총급여 25%)", value: money(e.card.threshold) },
            { label: "소득공제액", value: money(e.card.deduction) },
            { label: "줄어드는 세금(지방세 포함)", value: money(e.saved) },
          ]}
        />
        {!easy && (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
            <dt className="text-muted-foreground">한도 전 공제 가능액</dt><dd className="tabular-nums">{exactWon(e.card.gross)}</dd>
            <dt className="text-muted-foreground">기본한도</dt><dd className="tabular-nums">{exactWon(e.card.limit)}</dd>
            <dt className="text-muted-foreground">추가한도 인정</dt><dd className="tabular-nums">{exactWon(e.card.extra)}</dd>
            <dt className="text-muted-foreground">문턱까지 남은 사용액</dt><dd className="tabular-nums">{exactWon(e.toThreshold)}</dd>
          </dl>
        )}
        <ScenarioBlock
          toolId={TOOL_ID}
          mode={mode}
          input={input}
          onSlide={setInput}
          assumptions={assumptions}
          evaluate={cardSaved}
          sliders={["credit", "debit"]}
          sweeps={["credit", "debit", "salary"]}
          yLabel="줄어드는 세금"
          formatY={roughWon}
          noTornado
          caption={(key) => (key === "salary" ? "연봉이 오르면 문턱(25%)도 같이 올라가요. 7천만 원을 넘으면 기본한도가 줄어요." : "25%를 넘는 지점부터 오르다가 한도에 닿으면 평평해져요.")}
        />
        {easy ? (
          <HowToApply
            title="12월에 해 볼 수 있는 것"
            items={[
              e.toThreshold > 0 ? `문턱까지 ${roughWon(e.toThreshold)} 남았어요. 공제를 받으려고 더 쓰기보다, 어차피 쓸 돈을 체크카드·현금영수증으로 내요.` : "문턱을 넘었으니 남은 달은 체크카드·현금영수증·전통시장·대중교통 비율을 높이면 공제가 더 커져요.",
              "맞벌이라면 소득이 낮은 쪽으로 카드를 몰면 문턱을 빨리 넘을 수 있어요. 다만 세율이 높은 쪽이 공제 효과는 커요.",
              "공제 대상이 아닌 지출도 있어요: 보험료, 세금·공과금, 상품권, 해외 사용, 자동차 구입(중고차는 10%) 등.",
            ]}
            note="이 결과는 다른 공제가 없다고 본 추정이에요. 정확한 금액은 연말정산 계산기에서 다른 공제와 함께 확인해요."
          />
        ) : (
          <div className="flex flex-wrap gap-2">
            <CopyMemo text={memo} />
            <button type="button" onClick={reset} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
              예시로 되돌리기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
