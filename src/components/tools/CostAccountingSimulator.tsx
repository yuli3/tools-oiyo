'use client';

import React, { useState, useMemo } from 'react';
import type { Locale } from '../../lib/i18n';
import { pick } from '../../lib/pick-locale';

// ── Shared helpers ────────────────────────────────────────────────────────────

const fmt = (n: number) => n.toLocaleString('ko-KR', { maximumFractionDigits: 0 });

interface NumFieldProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  unit?: string;
}

const NumField: React.FC<NumFieldProps> = ({ label, value, onChange, unit = '원' }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs text-muted-foreground">{label}</label>
    <div className="flex items-center border border-border rounded-xl overflow-hidden">
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="flex-1 px-3 py-2 text-sm focus:outline-none"
        aria-label={label}
      />
      {unit && <span className="px-2 text-xs text-muted-foreground bg-card border-l border-border py-2">{unit}</span>}
    </div>
  </div>
);

interface ResultRowProps {
  label: string;
  value: number;
  highlight?: boolean;
  unit?: string;
}

const ResultRow: React.FC<ResultRowProps> = ({ label, value, highlight = false, unit = '원' }) => (
  <div className={`flex justify-between items-center py-2 border-b border-border ${highlight ? 'bg-muted rounded-lg px-2' : ''}`}>
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className={`text-sm font-bold ${highlight ? 'text-foreground' : 'text-foreground'}`}>
      {fmt(value)} {unit}
    </span>
  </div>
);

// ── Tab 1: Traditional Costing ────────────────────────────────────────────────

