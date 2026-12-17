// 병 봉급·장병내일준비적금 계산기 (2026-12-17). 계산: lib/soldier-savings.ts
import {
  BRANCH_NAME,
  PAY_TABLE_URL,
  SAVINGS_MAX_PER_PERSON,
  SAVINGS_RULE_URL,
  SOLDIER_AS_OF,
  banksNeeded,
  soldierSavings,
  type Branch,
} from "../../../lib/soldier-savings";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import MoneyField from "../viz/MoneyField";
import { roughWon } from "../viz/format";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";
import { CopyMemo, ResultCard, useSaved } from "../welfare/common";

const TOOL_ID = "soldier-savings-calculator";
type State = { branch: Branch; deposit: number; rate: number };
const EXAMPLE: State = { branch: "army", deposit: SAVINGS_MAX_PER_PERSON, rate: 5 };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const BRANCHES = (Object.keys(BRANCH_NAME) as Branch[]).map((value) => ({ value, label: BRANCH_NAME[value] }));

export default function SoldierSavings() {
  const [mode, setMode] = useAdvisoryMode(TOOL_ID);
  const [s, setS, reset] = useSaved<State>("soldier-savings", EXAMPLE);
  const easy = mode === "easy";
  const r = soldierSavings({ branch: s.branch, monthlyDeposit: s.deposit, bankRatePct: s.rate });
  const banks = banksNeeded(r.deposit);
  const headline =
    r.deposit > 0
      ? `${BRANCH_NAME[s.branch]} ${r.months}개월 동안 봉급은 모두 ${won(r.totalPay)}, 전역할 때 적금으로 약 ${won(r.atDischarge)}을 받아요.`
      : `${BRANCH_NAME[s.branch]} ${r.months}개월 동안 봉급은 모두 ${won(r.totalPay)}이에요. 적금에 넣을 돈을 정해 보세요.`;

  const memo = () =>
    [
      `[병 봉급·장병내일준비적금 ${BRANCH_NAME[s.branch]} ${r.months}개월]`,
      ...r.ranks.filter((x) => x.months > 0).map((x) => `- ${x.rank} ${x.months}개월 × ${won(x.pay)} = ${won(x.subtotal)}`),
      `봉급 합계 ${won(r.totalPay)}`,
      `적금 월 ${won(r.deposit)} × ${r.savingsMonths}개월 = 원금 ${won(r.principal)}, 이자 약 ${won(r.interest)}(연 ${s.rate}% 가정), 매칭지원금 ${won(r.matching)}`,
      `전역할 때 약 ${won(r.atDischarge)}`,
      `https://tools.oiyo.net/ko/${TOOL_ID}/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeToggle mode={mode} onChange={setMode} />
      <section aria-label="입력" className="space-y-3">
        <ChoiceChips legend="어디로 가요?" value={s.branch} options={BRANCHES} onChange={(v) => setS({ ...s, branch: v })} />
        <MoneyField
          label={easy ? "매달 적금에 넣을 돈" : "월 납입액(개인별 합계)"}
          value={s.deposit}
          onChange={(v) => setS({ ...s, deposit: v })}
          hint="최대 55만, 1만 원 단위"
        />
        {!easy && <NumberField label="은행 기본금리(연)" value={s.rate} onChange={(v) => setS({ ...s, rate: v })} suffix="%" step={0.1} quick={[4, 5, 6]} />}
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <ResultCard
          headline={headline}
          reasons={[
            `봉급은 이병 75만, 일병 90만, 상병 120만, 병장 150만 원이에요(2026년 군인 봉급표).`,
            ...(r.deposit > 0
              ? [
                  `매칭지원금은 넣은 원금의 100%라서 ${won(r.matching)}이에요. 전역(만기 해지) 뒤에 들어와요.`,
                  banks > 1 ? `은행 한 곳에 월 30만 원까지라서 ${banks}개 은행에 나눠 들어야 해요.` : "은행 한 곳으로 넣을 수 있어요.",
                ]
              : []),
            ...r.capped,
          ]}
          easy={easy}
          stats={[
            { label: "봉급 합계", value: easy ? roughWon(r.totalPay) : won(r.totalPay) },
            { label: "적금 원금", value: easy ? roughWon(r.principal) : won(r.principal) },
            { label: "전역할 때", value: easy ? roughWon(r.atDischarge) : won(r.atDischarge) },
          ]}
        />
        {r.deposit > 0 && (
          <CompareBars
            title="전역할 때 받는 돈은 어디서 오나"
            items={[
              { label: "내가 넣은 원금", value: r.principal },
              { label: "나라 매칭지원금", value: r.matching },
              { label: `은행 이자(연 ${s.rate}% 가정)`, value: r.interest },
            ]}
            format={won}
          />
        )}
        {!easy && (
          <table className="w-full text-sm">
            <caption className="text-left text-xs text-muted-foreground">계급별 봉급(진급 누락이 없을 때)</caption>
            <tbody>
              {r.ranks.map((x) => (
                <tr key={x.rank} className="border-t border-border">
                  <th scope="row" className="py-1 pr-2 text-left font-normal">{x.rank}</th>
                  <td className="py-1 text-right tabular-nums">{x.months}개월</td>
                  <td className="py-1 text-right tabular-nums">{won(x.pay)}</td>
                  <td className="py-1 text-right tabular-nums">{won(x.subtotal)}</td>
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
          봉급:{" "}
          <a className="underline" href={PAY_TABLE_URL} target="_blank" rel="noopener">
            공무원보수규정 [별표 13] 비고 6
          </a>
          . 적금 한도·매칭:{" "}
          <a className="underline" href={SAVINGS_RULE_URL} target="_blank" rel="noopener">
            병무청 「장병내일준비적금 납입한도 상향」
          </a>
          (확인 {SOLDIER_AS_OF}). 첫 달·마지막 달은 날짜만큼 나눠 받고, 은행 이자율은 은행마다 달라요. 2027년 봉급표가 바뀌면 다시 맞춰요.
        </p>
      </div>
    </div>
  );
}
