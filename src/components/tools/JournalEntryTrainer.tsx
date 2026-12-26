'use client';

import { accountLabel } from '../../lib/account-names';
import React, { useReducer, useCallback } from 'react';
import type { Locale } from '../../lib/i18n';
import { pick } from '../../lib/pick-locale';

// ── Types ────────────────────────────────────────────────────────────────────

interface QuizScenario {
  id: number;
  descKo: string;
  descEn: string;
  amount: number;
  correctDebit: string;
  correctCredit: string;
  explanationKo: string;
  explanationEn: string;
}

// 2026-12-26: 문제 설명·해설의 일본어·중국어·프랑스어·스페인어 (id별).
const SCENARIO_I18N: Record<number, Record<'ja' | 'zh' | 'fr' | 'es', [string, string]>> = {
  1: { ja: ["現金で売上100万ウォンが発生", "現金の受け取り（資産の増加）→ 借方、売上の発生（収益）→ 貸方"], zh: ["现金销售100万韩元", "收到现金（资产增加）→ 借方；取得销售收入（收入）→ 贷方"], fr: ["Ventes au comptant de 1 000 000 wons", "Encaissement (hausse d'un actif) → débit ; chiffre d'affaires réalisé (produit) → crédit"], es: ["Ventas al contado de 1.000.000 de wones", "Cobro en efectivo (aumento de activo) → debe; ingreso por ventas → haber"] },
  2: { ja: ["商品200万ウォンを掛けで仕入れ", "棚卸資産の増加（資産）→ 借方、買掛金の発生（負債）→ 貸方"], zh: ["赊购商品200万韩元", "存货增加（资产）→ 借方；应付账款增加（负债）→ 贷方"], fr: ["Achat de marchandises à crédit pour 2 000 000 wons", "Hausse des stocks (actif) → débit ; dette fournisseur (passif) → crédit"], es: ["Compra de mercancías a crédito por 2.000.000 de wones", "Aumento de existencias (activo) → debe; deuda con proveedores (pasivo) → haber"] },
  3: { ja: ["給与350万ウォンを現金で支払い", "給与（費用）の発生 → 借方、現金の減少（資産）→ 貸方"], zh: ["以现金支付工资350万韩元", "发生工资费用 → 借方；现金减少（资产）→ 贷方"], fr: ["Salaires payés en espèces : 3 500 000 wons", "Charge de salaires → débit ; baisse de la trésorerie (actif) → crédit"], es: ["Pago de salarios en efectivo por 3.500.000 de wones", "Gasto de salarios → debe; disminución de efectivo (activo) → haber"] },
  4: { ja: ["銀行から借入金500万ウォンを受け取り", "現金の増加（資産）→ 借方、借入金の発生（負債）→ 貸方"], zh: ["从银行借款500万韩元", "现金增加（资产）→ 借方；借款增加（负债）→ 贷方"], fr: ["Emprunt bancaire reçu : 5 000 000 wons", "Encaissement (hausse d'un actif) → débit ; emprunt (passif) → crédit"], es: ["Préstamo bancario recibido por 5.000.000 de wones", "Entrada de efectivo (aumento de activo) → debe; préstamo (pasivo) → haber"] },
  5: { ja: ["減価償却費50万ウォンを計上", "減価償却費の発生（費用）→ 借方、減価償却累計額の増加（資産のマイナス）→ 貸方"], zh: ["计提折旧费50万韩元", "发生折旧费用（费用）→ 借方；累计折旧增加（资产备抵）→ 贷方"], fr: ["Dotation aux amortissements de 500 000 wons", "Dotation aux amortissements (charge) → débit ; amortissements cumulés (diminution d'actif) → crédit"], es: ["Registro de amortización por 500.000 wones", "Gasto por amortización → debe; amortización acumulada (resta del activo) → haber"] },
  6: { ja: ["顧客から前受金150万ウォンを受け取り", "現金の増加（資産）→ 借方、前受金の発生（負債）→ 貸方"], zh: ["收到客户预收款150万韩元", "现金增加（资产）→ 借方；预收款增加（负债，需交付商品）→ 贷方"], fr: ["Acompte reçu d'un client : 1 500 000 wons", "Encaissement → débit ; acompte reçu (passif, obligation de livrer) → crédit"], es: ["Anticipo recibido de un cliente por 1.500.000 de wones", "Entrada de efectivo → debe; anticipo de clientes (pasivo, obligación de entregar) → haber"] },
  7: { ja: ["売掛金300万ウォンを現金で回収", "現金の増加（資産）→ 借方、売掛金の減少（資産）→ 貸方"], zh: ["收回应收账款300万韩元现金", "现金增加（资产）→ 借方；应收账款减少（资产）→ 贷方"], fr: ["Encaissement de créances clients : 3 000 000 wons", "Hausse de la trésorerie → débit ; baisse des créances clients (actif) → crédit"], es: ["Cobro de clientes por 3.000.000 de wones", "Aumento de efectivo → debe; disminución de cuentas por cobrar (activo) → haber"] },
  8: { ja: ["家賃60万ウォンを現金で前払い", "前払費用の増加（将来の便益、資産）→ 借方、現金の減少 → 貸方"], zh: ["以现金预付租金60万韩元", "预付费用增加（未来收益，资产）→ 借方；现金减少 → 贷方"], fr: ["Loyer payé d'avance en espèces : 600 000 wons", "Charge constatée d'avance (avantage futur, actif) → débit ; baisse de la trésorerie → crédit"], es: ["Alquiler pagado por adelantado en efectivo: 600.000 wones", "Gasto anticipado (beneficio futuro, activo) → debe; disminución de efectivo → haber"] },
  9: { ja: ["未払いの支払利息20万ウォンが発生", "支払利息の発生（費用）→ 借方、未払利息（負債の増加）→ 貸方。実務では未払費用の勘定を使います。"], zh: ["发生应付未付的利息20万韩元", "发生利息费用（费用）→ 借方；应付利息（负债增加）→ 贷方。实务中使用应付费用科目。"], fr: ["Intérêts courus non payés : 200 000 wons", "Charge d'intérêts → débit ; intérêts courus à payer (passif) → crédit. En pratique, on utilise un compte de charges à payer."], es: ["Intereses devengados no pagados por 200.000 wones", "Gasto por intereses → debe; intereses a pagar (pasivo) → haber. En la práctica se usa una cuenta de gastos devengados."] },
  10: { ja: ["有形固定資産1,000万ウォンを現金で取得", "有形固定資産の増加（資産）→ 借方、現金の減少（資産）→ 貸方"], zh: ["以现金购入固定资产1,000万韩元", "固定资产增加（资产）→ 借方；现金减少（资产）→ 贷方"], fr: ["Achat d'une immobilisation au comptant : 10 000 000 wons", "Hausse des immobilisations (actif) → débit ; paiement en espèces → crédit"], es: ["Compra de inmovilizado al contado por 10.000.000 de wones", "Aumento del inmovilizado (activo) → debe; pago en efectivo → haber"] },
  11: { ja: ["未収収益80万ウォンを計上", "未収収益（資産、受け取る権利）→ 借方、収益の認識 → 貸方"], zh: ["确认应收收益80万韩元", "应收收益（资产，收款权利）→ 借方；确认收入 → 贷方"], fr: ["Produits à recevoir : 800 000 wons", "Produit à recevoir (actif, droit à encaisser) → débit ; produit constaté → crédit"], es: ["Ingresos devengados por 800.000 wones", "Ingreso a cobrar (activo, derecho de cobro) → debe; reconocimiento del ingreso → haber"] },
  12: { ja: ["配当金200万ウォンを現金で支払い", "配当金（純資産の減少）→ 借方、現金の減少 → 貸方"], zh: ["以现金支付股利200万韩元", "股利（所有者权益减少）→ 借方；现金减少 → 贷方"], fr: ["Dividendes versés en espèces : 2 000 000 wons", "Dividendes (diminution des capitaux propres) → débit ; baisse de la trésorerie → crédit"], es: ["Pago de dividendos en efectivo por 2.000.000 de wones", "Dividendos (disminución del patrimonio) → debe; disminución de efectivo → haber"] },
  13: { ja: ["棚卸減耗損30万ウォン", "減耗損（費用、売上原価など）→ 借方、棚卸資産の減少 → 貸方"], zh: ["存货盘亏损失30万韩元", "盘亏损失（费用，计入销售成本等）→ 借方；存货减少 → 贷方"], fr: ["Perte sur stock (démarque) : 300 000 wons", "Perte sur stock (charge) → débit ; baisse des stocks → crédit"], es: ["Pérdida por merma de existencias de 300.000 wones", "Pérdida por merma (gasto) → debe; disminución de existencias → haber"] },
  14: { ja: ["社債1,000万ウォンを発行（現金で受け取り）", "現金の増加（資産）→ 借方、社債の発行（負債の増加）→ 貸方"], zh: ["发行债券1,000万韩元（收到现金）", "现金增加（资产）→ 借方；发行债券（长期负债增加）→ 贷方"], fr: ["Émission d'obligations au comptant : 10 000 000 wons", "Encaissement → débit ; emprunt obligataire (dette à long terme) → crédit"], es: ["Emisión de bonos al contado por 10.000.000 de wones", "Entrada de efectivo → debe; obligaciones emitidas (pasivo a largo plazo) → haber"] },
  15: { ja: ["法人税250万ウォンを現金で納付", "法人税等の発生（費用）→ 借方、現金の減少 → 貸方"], zh: ["以现金缴纳企业所得税250万韩元", "所得税费用（费用）→ 借方；现金减少 → 贷方"], fr: ["Impôt sur les sociétés payé en espèces : 2 500 000 wons", "Charge d'impôt sur les sociétés → débit ; baisse de la trésorerie → crédit"], es: ["Pago en efectivo del impuesto sobre sociedades: 2.500.000 wones", "Gasto por impuesto sobre sociedades → debe; disminución de efectivo → haber"] },
};
const scenarioText = (sc: QuizScenario, locale: Locale, part: 'desc' | 'explanation'): string => {
  if (locale === 'ko') return part === 'desc' ? sc.descKo : sc.explanationKo;
  if (locale === 'en') return part === 'desc' ? sc.descEn : sc.explanationEn;
  const tr = SCENARIO_I18N[sc.id]?.[locale];
  if (!tr) return part === 'desc' ? sc.descEn : sc.explanationEn;
  return part === 'desc' ? tr[0] : tr[1];
};

