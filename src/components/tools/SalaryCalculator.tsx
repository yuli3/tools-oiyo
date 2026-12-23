import { useState, useMemo } from 'react'
import { computeSalaryBreakdown } from '../../lib/finance/salary-calculator'

type Locale = 'ko' | 'en' | 'ja' | 'fr' | 'es' | 'zh'

const LABELS: Record<Locale, {
  title: string; subtitle: string; note: string
  grossLabel: string; dependentsLabel: string; nonTaxableLabel: string
  calculate: string; reset: string
  grossIncome: string; deductions: string; netIncome: string
  nationalPension: string; healthInsurance: string; ltcInsurance: string
  employmentInsurance: string; incomeTax: string; localTax: string
  totalDeduction: string; takeHome: string; effectiveRate: string
  monthly: string; annual: string
  incomeUnit: string
}> = {
  ko: {
    title: '월급 실수령액 계산기',
    subtitle: '2026년 요율 기준 4대 보험 + 근로소득세(간이세액표)',
    note: '근로소득세는 국세청 근로소득 간이세액표(소득세법 시행령 별표2, 2026-02-27 개정)의 100% 칸이에요. 회사가 80%·120%를 고르거나 8~20세 자녀가 있으면 매달 떼는 세금이 달라지고, 1년 세금은 연말정산에서 확정돼요. 요율 기준일 2026-10-17.',
    grossLabel: '월 세전 급여 (만원)', dependentsLabel: '부양가족 수 (본인 포함)',
    nonTaxableLabel: '비과세 수당 (만원, 식대 등)',
    calculate: '계산하기', reset: '초기화',
    grossIncome: '세전 급여', deductions: '공제 내역',
    netIncome: '실수령액', nationalPension: '국민연금 (4.75%)',
    healthInsurance: '건강보험 (3.595%)', ltcInsurance: '장기요양 (건강보험의 13.14%)',
    employmentInsurance: '고용보험 (0.9%)', incomeTax: '근로소득세 (간이세액표)',
    localTax: '지방소득세 (소득세의 10%)', totalDeduction: '총 공제액',
    takeHome: '실수령액', effectiveRate: '실효 세율',
    monthly: '월', annual: '연',
    incomeUnit: '만원',
  },
  en: {
    title: 'Korean Salary After-Tax Calculator',
    subtitle: '4 social insurances + income tax from the NTS withholding table (2026 rates)',
    note: 'Income tax is read from the NTS simplified withholding table (Enforcement Decree Annex 2, revised 2026-02-27) at 100%. A 80%/120% choice or children aged 8–20 change the monthly amount; year-end settlement fixes the annual tax. Rates as of 2026-10-17.',
    grossLabel: 'Monthly Gross (₩10k)', dependentsLabel: 'Dependents (incl. self)',
    nonTaxableLabel: 'Non-taxable allowance (₩10k)',
    calculate: 'Calculate', reset: 'Reset',
    grossIncome: 'Gross Income', deductions: 'Deductions',
    netIncome: 'Net Income', nationalPension: 'National Pension (4.75%)',
    healthInsurance: 'Health Insurance (3.595%)', ltcInsurance: 'Long-term Care (13.14% of HI)',
    employmentInsurance: 'Employment Insurance (0.9%)', incomeTax: 'Income Tax (withholding table)',
    localTax: 'Local Income Tax (10% of IT)', totalDeduction: 'Total Deductions',
    takeHome: 'Take-Home Pay', effectiveRate: 'Effective Tax Rate',
    monthly: '/mo', annual: '/yr',
    incomeUnit: '₩10k',
  },
  ja: {
    title: '韓国給与手取り額計算機', subtitle: '4大保険＋所得税（簡易税額表、2026年料率）',
    note: '所得税は国税庁の勤労所得簡易税額表（所得税法施行令別表2、2026-02-27改正）の100%欄です。80%・120%の選択や8〜20歳の子がいると月額が変わり、年間の税額は年末調整で確定します。料率基準日 2026-10-17。',
    grossLabel: '月額税前給与（万ウォン）', dependentsLabel: '扶養家族数（本人含む）',
    nonTaxableLabel: '非課税手当（万ウォン）',
    calculate: '計算する', reset: 'リセット',
    grossIncome: '税前給与', deductions: '控除内訳',
    netIncome: '手取り額', nationalPension: '国民年金（4.75%）',
    healthInsurance: '健康保険（3.595%）', ltcInsurance: '介護保険（健康保険の13.14%）',
    employmentInsurance: '雇用保険（0.9%）', incomeTax: '勤労所得税（簡易税額表）',
    localTax: '地方所得税（所得税の10%）', totalDeduction: '総控除額',
    takeHome: '手取り額', effectiveRate: '実効税率',
    monthly: '/月', annual: '/年',
    incomeUnit: '万ウォン',
  },
  fr: { title: 'Calculateur de Salaire Net (Corée)', subtitle: 'Cotisations sociales + impôt selon le barème de retenue du NTS (taux 2026)', note: "L'impôt vient du barème simplifié de retenue du NTS (annexe 2 du décret, révisé le 2026-02-27), colonne 100 %. Le choix 80/120 % ou des enfants de 8 à 20 ans changent le montant mensuel ; la régularisation de fin d'année fixe l'impôt annuel. Taux au 2026-10-17.", grossLabel: 'Salaire brut mensuel (10k₩)', dependentsLabel: 'Personnes à charge (incl. soi)', nonTaxableLabel: 'Allocations non imposables (10k₩)', calculate: 'Calculer', reset: 'Réinitialiser', grossIncome: 'Salaire brut', deductions: 'Déductions', netIncome: 'Salaire net', nationalPension: 'Retraite nationale (4.75%)', healthInsurance: 'Assurance maladie (3.595%)', ltcInsurance: 'Soins longue durée (13.14% AM)', employmentInsurance: 'Assurance chômage (0.9%)', incomeTax: 'Impôt sur le revenu (barème de retenue)', localTax: 'Impôt local (10% IR)', totalDeduction: 'Total déductions', takeHome: 'Salaire net', effectiveRate: 'Taux effectif', monthly: '/mois', annual: '/an', incomeUnit: '10k₩' },
  es: { title: 'Calculadora de Salario Neto (Corea)', subtitle: 'Seguros sociales + impuesto según la tabla de retención del NTS (tasas 2026)', note: 'El impuesto sale de la tabla simplificada de retención del NTS (anexo 2 del reglamento, revisado el 2026-02-27), columna 100 %. Elegir 80/120 % o tener hijos de 8 a 20 años cambia el importe mensual; el ajuste de fin de año fija el impuesto anual. Tasas a 2026-10-17.', grossLabel: 'Salario bruto mensual (10k₩)', dependentsLabel: 'Dependientes (incl. uno mismo)', nonTaxableLabel: 'Asignaciones no gravables (10k₩)', calculate: 'Calcular', reset: 'Reiniciar', grossIncome: 'Salario bruto', deductions: 'Deducciones', netIncome: 'Salario neto', nationalPension: 'Pensión nacional (4.75%)', healthInsurance: 'Seguro médico (3.595%)', ltcInsurance: 'Cuidados a largo plazo (13.14% SM)', employmentInsurance: 'Seguro de desempleo (0.9%)', incomeTax: 'Impuesto sobre la renta (tabla de retención)', localTax: 'Impuesto local (10% del impuesto)', totalDeduction: 'Total deducciones', takeHome: 'Salario neto', effectiveRate: 'Tasa efectiva', monthly: '/mes', annual: '/año', incomeUnit: '10k₩' },
  zh: { title: '韩国薪资税后计算器', subtitle: '四大保险＋所得税（简易扣缴税额表，2026年费率）', note: '所得税取自国税厅劳动所得简易扣缴税额表（所得税法施行令附表2，2026-02-27修订）100%栏。选择80%·120%或有8至20岁子女时月扣额会变，全年税额在年末结算时确定。费率基准日 2026-10-17。', grossLabel: '月薪税前（万韩元）', dependentsLabel: '赡养人口（含本人）', nonTaxableLabel: '免税津贴（万韩元）', calculate: '计算', reset: '重置', grossIncome: '税前薪资', deductions: '扣除明细', netIncome: '税后薪资', nationalPension: '国民年金（4.75%）', healthInsurance: '健康保险（3.595%）', ltcInsurance: '长期护理（医保13.14%）', employmentInsurance: '就业保险（0.9%）', incomeTax: '劳动所得税（简易税额表）', localTax: '地方所得税（所得税10%）', totalDeduction: '总扣除额', takeHome: '实收薪资', effectiveRate: '实效税率', monthly: '/月', annual: '/年', incomeUnit: '万元' },
}

