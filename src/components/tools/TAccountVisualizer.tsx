'use client';

import { accountLabel } from '../../lib/account-names';
import React, { useReducer, useMemo } from 'react';
import type { Locale } from '../../lib/i18n';
import { pick } from '../../lib/pick-locale';

// ── Types ─────────────────────────────────────────────────────────────────────

interface JournalEntry {
  id: number;
  date: string;
  debitAccount: string;
  debitAmount: string;
  creditAccount: string;
  creditAmount: string;
}

type ActiveTab = 'entries' | 'taccounts' | 'trialbalance';

interface State {
  entries: JournalEntry[];
  activeTab: ActiveTab;
}

type Action =
  | { type: 'UPDATE_ENTRY'; id: number; field: keyof JournalEntry; value: string }
  | { type: 'ADD_ENTRY' }
  | { type: 'REMOVE_ENTRY'; id: number }
  | { type: 'SET_TAB'; tab: ActiveTab };

// ── Data ──────────────────────────────────────────────────────────────────────

const ACCOUNTS = [
  '현금', '매출채권', '재고자산', '유형자산', '감가상각누계액',
  '선급비용', '미수수익', '매입채무', '선수금', '차입금',
  '사채', '자본금', '이익잉여금', '매출', '매출원가',
  '급여', '감가상각비', '이자비용', '법인세비용', '배당금',
];

// Account type classification for color coding
// Blue = asset/expense accounts (debit-normal)
// Red = liability/equity/revenue accounts (credit-normal)
const DEBIT_NORMAL_ACCOUNTS = new Set([
  '현금', '매출채권', '재고자산', '유형자산', '선급비용', '미수수익',
  '매출원가', '급여', '감가상각비', '이자비용', '법인세비용', '배당금',
]);

function getAccountColor(account: string): { bg: string; border: string; text: string; label: string } {
  if (DEBIT_NORMAL_ACCOUNTS.has(account)) {
    return { bg: 'bg-muted', border: 'border-border', text: 'text-foreground', label: '자산/비용' };
  }
  return { bg: 'bg-muted', border: 'border-border', text: 'text-destructive', label: '부채·자본·수익' };
}

const DEFAULT_ENTRIES: JournalEntry[] = [
  { id: 1, date: '2026-01-01', debitAccount: '현금', debitAmount: '5000000', creditAccount: '자본금', creditAmount: '5000000' },
  { id: 2, date: '2026-01-05', debitAccount: '재고자산', debitAmount: '2000000', creditAccount: '매입채무', creditAmount: '2000000' },
  { id: 3, date: '2026-01-10', debitAccount: '매출채권', debitAmount: '3000000', creditAccount: '매출', creditAmount: '3000000' },
];

// ── Reducer ───────────────────────────────────────────────────────────────────

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'UPDATE_ENTRY':
      return {
        ...state,
        entries: state.entries.map((e) =>
          e.id === action.id ? { ...e, [action.field]: action.value } : e
        ),
      };
    case 'ADD_ENTRY':
      if (state.entries.length >= 10) return state;
      return {
        ...state,
        entries: [
          ...state.entries,
          {
            id: Date.now(),
            date: '',
            debitAccount: '',
            debitAmount: '',
            creditAccount: '',
            creditAmount: '',
          },
        ],
      };
    case 'REMOVE_ENTRY':
      if (state.entries.length <= 1) return state;
      return { ...state, entries: state.entries.filter((e) => e.id !== action.id) };
    case 'SET_TAB':
      return { ...state, activeTab: action.tab };
    default:
      return state;
  }
}

// ── Derived data helpers ──────────────────────────────────────────────────────

interface TAccountData {
  account: string;
  debits: Array<{ date: string; amount: number }>;
  credits: Array<{ date: string; amount: number }>;
  debitTotal: number;
  creditTotal: number;
  balance: number;
  isDebitNormal: boolean;
}