const TraditionalCosting: React.FC<{ locale: Locale }> = ({ locale }) => {
  const [dm, setDm] = useState(500000);
  const [dl, setDl] = useState(300000);
  const [ohRate, setOhRate] = useState(150);
  const [units, setUnits] = useState(100);

  const overhead = useMemo(() => dl * (ohRate / 100), [dl, ohRate]);
  const primeCost = useMemo(() => dm + dl, [dm, dl]);
  const conversionCost = useMemo(() => dl + overhead, [dl, overhead]);
  const totalCost = useMemo(() => dm + dl + overhead, [dm, dl, overhead]);
  const unitCost = useMemo(() => (units > 0 ? totalCost / units : 0), [totalCost, units]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <NumField label={pick(locale, { ko: '직접재료비 (DM)', en: 'Direct Materials (DM)', ja: "直接材料費 (DM)", zh: "直接材料 (DM)", fr: "Matières premières directes (MP)", es: "Materiales directos (MD)" })} value={dm} onChange={setDm} />
        <NumField label={pick(locale, { ko: '직접노무비 (DL)', en: 'Direct Labor (DL)', ja: "直接労務費 (DL)", zh: "直接人工 (DL)", fr: "Main-d'œuvre directe (MOD)", es: "Mano de obra directa (MOD)" })} value={dl} onChange={setDl} />
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">
            {pick(locale, { ko: '제조간접비율 (직접노무비 대비 %)', en: 'Overhead Rate (% of DL)', ja: "製造間接費率（直接労務費に対する%）", zh: "制造费用分配率（占直接人工的%）", fr: "Taux de frais indirects (% de la MOD)", es: "Tasa de costes indirectos (% de la MOD)" })}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={500}
              step={10}
              value={ohRate}
              onChange={(e) => setOhRate(parseInt(e.target.value))}
              className="flex-1 accent-primary"
              aria-label={pick(locale, { ko: '제조간접비율', en: 'Overhead rate', ja: "製造間接費率", zh: "制造费用分配率", fr: "Taux de frais indirects", es: "Tasa de costes indirectos" })}
            />
            <span className="text-sm font-bold text-foreground w-16 text-right">{ohRate}%</span>
          </div>
        </div>
        <NumField label={pick(locale, { ko: '생산량 (단위)', en: 'Units Produced', ja: "生産量", zh: "产量", fr: "Quantité produite", es: "Unidades producidas" })} value={units} onChange={setUnits} unit={pick(locale, { ko: '개', en: 'units', ja: "個", zh: "件", fr: "unités", es: "unidades" })} />
      </div>

      <div className="bg-card border border-border rounded-2xl p-4">
        <p className="text-sm font-bold text-foreground mb-3">
          {pick(locale, { ko: '원가 계산 결과', en: 'Cost Calculation Results', ja: "原価計算の結果", zh: "成本计算结果", fr: "Résultat du calcul des coûts", es: "Resultado del cálculo de costes" })}
        </p>
        <div className="space-y-0.5">
          <ResultRow label={pick(locale, { ko: '직접재료비', en: 'Direct Materials', ja: "直接材料費", zh: "直接材料", fr: "Matières premières directes", es: "Materiales directos" })} value={dm} />
          <ResultRow label={pick(locale, { ko: '직접노무비', en: 'Direct Labor', ja: "直接労務費", zh: "直接人工", fr: "Main-d'œuvre directe", es: "Mano de obra directa" })} value={dl} />
          <ResultRow label={pick(locale, { ko: '제조간접비', en: 'Manufacturing Overhead', ja: "製造間接費", zh: "制造费用", fr: "Frais indirects de production", es: "Costes indirectos de fabricación" })} value={overhead} />
          <ResultRow label={pick(locale, { ko: '주요원가 (DM + DL)', en: 'Prime Cost (DM + DL)', ja: "素価（DM + DL）", zh: "主要成本（DM + DL）", fr: "Coût direct (MP + MOD)", es: "Coste primo (MD + MOD)" })} value={primeCost} />
          <ResultRow label={pick(locale, { ko: '가공원가 (DL + OH)', en: 'Conversion Cost (DL + OH)', ja: "加工費（DL + OH）", zh: "加工成本（DL + OH）", fr: "Coût de transformation (MOD + FI)", es: "Coste de conversión (MOD + CI)" })} value={conversionCost} />
          <ResultRow label={pick(locale, { ko: '총제조원가', en: 'Total Manufacturing Cost', ja: "総製造原価", zh: "制造成本合计", fr: "Coût de production total", es: "Coste total de fabricación" })} value={totalCost} highlight />
          <ResultRow label={pick(locale, { ko: '단위당 원가', en: 'Unit Cost', ja: "単位原価", zh: "单位成本", fr: "Coût unitaire", es: "Coste unitario" })} value={unitCost} highlight />
        </div>
      </div>
    </div>
  );
};

// ── Tab 2: ABC Costing ────────────────────────────────────────────────────────

