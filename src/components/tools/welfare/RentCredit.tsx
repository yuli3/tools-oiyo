// 월세 세액공제 (2026-11-16). 계산: lib/kr-welfare-2026.ts.
import { useMemo } from "react";
import { WELFARE_AS_OF, RENT_CREDIT, monthlyRentCredit, type RentInput } from "../../../lib/kr-welfare-2026";
import { RENT_ASSUMPTIONS, rentTotal } from "../../../lib/kr-welfare-scenarios";
import { rentCreditActualWage } from "../../../lib/kr-rent-credit-actual-2026";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { exactWon, roughWon } from "../viz/format";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, HowToApply, ResultCard, ScenarioBlock, useSaved } from "./common";

const TOOL_ID = "monthly-rent-tax-credit-calculator";
const EXAMPLE: RentInput = { income: 42_000_000, incomeType: "wage", monthlyRent: 600_000, months: 12 };
const CHECKS = ["12월 31일 기준 집이 없는 세대주예요(세대주가 공제를 안 받으면 세대원도 돼요).", "전용 85㎡ 이하이거나 기준시가 4억 원 이하인 집이에요(오피스텔·고시원도 돼요).", "임대차계약서 주소로 전입신고를 했어요.", "계좌이체 내역 등 월세를 낸 증빙이 있어요."];

