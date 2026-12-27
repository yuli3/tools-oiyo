// 한국 월급 실수령액 다른 언어 판(en·ja·zh·fr·es) (2026-11-20). 한국어는 KrSalaryScenario.
// 계산은 같은 엔진(lib/kr-tax-scenarios salaryBreakdown), 금액은 원화(KRW) 그대로, 문구만 언어별.
import { useMemo } from "react";
import { fixedRange, type Assumption, type BridgeStep, type TornadoBar } from "../../../lib/scenario";
import { salaryBreakdown, salaryNet, type SalaryInput } from "../../../lib/kr-tax-scenarios";
import { cash, cashExact, driverOf, type WL } from "../../../lib/world-money-i18n";
import NumberField from "../payroll/NumberField";
import ResultSteps from "../payroll/ResultSteps";
import BridgeChart from "../viz/BridgeChart";
import ScenarioTool from "../viz/ScenarioTool";
import { useKrPayMonth } from "../viz/useKrPayMonth";

const KEYS = ["monthly", "dependents", "nonTaxable"] as const;
type Key = (typeof KEYS)[number];
const EXAMPLE: SalaryInput = { monthly: 3_000_000, dependents: 1, nonTaxable: 200_000 };
const CUR = "KRW";

const T = {
  en: {
    rowOver: "over ₩10M (formula)", rowBelow: "under ₩770,000 (no tax)",
    monthly: ["Monthly gross salary", "your monthly salary"], dependents: ["Basic deduction count", "the number of dependents"], nonTaxable: ["Non-taxable allowances", "tax-free allowances"],
    q1: "What is your monthly salary before tax?", h1: (y: string) => `If you only know your annual salary, divide it by 12 (that is ${y} a year).`,
    q2: "How many people, including you, are dependents?", f2: "You + spouse, children or parents with little income", people: "people",
    q3: "Do you get tax-free allowances such as meals?", f3: "Monthly tax-free allowance", h3: "Meal allowance is tax-free up to ₩200,000 a month, and so is a car allowance. Check the non-taxable line on your payslip.",
    result: "monthly take-home pay", net: "Monthly take-home", year: "Per year", rate: "Deducted share",
    sweep: "National pension stops rising above about ₩6.59M a month, so the curve steepens slightly at high salaries.", chart: "What comes out of your salary",
    b: ["Gross salary", "National pension", "Health + long-term care", "Employment insurance", "Income + local tax", "Paid into your account"],
    askTitle: "Good to know", ask: ["Income tax comes from the NTS simplified withholding table at 100%, the amount most employers withhold. If your employer chose 80% or 120%, the monthly tax changes; the difference is settled at year-end tax settlement.", "With children aged 8–20 the table takes off ₩20,830 for one child, ₩45,830 for two, and ₩33,330 more for each extra child."],
    head: (g: string, n: string) => `Of a ${g} monthly salary, about ${n} reaches your account.`,
    r1: (a: string, b: string) => `Social insurance takes about ${a} and taxes about ${b}. Insurance is often larger than tax.`,
    r2y: (a: string) => `The tax-free allowance of ${a} carries no insurance or tax.`, r2n: "Tax-free allowances such as meals reduce what is deducted.",
    r3: "Income tax is read from the same NTS table employers use; the real annual tax is settled at year-end.",
    s: (r: Steps) => [`Taxable pay ${r.taxable} (excluding ${r.nonTax} tax-free)`, `Pension ${r.pension}, health ${r.health}, long-term care ${r.ltc}, employment ${r.emp}`, `Withholding table row ${r.row}, ${r.family} dependents → income tax ${r.month}`, `Local income tax (10% of income tax) ${r.local}`, "Source: Income Tax Act Enforcement Decree Annex 2, simplified withholding table (revised 2026-02-27), 100%. The 8–20 child reduction is not applied."],
  },
  ja: {
    rowOver: "1千万ウォン超（計算式）", rowBelow: "77万ウォン未満（税なし）",
    monthly: ["月の額面給与", "月給"], dependents: ["基本控除の人数", "扶養家族の数"], nonTaxable: ["非課税手当", "非課税の手当"],
    q1: "税引き前の月給はいくらですか？", h1: (y: string) => `年収しか分からなければ12で割って入れてください（年${y}）。`,
    q2: "あなたを含めて扶養家族は何人ですか？", f2: "本人＋所得がほとんどない配偶者・子・親", people: "人",
    q3: "食事手当のような非課税手当はありますか？", f3: "月の非課税手当", h3: "食事手当は月20万ウォンまで、自家用車手当も20万ウォンまで非課税です。給与明細の非課税欄を見てください。",
    result: "月の手取り", net: "月の手取り", year: "年間", rate: "差し引かれる割合",
    sweep: "国民年金は月約659万ウォンを超えると増えないため、高い月給では曲線が少し急になります。", chart: "月給から差し引かれるもの",
    b: ["額面給与", "国民年金", "健康保険・介護保険", "雇用保険", "所得税・地方所得税", "口座に入る額"],
    askTitle: "知っておきたいこと", ask: ["所得税は国税庁の簡易税額表100%欄の値で、多くの会社が源泉徴収する額です。会社が80%や120%を選んでいれば月額が変わり、差額は年末調整で精算されます。", "8〜20歳の子がいると税額表から子1人20,830ウォン、2人45,830ウォン（3人目から1人33,330ウォンずつ追加）を差し引きます。"],
    head: (g: string, n: string) => `月給${g}のうち、約${n}が口座に入ります。`,
    r1: (a: string, b: string) => `社会保険で約${a}、税金で約${b}が引かれます。保険料のほうが税金より多いことがよくあります。`,
    r2y: (a: string) => `非課税手当${a}には保険料も税金もかかりません。`, r2n: "食事手当のような非課税手当があれば、その分差し引きが減ります。",
    r3: "所得税は会社と同じ国税庁の税額表から読んでいます。1年の税額は年末調整で確定します。",
    s: (r: Steps) => [`課税給与 ${r.taxable}（非課税 ${r.nonTax} を除く）`, `国民年金 ${r.pension}、健康保険 ${r.health}、介護保険 ${r.ltc}、雇用保険 ${r.emp}`, `簡易税額表 ${r.row}、扶養家族 ${r.family}人の欄 → 所得税 ${r.month}`, `地方所得税（所得税の10%） ${r.local}`, "根拠：所得税法施行令別表2 勤労所得簡易税額表（2026-02-27改正）、100%基準。8〜20歳の子の差し引きは含めていません。"],
  },
  zh: {
    rowOver: "超过1千万韩元（公式）", rowBelow: "不足77万韩元（不扣税）",
    monthly: ["月税前工资", "月薪"], dependents: ["基本扣除人数", "抚养人数"], nonTaxable: ["免税津贴", "免税津贴"],
    q1: "税前月薪是多少？", h1: (y: string) => `只知道年薪的话，请除以12填写（年薪${y}）。`,
    q2: "包括你在内，有几位受抚养人？", f2: "本人 + 几乎没有收入的配偶、子女、父母", people: "人",
    q3: "有餐补这类免税津贴吗？", f3: "每月免税津贴", h3: "餐补每月20万韩元以内免税，自驾车补贴也是20万韩元以内。请看工资单上的免税栏。",
    result: "每月实发工资", net: "每月实发", year: "一年", rate: "扣除比例",
    sweep: "国民年金在月薪约659万韩元以上不再增加，所以高薪时曲线会稍微变陡。", chart: "工资里扣掉的钱",
    b: ["税前工资", "国民年金", "健康保险·长期护理", "雇佣保险", "所得税·地方所得税", "到账金额"],
    askTitle: "需要了解", ask: ["所得税取自国税厅简易扣缴税额表100%栏，也是大多数公司代扣的金额。若公司选择80%或120%，每月扣税会变，差额在年末结算时多退少补。", "有8至20岁子女时，税额表会减去：1名子女20,830韩元，2名45,830韩元，第3名起每人再减33,330韩元。"],
    head: (g: string, n: string) => `月薪${g}中约有${n}到账。`,
    r1: (a: string, b: string) => `四大保险扣约${a}，税扣约${b}。保险费常常比税还多。`,
    r2y: (a: string) => `免税津贴${a}不缴保险也不缴税。`, r2n: "有餐补等免税津贴时，扣款会相应减少。",
    r3: "所得税按公司使用的同一张国税厅税额表查得，全年税额在年末结算时确定。",
    s: (r: Steps) => [`应税工资 ${r.taxable}（不含免税 ${r.nonTax}）`, `国民年金 ${r.pension}，健康保险 ${r.health}，长期护理 ${r.ltc}，雇佣保险 ${r.emp}`, `简易税额表 ${r.row}，扶养人数 ${r.family} 人一栏 → 所得税 ${r.month}`, `地方所得税（所得税的10%） ${r.local}`, "依据：所得税法施行令附表2 劳动所得简易扣缴税额表（2026-02-27修订），100%。未扣除8至20岁子女减额。"],
  },
  fr: {
    rowOver: "plus de 10 M₩ (formule)", rowBelow: "moins de 770 000 ₩ (pas d'impôt)",
    monthly: ["Salaire mensuel brut", "votre salaire mensuel"], dependents: ["Personnes à charge (abattement de base)", "le nombre de personnes à charge"], nonTaxable: ["Indemnités non imposables", "les indemnités non imposables"],
    q1: "Quel est votre salaire mensuel brut ?", h1: (y: string) => `Si vous ne connaissez que le salaire annuel, divisez-le par 12 (soit ${y} par an).`,
    q2: "Combien de personnes à charge, vous compris ?", f2: "Vous + conjoint, enfants ou parents sans revenus notables", people: "pers.",
    q3: "Recevez-vous des indemnités non imposables (repas, etc.) ?", f3: "Indemnité mensuelle non imposable", h3: "L'indemnité repas est non imposable jusqu'à 200 000 ₩ par mois, tout comme l'indemnité véhicule. Regardez la ligne non imposable de votre fiche de paie.",
    result: "le salaire net mensuel", net: "Net mensuel", year: "Par an", rate: "Part prélevée",
    sweep: "La pension nationale plafonne vers 6,59 M₩ par mois : la courbe se raidit un peu pour les hauts salaires.", chart: "Ce qui est prélevé sur le salaire",
    b: ["Salaire brut", "Pension nationale", "Santé + dépendance", "Assurance chômage", "Impôt sur le revenu + local", "Versé sur votre compte"],
    askTitle: "Bon à savoir", ask: ["L'impôt vient du barème simplifié de retenue du NTS, colonne 100 %, le montant que retiennent la plupart des employeurs. Si l'employeur a choisi 80 % ou 120 %, la retenue mensuelle change ; l'écart est régularisé en fin d'année.", "Avec des enfants de 8 à 20 ans, le barème retire 20 830 ₩ pour un enfant, 45 830 ₩ pour deux, puis 33 330 ₩ par enfant supplémentaire."],
    head: (g: string, n: string) => `Sur un salaire mensuel de ${g}, environ ${n} arrive sur votre compte.`,
    r1: (a: string, b: string) => `Les assurances sociales prennent environ ${a} et les impôts environ ${b}. Les cotisations dépassent souvent l'impôt.`,
    r2y: (a: string) => `L'indemnité non imposable de ${a} n'est soumise ni aux cotisations ni à l'impôt.`, r2n: "Une indemnité non imposable (repas, etc.) réduit les prélèvements.",
    r3: "L'impôt est lu dans le même barème du NTS que celui des employeurs ; l'impôt annuel est fixé en fin d'année.",
    s: (r: Steps) => [`Salaire imposable ${r.taxable} (hors ${r.nonTax} non imposable)`, `Pension ${r.pension}, santé ${r.health}, dépendance ${r.ltc}, chômage ${r.emp}`, `Ligne du barème ${r.row}, ${r.family} personne(s) à charge → impôt ${r.month}`, `Impôt local (10 % de l'impôt) ${r.local}`, "Source : décret d'application de la loi sur l'impôt sur le revenu, annexe 2, barème simplifié de retenue (révisé le 2026-02-27), 100 %. Réduction pour enfants de 8 à 20 ans non appliquée."],
  },
  es: {
    rowOver: "más de 10 M₩ (fórmula)", rowBelow: "menos de 770.000 ₩ (sin impuesto)",
    monthly: ["Salario mensual bruto", "tu salario mensual"], dependents: ["Personas a cargo (deducción básica)", "el número de personas a cargo"], nonTaxable: ["Pluses exentos", "los pluses exentos"],
    q1: "¿Cuál es tu salario mensual bruto?", h1: (y: string) => `Si solo sabes el salario anual, divídelo entre 12 (son ${y} al año).`,
    q2: "¿Cuántas personas a cargo, incluido tú?", f2: "Tú + cónyuge, hijos o padres sin apenas ingresos", people: "pers.",
    q3: "¿Recibes pluses exentos como el de comida?", f3: "Plus mensual exento", h3: "El plus de comida está exento hasta 200.000 ₩ al mes, igual que el de vehículo. Mira la línea exenta de tu nómina.",
    result: "el salario neto mensual", net: "Neto mensual", year: "Al año", rate: "Parte retenida",
    sweep: "La pensión nacional deja de subir a partir de unos 6,59 M₩ al mes, así que la curva se empina un poco en salarios altos.", chart: "Lo que se descuenta del salario",
    b: ["Salario bruto", "Pensión nacional", "Salud + dependencia", "Seguro de empleo", "IRPF + impuesto local", "Lo que llega a tu cuenta"],
    askTitle: "Conviene saber", ask: ["El impuesto sale de la tabla simplificada de retención del NTS, columna 100 %, la que aplican la mayoría de empresas. Si la empresa eligió 80 % o 120 %, la retención mensual cambia; la diferencia se regulariza en el ajuste de fin de año.", "Con hijos de 8 a 20 años la tabla resta 20.830 ₩ por un hijo, 45.830 ₩ por dos y 33.330 ₩ más por cada hijo adicional."],
    head: (g: string, n: string) => `De un salario mensual de ${g}, llegan a tu cuenta unos ${n}.`,
    r1: (a: string, b: string) => `Los seguros sociales se llevan unos ${a} y los impuestos unos ${b}. Las cotizaciones suelen superar al impuesto.`,
    r2y: (a: string) => `El plus exento de ${a} no paga cotizaciones ni impuestos.`, r2n: "Un plus exento (comida, etc.) reduce lo que se descuenta.",
    r3: "El impuesto se lee en la misma tabla del NTS que usan las empresas; el impuesto anual se fija en el ajuste de fin de año.",
    s: (r: Steps) => [`Salario sujeto ${r.taxable} (sin ${r.nonTax} exentos)`, `Pensión ${r.pension}, salud ${r.health}, dependencia ${r.ltc}, empleo ${r.emp}`, `Fila de la tabla ${r.row}, ${r.family} dependiente(s) → impuesto ${r.month}`, `Impuesto local (10 % del impuesto) ${r.local}`, "Fuente: reglamento de la ley del impuesto sobre la renta, anexo 2, tabla simplificada de retención (revisada el 2026-02-27), 100 %. No se aplica la reducción por hijos de 8 a 20 años."],
  },
};
const NEXT: Record<WL, [string, string]> = { en: ["Severance pay", "Year-end tax settlement"], ja: ["退職金", "年末調整"], zh: ["离职金", "年末结算"], fr: ["Indemnité de départ", "Régularisation fiscale annuelle"], es: ["Indemnización por cese", "Ajuste fiscal anual"] };
type Steps = Record<"taxable" | "nonTax" | "pension" | "health" | "ltc" | "emp" | "row" | "family" | "month" | "local", string>;

