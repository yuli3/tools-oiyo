'use client';

import React, { useState, useMemo } from 'react';
import type { Locale } from '../../lib/i18n';
import { pick } from '../../lib/pick-locale';
import { Field, FieldGroup, FieldLabel } from './FieldShim';
import { InputGroup, InputGroupAddon, InputGroupInput } from './FieldShim';
import RollNumber from "../motion/RollNumber";

// ── Shared helpers ────────────────────────────────────────────────────────────

const fmt = (n: number) => n.toLocaleString('ko-KR', { maximumFractionDigits: 2 });
const pct = (v: number, total: number) => total === 0 ? 0 : Math.round((v / total) * 100);

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  unit?: string;
}

const SliderRow: React.FC<SliderRowProps> = ({ label, value, min, max, step, onChange, unit = '조원' }) => (
  <div className="flex flex-col gap-1">
    <div className="flex justify-between text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-bold text-foreground">{fmt(value)} {unit}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full accent-primary"
      aria-label={label}
    />
    <div className="flex justify-between text-xs text-muted-foreground">
      <span>{fmt(min)}</span>
      <span>{fmt(max)}</span>
    </div>
  </div>
);

// ── GDP Calculator ────────────────────────────────────────────────────────────

interface GDPState {
  approach: 'expenditure' | 'income' | 'production';
  // Expenditure
  consumption: number;
  investment: number;
  government: number;
  exports: number;
  imports: number;
  // Income
  wages: number;
  interest: number;
  rent: number;
  profit: number;
  // Production
  primarySector: number;
  secondarySector: number;
  tertiarySector: number;
  // Deflator
  showReal: boolean;
  nominalGDP: number;
  deflator: number;
}

