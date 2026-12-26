import React, { type CSSProperties, useState, useMemo } from 'react';
import { Card } from './size-ui';
import type { Locale } from '../../lib/i18n';
import { pick } from '../../lib/pick-locale';
import { calcRatios, type YearData } from '../../lib/finance/ratio-trend';

// ── Types ────────────────────────────────────────────────────────────────────

interface BSData {
  // Current assets
  cash: number;
  receivables: number;
  inventory: number;
  // Non-current assets
  ppe: number;
  intangibles: number;
  // Current liabilities
  payables: number;
  shortTermDebt: number;
  // Non-current liabilities
  longTermDebt: number;
  bonds: number;
  // Equity
  capital: number;
  retainedEarnings: number;
}

interface ISData {
  revenue: number;
  cogs: number;
  sga: number;
  interestExpense: number;
  incomeTax: number;
}

interface MarketData {
  marketCap: number;
}

interface CFData {
  depreciation: number;
  arIncrease: number;
  inventoryIncrease: number;
  apIncrease: number;
  capex: number;
  investmentAcquisition: number;
  debtIncrease: number;
  debtRepayment: number;
  dividendPaid: number;
  beginningCash: number;
}

// ── Input field component ─────────────────────────────────────────────────────

interface InputRowProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  unit?: string;
  readOnly?: boolean;
  highlight?: boolean;
}

const InputRow: React.FC<InputRowProps> = ({ label, value, onChange, unit = '억원', readOnly = false, highlight = false }) => (
  <div className={`flex items-center gap-2 py-1.5 border-b border-primary/30 ${highlight ? 'bg-primary/10 rounded-lg px-2' : ''}`}>
    <span className="flex-1 text-xs text-muted-foreground font-normal min-w-0">{label}</span>
    <div className="flex items-center gap-1 shrink-0">
      {readOnly ? (
        <span className="w-24 text-right text-sm font-bold text-primary pr-1">{value.toFixed(1)}</span>
      ) : (
        <input
          type="number"
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="w-24 text-right text-sm bg-card border border-primary/30 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-ring"
          aria-label={label}
        />
      )}
      <span className="text-xs text-muted-foreground w-8">{unit}</span>
    </div>
  </div>
);

// ── Ratio badge ───────────────────────────────────────────────────────────────

type RatioLevel = 'good' | 'warning' | 'danger' | 'info';

const levelColors: Record<RatioLevel, { bar: string; text: string; bg: string }> = {
  good:    { bar: 'bg-primary', text: 'text-primary', bg: 'bg-primary/10' },
  warning: { bar: 'bg-muted',   text: 'text-foreground',   bg: 'bg-muted'   },
  danger:  { bar: 'bg-destructive',    text: 'text-destructive',    bg: 'bg-destructive/10'    },
  info:    { bar: 'bg-primary/10',     text: 'text-primary',     bg: 'bg-primary/10'     },
};

const sourceBadgeClasses: Record<'BS' | 'IS' | 'MKT' | 'DERIVED', string> = {
  BS: 'bg-primary/10 text-primary border-primary/30',
  IS: 'bg-primary/10 text-primary border-primary/30',
  MKT: 'bg-muted text-foreground border-border',
  DERIVED: 'bg-primary/10 text-primary border-primary/30',
};

interface RatioGaugeProps {
  label: string;
  value: number;
  unit: string;
  level: RatioLevel;
  description: string;
  barPct: number; // 0-100 for visual
}

const RatioGauge: React.FC<RatioGaugeProps> = ({ label, value, unit, level, description, barPct }) => {
  const colors = levelColors[level];
  const levelLabel: Record<RatioLevel, string> = { good: '우수', warning: '보통', danger: '위험', info: '참고' };
  return (
    <div className={`rounded-2xl border border-border p-4 ${colors.bg}`}>
      <div className="flex items-start justify-between mb-2">
        <span className="text-xs font-bold text-foreground">{label}</span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} border border-current`}>
          {levelLabel[level]}
        </span>
      </div>
      <div className="flex items-end gap-1 mb-2">
        <span className={`text-2xl font-bold ${colors.text}`}>
          {isFinite(value) ? value.toFixed(1) : '—'}
        </span>
        <span className="text-xs text-muted-foreground mb-1">{unit}</span>
      </div>
      <div className="w-full h-2 bg-muted rounded-full overflow-hidden mb-2">
        <div
          className={`w-(--w) h-full rounded-full transition-all duration-500 ${colors.bar}`}
          style={{ '--w': `${Math.min(Math.max(barPct, 0), 100)}%` } as CSSProperties}
          role="progressbar"
          aria-valuenow={barPct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
};

// ── Section header ────────────────────────────────────────────────────────────

const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center gap-2 mb-3 mt-5 first:mt-0">
    <div className="w-1 h-4 bg-primary rounded-full" />
    <h3 className="text-xs font-bold text-primary uppercase tracking-wider">{title}</h3>
  </div>
);

const SourceBadge: React.FC<{ label: 'B/S' | 'I/S' | 'MKT' | 'DERIVED' }> = ({ label }) => {
  const key = label === 'B/S' ? 'BS' : label === 'I/S' ? 'IS' : label === 'MKT' ? 'MKT' : 'DERIVED';
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-bold ${sourceBadgeClasses[key]}`}>
      {label}
    </span>
  );
};

interface FormulaNode {
  label: string;
  value: number;
  unit?: string;
  source: 'B/S' | 'I/S' | 'MKT' | 'DERIVED';
}

interface FormulaFlowCardProps {
  title: string;
  formula: string;
  takeaway: string;
  nodes: FormulaNode[];
  result: { label: string; value: number; unit: string };
}

