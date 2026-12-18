// 기초연금 계산기 (2026-12-17). 계산: lib/kr-basic-pension.ts
import {
  BASE_2026,
  BP_AMOUNT_URL,
  BP_AS_OF,
  BP_BRIEF_URL,
  BP_INCOME_URL,
  BP_LAW_URL,
  CITY_NAME,
  basicPension,
  recognizedIncome,
  type City,
  type NpsKind,
} from "../../../lib/kr-basic-pension";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, HowToApply, ResultCard, YES_NO, useSaved } from "./common";

const TOOL_ID = "basic-pension-calculator";
type YN = "yes" | "no";
type State = {
  age: number;
  married: YN;
  both: YN;
  nps: NpsKind;
  npsMonthly: number;
  aBenefit: number;
  low: YN;
  occ: YN;
  city: City;
  wage: number;
  wageSp: number;
  other: number;
  asset: number;
  fin: number;
  debt: number;
};
const EXAMPLE: State = { age: 70, married: "no", both: "no", nps: "oldAge", npsMonthly: 500_000, aBenefit: 0, low: "no", occ: "no", city: "metro", wage: 0, wageSp: 0, other: 0, asset: 200_000_000, fin: 30_000_000, debt: 0 };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const NPS = [
  { value: "none", label: "안 받아요" },
  { value: "oldAge", label: "노령연금" },
  { value: "survivorOrDisability", label: "유족·장애연금만" },
] as const;
const CITIES = (Object.keys(CITY_NAME) as City[]).map((value) => ({ value, label: CITY_NAME[value] }));