export const GDPCalculator: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
  const [s, setS] = useState<GDPState>({
    approach: 'expenditure',
    consumption: 1000,
    investment: 500,
    government: 300,
    exports: 700,
    imports: 400,
    wages: 1200,
    interest: 150,
    rent: 200,
    profit: 550,
    primarySector: 100,
    secondarySector: 800,
    tertiarySector: 1300,
    showReal: false,
    nominalGDP: 2100,
    deflator: 110,
  });

  const gdp = useMemo(() => {
    if (s.approach === 'expenditure') return s.consumption + s.investment + s.government + (s.exports - s.imports);
    if (s.approach === 'income') return s.wages + s.interest + s.rent + s.profit;
    return s.primarySector + s.secondarySector + s.tertiarySector;
  }, [s]);

  const realGDP = useMemo(() => (s.nominalGDP / s.deflator) * 100, [s.nominalGDP, s.deflator]);

  const set = (field: keyof GDPState) => (v: number) => setS((prev) => ({ ...prev, [field]: v }));

  const tabs = [
    { key: 'expenditure' as const, ko: '지출접근법', en: 'Expenditure', ja: "支出面", zh: "支出法", fr: "Approche par les dépenses", es: "Enfoque del gasto" },
    { key: 'income' as const, ko: '소득접근법', en: 'Income', ja: "分配面", zh: "收入法", fr: "Approche par les revenus", es: "Enfoque de la renta" },
    { key: 'production' as const, ko: '생산접근법', en: 'Production', ja: "生産面", zh: "生产法", fr: "Approche par la production", es: "Enfoque de la producción" },
  ];

  const expenditureItems = [
    { label: pick(locale, { ko: '소비 (C)', en: 'Consumption (C)', ja: "消費 (C)", zh: "消费 (C)", fr: "Consommation (C)", es: "Consumo (C)" }), value: s.consumption, onChange: set('consumption') },
    { label: pick(locale, { ko: '투자 (I)', en: 'Investment (I)', ja: "投資 (I)", zh: "投资 (I)", fr: "Investissement (I)", es: "Inversión (I)" }), value: s.investment, onChange: set('investment') },
    { label: pick(locale, { ko: '정부지출 (G)', en: 'Government (G)', ja: "政府支出 (G)", zh: "政府支出 (G)", fr: "Dépenses publiques (G)", es: "Gasto público (G)" }), value: s.government, onChange: set('government') },
    { label: pick(locale, { ko: '수출 (X)', en: 'Exports (X)', ja: "輸出 (X)", zh: "出口 (X)", fr: "Exportations (X)", es: "Exportaciones (X)" }), value: s.exports, onChange: set('exports') },
    { label: pick(locale, { ko: '수입 (M)', en: 'Imports (M)', ja: "輸入 (M)", zh: "进口 (M)", fr: "Importations (M)", es: "Importaciones (M)" }), value: s.imports, onChange: set('imports') },
  ];

  const incomeItems = [
    { label: pick(locale, { ko: '임금', en: 'Wages', ja: "賃金", zh: "工资", fr: "Salaires", es: "Salarios" }), value: s.wages, onChange: set('wages') },
    { label: pick(locale, { ko: '이자', en: 'Interest', ja: "利子", zh: "利息", fr: "Intérêts", es: "Intereses" }), value: s.interest, onChange: set('interest') },
    { label: pick(locale, { ko: '지대', en: 'Rent', ja: "地代", zh: "租金", fr: "Loyers", es: "Rentas" }), value: s.rent, onChange: set('rent') },
    { label: pick(locale, { ko: '이윤', en: 'Profit', ja: "利潤", zh: "利润", fr: "Profits", es: "Beneficios" }), value: s.profit, onChange: set('profit') },
  ];

  const productionItems = [
    { label: pick(locale, { ko: '1차 산업 (농·임·어업)', en: 'Primary (Agri)', ja: "第1次産業（農林水産業）", zh: "第一产业（农林牧渔）", fr: "Secteur primaire (agriculture)", es: "Sector primario (agricultura)" }), value: s.primarySector, onChange: set('primarySector') },
    { label: pick(locale, { ko: '2차 산업 (제조·건설)', en: 'Secondary (Mfg)', ja: "第2次産業（製造業・建設業）", zh: "第二产业（制造、建筑）", fr: "Secteur secondaire (industrie)", es: "Sector secundario (industria)" }), value: s.secondarySector, onChange: set('secondarySector') },
    { label: pick(locale, { ko: '3차 산업 (서비스)', en: 'Tertiary (Services)', ja: "第3次産業（サービス）", zh: "第三产业（服务业）", fr: "Secteur tertiaire (services)", es: "Sector terciario (servicios)" }), value: s.tertiarySector, onChange: set('tertiarySector') },
  ];

  const currentItems = s.approach === 'expenditure' ? expenditureItems : s.approach === 'income' ? incomeItems : productionItems;

  return (
    <div>
      <h3 className="text-base font-bold text-foreground mb-4">
        {pick(locale, { ko: 'GDP 계산기', en: 'GDP Calculator', ja: "GDP計算", zh: "GDP计算器", fr: "Calcul du PIB", es: "Calculadora del PIB" })}
      </h3>

      {/* Approach selector */}
      <div className="flex gap-2 mb-5" role="group" aria-label={pick(locale, { ko: '접근법 선택', en: 'Approach selection', ja: "計算方法を選ぶ", zh: "选择核算方法", fr: "Choix de l'approche", es: "Elige el enfoque" })}>
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setS((prev) => ({ ...prev, approach: t.key }))}
            aria-pressed={s.approach === t.key}
            className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors ${
              s.approach === t.key
                ? 'bg-primary text-white border-success'
                : 'bg-card text-foreground border-border hover:bg-muted'
            }`}
          >
            {t[locale] ?? t.en}
          </button>
        ))}
      </div>

      {/* Sliders */}
      <div className="space-y-4 mb-5">
        {currentItems.map((item) => (
          <SliderRow
            key={item.label}
            label={item.label}
            value={item.value}
            min={0}
            max={2000}
            step={50}
            onChange={item.onChange}
          />
        ))}
      </div>

      {/* Formula display */}
      <div className="bg-muted border border-border rounded-xl p-3 mb-4">
        <p className="text-xs font-bold text-foreground mb-1">
          {s.approach === 'expenditure'
            ? 'GDP = C + I + G + (X - M)'
            : s.approach === 'income'
            ? pick(locale, { ko: 'GDP = 임금 + 이자 + 지대 + 이윤', en: 'GDP = Wages + Interest + Rent + Profit', ja: "GDP = 賃金 + 利子 + 地代 + 利潤", zh: "GDP = 工资 + 利息 + 租金 + 利润", fr: "PIB = salaires + intérêts + loyers + profits", es: "PIB = salarios + intereses + rentas + beneficios" })
            : pick(locale, { ko: 'GDP = 1차 + 2차 + 3차 부가가치', en: 'GDP = Primary + Secondary + Tertiary VA', ja: "GDP = 第1次 + 第2次 + 第3次産業の付加価値", zh: "GDP = 第一、二、三产业增加值之和", fr: "PIB = valeur ajoutée des secteurs primaire + secondaire + tertiaire", es: "PIB = valor añadido del sector primario + secundario + terciario" })}
        </p>
        <p className="text-2xl font-bold text-foreground">
          {fmt(gdp)} {pick(locale, { ko: '조원', en: 'T KRW', ja: "兆ウォン", zh: "万亿韩元", fr: "billions de wons", es: "billones de wones" })}
        </p>
      </div>

      {/* Component bars (expenditure approach) */}
      {s.approach === 'expenditure' && gdp > 0 && (
        <div className="space-y-1.5 mb-5">
          {[
            { label: 'C', value: s.consumption, color: 'bg-primary' },
            { label: 'I', value: s.investment, color: 'bg-primary' },
            { label: 'G', value: s.government, color: 'bg-muted-foreground' },
            { label: 'X-M', value: s.exports - s.imports, color: 'bg-destructive' },
          ].map((bar) => (
            <div key={bar.label} className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted-foreground w-8">{bar.label}</span>
              <div className="flex-1 bg-muted rounded-full h-4 overflow-hidden">
                <div
                  className={`h-4 w-(--bar-w) rounded-full transition-all ${bar.color}`}
                  style={{ '--bar-w': `${Math.max(0, pct(bar.value, gdp))}%` } as React.CSSProperties}
                  role="meter"
                  aria-valuenow={bar.value}
                  aria-label={bar.label}
                />
              </div>
              <span className="text-xs text-muted-foreground w-12 text-right">{pct(bar.value, gdp)}%</span>
            </div>
          ))}
        </div>
      )}

      {/* Real vs Nominal toggle */}
      <div className="border-t border-border pt-4">
        <div className="flex items-center gap-2 mb-3">
          <button
            onClick={() => setS((prev) => ({ ...prev, showReal: !prev.showReal }))}
            aria-pressed={s.showReal}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              s.showReal ? 'bg-primary text-white border-success' : 'bg-card text-foreground border-border'
            }`}
          >
            {pick(locale, { ko: '실질GDP 계산기', en: 'Real GDP Calculator', ja: "実質GDP計算", zh: "实际GDP计算器", fr: "Calcul du PIB réel", es: "Calculadora del PIB real" })}
          </button>
        </div>

        {s.showReal && (
          <div className="space-y-3">
            <SliderRow
              label={pick(locale, { ko: '명목GDP', en: 'Nominal GDP', ja: "名目GDP", zh: "名义GDP", fr: "PIB nominal", es: "PIB nominal" })}
              value={s.nominalGDP}
              min={100}
              max={5000}
              step={50}
              onChange={set('nominalGDP')}
            />
            <SliderRow
              label={pick(locale, { ko: 'GDP 디플레이터', en: 'GDP Deflator', ja: "GDPデフレーター", zh: "GDP平减指数", fr: "Déflateur du PIB", es: "Deflactor del PIB" })}
              value={s.deflator}
              min={80}
              max={200}
              step={1}
              onChange={set('deflator')}
              unit=""
            />
            <div className="bg-muted border border-border rounded-xl p-3">
              <p className="text-xs font-bold text-foreground mb-1">
                {pick(locale, { ko: '실질GDP = 명목GDP / 디플레이터 × 100', en: 'Real GDP = Nominal GDP / Deflator × 100', ja: "実質GDP = 名目GDP ÷ デフレーター × 100", zh: "实际GDP = 名义GDP ÷ 平减指数 × 100", fr: "PIB réel = PIB nominal / déflateur × 100", es: "PIB real = PIB nominal / deflactor × 100" })}
              </p>
              <p className="text-xl font-bold text-foreground">
                {fmt(realGDP)} {pick(locale, { ko: '조원', en: 'T KRW', ja: "兆ウォン", zh: "万亿韩元", fr: "billions de wons", es: "billones de wones" })}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Multiplier Calculator ─────────────────────────────────────────────────────

export const MultiplierCalculator: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
  const [mpc, setMpc] = useState(0.8);
  const [deltaG, setDeltaG] = useState(100);

  const multiplier = useMemo(() => 1 / (1 - mpc), [mpc]);
  const deltaY = useMemo(() => multiplier * deltaG, [multiplier, deltaG]);

  // Geometric series — first 6 rounds
  const rounds = useMemo(() => {
    const arr: number[] = [];
    let current = deltaG;
    for (let i = 0; i < 6; i++) {
      arr.push(current);
      current = current * mpc;
    }
    return arr;
  }, [deltaG, mpc]);

  return (
    <div>
      <h3 className="text-base font-bold text-foreground mb-4">
        {pick(locale, { ko: '케인즈 승수 계산기', en: 'Keynesian Multiplier Calculator', ja: "ケインズ乗数の計算", zh: "凯恩斯乘数计算器", fr: "Calcul du multiplicateur keynésien", es: "Calculadora del multiplicador keynesiano" })}
      </h3>

      <div className="space-y-4 mb-5">
        <SliderRow
          label={pick(locale, { ko: '한계소비성향 (MPC)', en: 'Marginal Propensity to Consume (MPC)', ja: "限界消費性向 (MPC)", zh: "边际消费倾向 (MPC)", fr: "Propension marginale à consommer (PmC)", es: "Propensión marginal a consumir (PMgC)" })}
          value={mpc}
          min={0.1}
          max={0.99}
          step={0.01}
          onChange={setMpc}
          unit=""
        />
        <SliderRow
          label={pick(locale, { ko: '정부지출 변화 ΔG (조원)', en: 'Government Spending Change ΔG', ja: "政府支出の変化 ΔG", zh: "政府支出变化 ΔG", fr: "Variation des dépenses publiques ΔG", es: "Variación del gasto público ΔG" })}
          value={deltaG}
          min={10}
          max={1000}
          step={10}
          onChange={setDeltaG}
        />
      </div>

      {/* Results */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-muted border border-border rounded-xl p-3 text-center">
          <p className="text-xs text-primary mb-1">
            {pick(locale, { ko: '승수 k = 1/(1-MPC)', en: 'Multiplier k = 1/(1-MPC)', ja: "乗数 k = 1/(1-MPC)", zh: "乘数 k = 1/(1-MPC)", fr: "Multiplicateur k = 1/(1-PmC)", es: "Multiplicador k = 1/(1-PMgC)" })}
          </p>
          <p className="text-2xl font-bold text-foreground"><RollNumber value={fmt(multiplier)} /></p>
        </div>
        <div className="bg-muted border border-border rounded-xl p-3 text-center">
          <p className="text-xs text-primary mb-1">
            {pick(locale, { ko: 'GDP 변화 ΔY = k × ΔG', en: 'GDP Change ΔY = k × ΔG', ja: "GDPの変化 ΔY = k × ΔG", zh: "GDP变化 ΔY = k × ΔG", fr: "Variation du PIB ΔY = k × ΔG", es: "Variación del PIB ΔY = k × ΔG" })}
          </p>
          <p className="text-2xl font-bold text-foreground">{fmt(deltaY)} {pick(locale, { ko: '조원', en: 'T KRW', ja: "兆ウォン", zh: "万亿韩元", fr: "billions de wons", es: "billones de wones" })}</p>
        </div>
      </div>

      {/* Balanced budget multiplier note */}
      <div className="bg-muted border border-border rounded-xl p-3 mb-5 text-xs text-foreground">
        <span className="font-bold">{pick(locale, { ko: '균형재정승수: ', en: 'Balanced Budget Multiplier: ', ja: "均衡予算乗数: ", zh: "平衡预算乘数：", fr: "Multiplicateur budgétaire équilibré : ", es: "Multiplicador del presupuesto equilibrado: " })}</span>
        {pick(locale, { ko: '정부지출과 세금을 동일하게 늘리면 승수 = 1 (GDP는 지출 증가분만큼 정확히 증가)', en: 'When G and T increase equally, the multiplier = 1 (GDP rises exactly by the spending increase)', ja: "政府支出と税を同じだけ増やすと乗数は1（GDPは支出の増加分だけ増える）", zh: "政府支出和税收同等增加时，乘数 = 1（GDP 正好增加支出增加的部分）", fr: "Si G et T augmentent du même montant, le multiplicateur vaut 1 (le PIB augmente exactement de la hausse des dépenses)", es: "Si G y T suben lo mismo, el multiplicador es 1 (el PIB sube exactamente lo que aumenta el gasto)" })}
      </div>

      {/* Geometric series visualization */}
      <div>
        <p className="text-xs font-bold text-muted-foreground mb-2">
          {pick(locale, { ko: '파급 효과 (라운드별 소비 증가)', en: 'Ripple Effect (Consumption increase per round)', ja: "波及効果（ラウンドごとの消費増加）", zh: "乘数效应（每一轮的消费增加）", fr: "Effet d'entraînement (hausse de la consommation à chaque tour)", es: "Efecto multiplicador (aumento del consumo en cada ronda)" })}
        </p>
        <div className="space-y-1.5">
          {rounds.map((val, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-14">
                {pick(locale, { ko: `${i + 1}라운드`, en: `Round ${i + 1}`, ja: `第${i + 1}ラウンド`, zh: `第 ${i + 1} 轮`, fr: `Tour ${i + 1}`, es: `Ronda ${i + 1}` })}
              </span>
              <div className="flex-1 bg-muted rounded-full h-4 overflow-hidden">
                <div
                  className="h-4 w-(--bar-w) rounded-full bg-primary transition-all"
                  style={{ '--bar-w': `${(val / deltaG) * 100}%` } as React.CSSProperties}
                  role="meter"
                  aria-valuenow={val}
                  aria-label={`Round ${i + 1}`}
                />
              </div>
              <span className="text-xs text-muted-foreground w-20 text-right">{fmt(val)}</span>
            </div>
          ))}
          <p className="text-xs text-muted-foreground text-right">
            {pick(locale, { ko: '(무한 합계 → ΔY)', en: '(Infinite sum → ΔY)', ja: "（無限に足すと → ΔY）", zh: "（无限求和 → ΔY）", fr: "(somme infinie → ΔY)", es: "(suma infinita → ΔY)" })}
          </p>
        </div>
      </div>
    </div>
  );
};

// ── Inflation Calculator ──────────────────────────────────────────────────────

export const InflationCalculator: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
  const [baseYear, setBaseYear] = useState(2020);
  const [compareYear, setCompareYear] = useState(2025);
  const [baseCPI, setBaseCPI] = useState(100);
  const [compareCPI, setCompareCPI] = useState(115);
  const [nominalIncome, setNominalIncome] = useState(5000);
  const [nominalRate, setNominalRate] = useState(5);
  const [expectedInflation, setExpectedInflation] = useState(2.5);

  const inflationRate = useMemo(
    () => ((compareCPI - baseCPI) / baseCPI) * 100,
    [baseCPI, compareCPI]
  );
  const realIncome = useMemo(
    () => (nominalIncome / compareCPI) * baseCPI,
    [nominalIncome, baseCPI, compareCPI]
  );
  const purchasingPowerChange = useMemo(
    () => ((realIncome - nominalIncome) / nominalIncome) * 100,
    [realIncome, nominalIncome]
  );
  const realRate = useMemo(
    () => nominalRate - expectedInflation,
    [nominalRate, expectedInflation]
  );

  return (
    <div>
      <h3 className="text-base font-bold text-foreground mb-4">
        {pick(locale, { ko: '인플레이션 계산기', en: 'Inflation Calculator', ja: "インフレ率の計算", zh: "通胀计算器", fr: "Calcul de l'inflation", es: "Calculadora de inflación" })}
      </h3>

      <FieldGroup className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          { id: 'base-year', label: pick(locale, { ko: '기준년도', en: 'Base Year', ja: "基準年", zh: "基期年份", fr: "Année de référence", es: "Año base" }), value: baseYear, set: setBaseYear, min: 2000, max: 2030, step: 1, unit: pick(locale, { ko: '년', en: 'year', ja: "年", zh: "年", fr: "", es: "" }) },
          { id: 'compare-year', label: pick(locale, { ko: '비교년도', en: 'Compare Year', ja: "比較年", zh: "比较年份", fr: "Année comparée", es: "Año de comparación" }), value: compareYear, set: setCompareYear, min: 2000, max: 2030, step: 1, unit: pick(locale, { ko: '년', en: 'year', ja: "年", zh: "年", fr: "", es: "" }) },
          { id: 'base-cpi', label: pick(locale, { ko: '기준년 CPI', en: 'Base CPI', ja: "基準年のCPI", zh: "基期 CPI", fr: "IPC de l'année de référence", es: "IPC del año base" }), value: baseCPI, set: setBaseCPI, min: 50, max: 200, step: 1, unit: 'index' },
          { id: 'compare-cpi', label: pick(locale, { ko: '비교년 CPI', en: 'Compare CPI', ja: "比較年のCPI", zh: "比较年 CPI", fr: "IPC de l'année comparée", es: "IPC del año de comparación" }), value: compareCPI, set: setCompareCPI, min: 50, max: 200, step: 1, unit: 'index' },
        ].map(({ id, label, value, set, min, max, step, unit }) => (
          <Field key={id}>
            <FieldLabel htmlFor={`inflation-${id}`} className="text-xs text-muted-foreground">{label}</FieldLabel>
            <InputGroup className="min-h-10 border-border bg-card focus-within:border-success focus-within:ring-ring">
              <InputGroupInput
                id={`inflation-${id}`}
                type="number"
                value={value}
                onChange={(e) => set(parseFloat(e.target.value) || 0)}
                min={min}
                max={max}
                step={step}
                className="font-sans text-sm text-foreground"
              />
              <InputGroupAddon className="border-border text-xs text-muted-foreground">{unit}</InputGroupAddon>
            </InputGroup>
          </Field>
        ))}
      </FieldGroup>

      <SliderRow
        label={pick(locale, { ko: `명목소득 (${baseYear}년 기준, 만원)`, en: `Nominal Income (base ${baseYear}, 10K KRW)`, ja: `名目所得（${baseYear}年基準、万ウォン）`, zh: `名义收入（${baseYear}年基期，万韩元）`, fr: `Revenu nominal (base ${baseYear}, en dizaines de milliers de wons)`, es: `Ingreso nominal (base ${baseYear}, en decenas de miles de wones)` })}
        value={nominalIncome}
        min={1000}
        max={20000}
        step={100}
        onChange={setNominalIncome}
        unit={pick(locale, { ko: '만원', en: '10K', ja: "万ウォン", zh: "万韩元", fr: "× 10 000 ₩", es: "× 10 000 ₩" })}
      />

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 my-5">
        <div className="bg-muted border border-border rounded-xl p-3 text-center">
          <p className="text-xs text-primary mb-1">
            {pick(locale, { ko: '인플레이션율', en: 'Inflation Rate', ja: "インフレ率", zh: "通货膨胀率", fr: "Taux d'inflation", es: "Tasa de inflación" })}
          </p>
          <p className={`text-xl font-bold ${inflationRate > 0 ? 'text-destructive' : 'text-primary'}`}>
            {fmt(inflationRate)}%
          </p>
        </div>
        <div className="bg-muted border border-border rounded-xl p-3 text-center">
          <p className="text-xs text-primary mb-1">
            {pick(locale, { ko: '실질소득', en: 'Real Income', ja: "実質所得", zh: "实际收入", fr: "Revenu réel", es: "Ingreso real" })}
          </p>
          <p className="text-xl font-bold text-foreground">
            {fmt(realIncome)} {pick(locale, { ko: '만원', en: '10K', ja: "万ウォン", zh: "万韩元", fr: "× 10 000 ₩", es: "× 10 000 ₩" })}
          </p>
        </div>
        <div className="bg-muted border border-border rounded-xl p-3 text-center">
          <p className="text-xs text-foreground mb-1">
            {pick(locale, { ko: '구매력 변화', en: 'Purchasing Power Change', ja: "購買力の変化", zh: "购买力变化", fr: "Évolution du pouvoir d'achat", es: "Variación del poder adquisitivo" })}
          </p>
          <p className={`text-xl font-bold ${purchasingPowerChange < 0 ? 'text-destructive' : 'text-primary'}`}>
            {fmt(purchasingPowerChange)}%
          </p>
        </div>
      </div>

      {/* Fisher equation */}
      <div className="border-t border-border pt-4">
        <p className="text-xs font-bold text-foreground mb-3">
          {pick(locale, { ko: '피셔 방정식 (Fisher Equation)', en: 'Fisher Equation', ja: "フィッシャー方程式", zh: "费雪方程式", fr: "Équation de Fisher", es: "Ecuación de Fisher" })}
        </p>
        <div className="space-y-3">
          <SliderRow
            label={pick(locale, { ko: '명목이자율 (%)', en: 'Nominal Interest Rate (%)', ja: "名目金利 (%)", zh: "名义利率 (%)", fr: "Taux d'intérêt nominal (%)", es: "Tipo de interés nominal (%)" })}
            value={nominalRate}
            min={0}
            max={20}
            step={0.1}
            onChange={setNominalRate}
            unit="%"
          />
          <SliderRow
            label={pick(locale, { ko: '기대인플레이션율 (%)', en: 'Expected Inflation Rate (%)', ja: "予想インフレ率 (%)", zh: "预期通胀率 (%)", fr: "Inflation anticipée (%)", es: "Inflación esperada (%)" })}
            value={expectedInflation}
            min={-2}
            max={15}
            step={0.1}
            onChange={setExpectedInflation}
            unit="%"
          />
          <div className="bg-muted border border-border rounded-xl p-3">
            <p className="text-xs font-bold text-foreground mb-1">
              {pick(locale, { ko: '실질이자율 = 명목이자율 − 기대인플레이션율', en: 'Real Rate = Nominal Rate − Expected Inflation', ja: "実質金利 = 名目金利 − 予想インフレ率", zh: "实际利率 = 名义利率 − 预期通胀率", fr: "Taux réel = taux nominal − inflation anticipée", es: "Tipo real = tipo nominal − inflación esperada" })}
            </p>
            <p className={`text-2xl font-bold ${realRate < 0 ? 'text-destructive' : 'text-foreground'}`}>
              {fmt(realRate)}%
            </p>
            {realRate < 0 && (
              <p className="text-xs text-destructive mt-1">
                {pick(locale, { ko: '음의 실질이자율: 인플레이션이 명목이자율보다 높습니다.', en: 'Negative real rate: inflation exceeds the nominal rate.', ja: "実質金利がマイナス：インフレ率が名目金利を上回っています。", zh: "实际利率为负：通胀率高于名义利率。", fr: "Taux réel négatif : l'inflation dépasse le taux nominal.", es: "Tipo real negativo: la inflación supera al tipo nominal." })}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Wrapper for standalone page ───────────────────────────────────────────────

type MacroTab = 'gdp' | 'multiplier' | 'inflation';

export const MacroCalculators: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
  const [activeTab, setActiveTab] = useState<MacroTab>('gdp');

  const tabs: Array<{ key: MacroTab } & Record<Locale, string>> = [
    { key: 'gdp', ko: 'GDP 계산기', en: 'GDP', ja: "GDP", zh: "GDP", fr: "PIB", es: "PIB" },
    { key: 'multiplier', ko: '승수 계산기', en: 'Multiplier', ja: "乗数", zh: "乘数", fr: "Multiplicateur", es: "Multiplicador" },
    { key: 'inflation', ko: '인플레이션', en: 'Inflation', ja: "インフレ", zh: "通货膨胀", fr: "Inflation", es: "Inflación" },
  ];

  return (
    <div className="my-6">
      <h2 className="sr-only">
        {pick(locale, { ko: '거시경제 계산기', en: 'Macroeconomics Calculator', ja: "マクロ経済計算", zh: "宏观经济计算器", fr: "Calculateur de macroéconomie", es: "Calculadora de macroeconomía" })}
      </h2>
      <p className="text-sm text-primary mb-6">
        {pick(locale, { ko: 'GDP 접근법별 계산, 케인즈 승수, 인플레이션·피셔 방정식을 대화형으로 탐구하세요.', en: 'Explore GDP approaches, the Keynesian multiplier, and inflation/Fisher equation interactively.', ja: "GDPの計算方法、ケインズ乗数、インフレとフィッシャー方程式を操作しながら学べます。", zh: "动手探索GDP核算方法、凯恩斯乘数、通胀和费雪方程式。", fr: "Explorez les approches du PIB, le multiplicateur keynésien, l'inflation et l'équation de Fisher.", es: "Explora los enfoques del PIB, el multiplicador keynesiano, la inflación y la ecuación de Fisher." })}
      </p>

      {/* Tab selector */}
      <div className="flex gap-2 mb-6" role="tablist" aria-label={pick(locale, { ko: '계산기 선택', en: 'Calculator selection', ja: "計算の種類を選ぶ", zh: "选择计算器", fr: "Choix du calcul", es: "Elige la calculadora" })}>
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={activeTab === t.key}
            onClick={() => setActiveTab(t.key)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold border transition-colors ${
              activeTab === t.key
                ? 'bg-primary text-white border-success'
                : 'bg-card text-foreground border-border hover:bg-muted'
            }`}
          >
            {t[locale] ?? t.en}
          </button>
        ))}
      </div>

      {activeTab === 'gdp' && <GDPCalculator locale={locale} />}
      {activeTab === 'multiplier' && <MultiplierCalculator locale={locale} />}
      {activeTab === 'inflation' && <InflationCalculator locale={locale} />}
    </div>
  );
};

export default MacroCalculators;