function buildTAccounts(entries: JournalEntry[]): TAccountData[] {
  const accountMap = new Map<string, TAccountData>();

  function getOrCreate(account: string): TAccountData {
    if (!accountMap.has(account)) {
      accountMap.set(account, {
        account,
        debits: [],
        credits: [],
        debitTotal: 0,
        creditTotal: 0,
        balance: 0,
        isDebitNormal: DEBIT_NORMAL_ACCOUNTS.has(account),
      });
    }
    return accountMap.get(account)!;
  }

  for (const entry of entries) {
    const debitAmt = parseFloat(entry.debitAmount) || 0;
    const creditAmt = parseFloat(entry.creditAmount) || 0;

    if (entry.debitAccount && debitAmt > 0) {
      const acc = getOrCreate(entry.debitAccount);
      acc.debits.push({ date: entry.date, amount: debitAmt });
      acc.debitTotal += debitAmt;
    }

    if (entry.creditAccount && creditAmt > 0) {
      const acc = getOrCreate(entry.creditAccount);
      acc.credits.push({ date: entry.date, amount: creditAmt });
      acc.creditTotal += creditAmt;
    }
  }

  // Calculate balances
  for (const acc of accountMap.values()) {
    acc.balance = acc.isDebitNormal
      ? acc.debitTotal - acc.creditTotal
      : acc.creditTotal - acc.debitTotal;
  }

  return Array.from(accountMap.values());
}

// ── Sub-components ────────────────────────────────────────────────────────────

interface EntryRowProps {
  entry: JournalEntry;
  onUpdate: (field: keyof JournalEntry, value: string) => void;
  onRemove: () => void;
  canRemove: boolean;
  locale: Locale;
}