export default function BasicPension() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [s, setS, reset] = useSaved<State>("basic-pension", EXAMPLE);
  const easy = mode === "easy";
  const married = s.married === "yes";
  const npsIncome = s.nps === "none" ? 0 : s.npsMonthly;
  const income = {
    wageSelf: s.wage,
    wageSpouse: married && !easy ? s.wageSp : 0,
    otherIncome: s.other + npsIncome,
    generalAsset: s.asset,
    financialAsset: s.fin,
    debt: easy ? 0 : s.debt,
    city: s.city,
  };
  const r = basicPension({
    ...income,
    age: s.age,
    married,
    spouseAlsoGets: married && s.both === "yes",
    nps: s.nps,
    npsMonthly: npsIncome,
    aBenefit: easy ? 0 : s.aBenefit,
    livelihoodOrDisability: s.low === "yes",
    occupational: s.occ === "yes",
  });
  const ri = recognizedIncome(income);
  const headline = r.eligible ? `한 달 ${won(r.amount)}을 받을 수 있어요(2026년 기준).` : `기초연금 대상이 아니에요. ${r.notes[0] ?? ""}`;

  const memo = () =>
    [
      "[기초연금 2026 어림]",
      `만 ${s.age}세, ${married ? "부부" : "단독"}, 국민연금 ${won(npsIncome)}`,
      `소득인정액 ${won(r.recognized)} / 선정기준액 ${won(r.threshold)}`,
      r.eligible ? `받는 돈 ${won(r.amount)} (감액 전 ${won(r.beforeCut)}, 부부감액 ${won(r.coupleCut)}, 소득역전 감액 ${won(r.overCut)})` : "대상 아님",
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-3">
        <NumberField label="만 나이" value={s.age} onChange={(v) => setS({ ...s, age: v })} suffix="세" quick={[65, 70, 75, 80]} />
        <ChoiceChips legend="배우자가 있어요?" value={s.married} options={YES_NO} onChange={(v) => setS({ ...s, married: v })} />
        {married && <ChoiceChips legend="배우자도 기초연금을 받아요(받을 예정)?" value={s.both} options={YES_NO} onChange={(v) => setS({ ...s, both: v })} />}
        <ChoiceChips legend="국민연금" value={s.nps} options={NPS} onChange={(v) => setS({ ...s, nps: v })} />
        {s.nps !== "none" && <MoneyField label="국민연금 월 급여액(부양가족연금 제외)" value={s.npsMonthly} onChange={(v) => setS({ ...s, npsMonthly: v })} hint="예: 50만" />}
        <ChoiceChips legend="사는 곳" value={s.city} options={CITIES} onChange={(v) => setS({ ...s, city: v })} />
        <MoneyField label="집·땅·전월세 보증금 등 일반재산(부부 합계, 공시가격)" value={s.asset} onChange={(v) => setS({ ...s, asset: v })} hint="예: 2억" />
        <MoneyField label="예금·적금·주식 등 금융재산(부부 합계)" value={s.fin} onChange={(v) => setS({ ...s, fin: v })} hint="2천만 원까지는 빼요" />
        <MoneyField label="본인 월 근로소득(세전)" value={s.wage} onChange={(v) => setS({ ...s, wage: v })} hint="없으면 0" />
        <MoneyField label="그 밖 월소득(사업·임대·이자·개인연금 등, 국민연금 빼고)" value={s.other} onChange={(v) => setS({ ...s, other: v })} hint="없으면 0" />
        {!easy && (
          <>
            {married && <MoneyField label="배우자 월 근로소득(세전)" value={s.wageSp} onChange={(v) => setS({ ...s, wageSp: v })} hint="없으면 0" />}
            <MoneyField label="빚(부채)" value={s.debt} onChange={(v) => setS({ ...s, debt: v })} hint="없으면 0" />
            {s.nps === "oldAge" && <MoneyField label="국민연금 A급여(소득재분배급여) 월액" value={s.aBenefit} onChange={(v) => setS({ ...s, aBenefit: v })} hint="국민연금공단 1355에서 확인, 모르면 0" />}
            <ChoiceChips legend="기초생활수급자이거나 장애인연금을 받아요?" value={s.low} options={YES_NO} onChange={(v) => setS({ ...s, low: v })} />
            <ChoiceChips legend="공무원·사학·군인·별정우체국연금 수급권자(또는 배우자)예요?" value={s.occ} options={YES_NO} onChange={(v) => setS({ ...s, occ: v })} />
          </>
        )}
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={[
            `소득인정액 ${won(r.recognized)}(소득 ${won(ri.income)} + 재산 환산 ${won(ri.asset)})이 선정기준액 ${won(r.threshold)} 이하여야 해요. 국민연금도 소득에 들어가요.`,
            r.eligible ? `금액: ${r.rule}. 최고 ${won(BASE_2026)}이에요.` : "자녀 소득은 따지지 않아요. 본인과 배우자 기준이에요.",
            r.coupleCut > 0 ? `부부가 모두 받아서 각각 20%(${won(r.coupleCut)})가 줄어요.` : "부부가 모두 받으면 각각 20%가 줄어요.",
            ...(r.eligible ? r.notes : []),
          ]}
          easy={easy}
          stats={[
            { label: "한 달 받는 돈", value: won(r.amount) },
            { label: "소득인정액", value: won(r.recognized) },
            { label: "선정기준액", value: won(r.threshold) },
          ]}
        />
        <CompareBars
          title="소득인정액과 선정기준액"
          items={[
            { label: "내 소득인정액", value: r.recognized, current: true },
            { label: "선정기준액", value: r.threshold },
          ]}
          format={won}
        />
        {easy && (
          <HowToApply
            items={[
              "생일이 속한 달의 한 달 전부터 신청할 수 있어요.",
              "읍·면·동 행정복지센터, 국민연금공단 지사, 복지로(온라인)에서 신청해요.",
              "방문이 어려우면 국민연금공단 '찾아가는 서비스'를 이용해요(☎1355).",
              "예전에 떨어졌어도 소득·재산이 바뀌었으면 다시 신청할 수 있어요.",
            ]}
            note="문의: 보건복지상담센터 129, 국민연금공단 1355"
          />
        )}
        <div className="flex flex-wrap gap-2">
          <CopyMemo text={memo} />
          <button type="button" onClick={reset} className="min-h-11 rounded-md border border-border px-3 text-sm text-muted-foreground hover:bg-muted">
            예시로 되돌리기
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          기준:{" "}
          <a className="underline" href={BP_INCOME_URL} target="_blank" rel="noopener">
            기초연금 「소득인정액 산정방식」
          </a>
          ,{" "}
          <a className="underline" href={BP_AMOUNT_URL} target="_blank" rel="noopener">
            「기초연금액 산정」
          </a>
          ,{" "}
          <a className="underline" href={BP_LAW_URL} target="_blank" rel="noopener">
            기초연금법 제5~8조
          </a>
          ,{" "}
          <a className="underline" href={BP_BRIEF_URL} target="_blank" rel="noopener">
            정책브리핑(2026 선정기준액)
          </a>
          (확인 {BP_AS_OF}). 고급자동차·회원권·무료임차소득·증여재산은 빠졌어요. 정확한 판정은 기초연금 누리집 「소득인정액 모의계산」으로 확인하세요.
        </p>
      </div>
    </div>
  );
}