function assumptions(lang: WL): Assumption<SalaryInput>[] {
  const t = T[lang];
  return [
    { key: "monthly", label: t.monthly[0], plain: t.monthly[1], unit: "won", kind: "assumption", get: (i) => i.monthly, set: (i, v) => ({ ...i, monthly: Math.max(0, v) }), range: (a) => [0, Math.max(a * 2, 10_000_000)] },
    { key: "dependents", label: t.dependents[0], plain: t.dependents[1], unit: "people", kind: "assumption", get: (i) => i.dependents, set: (i, v) => ({ ...i, dependents: Math.max(1, Math.round(v)) }), range: fixedRange(1, 6) },
    { key: "nonTaxable", label: t.nonTaxable[0], plain: t.nonTaxable[1], unit: "won", kind: "assumption", get: (i) => i.nonTaxable, set: (i, v) => ({ ...i, nonTaxable: Math.max(0, v) }), range: fixedRange(0, 500_000), marks: [{ at: 200_000, label: "₩200k" }] },
  ];
}

export default function KrSalaryWorld({ lang }: { lang: WL }) {
  const t = T[lang];
  const m = (n: number) => cash(n, lang, CUR);
  const x = (n: number) => cashExact(n, lang, CUR);
  const list = useMemo(() => assumptions(lang), [lang]);
  // 2026-12-27: 기기 날짜의 이번 달로 국민연금 요율을 골라요(2027-01부터 근로자 5%).
  const payMonth = useKrPayMonth();
  const at = (i: SalaryInput): SalaryInput => ({ ...i, payMonth });
  const summary = (i: SalaryInput, top?: TornadoBar) => {
    const r = salaryBreakdown(at(i));
    return {
      headline: t.head(m(r.gross), m(r.net)),
      driver: driverOf(lang, top, t.result, m),
      reasons: [t.r1(m(r.pension + r.health + r.ltc + r.employment), m(r.incomeTax + r.localTax)), i.nonTaxable > 0 ? t.r2y(m(i.nonTaxable)) : t.r2n, t.r3],
    };
  };
  const bridge = (i: SalaryInput): BridgeStep[] => {
    const r = salaryBreakdown(at(i));
    return [
      { label: t.b[0], value: r.gross, kind: "total" },
      { label: t.b[1], value: -r.pension, kind: "add" },
      { label: t.b[2], value: -(r.health + r.ltc), kind: "add" },
      { label: t.b[3], value: -r.employment, kind: "add" },
      { label: t.b[4], value: -(r.incomeTax + r.localTax), kind: "add" },
      { label: t.b[5], value: r.net, kind: "total" },
    ];
  };
  return (
    <ScenarioTool<SalaryInput, Key>
      lang={lang}
      currency={CUR}
      toolId="salary-calculator"
      example={EXAMPLE}
      assumptions={list}
      keys={KEYS}
      evaluate={(i) => salaryNet(at(i))}
      resultName={t.result}
      questions={({ input, edit }) => [
        {
          title: t.q1,
          keys: ["monthly"],
          body: (
            <>
              <NumberField label={t.monthly[0]} value={input.monthly} onChange={(v) => edit({ monthly: v }, ["monthly"])} suffix={CUR} step={100_000} />
              <p className="mt-2 text-xs text-muted-foreground">{t.h1(m(input.monthly * 12))}</p>
            </>
          ),
        },
        { title: t.q2, keys: ["dependents"], body: <NumberField label={t.f2} value={input.dependents} onChange={(v) => edit({ dependents: v }, ["dependents"])} suffix={t.people} step={1} min={1} /> },
        {
          title: t.q3,
          keys: ["nonTaxable"],
          body: (
            <>
              <NumberField label={t.f3} value={input.nonTaxable} onChange={(v) => edit({ nonTaxable: v }, ["nonTaxable"])} suffix={CUR} step={10_000} />
              <p className="mt-2 text-xs text-muted-foreground">{t.h3}</p>
            </>
          ),
        },
      ]}
      expert={({ input, edit }) => (
        <div className="grid gap-3 sm:grid-cols-3">
          <NumberField label={t.monthly[0]} value={input.monthly} onChange={(v) => edit({ monthly: v }, ["monthly"])} suffix={CUR} step={100_000} />
          <NumberField label={t.dependents[0]} value={input.dependents} onChange={(v) => edit({ dependents: v }, ["dependents"])} suffix={t.people} step={1} min={1} />
          <NumberField label={t.nonTaxable[0]} value={input.nonTaxable} onChange={(v) => edit({ nonTaxable: v }, ["nonTaxable"])} suffix={CUR} step={10_000} />
        </div>
      )}
      summary={summary}
      metrics={(i, s) => {
        const r = salaryBreakdown(at(i));
        return [
          { label: t.net, value: s.money(r.net), tone: "primary" },
          { label: t.year, value: s.money(r.net * 12) },
          { label: t.rate, value: `${r.effectiveRate}%` },
        ];
      }}
      sliders={["monthly", "dependents", "nonTaxable"]}
      sweeps={["monthly", "nonTaxable", "dependents"]}
      sweepCaption={(a) => (a.key === "monthly" ? t.sweep : undefined)}
      charts={(i, s) => <BridgeChart title={t.chart} steps={bridge(i)} format={s.money} />}
      askTitle={t.askTitle}
      ask={t.ask}
      expertFooter={(i) => {
        const r = salaryBreakdown(at(i));
        const w = r.withholding;
        const row = w.bracket ? `${x(w.bracket.from * 1000)}–${x(w.bracket.to * 1000)}` : w.belowTable ? t.rowBelow : t.rowOver;
        return (
          <ResultSteps
            steps={t.s({ taxable: x(r.taxablePay), nonTax: x(i.nonTaxable), pension: x(r.pension), health: x(r.health), ltc: x(r.ltc), emp: x(r.employment), row, family: String(w.family), month: x(r.incomeTax), local: x(r.localTax) })}
            next={[
              { href: `/${lang}/severance-calculator/`, label: NEXT[lang][0] },
              { href: `/${lang}/year-end-settlement-calculator/`, label: NEXT[lang][1] },
            ]}
          />
        );
      }}
    />
  );
}