const EntryRow: React.FC<EntryRowProps> = ({ entry, onUpdate, onRemove, canRemove, locale }) => (
  <div className="grid grid-cols-1 md:grid-cols-6 gap-2 items-center p-3 bg-card border border-border rounded-xl">
    <input
      type="date"
      value={entry.date}
      onChange={(e) => onUpdate('date', e.target.value)}
      className="border border-border rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
      aria-label={pick(locale, { ko: '날짜', en: 'Date', ja: "日付", zh: "日期", fr: "Date", es: "Fecha" })}
    />
    <select
      value={entry.debitAccount}
      onChange={(e) => onUpdate('debitAccount', e.target.value)}
      className="border border-border rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
      aria-label={pick(locale, { ko: '차변 계정', en: 'Debit account', ja: "借方の勘定科目", zh: "借方科目", fr: "Compte débité", es: "Cuenta del debe" })}
    >
      <option value="">{pick(locale, { ko: '차변 계정', en: 'Debit Acct', ja: "借方科目", zh: "借方科目", fr: "Compte débité", es: "Cuenta del debe" })}</option>
      {ACCOUNTS.map((a) => <option key={a} value={a}>{accountLabel(a, locale)}</option>)}
    </select>
    <input
      type="number"
      value={entry.debitAmount}
      onChange={(e) => onUpdate('debitAmount', e.target.value)}
      placeholder={pick(locale, { ko: '차변 금액', en: 'Dr Amount', ja: "借方金額", zh: "借方金额", fr: "Montant au débit", es: "Importe del debe" })}
      className="border border-border rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
      aria-label={pick(locale, { ko: '차변 금액', en: 'Debit amount', ja: "借方金額", zh: "借方金额", fr: "Montant au débit", es: "Importe del debe" })}
    />
    <select
      value={entry.creditAccount}
      onChange={(e) => onUpdate('creditAccount', e.target.value)}
      className="border border-border rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
      aria-label={pick(locale, { ko: '대변 계정', en: 'Credit account', ja: "貸方の勘定科目", zh: "贷方科目", fr: "Compte crédité", es: "Cuenta del haber" })}
    >
      <option value="">{pick(locale, { ko: '대변 계정', en: 'Credit Acct', ja: "貸方科目", zh: "贷方科目", fr: "Compte crédité", es: "Cuenta del haber" })}</option>
      {ACCOUNTS.map((a) => <option key={a} value={a}>{accountLabel(a, locale)}</option>)}
    </select>
    <input
      type="number"
      value={entry.creditAmount}
      onChange={(e) => onUpdate('creditAmount', e.target.value)}
      placeholder={pick(locale, { ko: '대변 금액', en: 'Cr Amount', ja: "貸方金額", zh: "贷方金额", fr: "Montant au crédit", es: "Importe del haber" })}
      className="border border-border rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
      aria-label={pick(locale, { ko: '대변 금액', en: 'Credit amount', ja: "貸方金額", zh: "贷方金额", fr: "Montant au crédit", es: "Importe del haber" })}
    />
    <button
      onClick={onRemove}
      disabled={!canRemove}
      className="text-destructive hover:text-destructive disabled:opacity-30 text-xs font-bold px-2 py-1.5 rounded-lg border border-border hover:border-border transition-colors"
      aria-label={pick(locale, { ko: '행 삭제', en: 'Remove row', ja: "行を削除", zh: "删除这一行", fr: "Supprimer la ligne", es: "Eliminar fila" })}
    >
      {pick(locale, { ko: '삭제', en: 'Del', ja: "削除", zh: "删除", fr: "Suppr.", es: "Borrar" })}
    </button>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────

interface TAccountVisualizerProps {
  locale?: Locale;
}

export const TAccountVisualizer: React.FC<TAccountVisualizerProps> = ({ locale = 'ko' }) => {
  const [state, dispatch] = useReducer(reducer, {
    entries: DEFAULT_ENTRIES,
    activeTab: 'entries',
  });

  const tAccounts = useMemo(() => buildTAccounts(state.entries), [state.entries]);

  const totalDebit = useMemo(
    () => state.entries.reduce((sum, e) => sum + (parseFloat(e.debitAmount) || 0), 0),
    [state.entries]
  );
  const totalCredit = useMemo(
    () => state.entries.reduce((sum, e) => sum + (parseFloat(e.creditAmount) || 0), 0),
    [state.entries]
  );
  const isBalanced = totalDebit === totalCredit;

  const tabs: Array<{ key: ActiveTab } & Record<Locale, string>> = [
    { key: 'entries', ko: '분개 입력', en: 'Journal Entries', ja: "仕訳入力", zh: "录入分录", fr: "Écritures", es: "Asientos" },
    { key: 'taccounts', ko: 'T계정', en: 'T-Accounts', ja: "T勘定", zh: "T形账户", fr: "Comptes en T", es: "Cuentas en T" },
    { key: 'trialbalance', ko: '잔액시산표', en: 'Trial Balance', ja: "残高試算表", zh: "试算平衡表", fr: "Balance de vérification", es: "Balance de comprobación" },
  ];

  return (
    <div className="my-6">
      <h2 className="sr-only">
        {pick(locale, { ko: 'T계정 시각화기', en: 'T-Account Visualizer', ja: "T勘定ビジュアライザー", zh: "T形账户生成器", fr: "Visualiseur de comptes en T", es: "Visualizador de cuentas en T" })}
      </h2>
      <p className="text-sm text-primary mb-6">
        {pick(locale, { ko: '분개를 입력하면 T계정과 잔액시산표를 자동 생성합니다.', en: 'Enter journal entries to auto-generate T-accounts and trial balance.', ja: "仕訳を入力すると、T勘定と残高試算表を自動で作ります。", zh: "输入会计分录，自动生成T形账户和试算平衡表。", fr: "Saisissez des écritures pour générer automatiquement les comptes en T et la balance.", es: "Introduce asientos y se generan automáticamente las cuentas en T y el balance de comprobación." })}
      </p>

      {/* Tab selector */}
      <div className="flex gap-2 mb-6" role="tablist" aria-label={pick(locale, { ko: '탭 선택', en: 'Tab selection', ja: "タブを選ぶ", zh: "选择标签", fr: "Choix de l'onglet", es: "Elige la pestaña" })}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={state.activeTab === tab.key}
            onClick={() => dispatch({ type: 'SET_TAB', tab: tab.key })}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-colors border ${
              state.activeTab === tab.key
                ? 'bg-primary text-white border-success'
                : 'bg-card text-foreground border-border hover:bg-muted'
            }`}
          >
            {tab[locale] ?? tab.en}
          </button>
        ))}
      </div>

      {/* Tab: Entries */}
      {state.activeTab === 'entries' && (
        <div role="tabpanel">
          <div className="hidden md:grid md:grid-cols-6 gap-2 px-3 mb-1">
            {[
              pick(locale, { ko: '날짜', en: 'Date', ja: "日付", zh: "日期", fr: "Date", es: "Fecha" }),
              pick(locale, { ko: '차변 계정', en: 'Debit Acct', ja: "借方科目", zh: "借方科目", fr: "Compte débité", es: "Cuenta del debe" }),
              pick(locale, { ko: '차변 금액', en: 'Dr Amount', ja: "借方金額", zh: "借方金额", fr: "Montant au débit", es: "Importe del debe" }),
              pick(locale, { ko: '대변 계정', en: 'Credit Acct', ja: "貸方科目", zh: "贷方科目", fr: "Compte crédité", es: "Cuenta del haber" }),
              pick(locale, { ko: '대변 금액', en: 'Cr Amount', ja: "貸方金額", zh: "贷方金额", fr: "Montant au crédit", es: "Importe del haber" }),
              '',
            ].map((h, i) => (
              <span key={i} className="text-xs font-bold text-muted-foreground">{h}</span>
            ))}
          </div>

          <div className="space-y-2 mb-4">
            {state.entries.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                onUpdate={(field, value) => dispatch({ type: 'UPDATE_ENTRY', id: entry.id, field, value })}
                onRemove={() => dispatch({ type: 'REMOVE_ENTRY', id: entry.id })}
                canRemove={state.entries.length > 1}
                locale={locale}
              />
            ))}
          </div>

          {state.entries.length < 10 && (
            <button
              onClick={() => dispatch({ type: 'ADD_ENTRY' })}
              className="w-full py-2.5 border-2 border-dashed border-border text-primary font-bold rounded-xl hover:border-border hover:bg-muted transition-colors text-sm"
              aria-label={pick(locale, { ko: '행 추가', en: 'Add row', ja: "行を追加", zh: "添加一行", fr: "Ajouter une ligne", es: "Añadir fila" })}
            >
              + {pick(locale, { ko: '행 추가', en: 'Add Row', ja: "行を追加", zh: "添加一行", fr: "Ajouter une ligne", es: "Añadir fila" })}
            </button>
          )}

          {/* Balance check */}
          <div className={`mt-4 p-3 rounded-xl border text-sm ${isBalanced ? 'bg-muted border-border text-foreground' : 'bg-muted border-border text-destructive'}`}
            role="status" aria-live="polite">
            <span className="font-bold mr-2">{isBalanced ? '✓' : '!'}</span>
            {pick(locale, { ko: `차변 합계 ${totalDebit.toLocaleString()}원 / 대변 합계 ${totalCredit.toLocaleString()}원 ${isBalanced ? '— 균형' : '— 불균형'}`, en: `Dr total ₩${totalDebit.toLocaleString()} / Cr total ₩${totalCredit.toLocaleString()} ${isBalanced ? '— Balanced' : '— Unbalanced'}`, ja: `借方合計 ₩${totalDebit.toLocaleString()} / 貸方合計 ₩${totalCredit.toLocaleString()} ${isBalanced ? '— 一致' : '— 不一致'}`, zh: `借方合计 ₩${totalDebit.toLocaleString()} / 贷方合计 ₩${totalCredit.toLocaleString()} ${isBalanced ? '— 平衡' : '— 不平衡'}`, fr: `Total débit ${totalDebit.toLocaleString()} ₩ / total crédit ${totalCredit.toLocaleString()} ₩ ${isBalanced ? '— équilibré' : '— déséquilibré'}`, es: `Total debe ${totalDebit.toLocaleString()} ₩ / total haber ${totalCredit.toLocaleString()} ₩ ${isBalanced ? '— cuadra' : '— no cuadra'}` })}
          </div>
        </div>
      )}

      {/* Tab: T-Accounts */}
      {state.activeTab === 'taccounts' && (
        <div role="tabpanel">
          {tAccounts.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-5 sm:py-8">
              {pick(locale, { ko: '분개를 입력하면 T계정이 표시됩니다.', en: 'Enter journal entries to see T-accounts.', ja: "仕訳を入力するとT勘定が表示されます。", zh: "输入分录后会显示T形账户。", fr: "Saisissez des écritures pour voir les comptes en T.", es: "Introduce asientos para ver las cuentas en T." })}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tAccounts.map((acc) => {
                const colors = getAccountColor(acc.account);
                const maxRows = Math.max(acc.debits.length, acc.credits.length, 1);
                return (
                  <div
                    key={acc.account}
                    className={`rounded-2xl border-2 overflow-hidden ${colors.border}`}
                    aria-label={`${accountLabel(acc.account, locale)} T-account`}
                  >
                    {/* Account name header */}
                    <div className={`px-3 py-2 flex items-center justify-between ${colors.bg}`}>
                      <span className={`text-sm font-bold ${colors.text}`}>{accountLabel(acc.account, locale)}</span>
                      <span className={`text-xs ${colors.text} opacity-70`}>{colors.label}</span>
                    </div>

                    {/* T shape */}
                    <div className="flex bg-card">
                      {/* Debit side */}
                      <div className="flex-1 border-r-2 border-input p-2">
                        <p className="text-xs font-bold text-muted-foreground mb-1">{pick(locale, { ko: '차변 (Dr)', en: 'Dr', ja: "借方 (Dr)", zh: "借方", fr: "D", es: "D" })}</p>
                        {acc.debits.length === 0 ? (
                          <div className="min-h-(--rows-h)" style={{ '--rows-h': `${maxRows * 24}px` } as React.CSSProperties} />
                        ) : (
                          acc.debits.map((d, i) => (
                            <div key={i} className="flex justify-between text-xs py-0.5">
                              <span className="text-muted-foreground">{d.date.slice(5)}</span>
                              <span className="font-bold text-foreground">{d.amount.toLocaleString()}</span>
                            </div>
                          ))
                        )}
                      </div>
                      {/* Credit side */}
                      <div className="flex-1 p-2">
                        <p className="text-xs font-bold text-muted-foreground mb-1">{pick(locale, { ko: '대변 (Cr)', en: 'Cr', ja: "貸方 (Cr)", zh: "贷方", fr: "C", es: "H" })}</p>
                        {acc.credits.length === 0 ? (
                          <div className="min-h-(--rows-h)" style={{ '--rows-h': `${maxRows * 24}px` } as React.CSSProperties} />
                        ) : (
                          acc.credits.map((c, i) => (
                            <div key={i} className="flex justify-between text-xs py-0.5">
                              <span className="text-muted-foreground">{c.date.slice(5)}</span>
                              <span className="font-bold text-destructive">{c.amount.toLocaleString()}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Balance row */}
                    <div className={`px-3 py-1.5 border-t-2 border-input ${colors.bg} flex justify-between`}>
                      <span className={`text-xs font-bold ${colors.text}`}>
                        {pick(locale, { ko: '잔액', en: 'Balance', ja: "残高", zh: "余额", fr: "Solde", es: "Saldo" })}
                      </span>
                      <span className={`text-xs font-bold ${colors.text}`}>
                        {acc.balance.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab: Trial Balance */}
      {state.activeTab === 'trialbalance' && (
        <div role="tabpanel">
          {tAccounts.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-5 sm:py-8">
              {pick(locale, { ko: '분개를 입력하면 잔액시산표가 표시됩니다.', en: 'Enter journal entries to see the trial balance.', ja: "仕訳を入力すると残高試算表が表示されます。", zh: "输入分录后会显示试算平衡表。", fr: "Saisissez des écritures pour voir la balance.", es: "Introduce asientos para ver el balance de comprobación." })}
            </p>
          ) : (
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <table className="w-full text-sm" aria-label={pick(locale, { ko: '잔액시산표', en: 'Trial Balance', ja: "残高試算表", zh: "试算平衡表", fr: "Balance", es: "Balance de comprobación" })}>
                <thead>
                  <tr className="bg-muted">
                    <th className="text-left px-4 py-3 text-xs font-bold text-foreground">
                      {pick(locale, { ko: '계정과목', en: 'Account', ja: "勘定科目", zh: "会计科目", fr: "Compte", es: "Cuenta" })}
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-bold text-foreground">
                      {pick(locale, { ko: '차변', en: 'Debit', ja: "借方", zh: "借方", fr: "Débit", es: "Debe" })}
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-bold text-destructive">
                      {pick(locale, { ko: '대변', en: 'Credit', ja: "貸方", zh: "贷方", fr: "Crédit", es: "Haber" })}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tAccounts.map((acc, idx) => (
                    <tr key={acc.account} className={idx % 2 === 0 ? 'bg-card' : 'bg-card'}>
                      <td className="px-4 py-2 text-muted-foreground">{accountLabel(acc.account, locale)}</td>
                      <td className="px-4 py-2 text-right font-bold text-foreground">
                        {acc.debitTotal > 0 ? acc.debitTotal.toLocaleString() : '—'}
                      </td>
                      <td className="px-4 py-2 text-right font-bold text-destructive">
                        {acc.creditTotal > 0 ? acc.creditTotal.toLocaleString() : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-muted border-t-2 border-border">
                    <td className="px-4 py-3 font-bold text-foreground">
                      {pick(locale, { ko: '합계', en: 'Total', ja: "合計", zh: "合计", fr: "Total", es: "Total" })}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-foreground">
                      {tAccounts.reduce((s, a) => s + a.debitTotal, 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-destructive">
                      {tAccounts.reduce((s, a) => s + a.creditTotal, 0).toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* Balance check */}
              <div
                className={`px-4 py-3 border-t flex items-center gap-2 text-sm font-bold ${
                  isBalanced ? 'bg-muted text-foreground' : 'bg-muted text-destructive'
                }`}
                role="status"
                aria-live="polite"
              >
                <span className="text-lg">{isBalanced ? '✓' : '!'}</span>
                {isBalanced
                  ? pick(locale, { ko: '차변 합계 = 대변 합계: 시산표가 맞습니다', en: 'Debit total = Credit total — Balanced', ja: '借方合計 = 貸方合計：試算表は一致しています', zh: '借方合计 = 贷方合计：试算平衡', fr: 'Total débit = total crédit : la balance est équilibrée', es: 'Total debe = total haber: la balanza cuadra' })
                  : pick(locale, { ko: '차변 합계 ≠ 대변 합계: 틀린 곳을 찾아보세요', en: 'Debit total ≠ Credit total — Check for errors', ja: '借方合計 ≠ 貸方合計：誤りを確認してください', zh: '借方合计 ≠ 贷方合计：请检查错误', fr: 'Total débit ≠ total crédit : vérifiez les écritures', es: 'Total debe ≠ total haber: revise los asientos' })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TAccountVisualizer;
