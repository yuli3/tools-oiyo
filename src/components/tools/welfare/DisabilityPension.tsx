// 장애인연금 계산기 (2026-12-17). 계산: lib/kr-disability-pension.ts
import {
  BASE_2026,
  CITY_NAME,
  DISABILITY_ALLOWANCE,
  DP_AS_OF,
  DP_BOKJIRO_URL,
  DP_URL,
  EXTRA_2026,
  STATUS_NAME,
  disabilityPension,
  recognizedIncome,
  type City,
  type Status,
} from "../../../lib/kr-disability-pension";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, HowToApply, ResultCard, YES_NO, useSaved } from "./common";

const TOOL_ID = "disability-pension-calculator";
type YN = "yes" | "no";
type State = { age: number; married: YN; both: YN; status: Status; city: City; wage: number; wageSp: number; other: number; asset: number; fin: number; debt: number };
const EXAMPLE: State = { age: 40, married: "no", both: "no", status: "livelihood", city: "metro", wage: 0, wageSp: 0, other: 0, asset: 0, fin: 0, debt: 0 };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const STATUSES = (Object.keys(STATUS_NAME) as Status[]).map((value) => ({ value, label: STATUS_NAME[value] }));
const CITIES = (Object.keys(CITY_NAME) as City[]).map((value) => ({ value, label: CITY_NAME[value] }));

export default function DisabilityPension() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [s, setS, reset] = useSaved<State>("disability-pension", EXAMPLE, { sensitive: true });
  const easy = mode === "easy";
  const married = s.married === "yes";
  const income = {
    wageSelf: s.wage,
    wageSpouse: married && !easy ? s.wageSp : 0,
    otherIncome: s.other,
    generalAsset: s.asset,
    financialAsset: easy ? 0 : s.fin,
    debt: easy ? 0 : s.debt,
    city: s.city,
  };
  const r = disabilityPension({ ...income, age: s.age, married, spouseAlsoGets: married && s.both === "yes", status: s.status });
  const ri = recognizedIncome(income);
  const headline = r.eligible
    ? `한 달 ${won(r.total)}을 받을 수 있어요(기초급여 ${won(r.base)} + 부가급여 ${won(r.extra)}).`
    : `장애인연금 대상이 아니에요. ${r.notes[0] ?? ""}`;

  const memo = () =>
    [
      `[장애인연금 2026 어림]`,
      `만 ${s.age}세, ${married ? "배우자 있음" : "배우자 없음"}, ${STATUS_NAME[s.status]}`,
      `소득인정액 ${won(r.recognized)} / 선정기준액 ${won(r.threshold)}`,
      r.eligible ? `기초급여 ${won(r.base)} + 부가급여 ${won(r.extra)} = ${won(r.total)}` : "대상 아님",
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-3">
        <p className="text-sm text-muted-foreground">장애인연금법상 중증장애인(종전 1·2급, 3급 중복)이 받는 연금이에요.</p>
        <NumberField label="만 나이" value={s.age} onChange={(v) => setS({ ...s, age: v })} suffix="세" quick={[20, 40, 64, 66]} />
        <ChoiceChips legend="배우자가 있어요?" value={s.married} options={YES_NO} onChange={(v) => setS({ ...s, married: v })} />
        {married && <ChoiceChips legend="배우자도 장애인연금이나 기초연금을 받아요?" value={s.both} options={YES_NO} onChange={(v) => setS({ ...s, both: v })} />}
        <ChoiceChips legend="지금 받는 복지 급여" value={s.status} options={STATUSES} onChange={(v) => setS({ ...s, status: v })} />
        <ChoiceChips legend="사는 곳" value={s.city} options={CITIES} onChange={(v) => setS({ ...s, city: v })} />
        <MoneyField label="본인 월 근로소득(세전)" value={s.wage} onChange={(v) => setS({ ...s, wage: v })} hint="없으면 0" />
        <MoneyField label="그 밖 월소득(사업·임대·연금 등, 부부 합계)" value={s.other} onChange={(v) => setS({ ...s, other: v })} hint="없으면 0" />
        <MoneyField label="집·땅·전월세 보증금 등 일반재산(부부 합계)" value={s.asset} onChange={(v) => setS({ ...s, asset: v })} hint="예: 1억" />
        {!easy && (
          <>
            {married && <MoneyField label="배우자 월 근로소득(세전)" value={s.wageSp} onChange={(v) => setS({ ...s, wageSp: v })} hint="없으면 0" />}
            <MoneyField label="예금·적금·주식 등 금융재산(부부 합계)" value={s.fin} onChange={(v) => setS({ ...s, fin: v })} hint="2천만 원까지는 빼요" />
            <MoneyField label="빚(부채)" value={s.debt} onChange={(v) => setS({ ...s, debt: v })} hint="없으면 0" />
          </>
        )}
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={[
            `소득인정액 ${won(r.recognized)}(소득 ${won(ri.income)} + 재산 환산 ${won(ri.asset)})이 선정기준액 ${won(r.threshold)} 이하여야 해요.`,
            s.age < 65
              ? `기초급여는 감액 없으면 ${won(BASE_2026)}이고, 부부가 모두 받으면 각각 20% 줄어요.`
              : "65세부터 기초급여는 기초연금으로 바뀌어요(따로 신청). 부가급여는 계속 받아요.",
            `부가급여는 ${STATUS_NAME[s.status]} 기준 65세 미만 ${won(EXTRA_2026[s.status][0])}, 65세 이상 ${won(EXTRA_2026[s.status][1])}이에요.`,
            ...(r.eligible ? r.notes : []),
          ]}
          easy={easy}
          stats={[
            { label: "한 달 받는 돈", value: won(r.total) },
            { label: "기초급여", value: won(r.base) },
            { label: "부가급여", value: won(r.extra) },
            { label: "소득인정액", value: won(r.recognized) },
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
              "복지로 모의계산(장애인연금)으로 대상인지 먼저 확인해요.",
              "주소지 읍·면·동 행정복지센터에 문의해 신청해요.",
              "65세가 되는 달부터는 기초연금을 따로 신청해야 해요.",
              "중증장애인이 아니면 장애수당(월 6만 원)을 알아봐요.",
            ]}
            note="문의: 보건복지상담센터 129"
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
          <a className="underline" href={DP_URL} target="_blank" rel="noopener">
            보건복지부 「장애인연금 개요」
          </a>
          (2026년 금액, 확인 {DP_AS_OF}). 보장시설 수급자·급여특례는 빠졌어요. 장애수당은 월 {won(DISABILITY_ALLOWANCE.home)}(보장시설 {won(DISABILITY_ALLOWANCE.facility)}). 정확한 판정은{" "}
          <a className="underline" href={DP_BOKJIRO_URL} target="_blank" rel="noopener">
            복지로 장애인연금
          </a>{" "}
          모의계산으로 확인하세요.
        </p>
      </div>
    </div>
  );
}