const ABCCosting: React.FC<{ locale: Locale }> = ({ locale }) => {
  // Cost pools
  const [setupCost, setSetupCost] = useState(2000000);
  const [machineCost, setMachineCost] = useState(3000000);
  // Product A
  const [aUnits, setAUnits] = useState(200);
  const [aSetups, setASetups] = useState(10);
  const [aMachineHrs, setAMachineHrs] = useState(100);
  const [aDM, setADM] = useState(500000);
  const [aDL, setADL] = useState(300000);
  // Product B
  const [bUnits, setBUnits] = useState(100);
  const [bSetups, setBSetups] = useState(40);
  const [bMachineHrs, setBMachineHrs] = useState(200);
  const [bDM, setBDM] = useState(800000);
  const [bDL, setBDL] = useState(400000);

  const totalSetups = aSetups + bSetups;
  const totalMachineHrs = aMachineHrs + bMachineHrs;
  const totalOH = setupCost + machineCost;

  const setupRate = totalSetups > 0 ? setupCost / totalSetups : 0;
  const machineRate = totalMachineHrs > 0 ? machineCost / totalMachineHrs : 0;

  const aOH_ABC = aSetups * setupRate + aMachineHrs * machineRate;
  const bOH_ABC = bSetups * setupRate + bMachineHrs * machineRate;

  const aTotal = aDM + aDL + aOH_ABC;
  const bTotal = bDM + bDL + bOH_ABC;

  const aUnitCost_ABC = aUnits > 0 ? aTotal / aUnits : 0;
  const bUnitCost_ABC = bUnits > 0 ? bTotal / bUnits : 0;

  // Traditional comparison
  const totalDL = aDL + bDL;
  const tradRate = totalDL > 0 ? totalOH / totalDL : 0;
  const aOH_Trad = aDL * tradRate;
  const bOH_Trad = bDL * tradRate;
  const aUnitCost_Trad = aUnits > 0 ? (aDM + aDL + aOH_Trad) / aUnits : 0;
  const bUnitCost_Trad = bUnits > 0 ? (bDM + bDL + bOH_Trad) / bUnits : 0;

  return (
    <div className="space-y-6">
      {/* Cost pools */}
      <div>
        <p className="text-sm font-bold text-foreground mb-3">
          {pick(locale, { ko: '원가 집합 (Cost Pools)', en: 'Cost Pools', ja: "コスト・プール", zh: "成本库", fr: "Centres de regroupement des coûts", es: "Agrupaciones de costes" })}
        </p>
        <div className="grid grid-cols-2 gap-4">
          <NumField label={pick(locale, { ko: '셋업 비용 풀', en: 'Setup Cost Pool', ja: "段取り費プール", zh: "调整准备成本库", fr: "Coûts de mise en route", es: "Costes de preparación" })} value={setupCost} onChange={setSetupCost} />
          <NumField label={pick(locale, { ko: '기계 비용 풀', en: 'Machine Cost Pool', ja: "機械費プール", zh: "机器成本库", fr: "Coûts machines", es: "Costes de maquinaria" })} value={machineCost} onChange={setMachineCost} />
        </div>
      </div>

      {/* Products */}
      {[
        {
          name: pick(locale, { ko: '제품 A', en: 'Product A', ja: "製品A", zh: "产品A", fr: "Produit A", es: "Producto A" }),
          units: aUnits, setUnits: setAUnits,
          setups: aSetups, setSetups: setASetups,
          machineHrs: aMachineHrs, setMachineHrs: setAMachineHrs,
          dm: aDM, setDM: setADM,
          dl: aDL, setDL: setADL,
          oh_abc: aOH_ABC, unitCost_abc: aUnitCost_ABC,
          oh_trad: aOH_Trad, unitCost_trad: aUnitCost_Trad,
        },
        {
          name: pick(locale, { ko: '제품 B', en: 'Product B', ja: "製品B", zh: "产品B", fr: "Produit B", es: "Producto B" }),
          units: bUnits, setUnits: setBUnits,
          setups: bSetups, setSetups: setBSetups,
          machineHrs: bMachineHrs, setMachineHrs: setBMachineHrs,
          dm: bDM, setDM: setBDM,
          dl: bDL, setDL: setBDL,
          oh_abc: bOH_ABC, unitCost_abc: bUnitCost_ABC,
          oh_trad: bOH_Trad, unitCost_trad: bUnitCost_Trad,
        },
      ].map((p) => (
        <div key={p.name} className="bg-card border border-border rounded-2xl p-4">
          <p className="text-sm font-bold text-foreground mb-3">{p.name}</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            <NumField label={pick(locale, { ko: '생산량', en: 'Units', ja: "生産量", zh: "产量", fr: "Quantité", es: "Unidades" })} value={p.units} onChange={p.setUnits} unit={pick(locale, { ko: '개', en: 'units', ja: "個", zh: "件", fr: "unités", es: "unidades" })} />
            <NumField label={pick(locale, { ko: '셋업 횟수', en: '# Setups', ja: "段取り回数", zh: "调整次数", fr: "Nb de mises en route", es: "N.º de preparaciones" })} value={p.setups} onChange={p.setSetups} unit={pick(locale, { ko: '회', en: 'setups', ja: "回", zh: "次", fr: "fois", es: "veces" })} />
            <NumField label={pick(locale, { ko: '기계시간', en: 'Machine Hrs', ja: "機械時間", zh: "机器工时", fr: "Heures machine", es: "Horas máquina" })} value={p.machineHrs} onChange={p.setMachineHrs} unit={pick(locale, { ko: '시간', en: 'hrs', ja: "時間", zh: "小时", fr: "h", es: "h" })} />
            <NumField label={pick(locale, { ko: '직접재료비', en: 'Direct Materials', ja: "直接材料費", zh: "直接材料", fr: "Matières premières directes", es: "Materiales directos" })} value={p.dm} onChange={p.setDM} />
            <NumField label={pick(locale, { ko: '직접노무비', en: 'Direct Labor', ja: "直接労務費", zh: "直接人工", fr: "Main-d'œuvre directe", es: "Mano de obra directa" })} value={p.dl} onChange={p.setDL} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-muted border border-border rounded-xl p-3">
              <p className="text-xs font-bold text-foreground mb-1">
                {pick(locale, { ko: 'ABC 배부액', en: 'ABC OH', ja: "ABCによる配賦額", zh: "ABC分配额", fr: "Frais indirects (ABC)", es: "Costes indirectos (ABC)" })}
              </p>
              <p className="text-base font-bold text-foreground">{fmt(p.oh_abc)}</p>
              <p className="text-xs text-primary">
                {pick(locale, { ko: `단위원가: ${fmt(p.unitCost_abc)}원`, en: `Unit: ₩${fmt(p.unitCost_abc)}`, ja: `単位原価: ₩${fmt(p.unitCost_abc)}`, zh: `单位成本：₩${fmt(p.unitCost_abc)}`, fr: `Coût unitaire : ${fmt(p.unitCost_abc)} ₩`, es: `Coste unitario: ${fmt(p.unitCost_abc)} ₩` })}
              </p>
            </div>
            <div className="bg-muted border border-border rounded-xl p-3">
              <p className="text-xs font-bold text-foreground mb-1">
                {pick(locale, { ko: '전통방식 배부액', en: 'Trad OH', ja: "従来法による配賦額", zh: "传统法分配额", fr: "Frais indirects (méthode classique)", es: "Costes indirectos (método tradicional)" })}
              </p>
              <p className="text-base font-bold text-foreground">{fmt(p.oh_trad)}</p>
              <p className="text-xs text-primary">
                {pick(locale, { ko: `단위원가: ${fmt(p.unitCost_trad)}원`, en: `Unit: ₩${fmt(p.unitCost_trad)}`, ja: `単位原価: ₩${fmt(p.unitCost_trad)}`, zh: `单位成本：₩${fmt(p.unitCost_trad)}`, fr: `Coût unitaire : ${fmt(p.unitCost_trad)} ₩`, es: `Coste unitario: ${fmt(p.unitCost_trad)} ₩` })}
              </p>
            </div>
          </div>
        </div>
      ))}

      <div className="bg-muted border border-border rounded-xl p-3 text-xs text-foreground">
        <span className="font-bold">{pick(locale, { ko: 'ABC 핵심: ', en: 'ABC Key: ', ja: "ABCのポイント: ", zh: "ABC要点：", fr: "À retenir sur l'ABC : ", es: "Clave del ABC: " })}</span>
        {pick(locale, { ko: '복잡한 제품(셋업 많음)은 전통방식 대비 ABC에서 더 높은 원가가 배부됩니다.', en: 'Complex products (more setups) receive higher cost allocation under ABC vs traditional.', ja: "段取りの多い複雑な製品ほど、従来法よりABCで多くの原価が配賦されます。", zh: "调整次数多的复杂产品，在ABC下分到的成本比传统法更高。", fr: "Les produits complexes (plus de mises en route) reçoivent plus de coûts avec l'ABC qu'avec la méthode classique.", es: "Los productos complejos (más preparaciones) reciben más costes con el ABC que con el método tradicional." })}
      </div>
    </div>
  );
};