export default function RentCredit() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [input, setInput, reset] = useSaved<RentInput>("welfare-rent", EXAMPLE);
  const easy = mode === "easy";
  const money = easy ? roughWon : exactWon;
  const edit = (p: Partial<RentInput>) => setInput({ ...input, ...p });
  const r = monthlyRentCredit(input);
  // WHY 2026-12-25: 산출세액을 비워 두면 한도 없이 전액이 나와 저소득일수록 부풀려졌어요.
  // 월급이면 연말정산 엔진으로 실제 덜 내는 세금(낸 세금 한도·표준세액공제 13만 원 상실 반영)을 어림해 보여 줘요.
  const est = input.incomeType === "wage" && input.taxBeforeCredit === undefined && r.rate > 0 ? rentCreditActualWage(input.income, input.monthlyRent, input.months, input.year, input.youth === true) : null;
  const shown = est ? est.actual : r.total;
  const assumptions = useMemo(() => RENT_ASSUMPTIONS(input), [input.incomeType]);
  const k = input.incomeType === "wage" ? "wage" : "comp";
  const reasons: string[] = [];
  if (r.rate === 0) reasons.push(`${input.incomeType === "wage" ? "총급여" : "종합소득금액"}이 ${roughWon(RENT_CREDIT.low[k])}을 넘어 월세 세액공제를 받을 수 없어요. 대신 신용카드 등 소득공제는 받을 수 있어요.`);
  else reasons.push(`소득이 ${roughWon(r.rate === 0.17 ? RENT_CREDIT.high[k] : RENT_CREDIT.low[k])} 이하라 낸 월세의 ${Math.round(r.rate * 100)}%를 세금에서 빼 줘요.`);
  const limitText = roughWon(r.limit);
  const y2027 = (input.year ?? 2026) >= 2027;
  if (r.overLimit) reasons.push(`1년에 낸 월세가 ${limitText}을 넘어서 ${limitText}까지만 계산했어요.`);
  if (y2027) reasons.push("2027년 1월 1일부터 낸 월세는 한도가 1,000만 원에서 1,400만 원으로 늘어요(조세특례제한법 제95조의2, 2026-12-22 공포). 2026년에 낸 월세(2027년 1월 연말정산)는 1,000만 원 그대로예요.");
  if (y2027 && input.youth && input.incomeType === "wage" && r.rate === 0.17 && input.income > RENT_CREDIT.high.wage) reasons.push("청년 근로자는 2027~2029년에 낸 월세를 총급여 8,000만 원 이하면 17%로 공제해요. 청년 나이 기준은 시행령으로 정해요.");
  if (est && est.actual < r.total) reasons.push(`계산식으로는 ${roughWon(r.total)}이지만, 이 연봉이면 1년 세금이 약 ${roughWon(est.taxBefore)}이라 그보다 많이 돌려받지 못하고 표준세액공제 13만 원도 빠져서 실제로는 약 ${roughWon(est.actual)}이 줄어요(1인 가구·4대보험만 넣은 어림${y2027 ? ", 2027년 세율·공제는 2026년 기준으로 셈" : ""}).`);
  else if (est) reasons.push("표준세액공제 13만 원 대신 받는 것까지 따졌어요(1인 가구·4대보험만 넣은 어림).");
  if (r.limitedByTax) reasons.push("낼 세금보다 공제가 커서 낼 세금만큼만 줄어요(남는 몫은 돌려주지 않아요).");
  reasons.push("지방소득세(소득세의 10%)도 같이 줄어서 그만큼 더 돌려받아요.");

  const memo = () =>
    [
      `[월세 세액공제 추정] 기준일 ${WELFARE_AS_OF}`,
      `${input.incomeType === "wage" ? "총급여" : "종합소득금액"} ${exactWon(input.income)}, 월세 ${exactWon(input.monthlyRent)} × ${input.months}개월 = ${exactWon(r.paid)}`,
      `공제 대상 ${exactWon(r.base)} × ${Math.round(r.rate * 100)}% = 소득세 ${exactWon(r.credit)} + 지방소득세 ${exactWon(r.local)} = ${exactWon(r.total)}`,
      ...(est ? [`낸 세금 한도·표준세액공제 반영 실제 이득(1인·4대보험 어림): ${exactWon(est.actual)}`] : []),
      y2027 ? "근거: 조세특례제한법 제95조의2(2027년 이후 지급분 한도 1,400만 원·17%/15%, 청년 17%; 법률 제22152호)." : "근거: 조세특례제한법 제95조의2(2024~2026년 지급분 한도 1,000만 원·17%/15%).",
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-4">
        <ChoiceChips<"2026" | "2027"> legend={easy ? "언제 낸 월세인가요?" : "지급 연도"} value={(input.year ?? 2026) >= 2027 ? "2027" : "2026"} options={[{ value: "2026", label: "2026년(1월 연말정산)" }, { value: "2027", label: "2027년부터(한도 1,400만)" }]} onChange={(v) => edit({ year: Number(v) })} />
        <ChoiceChips<RentInput["incomeType"]> legend={easy ? "어떻게 돈을 버나요?" : "소득 기준"} value={input.incomeType} options={[{ value: "wage", label: "회사에서 월급(총급여)" }, { value: "comprehensive", label: "사업·프리랜서(종합소득금액)" }]} onChange={(v) => edit({ incomeType: v })} />
        <div className="grid gap-3 sm:grid-cols-3">
          <MoneyField label={easy ? (input.incomeType === "wage" ? "1년 연봉(비과세 빼고)" : "1년 소득(경비 뺀 금액)") : input.incomeType === "wage" ? "총급여" : "종합소득금액"} value={input.income} onChange={(v) => edit({ income: v })} />
          <MoneyField label="한 달 월세(관리비 빼고)" value={input.monthlyRent} onChange={(v) => edit({ monthlyRent: v })} />
          <NumberField label="올해 월세를 낸 달" value={input.months} onChange={(v) => edit({ months: Math.min(12, Math.max(0, Math.round(v))) })} suffix="개월" />
        </div>
        {y2027 && input.incomeType === "wage" && (
          <label className="flex min-h-11 items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={input.youth === true} onChange={(e) => edit({ youth: e.target.checked })} />청년 근로자예요(2027~2029년 낸 월세는 총급여 8,000만 원 이하·종합소득금액 7,000만 원 이하면 17%, 나이 기준은 시행령으로 정해요)</label>
        )}
        {!easy && (
          <MoneyField label="다른 세액공제 뒤 남은 산출세액(모르면 비워 두세요)" value={input.taxBeforeCredit ?? 0} onChange={(v) => edit({ taxBeforeCredit: v > 0 ? v : undefined })} hint="비우면 월급 기준 연말정산으로 어림해요" />
        )}
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4">
        <ResultCard
          headline={shown > 0 ? `연말정산·종합소득세에서 약 ${roughWon(shown)}을 덜 내요(추정).` : r.rate > 0 ? "이 연봉이면 낼 세금이 거의 없어 월세 공제로 줄어드는 세금이 없어요." : "이 소득이면 월세 세액공제를 받을 수 없어요."}
          reasons={reasons}
          easy={easy}
          stats={[
            { label: "1년 낸 월세", value: money(r.paid) },
            { label: "공제율", value: `${Math.round(r.rate * 100)}%` },
            { label: est ? "실제 줄어드는 세금(지방세 포함)" : "줄어드는 세금(지방세 포함)", value: money(shown) },
          ]}
        />
        <ScenarioBlock
          toolId={TOOL_ID}
          mode={mode}
          input={input}
          onSlide={setInput}
          assumptions={assumptions}
          evaluate={rentTotal}
          sliders={["monthlyRent"]}
          sweeps={["monthlyRent", "income"]}
          yLabel="줄어드는 세금"
          formatY={roughWon}
          noTornado
          caption={(key) => (key === "income" ? "소득이 기준을 한 원이라도 넘으면 공제율이 계단처럼 떨어져요." : (y2027 ? "월세가 한 달 약 116만 원(연 1,400만 원)을 넘으면 더 늘지 않아요." : "월세가 한 달 약 83만 원(연 1,000만 원)을 넘으면 더 늘지 않아요."))}
        />
        {easy ? (
          <HowToApply
            title="받을 수 있는지 먼저 확인해요"
            items={[...CHECKS, "회사 연말정산 때 '월세액 세액공제 명세서'와 계약서·이체 내역을 내요. 놓쳤다면 5월 종합소득세 신고나 5년 안에 경정청구로 돌려받아요."]}
            note="집주인 동의는 필요 없어요. 이 결과는 추정이에요."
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