interface State {
  currentIdx: number;
  selectedDebit: string;
  selectedCredit: string;
  debitAmount: string;
  creditAmount: string;
  checked: boolean;
  isCorrect: boolean;
  score: number;
  answeredIds: Set<number>;
  showResults: boolean;
}

type Action =
  | { type: 'SELECT_DEBIT'; payload: string }
  | { type: 'SELECT_CREDIT'; payload: string }
  | { type: 'SET_DEBIT_AMOUNT'; payload: string }
  | { type: 'SET_CREDIT_AMOUNT'; payload: string }
  | { type: 'CHECK_ANSWER'; correct: boolean }
  | { type: 'NEXT' }
  | { type: 'SHOW_RESULTS' }
  | { type: 'RESTART' };

// ── Data ─────────────────────────────────────────────────────────────────────

const ACCOUNTS = [
  '현금', '매출채권', '재고자산', '유형자산', '감가상각누계액',
  '선급비용', '미수수익', '매입채무', '선수금', '차입금',
  '사채', '자본금', '이익잉여금', '매출', '매출원가',
  '급여', '감가상각비', '이자비용', '법인세비용', '배당금',
];

const SCENARIOS: QuizScenario[] = [
  {
    id: 1,
    descKo: '현금으로 매출 100만원 발생',
    descEn: 'Cash sales of 1,000,000 won',
    amount: 1000000,
    correctDebit: '현금',
    correctCredit: '매출',
    explanationKo: '현금 수령(자산 증가) → 차변, 매출 발생(수익 발생) → 대변',
    explanationEn: 'Cash received (asset increase) → Debit; Revenue earned → Credit',
  },
  {
    id: 2,
    descKo: '외상으로 상품 매입 200만원',
    descEn: 'Credit purchase of goods 2,000,000 won',
    amount: 2000000,
    correctDebit: '재고자산',
    correctCredit: '매입채무',
    explanationKo: '재고자산 증가(자산 증가) → 차변, 매입채무 발생(부채 증가) → 대변',
    explanationEn: 'Inventory increase (asset) → Debit; Accounts payable created (liability) → Credit',
  },
  {
    id: 3,
    descKo: '급여 350만원을 현금으로 지급',
    descEn: 'Salary paid in cash 3,500,000 won',
    amount: 3500000,
    correctDebit: '급여',
    correctCredit: '현금',
    explanationKo: '급여비용 발생 → 차변, 현금 감소(자산 감소) → 대변',
    explanationEn: 'Salary expense incurred → Debit; Cash decreases (asset) → Credit',
  },
  {
    id: 4,
    descKo: '은행에서 차입금 500만원 수령',
    descEn: 'Bank loan received 5,000,000 won',
    amount: 5000000,
    correctDebit: '현금',
    correctCredit: '차입금',
    explanationKo: '현금 증가(자산 증가) → 차변, 차입금 발생(부채 증가) → 대변',
    explanationEn: 'Cash received (asset increase) → Debit; Loan payable created (liability) → Credit',
  },
  {
    id: 5,
    descKo: '감가상각비 50만원 계상',
    descEn: 'Depreciation expense recorded 500,000 won',
    amount: 500000,
    correctDebit: '감가상각비',
    correctCredit: '감가상각누계액',
    explanationKo: '감가상각비 발생(비용) → 차변, 감가상각누계액 증가(자산 차감) → 대변',
    explanationEn: 'Depreciation expense → Debit; Accumulated depreciation increases → Credit',
  },
  {
    id: 6,
    descKo: '고객으로부터 선수금 150만원 수령',
    descEn: 'Advance payment received from customer 1,500,000 won',
    amount: 1500000,
    correctDebit: '현금',
    correctCredit: '선수금',
    explanationKo: '현금 증가(자산 증가) → 차변, 선수금 발생(부채 증가) → 대변',
    explanationEn: 'Cash received → Debit; Advance received (liability, obligation to deliver) → Credit',
  },
  {
    id: 7,
    descKo: '매출채권 300만원 현금 회수',
    descEn: 'Accounts receivable collected 3,000,000 won',
    amount: 3000000,
    correctDebit: '현금',
    correctCredit: '매출채권',
    explanationKo: '현금 증가(자산 증가) → 차변, 매출채권 감소(자산 감소) → 대변',
    explanationEn: 'Cash increases → Debit; A/R decreases (asset goes away) → Credit',
  },
  {
    id: 8,
    descKo: '임차료 60만원을 현금으로 선납',
    descEn: 'Prepaid rent paid in cash 600,000 won',
    amount: 600000,
    correctDebit: '선급비용',
    correctCredit: '현금',
    explanationKo: '선급비용 증가(자산 증가, 미래 효익) → 차변, 현금 감소 → 대변',
    explanationEn: 'Prepaid expense (future benefit, asset) → Debit; Cash decreases → Credit',
  },
  {
    id: 9,
    descKo: '이자비용 20만원 미지급 발생',
    descEn: 'Interest expense accrued 200,000 won',
    amount: 200000,
    correctDebit: '이자비용',
    correctCredit: '매입채무',
    explanationKo: '이자비용 발생(비용) → 차변, 미지급이자(부채 증가) → 대변. 실무상 미지급비용 계정 사용.',
    explanationEn: 'Interest expense accrued → Debit; Accrued interest payable (liability) → Credit',
  },
  {
    id: 10,
    descKo: '유형자산 1,000만원 현금 취득',
    descEn: 'Fixed asset purchased for cash 10,000,000 won',
    amount: 10000000,
    correctDebit: '유형자산',
    correctCredit: '현금',
    explanationKo: '유형자산 증가(자산 증가) → 차변, 현금 감소(자산 감소) → 대변',
    explanationEn: 'Fixed asset acquired (asset increase) → Debit; Cash paid → Credit',
  },
  {
    id: 11,
    descKo: '미수수익 80만원 계상',
    descEn: 'Accrued revenue recorded 800,000 won',
    amount: 800000,
    correctDebit: '미수수익',
    correctCredit: '매출',
    explanationKo: '미수수익(자산 증가, 받을 권리) → 차변, 수익 인식 → 대변',
    explanationEn: 'Accrued receivable (asset, right to receive) → Debit; Revenue recognized → Credit',
  },
  {
    id: 12,
    descKo: '배당금 200만원 현금 지급',
    descEn: 'Dividends paid in cash 2,000,000 won',
    amount: 2000000,
    correctDebit: '배당금',
    correctCredit: '현금',
    explanationKo: '배당금(자본 차감 또는 비용성 항목) → 차변, 현금 감소 → 대변',
    explanationEn: 'Dividends (reduction of equity) → Debit; Cash decreases → Credit',
  },
  {
    id: 13,
    descKo: '재고자산 감모손실 30만원',
    descEn: 'Inventory shrinkage loss 300,000 won',
    amount: 300000,
    correctDebit: '매출원가',
    correctCredit: '재고자산',
    explanationKo: '감모손실(비용, 매출원가 또는 재고자산감모손실) → 차변, 재고자산 감소 → 대변',
    explanationEn: 'Inventory loss (expense) → Debit; Inventory decreases → Credit',
  },
  {
    id: 14,
    descKo: '사채 1,000만원 발행 (현금 수령)',
    descEn: 'Bonds issued for cash 10,000,000 won',
    amount: 10000000,
    correctDebit: '현금',
    correctCredit: '사채',
    explanationKo: '현금 증가(자산 증가) → 차변, 사채 발행(부채 증가) → 대변',
    explanationEn: 'Cash received → Debit; Bonds payable (long-term liability) → Credit',
  },
  {
    id: 15,
    descKo: '법인세 250만원 현금 납부',
    descEn: 'Corporate income tax paid in cash 2,500,000 won',
    amount: 2500000,
    correctDebit: '법인세비용',
    correctCredit: '현금',
    explanationKo: '법인세비용 발생(비용) → 차변, 현금 감소 → 대변',
    explanationEn: 'Income tax expense → Debit; Cash paid → Credit',
  },
];