// ── Tab 3: BEP + Target Profit ────────────────────────────────────────────────

const BEPAnalysis: React.FC<{ locale: Locale }> = ({ locale }) => {
  const [fixedCost, setFixedCost] = useState(5000000);
  const [vcPerUnit, setVcPerUnit] = useState(3000);
  const [spPerUnit, setSpPerUnit] = useState(5000);
  const [currentSales, setCurrentSales] = useState(2000);
  const [targetProfit, setTargetProfit] = useState(2000000);

  const cm = useMemo(() => spPerUnit - vcPerUnit, [spPerUnit, vcPerUnit]);
  const cmRatio = useMemo(() => (spPerUnit > 0 ? cm / spPerUnit : 0), [cm, spPerUnit]);
  const bepUnits = useMemo(() => (cm > 0 ? fixedCost / cm : 0), [fixedCost, cm]);
  const bepRevenue = useMemo(() => bepUnits * spPerUnit, [bepUnits, spPerUnit]);
  const targetUnits = useMemo(() => (cm > 0 ? (fixedCost + targetProfit) / cm : 0), [fixedCost, targetProfit, cm]);
  const safetyMargin = useMemo(() => currentSales - bepUnits, [currentSales, bepUnits]);
  const safetyMarginPct = useMemo(() => (currentSales > 0 ? (safetyMargin / currentSales) * 100 : 0), [safetyMargin, currentSales]);
  const operatingIncome = useMemo(() => (currentSales * cm) - fixedCost, [currentSales, cm, fixedCost]);
  const totalCM = useMemo(() => currentSales * cm, [currentSales, cm]);
  const operatingLeverage = useMemo(() => (operatingIncome !== 0 ? totalCM / operatingIncome : 0), [totalCM, operatingIncome]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <NumField label={pick(locale, { ko: '고정원가 (FC)', en: 'Fixed Cost (FC)', ja: "固定費 (FC)", zh: "固定成本 (FC)", fr: "Charges fixes (CF)", es: "Costes fijos (CF)" })} value={fixedCost} onChange={setFixedCost} />
        <NumField label={pick(locale, { ko: '단위당 변동원가 (VC)', en: 'Variable Cost per Unit (VC)', ja: "単位あたり変動費 (VC)", zh: "单位变动成本 (VC)", fr: "Coût variable unitaire (CV)", es: "Coste variable unitario (CV)" })} value={vcPerUnit} onChange={setVcPerUnit} />
        <NumField label={pick(locale, { ko: '단위당 판매가격 (SP)', en: 'Selling Price per Unit (SP)', ja: "販売単価 (SP)", zh: "单位售价 (SP)", fr: "Prix de vente unitaire (PV)", es: "Precio de venta unitario (PV)" })} value={spPerUnit} onChange={setSpPerUnit} />
        <NumField label={pick(locale, { ko: '현재 판매량 (단위)', en: 'Current Sales Volume (units)', ja: "現在の販売数量", zh: "当前销量", fr: "Volume de ventes actuel (unités)", es: "Ventas actuales (unidades)" })} value={currentSales} onChange={setCurrentSales} unit={pick(locale, { ko: '개', en: 'units', ja: "個", zh: "件", fr: "unités", es: "unidades" })} />
        <NumField label={pick(locale, { ko: '목표이익', en: 'Target Profit', ja: "目標利益", zh: "目标利润", fr: "Bénéfice visé", es: "Beneficio objetivo" })} value={targetProfit} onChange={setTargetProfit} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            title: pick(locale, { ko: '손익분기점 분석', en: 'Break-Even Analysis', ja: "損益分岐点分析", zh: "盈亏平衡分析", fr: "Analyse du seuil de rentabilité", es: "Análisis del punto de equilibrio" }),
            rows: [
              { label: pick(locale, { ko: '단위당 공헌이익 (CM)', en: 'Contribution Margin/Unit', ja: "単位あたり限界利益", zh: "单位边际贡献", fr: "Marge sur coût variable unitaire", es: "Margen de contribución unitario" }), value: cm },
              { label: pick(locale, { ko: '공헌이익률', en: 'CM Ratio', ja: "限界利益率", zh: "边际贡献率", fr: "Taux de marge sur coût variable", es: "Ratio de margen de contribución" }), value: cmRatio * 100, suffix: '%' },
              { label: pick(locale, { ko: 'BEP (단위)', en: 'BEP (units)', ja: "損益分岐点（数量）", zh: "盈亏平衡点（销量）", fr: "Seuil de rentabilité (unités)", es: "Punto de equilibrio (unidades)" }), value: bepUnits, suffix: pick(locale, { ko: '개', en: 'units', ja: "個", zh: "件", fr: "unités", es: "unidades" }) },
              { label: pick(locale, { ko: 'BEP (매출액)', en: 'BEP (revenue)', ja: "損益分岐点（売上高）", zh: "盈亏平衡点（销售额）", fr: "Seuil de rentabilité (CA)", es: "Punto de equilibrio (ventas)" }), value: bepRevenue },
            ],
            color: 'emerald',
          },
          {
            title: pick(locale, { ko: '목표이익 & 안전한계', en: 'Target Profit & Safety Margin', ja: "目標利益と安全余裕", zh: "目标利润与安全边际", fr: "Bénéfice visé et marge de sécurité", es: "Beneficio objetivo y margen de seguridad" }),
            rows: [
              { label: pick(locale, { ko: '목표이익 달성 판매량', en: 'Target Units', ja: "目標利益達成の販売数量", zh: "实现目标利润的销量", fr: "Volume pour le bénéfice visé", es: "Unidades para el beneficio objetivo" }), value: targetUnits, suffix: pick(locale, { ko: '개', en: 'units', ja: "個", zh: "件", fr: "unités", es: "unidades" }) },
              { label: pick(locale, { ko: '안전한계 (단위)', en: 'Safety Margin (units)', ja: "安全余裕（数量）", zh: "安全边际（销量）", fr: "Marge de sécurité (unités)", es: "Margen de seguridad (unidades)" }), value: safetyMargin },
              { label: pick(locale, { ko: '안전한계율', en: 'Safety Margin %', ja: "安全余裕率", zh: "安全边际率", fr: "Indice de sécurité", es: "Margen de seguridad (%)" }), value: safetyMarginPct, suffix: '%' },
              { label: pick(locale, { ko: '영업레버리지도', en: 'Operating Leverage', ja: "営業レバレッジ", zh: "经营杠杆系数", fr: "Levier opérationnel", es: "Apalancamiento operativo" }), value: operatingLeverage, suffix: 'x' },
            ],
            color: 'blue',
          },
        ].map((panel) => (
          <div key={panel.title} className={`bg-card border border-${panel.color}-200 rounded-2xl p-4`}>
            <p className={`text-sm font-bold text-${panel.color}-800 mb-3`}>{panel.title}</p>
            <div className="space-y-0.5">
              {panel.rows.map((row) => (
                <div key={row.label} className="flex justify-between py-1.5 border-b border-border text-sm">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className={`font-bold text-${panel.color}-700`}>
                    {'suffix' in row && row.suffix && row.suffix !== '원'
                      ? `${fmt(row.value)} ${row.suffix}`
                      : `${fmt(row.value)}원`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Visual BEP */}
      {bepUnits > 0 && currentSales > 0 && (
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-xs font-bold text-muted-foreground mb-3">
            {pick(locale, { ko: '손익분기 구간 시각화', en: 'Break-Even Visualization', ja: "損益分岐の見える化", zh: "盈亏平衡图", fr: "Seuil de rentabilité en graphique", es: "Punto de equilibrio en gráfico" })}
          </p>
          <div className="relative h-8 bg-muted rounded-full overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full w-(--bar-w) bg-primary rounded-full transition-all"
              style={{ '--bar-w': `${Math.min(100, (currentSales / Math.max(currentSales, bepUnits * 1.5)) * 100)}%` } as React.CSSProperties}
            />
            <div
              className="absolute top-0 h-full w-0.5 bg-muted-foreground left-(--bep-x)"
              style={{ '--bep-x': `${Math.min(100, (bepUnits / Math.max(currentSales, bepUnits * 1.5)) * 100)}%` } as React.CSSProperties}
              aria-label="Break-even point"
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>0</span>
            <span className="font-bold text-muted-foreground">
              BEP: {fmt(bepUnits)}{pick(locale, { ko: '개', en: ' units', ja: "個", zh: "件", fr: " unités", es: " unidades" })}
            </span>
            <span>{pick(locale, { ko: '현재', en: 'Current', ja: "現在", zh: "当前", fr: "Actuel", es: "Actual" })}: {fmt(currentSales)}{pick(locale, { ko: '개', en: ' units', ja: "個", zh: "件", fr: " unités", es: " unidades" })}</span>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main Wrapper ──────────────────────────────────────────────────────────────

type CostTab = 'traditional' | 'abc' | 'bep';

export const CostAccountingSimulator: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
  const [activeTab, setActiveTab] = useState<CostTab>('traditional');

  const tabs: Array<{ key: CostTab } & Record<Locale, string>> = [
    { key: 'traditional', ko: '전통적 원가계산', en: 'Traditional', ja: "伝統的原価計算", zh: "传统成本法", fr: "Méthode traditionnelle", es: "Costeo tradicional" },
    { key: 'abc', ko: 'ABC 원가계산', en: 'ABC Costing', ja: "ABC原価計算", zh: "作业成本法（ABC）", fr: "Méthode ABC", es: "Costeo ABC" },
    { key: 'bep', ko: '손익분기점', en: 'BEP Analysis', ja: "損益分岐点", zh: "盈亏平衡分析", fr: "Seuil de rentabilité", es: "Punto de equilibrio" },
  ];

  return (
    <div className="my-6">
      <h2 className="sr-only">
        {pick(locale, { ko: '원가계산 시스템', en: 'Cost Accounting Simulator', ja: "原価計算シミュレーター", zh: "成本会计模拟器", fr: "Simulateur de comptabilité analytique", es: "Simulador de contabilidad de costes" })}
      </h2>
      <p className="text-sm text-primary mb-6">
        {pick(locale, { ko: '전통적 원가계산, 활동기준원가계산(ABC), 손익분기점 분석을 직접 실습하세요.', en: 'Practice traditional costing, ABC costing, and break-even analysis interactively.', ja: "従来の原価計算、活動基準原価計算（ABC）、損益分岐点分析を実際に操作しながら学べます。", zh: "动手练习传统成本法、作业成本法（ABC）和盈亏平衡分析。", fr: "Entraînez-vous au calcul des coûts classique, à la méthode ABC et à l'analyse du seuil de rentabilité.", es: "Practica el cálculo de costes tradicional, el ABC y el análisis del punto de equilibrio de forma interactiva." })}
      </p>

      <div className="flex gap-2 mb-6" role="tablist" aria-label={pick(locale, { ko: '원가계산 방법 선택', en: 'Costing method selection', ja: "原価計算の方法を選ぶ", zh: "选择成本计算方法", fr: "Choix de la méthode de calcul", es: "Elige el método de cálculo" })}>
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={activeTab === t.key}
            onClick={() => setActiveTab(t.key)}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
              activeTab === t.key
                ? 'bg-primary text-white border-success'
                : 'bg-card text-foreground border-border hover:bg-muted'
            }`}
          >
            {t[locale] ?? t.en}
          </button>
        ))}
      </div>

      {activeTab === 'traditional' && <TraditionalCosting locale={locale} />}
      {activeTab === 'abc' && <ABCCosting locale={locale} />}
      {activeTab === 'bep' && <BEPAnalysis locale={locale} />}
    </div>
  );
};

export default CostAccountingSimulator;
