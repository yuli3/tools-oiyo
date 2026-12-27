// 월급 실수령액 한국어판 (2026-11-16 쉬운 설명·가정 변화 적용). 다른 언어는 SalaryCalculator 그대로.
import { SALARY_ASSUMPTIONS, salaryBreakdown, salaryBridge, salaryNet, salaryPlain, type SalaryInput } from "../../lib/kr-tax-scenarios";
import NumberField from "./payroll/NumberField";
import ResultSteps from "./payroll/ResultSteps";
import BridgeChart from "./viz/BridgeChart";
import MoneyField from "./viz/MoneyField";
import ScenarioTool from "./viz/ScenarioTool";
import { exactWon } from "./viz/format";
import { useKrPayMonth } from "./viz/useKrPayMonth";

const KEYS = ["monthly", "dependents", "nonTaxable"] as const;
type Key = (typeof KEYS)[number];
const EXAMPLE: SalaryInput = { monthly: 3_000_000, dependents: 1, nonTaxable: 200_000 };

export default function KrSalaryScenario() {
  // 2026-12-27: 기기 날짜의 이번 달로 국민연금 요율을 골라요(2027-01부터 근로자 5%).
  const payMonth = useKrPayMonth();
  const at = (i: SalaryInput): SalaryInput => ({ ...i, payMonth });
  return (
    <ScenarioTool<SalaryInput, Key>
      toolId="salary-calculator"
      example={EXAMPLE}
      assumptions={SALARY_ASSUMPTIONS}
      keys={KEYS}
      evaluate={(i) => salaryNet(at(i))}
      resultName="월 실수령액"
      questions={({ input, edit }) => [
        {
          title: "한 달 월급은 세금 떼기 전 얼마인가요?",
          keys: ["monthly"],
          body: (
            <>
              <MoneyField label="월급(세전)" value={input.monthly} onChange={(v) => edit({ monthly: v }, ["monthly"])} quick={[100_000, 500_000, 1_000_000]} />
              <p className="mt-2 text-xs text-muted-foreground">연봉만 알면 12로 나눠 넣어 주세요(연봉 {Math.round((input.monthly * 12) / 10_000).toLocaleString("ko-KR")}만 원).</p>
            </>
          ),
        },
        {
          title: "나를 포함해 부양가족은 몇 명인가요?",
          keys: ["dependents"],
          body: <NumberField label="나 + 소득이 거의 없는 배우자·자녀·부모님" value={input.dependents} onChange={(v) => edit({ dependents: v }, ["dependents"])} suffix="명" step={1} min={1} />,
        },
        {
          title: "식대처럼 세금이 안 붙는 수당이 있나요?",
          keys: ["nonTaxable"],
          body: (
            <>
              <MoneyField label="한 달 비과세 수당" value={input.nonTaxable} onChange={(v) => edit({ nonTaxable: v }, ["nonTaxable"])} />
              <p className="mt-2 text-xs text-muted-foreground">식대는 한 달 20만 원까지, 자가운전보조금도 20만 원까지 세금이 없어요. 급여명세서의 비과세 칸을 보세요.</p>
            </>
          ),
        },
      ]}
      expert={({ input, edit }) => (
        <div className="grid gap-3 sm:grid-cols-3">
          <MoneyField label="월 총급여" value={input.monthly} onChange={(v) => edit({ monthly: v }, ["monthly"])} />
          <NumberField label="기본공제 인원(본인 포함)" value={input.dependents} onChange={(v) => edit({ dependents: v }, ["dependents"])} suffix="명" step={1} min={1} />
          <MoneyField label="월 비과세 급여" value={input.nonTaxable} onChange={(v) => edit({ nonTaxable: v }, ["nonTaxable"])} />
        </div>
      )}
      summary={(i, top) => salaryPlain(at(i), top)}
      metrics={(i, s) => {
        const r = salaryBreakdown(at(i));
        return [
          { label: "한 달 실수령액", value: s.money(r.net), tone: "primary" },
          { label: "1년이면", value: s.money(r.net * 12) },
          { label: "떼는 비율", value: `${r.effectiveRate}%` },
        ];
      }}
      sliders={["monthly", "dependents", "nonTaxable"]}
      sweeps={["monthly", "nonTaxable", "dependents"]}
      sweepCaption={(a) => (a.key === "monthly" ? "국민연금은 월 659만 원 위로는 더 늘지 않아서, 월급이 아주 높으면 곡선이 조금 가팔라져요." : undefined)}
      charts={(i, s) => <BridgeChart title="월급에서 떼는 돈" steps={salaryBridge(at(i))} format={s.money} />}
      ask={[
        "소득세는 국세청 간이세액표 100% 칸이에요. 회사가 80%나 120%를 골랐다면 매달 떼는 세금이 달라지고, 차이는 연말정산 때 돌려받거나 더 내요.",
        "8~20세 자녀가 있으면 간이세액표에서 자녀 1명 20,830원, 2명 45,830원(셋째부터 1명당 33,330원 더)을 빼요.",
      ]}
      expertFooter={(i) => {
        const r = salaryBreakdown(at(i));
        const w = r.withholding;
        const row = w.bracket
          ? `월급여 ${exactWon(w.bracket.from * 1000)} 이상 ${exactWon(w.bracket.to * 1000)} 미만 줄`
          : w.belowTable ? "77만 원 미만(세금 없음)" : "1천만 원 초과 계산식";
        return (
          <ResultSteps
            steps={[
              `과세 급여 ${exactWon(r.taxablePay)}(비과세 ${exactWon(i.nonTaxable)} 제외)`,
              `국민연금 ${exactWon(r.pension)}, 건강보험 ${exactWon(r.health)}, 장기요양 ${exactWon(r.ltc)}, 고용보험 ${exactWon(r.employment)}`,
              `간이세액표 ${row}, 공제대상가족 ${w.family}명 칸 → 소득세 ${exactWon(r.incomeTax)}`,
              `지방소득세(소득세의 10%) ${exactWon(r.localTax)}`,
              "근거: 소득세법 시행령 별표2 근로소득 간이세액표(2026-02-27 개정), 100% 기준이에요. 8~20세 자녀 차감은 넣지 않았어요.",
              ...(payMonth >= "2027-01" ? ["2027년 1월부터 국민연금 근로자 몫 5%로 셌어요(국민연금법 부칙 법률 제20903호 제4조). 장기요양·고용보험과 간이세액표는 2027년 원문이 나오면 바꿔요."] : []),
            ]}
            next={[
              { href: "/ko/year-end-settlement-calculator/", label: "연말정산 계산기" },
              { href: "/ko/severance-calculator/", label: "퇴직금 계산기" },
            ]}
          />
        );
      }}
    />
  );
}