// ── Reducer ───────────────────────────────────────────────────────────────────

function initialState(): State {
  return {
    currentIdx: 0,
    selectedDebit: '',
    selectedCredit: '',
    debitAmount: '',
    creditAmount: '',
    checked: false,
    isCorrect: false,
    score: 0,
    answeredIds: new Set(),
    showResults: false,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SELECT_DEBIT':
      return { ...state, selectedDebit: action.payload };
    case 'SELECT_CREDIT':
      return { ...state, selectedCredit: action.payload };
    case 'SET_DEBIT_AMOUNT':
      return { ...state, debitAmount: action.payload };
    case 'SET_CREDIT_AMOUNT':
      return { ...state, creditAmount: action.payload };
    case 'CHECK_ANSWER': {
      const newAnsweredIds = new Set(state.answeredIds);
      newAnsweredIds.add(SCENARIOS[state.currentIdx].id);
      return {
        ...state,
        checked: true,
        isCorrect: action.correct,
        score: action.correct ? state.score + 1 : state.score,
        answeredIds: newAnsweredIds,
      };
    }
    case 'NEXT': {
      if (state.currentIdx >= SCENARIOS.length - 1) {
        return { ...state, showResults: true };
      }
      return {
        ...state,
        currentIdx: state.currentIdx + 1,
        selectedDebit: '',
        selectedCredit: '',
        debitAmount: '',
        creditAmount: '',
        checked: false,
        isCorrect: false,
      };
    }
    case 'SHOW_RESULTS':
      return { ...state, showResults: true };
    case 'RESTART':
      return initialState();
    default:
      return state;
  }
}