const FormulaFlowCard: React.FC<FormulaFlowCardProps> = ({ title, formula, takeaway, nodes, result }) => (
  <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div>
        <h4 className="text-sm font-bold text-foreground">{title}</h4>
        <p className="mt-1 text-xs text-muted-foreground">{formula}</p>
      </div>
      <div className="text-right">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{result.label}</p>
        <p className="text-lg font-bold text-primary">
          {isFinite(result.value) ? result.value.toFixed(1) : '—'}
          <span className="ml-1 text-xs font-normal text-muted-foreground">{result.unit}</span>
        </p>
      </div>
    </div>

    <div className="mt-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {nodes.map((node) => (
        <div key={node.label} className="rounded-xl border border-border bg-card p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-foreground">{node.label}</span>
            <SourceBadge label={node.source} />
          </div>
          <p className="mt-2 text-base font-bold text-foreground">
            {node.value.toFixed(1)}
            <span className="ml-1 text-xs font-normal text-muted-foreground">{node.unit ?? '억원'}</span>
          </p>
        </div>
      ))}
    </div>

    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{takeaway}</p>
  </div>
);

// ── Tab button ────────────────────────────────────────────────────────────────

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const TabButton: React.FC<TabButtonProps> = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-3 py-2 text-xs font-bold rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      active
        ? 'bg-primary text-white shadow-sm'
        : 'bg-primary/10 text-primary hover:bg-primary/10'
    }`}
    aria-selected={active}
    role="tab"
  >
    {children}
  </button>
);

// ── Main component ────────────────────────────────────────────────────────────

export const FinancialStatementAnalyzer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<0 | 1 | 2>(0);

  // B/S + I/S state
  const [bs, setBS] = useState<BSData>({
    cash: 500, receivables: 300, inventory: 200,
    ppe: 800, intangibles: 100,
    payables: 200, shortTermDebt: 150,
    longTermDebt: 400, bonds: 100,
    capital: 500, retainedEarnings: 550,
  });

  const [is, setIS] = useState<ISData>({
    revenue: 2000, cogs: 1200, sga: 300,
    interestExpense: 30, incomeTax: 60,
  });

  const [market, setMarket] = useState<MarketData>({
    marketCap: 1800,
  });

  // Cash flow state
  const [cf, setCF] = useState<CFData>({
    depreciation: 80,
    arIncrease: 20,
    inventoryIncrease: 10,
    apIncrease: 15,
    capex: 120,
    investmentAcquisition: 50,
    debtIncrease: 100,
    debtRepayment: 80,
    dividendPaid: 30,
    beginningCash: 450,
  });

  // ── Derived values ─────────────────────────────────────────────────────────

  const derived = useMemo(() => {
    const currentAssets = bs.cash + bs.receivables + bs.inventory;
    const nonCurrentAssets = bs.ppe + bs.intangibles;
    const totalAssets = currentAssets + nonCurrentAssets;
    const currentLiabilities = bs.payables + bs.shortTermDebt;
    const nonCurrentLiabilities = bs.longTermDebt + bs.bonds;
    const totalLiabilities = currentLiabilities + nonCurrentLiabilities;
    const equity = bs.capital + bs.retainedEarnings;

    const grossProfit = is.revenue - is.cogs;
    const ebit = grossProfit - is.sga;
    const ebt = ebit - is.interestExpense;
    const netIncome = ebt - is.incomeTax;

    // Ratios
    const currentRatio = currentLiabilities > 0 ? (currentAssets / currentLiabilities) * 100 : 0;
    const quickRatio = currentLiabilities > 0 ? ((currentAssets - bs.inventory) / currentLiabilities) * 100 : 0;
    const debtRatio = equity > 0 ? (totalLiabilities / equity) * 100 : 0;
    const interestCoverage = is.interestExpense > 0 ? ebit / is.interestExpense : 0;
    const roe = equity > 0 ? (netIncome / equity) * 100 : 0;
    const roa = totalAssets > 0 ? (netIncome / totalAssets) * 100 : 0;
    const operatingMargin = is.revenue > 0 ? (ebit / is.revenue) * 100 : 0;
    const grossMargin = is.revenue > 0 ? (grossProfit / is.revenue) * 100 : 0;
    const assetTurnover = totalAssets > 0 ? is.revenue / totalAssets : 0;
    const equityMultiplier = equity > 0 ? totalAssets / equity : 0;
    const netMargin = is.revenue > 0 ? (netIncome / is.revenue) * 100 : 0;
    const per = netIncome > 0 ? market.marketCap / netIncome : 0;
    const priceToBook = equity > 0 ? market.marketCap / equity : 0;
    const dupontRoe = (netMargin / 100) * assetTurnover * equityMultiplier * 100;

    return {
      currentAssets, nonCurrentAssets, totalAssets,
      currentLiabilities, nonCurrentLiabilities, totalLiabilities, equity,
      grossProfit, ebit, ebt, netIncome,
      currentRatio, quickRatio, debtRatio, interestCoverage,
      roe, roa, operatingMargin, grossMargin,
      assetTurnover, equityMultiplier, netMargin, per, priceToBook, dupontRoe,
    };
  }, [bs, is, market]);

  const cfDerived = useMemo(() => {
    const operatingCF = derived.netIncome + cf.depreciation
      - cf.arIncrease - cf.inventoryIncrease + cf.apIncrease;
    const investingCF = -(cf.capex + cf.investmentAcquisition);
    const financingCF = cf.debtIncrease - cf.debtRepayment - cf.dividendPaid;
    const endingCash = cf.beginningCash + operatingCF + investingCF + financingCF;
    const fcf = operatingCF - cf.capex;
    const ebitda = derived.ebit + cf.depreciation;

    return { operatingCF, investingCF, financingCF, endingCash, fcf, ebitda };
  }, [derived, cf]);

  // ── Gauge helpers ──────────────────────────────────────────────────────────

  const getCRLevel = (v: number): RatioLevel => v >= 200 ? 'good' : v >= 100 ? 'warning' : 'danger';
  const getQRLevel = (v: number): RatioLevel => v >= 100 ? 'good' : v >= 50 ? 'warning' : 'danger';
  const getDebtLevel = (v: number): RatioLevel => v <= 100 ? 'good' : v <= 200 ? 'warning' : 'danger';
  const getROELevel = (v: number): RatioLevel => v >= 15 ? 'good' : v >= 8 ? 'warning' : 'danger';

  const clampPct = (v: number, max: number) => Math.min((v / max) * 100, 100);

  const bsUpdater = (field: keyof BSData) => (v: number) => setBS(prev => ({ ...prev, [field]: v }));
  const isUpdater = (field: keyof ISData) => (v: number) => setIS(prev => ({ ...prev, [field]: v }));
  const cfUpdater = (field: keyof CFData) => (v: number) => setCF(prev => ({ ...prev, [field]: v }));
  const marketUpdater = (field: keyof MarketData) => (v: number) => setMarket(prev => ({ ...prev, [field]: v }));

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <Card className="bg-card border border-primary/30 shadow-xl rounded-2xl overflow-hidden mt-5 sm:mt-8">
      {/* Header */}
      <div className="bg-primary px-4 sm:px-6 py-5">
        <h2 className="text-lg font-bold text-white">재무제표 분석기</h2>
        <p className="text-xs text-white/80 mt-1">재무상태표 · 손익계산서 · 현금흐름표 · 비율 벤치마크</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 px-4 sm:px-6 pt-4 pb-0" role="tablist" aria-label="재무제표 분석 탭">
        <TabButton active={activeTab === 0} onClick={() => setActiveTab(0)}>B/S + I/S</TabButton>
        <TabButton active={activeTab === 1} onClick={() => setActiveTab(1)}>현금흐름표</TabButton>
        <TabButton active={activeTab === 2} onClick={() => setActiveTab(2)}>비율 벤치마크</TabButton>
      </div>

      <div className="px-4 sm:px-6 pb-6 pt-4">

        {/* ── Tab 0: B/S + I/S ── */}
        {activeTab === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Inputs */}
            <div>
              <SectionHeader title="재무상태표 (B/S)" />

              <div className="mb-2">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">유동자산</p>
                <InputRow label="현금 및 단기투자" value={bs.cash} onChange={bsUpdater('cash')} />
                <InputRow label="매출채권" value={bs.receivables} onChange={bsUpdater('receivables')} />
                <InputRow label="재고자산" value={bs.inventory} onChange={bsUpdater('inventory')} />
              </div>

              <div className="mb-2">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">비유동자산</p>
                <InputRow label="유형자산 (PPE)" value={bs.ppe} onChange={bsUpdater('ppe')} />
                <InputRow label="무형자산" value={bs.intangibles} onChange={bsUpdater('intangibles')} />
              </div>

              <div className="mb-2">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">유동부채</p>
                <InputRow label="매입채무" value={bs.payables} onChange={bsUpdater('payables')} />
                <InputRow label="단기차입금" value={bs.shortTermDebt} onChange={bsUpdater('shortTermDebt')} />
              </div>

              <div className="mb-2">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">비유동부채</p>
                <InputRow label="장기차입금" value={bs.longTermDebt} onChange={bsUpdater('longTermDebt')} />
                <InputRow label="사채" value={bs.bonds} onChange={bsUpdater('bonds')} />
              </div>

              <div className="mb-2">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">자본</p>
                <InputRow label="자본금" value={bs.capital} onChange={bsUpdater('capital')} />
                <InputRow label="이익잉여금" value={bs.retainedEarnings} onChange={bsUpdater('retainedEarnings')} />
              </div>

              <SectionHeader title="손익계산서 (I/S)" />
              <InputRow label="매출액" value={is.revenue} onChange={isUpdater('revenue')} />
              <InputRow label="매출원가" value={is.cogs} onChange={isUpdater('cogs')} />
              <InputRow label="판매관리비 (SG&A)" value={is.sga} onChange={isUpdater('sga')} />
              <InputRow label="매출총이익" value={derived.grossProfit} onChange={() => {}} readOnly highlight />
              <InputRow label="영업이익 (EBIT)" value={derived.ebit} onChange={() => {}} readOnly highlight />
              <InputRow label="이자비용" value={is.interestExpense} onChange={isUpdater('interestExpense')} />
              <InputRow label="법인세비용" value={is.incomeTax} onChange={isUpdater('incomeTax')} />
              <InputRow label="당기순이익" value={derived.netIncome} onChange={() => {}} readOnly highlight />

              <SectionHeader title="시장 정보 (MKT)" />
              <InputRow label="시가총액" value={market.marketCap} onChange={marketUpdater('marketCap')} />
            </div>

            {/* Right: Ratios */}
            <div>
              <SectionHeader title="요약 재무 지표" />
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[
                  { label: '총자산', value: derived.totalAssets, color: 'text-foreground' },
                  { label: '총부채', value: derived.totalLiabilities, color: 'text-destructive' },
                  { label: '자본 합계', value: derived.equity, color: 'text-primary' },
                  { label: '매출총이익', value: derived.grossProfit, color: 'text-primary' },
                  { label: '시가총액', value: market.marketCap, color: 'text-foreground' },
                  { label: '순이익률', value: derived.netMargin, color: 'text-primary', unit: '%' },
                ].map(item => (
                  <div key={item.label} className="rounded-xl bg-card border border-border p-3">
                    <p className="text-xs text-muted-foreground font-bold">{item.label}</p>
                    <p className={`text-lg font-bold ${item.color}`}>{item.value.toFixed(1)}<span className="text-xs font-normal text-muted-foreground ml-1">{item.unit ?? '억원'}</span></p>
                  </div>
                ))}
              </div>

              <SectionHeader title="주요 재무 비율" />
              <div className="space-y-2">
                {[
                  { label: '유동비율', value: derived.currentRatio, unit: '%', formula: '유동자산 / 유동부채' },
                  { label: '당좌비율', value: derived.quickRatio, unit: '%', formula: '(유동자산-재고) / 유동부채' },
                  { label: '부채비율', value: derived.debtRatio, unit: '%', formula: '총부채 / 자본' },
                  { label: '이자보상배율', value: derived.interestCoverage, unit: '배', formula: '영업이익 / 이자비용' },
                  { label: 'ROE', value: derived.roe, unit: '%', formula: '당기순이익 / 자본' },
                  { label: 'ROA', value: derived.roa, unit: '%', formula: '당기순이익 / 총자산' },
                  { label: 'PER', value: derived.per, unit: '배', formula: '시가총액 / 당기순이익' },
                  { label: 'PBR', value: derived.priceToBook, unit: '배', formula: '시가총액 / 자본' },
                  { label: '영업이익률', value: derived.operatingMargin, unit: '%', formula: '영업이익 / 매출액' },
                  { label: '매출총이익률', value: derived.grossMargin, unit: '%', formula: '매출총이익 / 매출액' },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between py-1.5 border-b border-primary/30">
                    <div>
                      <span className="text-xs font-bold text-foreground">{item.label}</span>
                      <span className="text-xs text-muted-foreground ml-2">{item.formula}</span>
                    </div>
                    <span className="text-sm font-bold text-primary tabular-nums">
                      {isFinite(item.value) ? item.value.toFixed(1) : '—'}{item.unit}
                    </span>
                  </div>
                ))}
              </div>

              <SectionHeader title="숫자가 비율로 바뀌는 흐름" />
              <div className="space-y-3">
                <FormulaFlowCard
                  title="매출총이익률"
                  formula="(매출액 - 매출원가) / 매출액 × 100"
                  takeaway="매출총이익률은 제품 자체의 마진을 봅니다. 원가 통제가 흔들리면 가장 먼저 무너지는 비율입니다."
                  nodes={[
                    { label: '매출액', value: is.revenue, source: 'I/S' },
                    { label: '매출원가', value: is.cogs, source: 'I/S' },
                    { label: '매출총이익', value: derived.grossProfit, source: 'DERIVED' },
                  ]}
                  result={{ label: '매출총이익률', value: derived.grossMargin, unit: '%' }}
                />
                <FormulaFlowCard
                  title="ROE"
                  formula="당기순이익 / 자본 × 100"
                  takeaway="ROE는 주주가 맡긴 자본이 얼마나 효율적으로 불어났는지를 보여줍니다. 다만 레버리지가 큰 기업은 ROE가 부풀려질 수 있습니다."
                  nodes={[
                    { label: '당기순이익', value: derived.netIncome, source: 'I/S' },
                    { label: '자본', value: derived.equity, source: 'B/S' },
                    { label: '레버리지', value: derived.equityMultiplier, unit: '배', source: 'DERIVED' },
                  ]}
                  result={{ label: 'ROE', value: derived.roe, unit: '%' }}
                />
                <FormulaFlowCard
                  title="ROA"
                  formula="당기순이익 / 총자산 × 100"
                  takeaway="ROA는 기업이 가진 전체 자산이 얼마나 이익으로 바뀌는지 보는 비율입니다. 자산이 무거운 업종일수록 낮게 나올 수 있습니다."
                  nodes={[
                    { label: '당기순이익', value: derived.netIncome, source: 'I/S' },
                    { label: '총자산', value: derived.totalAssets, source: 'B/S' },
                    { label: '총자산회전율', value: derived.assetTurnover, unit: '회', source: 'DERIVED' },
                  ]}
                  result={{ label: 'ROA', value: derived.roa, unit: '%' }}
                />
                <FormulaFlowCard
                  title="PER"
                  formula="시가총액 / 당기순이익"
                  takeaway="PER은 시장이 현재 이익에 몇 배의 가격을 붙이는지 보여줍니다. 성장 기대가 크면 높고, 이익이 흔들리면 해석이 더 까다로워집니다."
                  nodes={[
                    { label: '시가총액', value: market.marketCap, source: 'MKT' },
                    { label: '당기순이익', value: derived.netIncome, source: 'I/S' },
                    { label: 'PBR', value: derived.priceToBook, unit: '배', source: 'DERIVED' },
                  ]}
                  result={{ label: 'PER', value: derived.per, unit: '배' }}
                />
              </div>

              <SectionHeader title="ROE 분해 보기" />
              <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4">
                <p className="text-xs font-bold text-primary">듀퐁 분석: 순이익률 × 총자산회전율 × 레버리지 = ROE</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-4">
                  <div className="rounded-xl bg-card p-3">
                    <p className="text-xs font-bold text-muted-foreground">순이익률</p>
                    <p className="text-lg font-bold text-primary">{derived.netMargin.toFixed(1)}%</p>
                  </div>
                  <div className="rounded-xl bg-card p-3">
                    <p className="text-xs font-bold text-muted-foreground">총자산회전율</p>
                    <p className="text-lg font-bold text-primary">{derived.assetTurnover.toFixed(2)}회</p>
                  </div>
                  <div className="rounded-xl bg-card p-3">
                    <p className="text-xs font-bold text-muted-foreground">레버리지</p>
                    <p className="text-lg font-bold text-foreground">{derived.equityMultiplier.toFixed(2)}배</p>
                  </div>
                  <div className="rounded-xl bg-primary p-3">
                    <p className="text-xs font-bold text-primary">분해된 ROE</p>
                    <p className="text-lg font-bold text-white">{derived.dupontRoe.toFixed(1)}%</p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  ROE를 숫자 하나로 보지 말고, 이익률이 좋은 기업인지, 자산을 빠르게 돌리는 기업인지, 부채를 크게 쓰는 기업인지로 분해해 읽는 습관이 중요합니다.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 1: Cash Flow ── */}
        {activeTab === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <SectionHeader title="영업활동 조정 항목" />
              <InputRow label="당기순이익 (I/S 연동)" value={derived.netIncome} onChange={() => {}} readOnly highlight />
              <InputRow label="감가상각비 (비현금 가산)" value={cf.depreciation} onChange={cfUpdater('depreciation')} />

              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-3 mb-1">운전자본 변동</p>
              <InputRow label="매출채권 증가 (-)" value={cf.arIncrease} onChange={cfUpdater('arIncrease')} />
              <InputRow label="재고자산 증가 (-)" value={cf.inventoryIncrease} onChange={cfUpdater('inventoryIncrease')} />
              <InputRow label="매입채무 증가 (+)" value={cf.apIncrease} onChange={cfUpdater('apIncrease')} />

              <SectionHeader title="투자활동" />
              <InputRow label="유형자산 취득 (-)" value={cf.capex} onChange={cfUpdater('capex')} />
              <InputRow label="투자자산 취득 (-)" value={cf.investmentAcquisition} onChange={cfUpdater('investmentAcquisition')} />

              <SectionHeader title="재무활동" />
              <InputRow label="차입금 증가 (+)" value={cf.debtIncrease} onChange={cfUpdater('debtIncrease')} />
              <InputRow label="차입금 상환 (-)" value={cf.debtRepayment} onChange={cfUpdater('debtRepayment')} />
              <InputRow label="배당금 지급 (-)" value={cf.dividendPaid} onChange={cfUpdater('dividendPaid')} />

              <SectionHeader title="기초 현금" />
              <InputRow label="기초 현금 잔액" value={cf.beginningCash} onChange={cfUpdater('beginningCash')} />
            </div>

            <div>
              <SectionHeader title="현금흐름 요약" />
              <div className="space-y-3">
                {[
                  { label: '영업활동현금흐름 (OCF)', value: cfDerived.operatingCF, positive: cfDerived.operatingCF >= 0 },
                  { label: '투자활동현금흐름', value: cfDerived.investingCF, positive: cfDerived.investingCF >= 0 },
                  { label: '재무활동현금흐름', value: cfDerived.financingCF, positive: cfDerived.financingCF >= 0 },
                ].map(item => (
                  <div key={item.label} className={`rounded-2xl p-4 border ${item.positive ? 'bg-primary/10 border-primary/30' : 'bg-destructive/10 border-destructive/30'}`}>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{item.label}</p>
                    <p className={`text-2xl font-bold mt-1 ${item.positive ? 'text-primary' : 'text-destructive'}`}>
                      {item.positive ? '+' : ''}{item.value.toFixed(1)} <span className="text-sm font-normal text-muted-foreground">억원</span>
                    </p>
                  </div>
                ))}

                <div className="border-t border-border pt-3 mt-3 space-y-2">
                  <div className="flex justify-between items-center py-1 border-b border-border">
                    <span className="text-xs font-bold text-muted-foreground">기말 현금</span>
                    <span className="text-sm font-bold text-foreground tabular-nums">{cfDerived.endingCash.toFixed(1)} 억원</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-border">
                    <span className="text-xs font-bold text-muted-foreground">FCF (잉여현금흐름)</span>
                    <span className={`text-sm font-bold tabular-nums ${cfDerived.fcf >= 0 ? 'text-primary' : 'text-destructive'}`}>
                      {cfDerived.fcf >= 0 ? '+' : ''}{cfDerived.fcf.toFixed(1)} 억원
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-xs font-bold text-muted-foreground">EBITDA</span>
                    <span className="text-sm font-bold text-primary tabular-nums">{cfDerived.ebitda.toFixed(1)} 억원</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-card border border-border p-4 mt-2">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">현금흐름 패턴 해석</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {cfDerived.operatingCF > 0 && cfDerived.investingCF < 0 && cfDerived.financingCF < 0
                      ? '성숙 기업 패턴: 영업흑자로 투자와 부채상환 모두 충당.'
                      : cfDerived.operatingCF > 0 && cfDerived.investingCF < 0 && cfDerived.financingCF > 0
                      ? '성장 기업 패턴: 외부자금 조달로 적극 투자 진행 중.'
                      : cfDerived.operatingCF < 0
                      ? '주의 필요: 영업활동 자체에서 현금이 유출되고 있습니다.'
                      : '현금흐름을 종합적으로 검토하세요.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 2: Benchmarks ── */}
        {activeTab === 2 && (
          <div>
            <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
              B/S + I/S 탭의 값을 기반으로 계산됩니다. 한국 상장사 평균 기준으로 색상 신호를 표시합니다.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <RatioGauge
                label="유동비율 (Current Ratio)"
                value={derived.currentRatio}
                unit="%"
                level={getCRLevel(derived.currentRatio)}
                description="유동자산/유동부채. ≥200% 우수 | 100~200% 보통 | <100% 위험"
                barPct={clampPct(derived.currentRatio, 300)}
              />
              <RatioGauge
                label="당좌비율 (Quick Ratio)"
                value={derived.quickRatio}
                unit="%"
                level={getQRLevel(derived.quickRatio)}
                description="(유동자산-재고)/유동부채. ≥100% 우수 | 50~100% 보통 | <50% 위험"
                barPct={clampPct(derived.quickRatio, 200)}
              />
              <RatioGauge
                label="부채비율 (D/E Ratio)"
                value={derived.debtRatio}
                unit="%"
                level={getDebtLevel(derived.debtRatio)}
                description="총부채/자본. ≤100% 우수 | 100~200% 보통 | >200% 위험"
                barPct={Math.min((derived.debtRatio / 300) * 100, 100)}
              />
              <RatioGauge
                label="이자보상배율"
                value={derived.interestCoverage}
                unit="배"
                level={derived.interestCoverage >= 3 ? 'good' : derived.interestCoverage >= 1.5 ? 'warning' : 'danger'}
                description="영업이익/이자비용. ≥3배 우수 | 1.5~3배 보통 | <1.5배 위험"
                barPct={clampPct(derived.interestCoverage, 10)}
              />
              <RatioGauge
                label="ROE (자기자본이익률)"
                value={derived.roe}
                unit="%"
                level={getROELevel(derived.roe)}
                description="당기순이익/자본. ≥15% 우수 | 8~15% 보통 | <8% 낮음"
                barPct={clampPct(derived.roe, 30)}
              />
              <RatioGauge
                label="ROA (총자산이익률)"
                value={derived.roa}
                unit="%"
                level={derived.roa >= 5 ? 'good' : derived.roa >= 2 ? 'warning' : 'danger'}
                description="당기순이익/총자산. ≥5% 우수 | 2~5% 보통 | <2% 낮음"
                barPct={clampPct(derived.roa, 15)}
              />
              <RatioGauge
                label="PER (주가수익비율)"
                value={derived.per}
                unit="배"
                level={derived.per > 0 && derived.per <= 15 ? 'good' : derived.per <= 25 ? 'warning' : 'danger'}
                description="시가총액/당기순이익. 낮을수록 저평가 가능성, 높을수록 성장 기대 반영"
                barPct={clampPct(derived.per, 40)}
              />
              <RatioGauge
                label="영업이익률"
                value={derived.operatingMargin}
                unit="%"
                level={derived.operatingMargin >= 10 ? 'good' : derived.operatingMargin >= 5 ? 'warning' : 'danger'}
                description="영업이익/매출액. ≥10% 우수 | 5~10% 보통 | <5% 낮음"
                barPct={clampPct(derived.operatingMargin, 30)}
              />
              <RatioGauge
                label="매출총이익률"
                value={derived.grossMargin}
                unit="%"
                level={derived.grossMargin >= 30 ? 'good' : derived.grossMargin >= 15 ? 'warning' : 'danger'}
                description="(매출-원가)/매출액. ≥30% 우수 | 15~30% 보통 | <15% 낮음"
                barPct={clampPct(derived.grossMargin, 60)}
              />
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

// ── FinancialRatioTrendAnalyzer ───────────────────────────────────────────────

const DEFAULT_YEARS: YearData[] = [
  { label: '2022', currentAssets: 500, currentLiabilities: 300, totalAssets: 1200, totalLiabilities: 600, equity: 600, operatingIncome: 80, netIncome: 60, revenue: 800 },
  { label: '2023', currentAssets: 550, currentLiabilities: 280, totalAssets: 1300, totalLiabilities: 580, equity: 720, operatingIncome: 100, netIncome: 75, revenue: 950 },
  { label: '2024', currentAssets: 620, currentLiabilities: 260, totalAssets: 1450, totalLiabilities: 550, equity: 900, operatingIncome: 130, netIncome: 95, revenue: 1100 },
];

const RATIO_NAMES: Record<string, Record<'ja' | 'zh' | 'fr' | 'es', string>> = {
  "Current Ratio": { ja: "流動比率", zh: "流动比率", fr: "Ratio de liquidité générale", es: "Ratio de liquidez" },
  "Debt Ratio": { ja: "負債比率", zh: "负债比率", fr: "Ratio d’endettement", es: "Ratio de endeudamiento" },
  "Equity Ratio": { ja: "自己資本比率", zh: "权益比率", fr: "Ratio d’autonomie financière", es: "Ratio de solvencia" },
  "ROA": { ja: "総資産利益率（ROA）", zh: "总资产收益率（ROA）", fr: "Rentabilité des actifs (ROA)", es: "Rentabilidad del activo (ROA)" },
  "ROE": { ja: "自己資本利益率（ROE）", zh: "净资产收益率（ROE）", fr: "Rentabilité des capitaux propres (ROE)", es: "Rentabilidad financiera (ROE)" },
  "Operating Margin": { ja: "営業利益率", zh: "营业利润率", fr: "Marge d’exploitation", es: "Margen operativo" },
  "Net Margin": { ja: "純利益率", zh: "净利率", fr: "Marge nette", es: "Margen neto" },
  "Asset Turnover": { ja: "総資産回転率", zh: "总资产周转率", fr: "Rotation des actifs", es: "Rotación de activos" },
};
const ratioName = (r: { name: string; nameEn: string }, locale: Locale): string =>
  locale === 'ko' ? r.name : locale === 'en' ? r.nameEn : RATIO_NAMES[r.nameEn]?.[locale] ?? r.nameEn;

function getRatioColor(value: number, benchmark: number, higherIsBetter: boolean): string {
  const ratio = value / benchmark;
  if (higherIsBetter) {
    if (ratio >= 1.2) return 'bg-primary';
    if (ratio >= 0.8) return 'bg-muted';
    return 'bg-destructive/10';
  } else {
    if (ratio <= 0.8) return 'bg-primary';
    if (ratio <= 1.2) return 'bg-muted';
    return 'bg-destructive/10';
  }
}

function getRatioTextColor(value: number, benchmark: number, higherIsBetter: boolean): string {
  const ratio = value / benchmark;
  if (higherIsBetter) {
    if (ratio >= 1.2) return 'text-primary';
    if (ratio >= 0.8) return 'text-foreground';
    return 'text-destructive';
  } else {
    if (ratio <= 0.8) return 'text-primary';
    if (ratio <= 1.2) return 'text-foreground';
    return 'text-destructive';
  }
}

interface TrendYearInputProps {
  year: YearData;
  idx: number;
  onChange: (idx: number, field: keyof YearData, value: string) => void;
  locale: Locale;
}

const TrendYearInput: React.FC<TrendYearInputProps> = ({ year, idx, onChange, locale }) => {
  const fields: Array<{ key: keyof YearData } & Record<Locale, string>> = [
    { key: 'currentAssets', ko: '유동자산', en: 'Current Assets', ja: "流動資産", zh: "流动资产", fr: "Actif circulant", es: "Activo corriente" },
    { key: 'currentLiabilities', ko: '유동부채', en: 'Current Liab.', ja: "流動負債", zh: "流动负债", fr: "Passif circulant", es: "Pasivo corriente" },
    { key: 'totalAssets', ko: '총자산', en: 'Total Assets', ja: "総資産", zh: "总资产", fr: "Total de l’actif", es: "Activo total" },
    { key: 'totalLiabilities', ko: '총부채', en: 'Total Liab.', ja: "負債合計", zh: "总负债", fr: "Total des dettes", es: "Pasivo total" },
    { key: 'equity', ko: '자본', en: 'Equity', ja: "純資産", zh: "所有者权益", fr: "Capitaux propres", es: "Patrimonio neto" },
    { key: 'operatingIncome', ko: '영업이익', en: 'Oper. Income', ja: "営業利益", zh: "营业利润", fr: "Résultat d’exploitation", es: "Resultado de explotación" },
    { key: 'netIncome', ko: '순이익', en: 'Net Income', ja: "当期純利益", zh: "净利润", fr: "Résultat net", es: "Resultado neto" },
    { key: 'revenue', ko: '매출액', en: 'Revenue', ja: "売上高", zh: "营业收入", fr: "Chiffre d’affaires", es: "Ventas" },
  ];

  return (
    <div className="bg-card border border-primary/30 rounded-2xl p-4">
      <div className="mb-3">
        <label className="text-xs text-muted-foreground block mb-1">{pick(locale, { ko: '연도', en: 'Year', ja: "年度", zh: "年度", fr: "Année", es: "Año" })}</label>
        <input
          type="text"
          value={year.label}
          onChange={(e) => onChange(idx, 'label', e.target.value)}
          className="w-full border border-primary/30 rounded-xl px-3 py-1.5 text-sm font-bold text-primary focus:outline-none focus:ring-2 focus:ring-ring"
          aria-label={pick(locale, { ko: '연도', en: 'Year label', ja: "年度", zh: "年度", fr: "Année", es: "Año" })}
        />
      </div>
      <div className="space-y-2">
        {fields.map((f) => (
          <div key={f.key} className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground w-24 shrink-0">{f[locale] ?? f.en}</span>
            <input
              type="number"
              value={year[f.key]}
              onChange={(e) => onChange(idx, f.key, e.target.value)}
              className="flex-1 border border-primary/30 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
              aria-label={`${f[locale] ?? f.en} ${year.label}`}
            />
            <span className="text-xs text-muted-foreground w-8">{pick(locale, { ko: '억원', en: '100M ₩', ja: "億ウォン", zh: "亿韩元", fr: "100 M ₩", es: "100 M ₩" })}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const FinancialRatioTrendAnalyzer: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
  const [years, setYears] = React.useState<YearData[]>(DEFAULT_YEARS);
  const [activeView, setActiveView] = React.useState<'input' | 'ratios'>('ratios');

  const handleChange = React.useCallback((idx: number, field: keyof YearData, value: string) => {
    setYears((prev) => {
      const next = [...prev];
      next[idx] = {
        ...next[idx],
        [field]: field === 'label' ? value : parseFloat(value) || 0,
      };
      return next;
    });
  }, []);

  const ratios = React.useMemo(() => calcRatios(years), [years]);

  return (
    <div className="my-6">
      <h2 className="sr-only">
        {pick(locale, { ko: '재무비율 추세 분석기', en: 'Financial Ratio Trend Analyzer', ja: "財務比率トレンド分析", zh: "财务比率趋势分析", fr: "Analyse de l’évolution des ratios financiers", es: "Análisis de la evolución de ratios financieros" })}
      </h2>
      <p className="text-sm text-primary mb-6">
        {pick(locale, { ko: '3년치 재무 숫자를 넣으면 주요 재무비율 8개가 어떻게 바뀌었는지, 기준값과 비교해 보여 줍니다.', en: 'Enter 3 years of financial data to auto-display 8 key ratio trends vs benchmarks.', ja: "3年分の財務データを入力すると、主要な財務比率8つの推移を目安と比べて表示します。", zh: "输入3年的财务数据，即可查看8项主要财务比率的变化趋势及与参考值的对比。", fr: "Saisissez trois années de données financières pour voir l’évolution de 8 ratios clés par rapport aux repères.", es: "Introduzca tres años de datos financieros para ver la evolución de 8 ratios clave frente a valores de referencia." })}
      </p>

      {/* View toggle */}
      <div className="flex gap-2 mb-6" role="group" aria-label={pick(locale, { ko: '보기 선택', en: 'View selection', ja: "表示の切り替え", zh: "切换视图", fr: "Choix de la vue", es: "Elegir vista" })}>
        {([['input', { ko: '데이터 입력', en: 'Input Data', ja: 'データ入力', zh: '输入数据', fr: 'Saisie des données', es: 'Introducir datos' }], ['ratios', { ko: '비율 분석', en: 'Ratio Analysis', ja: '比率分析', zh: '比率分析', fr: 'Analyse des ratios', es: 'Análisis de ratios' }]] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setActiveView(key as 'input' | 'ratios')}
            aria-pressed={activeView === key}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold border transition-colors ${
              activeView === key
                ? 'bg-primary text-white border-primary'
                : 'bg-card text-primary border-primary/30 hover:bg-primary/10'
            }`}
          >
            {pick(locale, label)}
          </button>
        ))}
      </div>

      {/* Input view */}
      {activeView === 'input' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {years.map((y, idx) => (
            <TrendYearInput key={idx} year={y} idx={idx} onChange={handleChange} locale={locale} />
          ))}
        </div>
      )}

      {/* Ratios view */}
      {activeView === 'ratios' && (
        <div className="space-y-4">
          {/* Year headers */}
          <div className="grid grid-cols-4 gap-2 px-2">
            <span className="text-xs font-bold text-muted-foreground">
              {pick(locale, { ko: '지표', en: 'Metric', ja: "指標", zh: "指标", fr: "Indicateur", es: "Indicador" })}
            </span>
            {years.map((y, i) => (
              <span key={i} className="text-xs font-bold text-primary text-center">{y.label}</span>
            ))}
          </div>

          {ratios.map((ratio) => {
            const maxVal = Math.max(...ratio.values.map(Math.abs), ratio.benchmark, 0.01);
            const lastIdx = ratio.values.length - 1;
            const trend = lastIdx > 0 ? ratio.values[lastIdx] - ratio.values[lastIdx - 1] : 0;
            const trendPositive = ratio.higherIsBetter ? trend >= 0 : trend <= 0;

            return (
              <div key={ratio.name} className="bg-card border border-primary/30 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm font-bold text-foreground">
                    {ratioName(ratio, locale)}
                  </span>
                  <span className={`text-xs font-bold ${trendPositive ? 'text-primary' : 'text-destructive'}`}
                    aria-label={trendPositive ? 'improving trend' : 'declining trend'}>
                    {lastIdx > 0 ? (trendPositive ? '▲' : '▼') : ''}
                  </span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {pick(locale, { ko: '기준값', en: 'Benchmark', ja: "目安", zh: "参考值", fr: "Repère", es: "Referencia" })}: {ratio.benchmark}{locale === 'ko' || ratio.unit !== '회' ? ratio.unit : '×'}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 items-center">
                  <div /> {/* spacer */}
                  {ratio.values.map((val, i) => {
                    const barWidth = Math.max(0, Math.min(100, (Math.abs(val) / maxVal) * 100));
                    const color = getRatioColor(val, ratio.benchmark, ratio.higherIsBetter);
                    const textColor = getRatioTextColor(val, ratio.benchmark, ratio.higherIsBetter);

                    return (
                      <div key={i} className="flex flex-col gap-1">
                        <div className="w-full bg-muted rounded-full h-3 overflow-hidden" role="meter" aria-valuenow={val} aria-label={`${years[i].label} ${ratioName(ratio, locale)}`}>
                          <div
                            className={`w-(--w) h-3 rounded-full transition-all ${color}`}
                            style={{ '--w': `${barWidth}%` } as CSSProperties}
                          />
                        </div>
                        <span className={`text-xs font-bold text-center ${textColor}`}>
                          {val.toFixed(1)}{locale === 'ko' || ratio.unit !== '회' ? ratio.unit : '×'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Legend */}
          <div className="flex gap-4 text-xs flex-wrap justify-center mt-2">
            {[
              { color: 'bg-primary', label: pick(locale, { ko: '좋음 (기준값 이상)', en: 'Good (above benchmark)', ja: "良好（目安以上）", zh: "良好（高于参考值）", fr: "Bon (au-dessus du repère)", es: "Bueno (por encima de la referencia)" }) },
              { color: 'bg-muted', label: pick(locale, { ko: '보통 (±20%)', en: 'Fair (±20%)', ja: "普通（±20%）", zh: "一般（±20%）", fr: "Moyen (±20 %)", es: "Normal (±20 %)" }) },
              { color: 'bg-destructive/10', label: pick(locale, { ko: '주의 (기준값 미만)', en: 'Caution (below benchmark)', ja: "注意（目安未満）", zh: "注意（低于参考值）", fr: "Attention (sous le repère)", es: "Atención (por debajo de la referencia)" }) },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-full ${l.color}`} aria-hidden="true" />
                <span className="text-muted-foreground">{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
