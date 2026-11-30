// 신용카드 등 소득공제 계산기(2026 귀속, 2026-11-30 연말정산 시즌). 화면: components/tools/nts/CardDeduction.tsx
// 새 세율·한도는 없어요. 공제액은 kr-year-end-2026의 cardDeduction, 줄어드는 세금은 settleYearEnd를
// 카드 공제가 있을 때와 없을 때 두 번 돌린 차이예요(4대보험은 연봉으로 어림, 다른 공제는 없다고 봐요).
import { CARD, cardDeduction, settleYearEnd, type CardDeductionResult } from "./kr-year-end-2026.ts";
import { computeMonthlyInsurance } from "./finance/salary-calculator.ts";
import { roughWon, type Assumption } from "./scenario.ts";

export interface CardInput {
  /** 총급여(비과세 빼고, 연) */
  salary: number;
  /** 기본공제 인원(본인 포함) */
  persons: number;
  /** 한도 상향에 쓰는 기본공제 자녀 수 */
  children: number;
  credit: number;
  /** 체크카드·현금영수증 */
  debit: number;
  /** 도서·공연·박물관·영화·체육시설 */
  culture: number;
  market: number;
  transit: number;
}

export const CARD_EXAMPLE: CardInput = { salary: 50_000_000, persons: 1, children: 0, credit: 15_000_000, debit: 6_000_000, culture: 600_000, market: 400_000, transit: 900_000 };

export interface CardEffect {
  card: CardDeductionResult;
  spent: number;
  /** 총급여 25%까지 남은 금액(넘었으면 0) */
  toThreshold: number;
  /** 기본한도까지 남은 공제액 */
  roomToLimit: number;
  /** 카드 공제로 줄어드는 세금(소득세 + 지방소득세) */
  saved: number;
  /** 같은 돈을 체크카드로 썼을 때 더 줄어드는 세금 */
  debitGain: number;
}

const spentOf = (i: CardInput) => i.credit + i.debit + i.culture + i.market + i.transit;

function taxWith(i: CardInput, card: boolean): number {
  const m = computeMonthlyInsurance(Math.max(0, i.salary) / 12);
  return settleYearEnd({
    salary: i.salary,
    persons: Math.max(1, Math.floor(i.persons)),
    nationalPension: m.pension * 12,
    healthEmployment: (m.health + m.ltc + m.employment) * 12,
    card: card ? { credit: i.credit, debit: i.debit, culture: i.culture, market: i.market, transit: i.transit } : {},
    cardChildren: i.children,
  }).totalTax;
}

export function cardEffect(i: CardInput): CardEffect {
  const card = cardDeduction(i.salary, { credit: i.credit, debit: i.debit, culture: i.culture, market: i.market, transit: i.transit }, i.children);
  const spent = spentOf(i);
  const saved = Math.max(0, taxWith(i, false) - taxWith(i, true));
  const allDebit = { ...i, credit: 0, debit: i.debit + i.credit };
  const debitGain = i.credit > 0 ? Math.max(0, taxWith(i, true) - taxWith(allDebit, true)) : 0;
  return {
    card,
    spent,
    toThreshold: Math.max(0, Math.ceil(card.threshold - spent)),
    roomToLimit: Math.max(0, card.limit - Math.min(card.gross, card.limit)),
    saved,
    debitGain,
  };
}

export const cardSaved = (i: CardInput) => cardEffect(i).saved;

const won = (key: keyof CardInput, label: string, plain: string, max: (i: CardInput) => number, kind: "fact" | "assumption" = "assumption", marks?: (i: CardInput) => { at: number; label: string }[]) =>
  (i: CardInput): Assumption<CardInput> => ({
    key, label, plain, unit: "won", kind,
    get: (x) => x[key],
    set: (x, v) => ({ ...x, [key]: Math.max(0, Math.round(v)) }),
    range: () => [0, max(i)],
    marks: marks?.(i),
  });

export const CARD_ASSUMPTIONS = (i: CardInput): Assumption<CardInput>[] => [
  won("credit", "신용카드 사용액", "신용카드로 쓴 돈", (x) => Math.max(40_000_000, x.salary * 0.8), "assumption", (x) => [{ at: Math.max(0, x.salary * CARD.thresholdRate - (x.debit + x.culture + x.market + x.transit)), label: "25% 넘는 지점" }])(i),
  won("debit", "체크카드·현금영수증", "체크카드·현금영수증으로 쓴 돈", (x) => Math.max(20_000_000, x.salary * 0.5))(i),
  won("salary", "총급여", "1년 연봉(비과세 빼고)", () => 150_000_000, "fact", () => [{ at: CARD.salaryCut, label: "7천만 원" }])(i),
];

export function cardPlain(i: CardInput, e: CardEffect = cardEffect(i)) {
  const reasons: string[] = [];
  if (e.card.deduction === 0) {
    const headline = e.spent === 0 ? "카드 사용액을 넣으면 공제를 계산해요." : `아직 총급여의 25%(${roughWon(e.card.threshold)})를 넘지 않아 카드 공제가 없어요.`;
    if (e.toThreshold > 0 && e.spent > 0) reasons.push(`${roughWon(e.toThreshold)}을 더 써야 공제가 시작돼요. 공제를 받으려고 더 쓰는 것보다 쓸 돈을 체크카드로 내는 편이 나아요.`);
    return { headline, reasons };
  }
  const headline = `카드 공제 ${roughWon(e.card.deduction)}으로 세금이 약 ${roughWon(e.saved)} 줄어요(추정).`;
  reasons.push(`총급여의 25%(${roughWon(e.card.threshold)})를 넘게 쓴 금액부터 공제해요. 문턱은 공제율이 낮은 신용카드 사용액부터 채운다고 봐요.`);
  if (e.roomToLimit === 0) reasons.push(`기본 한도 ${roughWon(e.card.limit)}을 다 채웠어요. 전통시장·대중교통${i.salary <= CARD.salaryCut ? "·문화체육" : ""} 공제분은 추가 한도까지 더 받아요.`);
  else reasons.push(`기본 한도 ${roughWon(e.card.limit)}까지 공제가 ${roughWon(e.roomToLimit)} 더 남았어요.`);
  if (e.debitGain > 0) reasons.push(`신용카드로 쓴 돈을 체크카드·현금영수증으로 냈다면 세금이 약 ${roughWon(e.debitGain)} 더 줄어요(신용 15%, 체크 30%).`);
  return { headline, reasons };
}