// ── Components ────────────────────────────────────────────────────────────────

interface TAccountDisplayProps {
  scenario: QuizScenario;
  locale: Locale;
}

const TAccountDisplay: React.FC<TAccountDisplayProps> = ({ scenario, locale }) => {
  return (
    <div className="mt-6">
      <h3 className="text-sm font-bold text-muted-foreground mb-3">
        {pick(locale, { ko: 'T계정 시각화', en: 'T-Account Visualization', ja: "T勘定で見る", zh: "T形账户图示", fr: "Compte en T", es: "Cuenta en T" })}
      </h3>
      <div className="grid grid-cols-2 gap-4">
        {/* Debit T-account */}
        <div className="border-2 border-border rounded-xl overflow-hidden">
          <div className="bg-muted px-3 py-1.5 text-center text-xs font-bold text-foreground">
            {accountLabel(scenario.correctDebit, locale)}
          </div>
          <div className="flex min-h-20">
            <div className="flex-1 border-r border-border p-2">
              <p className="text-xs font-bold text-muted-foreground mb-1">
                {pick(locale, { ko: '차변 (Dr)', en: 'Debit (Dr)', ja: "借方 (Dr)", zh: "借方 (Dr)", fr: "Débit (D)", es: "Debe (D)" })}
              </p>
              <p className="text-sm font-bold text-foreground">
                {scenario.amount.toLocaleString()}
              </p>
            </div>
            <div className="flex-1 p-2">
              <p className="text-xs font-bold text-muted-foreground mb-1">
                {pick(locale, { ko: '대변 (Cr)', en: 'Credit (Cr)', ja: "貸方 (Cr)", zh: "贷方 (Cr)", fr: "Crédit (C)", es: "Haber (H)" })}
              </p>
            </div>
          </div>
        </div>
        {/* Credit T-account */}
        <div className="border-2 border-border rounded-xl overflow-hidden">
          <div className="bg-muted px-3 py-1.5 text-center text-xs font-bold text-foreground">
            {accountLabel(scenario.correctCredit, locale)}
          </div>
          <div className="flex min-h-20">
            <div className="flex-1 border-r border-border p-2">
              <p className="text-xs font-bold text-muted-foreground mb-1">
                {pick(locale, { ko: '차변 (Dr)', en: 'Debit (Dr)', ja: "借方 (Dr)", zh: "借方 (Dr)", fr: "Débit (D)", es: "Debe (D)" })}
              </p>
            </div>
            <div className="flex-1 p-2">
              <p className="text-xs font-bold text-muted-foreground mb-1">
                {pick(locale, { ko: '대변 (Cr)', en: 'Credit (Cr)', ja: "貸方 (Cr)", zh: "贷方 (Cr)", fr: "Crédit (C)", es: "Haber (H)" })}
              </p>
              <p className="text-sm font-bold text-foreground">
                {scenario.amount.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────

interface JournalEntryTrainerProps {
  locale?: Locale;
}

export const JournalEntryTrainer: React.FC<JournalEntryTrainerProps> = ({ locale = 'ko' }) => {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  const currentScenario = SCENARIOS[state.currentIdx];

  const handleCheck = useCallback(() => {
    if (state.checked) return;
    const scenario = SCENARIOS[state.currentIdx];
    const correct =
      state.selectedDebit === scenario.correctDebit &&
      state.selectedCredit === scenario.correctCredit;
    dispatch({ type: 'CHECK_ANSWER', correct });
  }, [state]);

  const canCheck =
    !state.checked &&
    state.selectedDebit !== '' &&
    state.selectedCredit !== '';

  if (state.showResults) {
    const pct = Math.round((state.score / SCENARIOS.length) * 100);
    return (
      <div className="my-6">
        <h2 className="text-xl font-bold text-foreground mb-2">
          {pick(locale, { ko: '결과 보기', en: 'Quiz Results', ja: "結果", zh: "测验结果", fr: "Résultats du quiz", es: "Resultados del test" })}
        </h2>
        <div className="flex flex-col items-center py-5 sm:py-8">
          <div className="w-28 h-28 rounded-full bg-muted border-4 border-border flex flex-col items-center justify-center mb-4">
            <span className="text-3xl font-bold text-foreground">{state.score}</span>
            <span className="text-sm text-primary">/ {SCENARIOS.length}</span>
          </div>
          <p className="text-lg font-bold text-muted-foreground mb-1">
            {pick(locale, { ko: `정답률 ${pct}%`, en: `${pct}% Correct`, ja: `正答率 ${pct}%`, zh: `正确率 ${pct}%`, fr: `${pct} % de bonnes réponses`, es: `${pct} % de aciertos` })}
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            {pct >= 80
              ? pick(locale, { ko: '우수합니다! 분개 원리를 잘 이해하고 있습니다.', en: 'Excellent! You understand journal entry principles well.', ja: "お見事です！仕訳の基本がよくわかっています。", zh: "非常好！你已经很好地掌握了记账原理。", fr: "Excellent ! Vous maîtrisez bien les principes des écritures comptables.", es: "¡Excelente! Dominas bien los principios de los asientos contables." })
              : pct >= 60
              ? pick(locale, { ko: '양호합니다. 헷갈리는 유형을 복습해 보세요.', en: 'Good. Review the entry types you got wrong.', ja: "よくできました。間違えた種類を復習しましょう。", zh: "不错。复习一下做错的类型吧。", fr: "Bien. Revoyez les types d'écritures que vous avez manqués.", es: "Bien. Repasa los tipos de asiento que has fallado." })
              : pick(locale, { ko: '분개의 기본 원리를 다시 학습해 보세요.', en: 'Review the basic principles of journal entries.', ja: "仕訳の基本をもう一度確認しましょう。", zh: "再复习一下记账的基本原理吧。", fr: "Revoyez les principes de base des écritures comptables.", es: "Repasa los principios básicos de los asientos contables." })}
          </p>
          <button
            onClick={() => dispatch({ type: 'RESTART' })}
            className="px-4 sm:px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary transition-colors"
            aria-label={pick(locale, { ko: '다시 시작', en: 'Restart quiz', ja: "最初からやり直す", zh: "重新开始", fr: "Recommencer le quiz", es: "Reiniciar el test" })}
          >
            {pick(locale, { ko: '다시 시작', en: 'Restart Quiz', ja: "最初からやり直す", zh: "重新开始", fr: "Recommencer le quiz", es: "Reiniciar el test" })}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="my-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="sr-only">
          {pick(locale, { ko: '회계 분개 연습기', en: 'Journal Entry Trainer', ja: "仕訳トレーニング", zh: "会计分录练习", fr: "Entraînement aux écritures comptables", es: "Práctica de asientos contables" })}
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-foreground" aria-live="polite">
            {pick(locale, { ko: `점수: ${state.score}/${SCENARIOS.length}`, en: `Score: ${state.score}/${SCENARIOS.length}`, ja: `得点: ${state.score}/${SCENARIOS.length}`, zh: `得分：${state.score}/${SCENARIOS.length}`, fr: `Score : ${state.score}/${SCENARIOS.length}`, es: `Puntuación: ${state.score}/${SCENARIOS.length}` })}
          </span>
          <span className="text-xs text-muted-foreground">
            ({state.currentIdx + 1}/{SCENARIOS.length})
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-muted rounded-full h-2 mb-6" role="progressbar" aria-valuenow={state.currentIdx + 1} aria-valuemin={1} aria-valuemax={SCENARIOS.length}>
        <div
          className="bg-primary h-2 w-(--bar-w) rounded-full transition-all duration-300"
          style={{ '--bar-w': `${((state.currentIdx + 1) / SCENARIOS.length) * 100}%` } as React.CSSProperties}
        />
      </div>

      {/* Scenario */}
      <div className="bg-card border border-border rounded-2xl p-5 mb-6">
        <p className="text-xs font-bold text-primary mb-1">
          {pick(locale, { ko: `문제 ${state.currentIdx + 1}`, en: `Question ${state.currentIdx + 1}`, ja: `第${state.currentIdx + 1}問`, zh: `第 ${state.currentIdx + 1} 题`, fr: `Question ${state.currentIdx + 1}`, es: `Pregunta ${state.currentIdx + 1}` })}
        </p>
        <p className="text-base font-bold text-foreground mb-0.5">
          {scenarioText(currentScenario, locale, 'desc')}
        </p>
        {locale === 'ko' && (
          <p className="text-sm text-muted-foreground">{currentScenario.descEn}</p>
        )}
        <p className="text-sm font-bold text-muted-foreground mt-2">
          {pick(locale, { ko: `금액: ${currentScenario.amount.toLocaleString()}원`, en: `Amount: ₩${currentScenario.amount.toLocaleString()}`, ja: `金額: ₩${currentScenario.amount.toLocaleString()}`, zh: `金额：₩${currentScenario.amount.toLocaleString()}`, fr: `Montant : ${currentScenario.amount.toLocaleString()} ₩`, es: `Importe: ${currentScenario.amount.toLocaleString()} ₩` })}
        </p>
      </div>

      {/* Entry inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Debit */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <label className="block text-xs font-bold text-foreground mb-2" htmlFor="debit-account">
            {pick(locale, { ko: '차변 계정 (Dr)', en: 'Debit Account (Dr)', ja: "借方の勘定科目 (Dr)", zh: "借方科目 (Dr)", fr: "Compte débité (D)", es: "Cuenta del debe (D)" })}
          </label>
          <select
            id="debit-account"
            value={state.selectedDebit}
            onChange={(e) => dispatch({ type: 'SELECT_DEBIT', payload: e.target.value })}
            disabled={state.checked}
            className="w-full border border-border rounded-xl px-3 py-2 text-sm bg-card focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
            aria-label={pick(locale, { ko: '차변 계정 선택', en: 'Select debit account', ja: "借方の勘定科目を選ぶ", zh: "选择借方科目", fr: "Choisir le compte débité", es: "Elige la cuenta del debe" })}
          >
            <option value="">{pick(locale, { ko: '-- 계정 선택 --', en: '-- Select Account --', ja: "-- 勘定科目を選択 --", zh: "-- 选择科目 --", fr: "-- Choisir un compte --", es: "-- Elige una cuenta --" })}</option>
            {ACCOUNTS.map((acc) => (
              <option key={acc} value={acc}>{accountLabel(acc, locale)}</option>
            ))}
          </select>
        </div>

        {/* Credit */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <label className="block text-xs font-bold text-foreground mb-2" htmlFor="credit-account">
            {pick(locale, { ko: '대변 계정 (Cr)', en: 'Credit Account (Cr)', ja: "貸方の勘定科目 (Cr)", zh: "贷方科目 (Cr)", fr: "Compte crédité (C)", es: "Cuenta del haber (H)" })}
          </label>
          <select
            id="credit-account"
            value={state.selectedCredit}
            onChange={(e) => dispatch({ type: 'SELECT_CREDIT', payload: e.target.value })}
            disabled={state.checked}
            className="w-full border border-border rounded-xl px-3 py-2 text-sm bg-card focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
            aria-label={pick(locale, { ko: '대변 계정 선택', en: 'Select credit account', ja: "貸方の勘定科目を選ぶ", zh: "选择贷方科目", fr: "Choisir le compte crédité", es: "Elige la cuenta del haber" })}
          >
            <option value="">{pick(locale, { ko: '-- 계정 선택 --', en: '-- Select Account --', ja: "-- 勘定科目を選択 --", zh: "-- 选择科目 --", fr: "-- Choisir un compte --", es: "-- Elige una cuenta --" })}</option>
            {ACCOUNTS.map((acc) => (
              <option key={acc} value={acc}>{accountLabel(acc, locale)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Check button */}
      {!state.checked && (
        <button
          onClick={handleCheck}
          disabled={!canCheck}
          className="w-full py-3 rounded-xl font-bold text-sm transition-colors bg-primary text-white hover:bg-primary disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label={pick(locale, { ko: '정답 확인', en: 'Check answer', ja: "答え合わせ", zh: "查看答案", fr: "Vérifier", es: "Comprobar" })}
        >
          {pick(locale, { ko: '정답 확인', en: 'Check Answer', ja: "答え合わせ", zh: "查看答案", fr: "Vérifier", es: "Comprobar" })}
        </button>
      )}

      {/* Result panel */}
      {state.checked && (
        <div
          className={`rounded-2xl p-4 border ${state.isCorrect ? 'bg-muted border-border' : 'bg-muted border-border'}`}
          role="alert"
          aria-live="polite"
        >
          <p className={`text-base font-bold mb-1 ${state.isCorrect ? 'text-foreground' : 'text-destructive'}`}>
            {state.isCorrect
              ? pick(locale, { ko: '정답입니다!', en: 'Correct!', ja: "正解です！", zh: "回答正确！", fr: "Bonne réponse !", es: "¡Correcto!" })
              : pick(locale, { ko: '오답입니다.', en: 'Incorrect.', ja: "不正解です。", zh: "回答错误。", fr: "Mauvaise réponse.", es: "Incorrecto." })}
          </p>
          {!state.isCorrect && (
            <p className="text-sm text-muted-foreground mb-1">
              {pick(locale, { ko: `정답: 차변 — ${accountLabel(currentScenario.correctDebit, locale)} / 대변 — ${accountLabel(currentScenario.correctCredit, locale)}`, en: `Answer: Debit — ${accountLabel(currentScenario.correctDebit, locale)} / Credit — ${accountLabel(currentScenario.correctCredit, locale)}`, ja: `正解: 借方 — ${accountLabel(currentScenario.correctDebit, locale)} / 貸方 — ${accountLabel(currentScenario.correctCredit, locale)}`, zh: `答案：借方 — ${accountLabel(currentScenario.correctDebit, locale)} / 贷方 — ${accountLabel(currentScenario.correctCredit, locale)}`, fr: `Réponse : débit — ${accountLabel(currentScenario.correctDebit, locale)} / crédit — ${accountLabel(currentScenario.correctCredit, locale)}`, es: `Respuesta: debe — ${accountLabel(currentScenario.correctDebit, locale)} / haber — ${accountLabel(currentScenario.correctCredit, locale)}` })}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            {scenarioText(currentScenario, locale, 'explanation')}
          </p>

          {/* T-account visualization */}
          <TAccountDisplay scenario={currentScenario} locale={locale} />

          {/* Navigation buttons */}
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => dispatch({ type: 'NEXT' })}
              className="flex-1 py-2.5 bg-primary text-white font-bold rounded-xl hover:bg-primary transition-colors text-sm"
              aria-label={state.currentIdx >= SCENARIOS.length - 1
                ? pick(locale, { ko: '결과 보기', en: 'View results', ja: "結果を見る", zh: "查看结果", fr: "Voir les résultats", es: "Ver resultados" })
                : pick(locale, { ko: '다음 문제', en: 'Next question', ja: "次の問題", zh: "下一题", fr: "Question suivante", es: "Siguiente pregunta" })}
            >
              {state.currentIdx >= SCENARIOS.length - 1
                ? pick(locale, { ko: '결과 보기', en: 'View Results', ja: "結果を見る", zh: "查看结果", fr: "Voir les résultats", es: "Ver resultados" })
                : pick(locale, { ko: '다음 문제', en: 'Next Question', ja: "次の問題", zh: "下一题", fr: "Question suivante", es: "Siguiente pregunta" })}
            </button>
            {state.currentIdx < SCENARIOS.length - 1 && (
              <button
                onClick={() => dispatch({ type: 'SHOW_RESULTS' })}
                className="px-4 py-2.5 border border-border text-foreground font-bold rounded-xl hover:bg-muted transition-colors text-sm"
                aria-label={pick(locale, { ko: '결과 보기', en: 'View results now', ja: "結果を見る", zh: "查看结果", fr: "Voir les résultats", es: "Ver resultados" })}
              >
                {pick(locale, { ko: '결과 보기', en: 'Results', ja: "結果", zh: "结果", fr: "Résultats", es: "Resultados" })}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Principle reminder */}
      <div className="mt-6 p-3 bg-card border border-border rounded-xl text-xs text-muted-foreground">
        <span className="font-bold text-foreground">
          {pick(locale, { ko: '분개 원칙: ', en: 'Principle: ', ja: "仕訳のルール: ", zh: "记账规则：", fr: "Principe : ", es: "Principio: " })}
        </span>
        {pick(locale, { ko: '차변 = 자산 증가 · 비용 발생 | 대변 = 부채·자본 증가 · 수익 발생', en: 'Debit = asset increase · expense | Credit = liability/equity increase · revenue', ja: "借方 = 資産の増加・費用の発生 | 貸方 = 負債・純資産の増加・収益の発生", zh: "借方 = 资产增加 · 费用发生 | 贷方 = 负债/所有者权益增加 · 收入取得", fr: "Débit = hausse d'un actif · charge | Crédit = hausse d'une dette ou des capitaux propres · produit", es: "Debe = aumento de activo · gasto | Haber = aumento de pasivo o patrimonio · ingreso" })}
      </div>
    </div>
  );
};

export default JournalEntryTrainer;