function f(n: number): string {
  return Math.round(n).toLocaleString()
}

interface Props { locale: Locale }

export default function SalaryCalculator({ locale }: Props) {
  const l = LABELS[locale] ?? LABELS.en
  const isKo = locale === 'ko' || locale === 'ja' || locale === 'zh'

  const [gross, setGross] = useState(300)
  const [dependents, setDependents] = useState(1)
  const [nonTaxable, setNonTaxable] = useState(10)

  const result = useMemo(
    () => computeSalaryBreakdown(gross, dependents, nonTaxable),
    [gross, dependents, nonTaxable]
  )

  const unit = isKo ? '원' : '₩'

  return (
    <div className="space-y-5 py-4">
      <div className="text-center space-y-1">
        <div className="text-3xl">💼</div>
        <h2 className="sr-only">{l.title}</h2>
        <p className="text-sm text-muted-foreground">{l.subtitle}</p>
      </div>

      {/* Inputs */}
      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">{l.grossLabel}</label>
          <div className="flex items-center gap-3">
            <input type="range" min={100} max={2000} step={10} value={gross}
              onChange={e => setGross(+e.target.value)} className="min-w-0 flex-1 accent-primary" />
            <span className="text-base font-bold w-20 text-right">{gross}<span className="text-xs text-muted-foreground ml-1">{l.incomeUnit}</span></span>
          </div>
          <p className="text-xs text-muted-foreground text-right">{locale === 'ko' ? `연봉 ${(gross * 12).toLocaleString()}만원` : `Annual: ${(gross * 12).toLocaleString()}${l.incomeUnit}`}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">{l.dependentsLabel}</label>
            <div className="flex items-center gap-2">
              <input type="range" min={1} max={6} step={1} value={dependents}
                onChange={e => setDependents(+e.target.value)} className="min-w-0 flex-1 accent-primary" />
              <span className="text-sm font-bold w-6 shrink-0">{dependents}</span>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">{l.nonTaxableLabel}</label>
            <div className="flex items-center gap-2">
              <input type="range" min={0} max={30} step={1} value={nonTaxable}
                onChange={e => setNonTaxable(+e.target.value)} className="min-w-0 flex-1 accent-primary" />
              <span className="text-sm font-bold w-8 shrink-0">{nonTaxable}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Result */}
      <div className="space-y-3">
        {/* Headline */}
        <div className="rounded-2xl bg-primary/10 border border-primary/20 p-5 text-center">
          <p className="text-xs text-muted-foreground mb-1">{l.takeHome} {l.monthly}</p>
          <p className="text-3xl font-black text-primary">{f(result.net / 10000)}<span className="text-base font-normal text-muted-foreground ml-1">{l.incomeUnit}</span></p>
          <p className="text-xs text-muted-foreground mt-1">{locale === 'ko' ? `연 ${f(result.net * 12 / 10000)}만원` : `${l.annual} ${f(result.net * 12 / 10000)}${l.incomeUnit}`} · {l.effectiveRate} {result.effectiveRate}%</p>
        </div>

        {/* Deduction breakdown */}
        <div className="rounded-xl border divide-y text-sm">
          {[
            { label: l.nationalPension, val: result.pension },
            { label: l.healthInsurance, val: result.health },
            { label: l.ltcInsurance, val: result.ltc },
            { label: l.employmentInsurance, val: result.employment },
            { label: l.incomeTax, val: result.incomeTax },
            { label: l.localTax, val: result.localTax },
          ].map(({ label, val }) => (
            <div key={label} className="flex justify-between px-4 py-2.5">
              <span className="text-muted-foreground">{label}</span>
              <span className="font-medium">-{f(val / 10000)}{locale === 'ko' ? '만원' : l.incomeUnit}</span>
            </div>
          ))}
          <div className="flex justify-between px-4 py-3 bg-muted/50 font-semibold">
            <span>{l.totalDeduction}</span>
            <span className="text-destructive">-{f(result.totalDed / 10000)}{locale === 'ko' ? '만원' : l.incomeUnit}</span>
          </div>
        </div>

        {/* Summary bar */}
        <div className="rounded-xl border p-3">
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-primary inline-block" />{l.takeHome} {((result.net / result.gross) * 100).toFixed(0)}%</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-destructive/60 inline-block" />{locale === 'ko' ? '세금' : 'Tax'} {(((result.incomeTax + result.localTax) / result.gross) * 100).toFixed(1)}%</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-muted-foreground/40 inline-block" />{locale === 'ko' ? '보험료' : 'Insurance'} {(((result.pension + result.health + result.ltc + result.employment) / result.gross) * 100).toFixed(1)}%</span>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground border-t pt-3">{l.note}</p>
    </div>
  )
}
