// 에너지바우처 자격·금액 확인 (2026-12-17). 계산: lib/kr-energy-voucher.ts
import { useEffect, useState } from "react";
import {
  BENEFIT_NAME,
  TRAIT_NAME,
  VOUCHER_APPLY_END,
  VOUCHER_AS_OF,
  VOUCHER_SOURCE_URL,
  VOUCHER_TOTAL,
  VOUCHER_USE_END,
  checkVoucher,
  type Benefit,
  type Trait,
} from "../../../lib/kr-energy-voucher";
import { kstIsoDate } from "../../../lib/local-date";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, ResultCard, useSaved } from "./common";

const TOOL_ID = "energy-voucher-checker";
type State = { benefit: Benefit; traits: Trait[]; size: number; otherAid: "no" | "yes"; used: number };
const EXAMPLE: State = { benefit: "livelihood", traits: ["elderly"], size: 2, otherAid: "no", used: 0 };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const BENEFITS = (Object.keys(BENEFIT_NAME) as Benefit[]).map((value) => ({ value, label: BENEFIT_NAME[value] }));
const TRAITS = Object.keys(TRAIT_NAME) as Trait[];

export default function EnergyVoucher() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [s, setS, reset] = useSaved<State>("energy-voucher", EXAMPLE);
  const [today, setToday] = useState(VOUCHER_AS_OF);
  useEffect(() => setToday(kstIsoDate()), []);
  const easy = mode === "easy";
  const r = checkVoucher({ benefit: s.benefit, traits: s.traits, householdSize: s.size, otherWinterAid: s.otherAid === "yes", used: s.used, today });
  const toggle = (t: Trait) => setS({ ...s, traits: s.traits.includes(t) ? s.traits.filter((x) => x !== t) : [...s.traits, t] });

  const headline = r.eligible
    ? `받을 수 있어요. ${r.sizeKey === 4 ? "4인 이상" : `${r.sizeKey}인`} 세대 2026년도 바우처는 ${won(r.amount)}이에요.`
    : "지금 입력으로는 대상이 아니에요.";
  const reasons = r.eligible
    ? [
        r.applyDaysLeft > 0 ? `새로 신청하려면 ${VOUCHER_APPLY_END}까지(오늘부터 ${r.applyDaysLeft}일) 행정복지센터나 복지로에서 해요.` : `올해 신규 신청은 ${VOUCHER_APPLY_END}에 끝났어요.`,
        s.otherAid === "yes"
          ? "연탄쿠폰·연탄전환 바우처·긴급복지 연료비를 받으면 괄호 금액만, 하절기에만 써요."
          : `${VOUCHER_USE_END}까지 쓸 수 있어요. 남은 ${won(r.remaining)}을 ${r.monthsLeft}달로 나누면 한 달 약 ${won(r.perMonthLeft)}이에요.`,
        "지난해 받은 세대는 자격이 그대로면 자동으로 등록돼요.",
      ]
    : r.why;

  const memo = () =>
    [
      "[에너지바우처 확인]",
      `${BENEFIT_NAME[s.benefit]} / 세대원 ${s.size}명 / ${s.traits.map((t) => TRAIT_NAME[t]).join(", ") || "특성 없음"}`,
      r.eligible ? `2026년도 ${won(r.amount)}, 남은 ${won(r.remaining)} (사용 ${VOUCHER_USE_END}까지)` : "대상 아님",
      "문의: 에너지바우처 통합 상담센터 1600-3190",
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-3">
        <ChoiceChips legend={easy ? "기초생활수급자 급여를 받나요?" : "기초생활보장 급여"} value={s.benefit} options={BENEFITS} onChange={(v) => setS({ ...s, benefit: v })} />
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">우리 세대에 해당하는 사람(여럿 골라도 돼요)</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {TRAITS.map((t) => (
              <label key={t} className="flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm">
                <input type="checkbox" checked={s.traits.includes(t)} onChange={() => toggle(t)} className="size-5" />
                {TRAIT_NAME[t]}
              </label>
            ))}
          </div>
        </fieldset>
        <NumberField label="주민등록 등본상 세대원 수" value={s.size} onChange={(v) => setS({ ...s, size: v })} suffix="명" min={1} quick={[1, 2, 3, 4]} />
        {!easy && (
          <ChoiceChips
            legend="연탄쿠폰·연탄전환 바우처·긴급복지 동절기 연료비를 받나요?"
            value={s.otherAid}
            options={[
              { value: "no", label: "아니요" },
              { value: "yes", label: "네" },
            ]}
            onChange={(v) => setS({ ...s, otherAid: v })}
          />
        )}
        <MoneyField label="지금까지 쓴 금액(모르면 0)" value={s.used} onChange={(v) => setS({ ...s, used: v })} hint="예: 10만" />
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={reasons}
          easy={easy}
          stats={[
            { label: "2026년도 바우처", value: won(r.amount) },
            { label: "남은 금액", value: won(r.remaining) },
            { label: "신청 마감까지", value: `${r.applyDaysLeft}일` },
          ]}
        />
        <CompareBars
          title="세대원 수별 2026년도 바우처"
          items={([1, 2, 3, 4] as const).map((n) => ({ label: n === 4 ? "4인 이상" : `${n}인`, value: VOUCHER_TOTAL[n].total, current: r.eligible && r.sizeKey === n }))}
          format={won}
        />
        <div className="flex flex-wrap gap-2">
          <CopyMemo text={memo} />
          <button type="button" onClick={reset} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
            예시로 되돌리기
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          기준·금액:{" "}
          <a className="underline" href={VOUCHER_SOURCE_URL} target="_blank" rel="noopener">
            에너지바우처 누리집 「에너지바우처란?」
          </a>
          (한국에너지공단, 확인 {VOUCHER_AS_OF}). 대상 여부는 행정복지센터가 정해요. 남은 금액은 누리집 잔액조회에서 확인하세요.
        </p>
      </div>
    </div>
  );
}
