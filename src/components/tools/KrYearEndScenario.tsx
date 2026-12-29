import { useEffect, useMemo, useRef, useState } from 'react';
import { estimateWithheld, YEAR_END_ASSUMPTIONS, yearEndRefund, yearEndResult, type YearEndLite } from '../../lib/kr-tax-scenarios';
import { YEAR_END_AS_OF } from '../../lib/kr-year-end-2026';
import { sweep, tornado } from '../../lib/scenario';
import { YEAR_END_KEYS, YEAR_END_LANGUAGES, YEAR_END_UI, type YearEndKey } from '../../data/year-end-preview-ui';
import { VIZ_TEXT, VizLangProvider, money, type VizLang } from './viz/i18n';
import MoneyField from './viz/MoneyField';
import SweepChart from './viz/SweepChart';
import { useScenario } from './viz/useScenario';
import YearEndSettlementCalculator from './YearEndSettlementCalculator';
import SimplifiedPdfImport from './nts/SimplifiedPdfImport';

// WHY #16: preserve the previous example and every calculation adapter; only the presentation changes.
const EXAMPLE: YearEndLite = { salary: 50_000_000, persons: 1, children: 0, withheld: estimateWithheld(50_000_000, 1), credit: 10_000_000, debit: 5_000_000, pension: 0, medical: 0, rent: 0 };
const PENSION = YEAR_END_ASSUMPTIONS.find((a) => a.key === 'pension')!;
const MONEY_ASSUMPTIONS = YEAR_END_ASSUMPTIONS.filter((a) => ['credit', 'debit', 'pension', 'medical', 'rent'].includes(a.key));
const LINK = 'inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4';
const SECONDARY = 'motion-press min-h-11 px-3 text-sm font-semibold text-primary underline underline-offset-4 disabled:opacity-40';

export default function KrYearEndScenario({ locale = 'ko' }: { locale?: VizLang } = {}) {
  const [lang, setLang] = useState<VizLang>(locale);
  const [expert, setExpert] = useState(false);
  const [step, setStep] = useState(0);
  const [pdfOpened, setPdfOpened] = useState(false);
  const [fullOpened, setFullOpened] = useState(false);
  const [finished, setFinished] = useState(false);
  const state = useScenario<YearEndLite, YearEndKey>('year-end-settlement-calculator', EXAMPLE, YEAR_END_ASSUMPTIONS, YEAR_END_KEYS);
  const { input, edit, tags, hasExample, hasGuess } = state;
  const resultRef = useRef<HTMLDivElement>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const t = YEAR_END_UI[lang];
  const v = VIZ_TEXT[lang];
  const format = (n: number) => lang === 'ko' ? `${Math.round(n).toLocaleString('ko-KR')}원` : money(n, lang, 'KRW');
  const currentKey = YEAR_END_KEYS[step];
  const fieldValid = (key: YearEndKey) => Number.isFinite(input[key]) && input[key] >= (key === 'persons' ? 1 : 0)
    && (!['persons', 'children'].includes(key) || Number.isInteger(input[key]));
  const valid = YEAR_END_KEYS.every(fieldValid) && input.children < input.persons;
  const result = useMemo(() => {
    if (!valid) return null;
    try { return yearEndResult(input); } catch { return null; }
  }, [input, valid]);
  const points = useMemo(() => result ? sweep(input, PENSION, yearEndRefund, [PENSION.range(input.pension)[0], Math.max(PENSION.range(input.pension)[1], input.pension)]) : [], [input, result]);
  const drivers = useMemo(() => result ? tornado(input, MONEY_ASSUMPTIONS, yearEndRefund) : [], [input, result]);
  const driver = drivers.find((d) => d.span > 0);
  const refund = result?.refund?.total ?? 0;
  const moveToInput = () => {
    setFinished(false);
    requestAnimationFrame(() => {
      const firstInvalid = YEAR_END_KEYS.find((key) => !fieldValid(key)) ?? (input.children >= input.persons ? 'children' : YEAR_END_KEYS[step]);
      const index = YEAR_END_KEYS.indexOf(firstInvalid);
      setStep(index);
      requestAnimationFrame(() => document.getElementById(`ye-preview-${firstInvalid}`)?.focus());
    });
  };
  const changeStep = (n: number) => { setStep(n); setFinished(false); };
  useEffect(() => {
    if (step > 0) questionRef.current?.focus();
  }, [step]);
  const showResult = () => {
    setFinished(true);
    requestAnimationFrame(() => { resultRef.current?.focus(); resultRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' }); });
  };
  const update = (key: YearEndKey, value: number) => {
    // WHY #16: salary changes still refresh the same withholding estimate used by the old screen.
    if (key === 'salary' && Number.isFinite(value)) edit({ salary: value, withheld: estimateWithheld(value, input.persons) }, ['salary']);
    else edit({ [key]: value }, [key]);
  };
  const field = (key: YearEndKey) => {
    const count = key === 'persons' || key === 'children';
    return <div key={key} className="space-y-3">
      {count ? <>
      <label className="block font-semibold" htmlFor={`ye-preview-${key}`}>{t.fields[key]}</label>
      <input id={`ye-preview-${key}`} type="number" inputMode="numeric" min={key === 'persons' ? 1 : 0} step={count ? 1 : 'any'}
        value={Number.isFinite(input[key]) ? input[key] : ''} onChange={(e) => update(key, e.target.value === '' ? NaN : Number(e.target.value))}
        aria-describedby={`ye-preview-${key}-hint`} aria-invalid={!fieldValid(key) || (key === 'children' && input.children >= input.persons)}
        className="min-h-14 w-full min-w-0 rounded-md border border-border bg-background px-4 text-xl font-semibold tabular-nums focus:outline-2 focus:outline-offset-2 focus:outline-primary" />
      </> : <MoneyField id={`ye-preview-${key}`} label={t.fields[key]} value={input[key]} onChange={(value) => update(key, value)}
        strict lang={lang} describedBy={`ye-preview-${key}-hint`} invalid={!fieldValid(key)} quick={[100_000, 1_000_000, 10_000_000]} />}
      <p id={`ye-preview-${key}-hint`} className="text-sm leading-relaxed text-muted-foreground">{t.hints[key]}</p>
      {tags[key] && <p className="text-sm font-medium text-primary">{tags[key] === 'example' ? v.tagExample : v.tagGuess}</p>}
    </div>;
  };
  return <VizLangProvider value={{ lang, currency: 'KRW' }}>
    <section data-year-end-preview lang={lang} aria-label={t.title} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div role="group" aria-label={v.modeGroup} className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!expert} onClick={() => setExpert(false)} className={`${SECONDARY} ${!expert ? 'bg-muted' : ''}`}>{v.easy}</button>
          <button type="button" aria-pressed={expert} onClick={() => setExpert(true)} className={`${SECONDARY} ${expert ? 'bg-muted' : ''}`}>{v.expert}</button>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm">Language
          <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as VizLang)} className="min-h-11 max-w-full rounded-md border border-border bg-background px-2 text-base">
            {YEAR_END_LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </label>
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">{t.title}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{t.intro}</p>
      </div>
      <div className="grid items-start gap-8 md:grid-cols-2">
        <div className="min-w-0 space-y-5">
          {expert ? <div className="space-y-6">{YEAR_END_KEYS.map(field)}</div> : <>
            <p className="border-b border-border pb-3 text-sm font-semibold text-primary">{v.question(step + 1, YEAR_END_KEYS.length)}</p>
            <h3 ref={questionRef} tabIndex={-1} className="sr-only">{t.fields[currentKey]}</h3>
            {field(currentKey)}
            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <button type="button" disabled={step === 0} onClick={() => changeStep(step - 1)} className={SECONDARY}>{v.prev}</button>
              <button type="button" onClick={() => { edit({ [currentKey]: fieldValid(currentKey) ? input[currentKey] : EXAMPLE[currentKey] }, [currentKey], 'guess'); step < YEAR_END_KEYS.length - 1 ? changeStep(step + 1) : showResult(); }} className={SECONDARY}>{v.unknown}</button>
              <button type="button" disabled={!fieldValid(currentKey) || (step === YEAR_END_KEYS.length - 1 && !valid)} onClick={() => { edit({}, [currentKey]); step < YEAR_END_KEYS.length - 1 ? changeStep(step + 1) : showResult(); }}
                className="motion-press ml-auto min-h-14 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-40">{step === YEAR_END_KEYS.length - 1 ? v.seeResult : t.confirm}</button>
            </div>
          </>}
          {lang === 'ko' && <details onToggle={(e) => { if (e.currentTarget.open) setPdfOpened(true); }} className="border-t border-border pt-2">
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">간소화 PDF로 채우기</summary>
            {pdfOpened && <SimplifiedPdfImport
              note="이 쉬운 계산에는 카드·연금·의료비·월세만 넣어요. 보험료·기부금 등은 아래 전체 항목 계산기에서 PDF를 다시 넣어 주세요."
              onApply={(f) => edit({ credit: f.credit ?? 0, debit: f.debit ?? 0, pension: (f.pensionSavings ?? 0) + (f.irp ?? 0), medical: (f.medical ?? 0) + (f.medicalSpecific ?? 0), rent: f.rent ?? 0 }, ['credit', 'debit', 'pension', 'medical', 'rent'])} /> }
          </details>}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { edit({ ...EXAMPLE }, YEAR_END_KEYS, 'example'); changeStep(0); }} className={SECONDARY}>{t.restart}</button>
            {!expert && <button type="button" disabled={!valid} onClick={showResult} className={SECONDARY}>{v.seeResult}</button>}
          </div>
        </div>
        <div ref={resultRef} tabIndex={-1} data-year-end-result className="scroll-mt-24 min-w-0 space-y-5 border-t border-border pt-5 focus:outline-2 focus:outline-offset-4 focus:outline-primary md:border-t-0 md:border-l md:pl-6 md:pt-0">
          {!result ? <div role="alert" className="space-y-2 text-sm leading-relaxed"><p>{t.invalid}</p><button type="button" onClick={moveToInput} className={SECONDARY}>{t.edit}</button></div> : <>
            <div aria-live="polite" aria-atomic="true" className="space-y-3 bg-muted px-4 py-6">
              <p className="text-sm font-medium">{t.estimate}</p>
              <p data-refund={refund} className="break-words text-4xl font-bold leading-tight tabular-nums text-primary">{format(Math.abs(refund))}</p>
              <p className="font-semibold">{refund === 0 ? t.zero : refund > 0 ? t.refund : t.due}</p>
            </div>
            {(hasExample || hasGuess) && <p className="text-sm leading-relaxed text-muted-foreground">{hasExample && t.example} {hasGuess && v.hasGuess}</p>}
            <p className="text-sm leading-relaxed">{driver ? `${t.driver} ${t.names[driver.key as YearEndKey]}` : t.none}</p>
            <p className="text-sm text-muted-foreground">{t.asOf} {YEAR_END_AS_OF}</p>
            <details className="border-t border-border pt-2">
              <summary className="min-h-11 cursor-pointer py-3 font-semibold">{t.basis}</summary>
              <dl className="divide-y divide-border text-sm">
                {[[t.paid, input.withheld], [t.credits, result.totalCredits], [t.tax, result.finalTax], [t.local, result.localTax]].map(([label, amount]) =>
                  <div key={String(label)} className="flex flex-wrap justify-between gap-2 py-3"><dt>{label}</dt><dd className="font-semibold tabular-nums">{format(Number(amount))}</dd></div>)}
              </dl>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.assumptions}</p>
            </details>
            {finished && <button type="button" onClick={moveToInput} className={SECONDARY}>{t.edit}</button>}
          </>}
        </div>
      </div>
      {result && <div className="space-y-3 border-t border-border pt-5">
        <SweepChart title={t.chart} caption={t.chartHint} points={points} current={{ x: input.pension, y: refund }} formatX={format} formatY={format}
          xLabel={t.fields.pension} yLabel={v.caseHead[1]} />
        <label htmlFor="ye-preview-pension-range" className="block text-sm font-semibold">{t.fields.pension} {format(input.pension)}</label>
        <input id="ye-preview-pension-range" type="range" min={PENSION.range(input.pension)[0]} max={Math.max(PENSION.range(input.pension)[1], input.pension)} step={10000} value={input.pension}
          onChange={(e) => edit({ pension: Number(e.target.value) }, ['pension'])} className="min-h-11 w-full accent-primary" />
      </div>}
      <nav aria-label={t.sources} className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-4">
        <a className={LINK} href="https://www.hometax.go.kr/">{lang === 'ko' ? '국세청 홈택스' : 'Hometax'}</a>
        <a className={LINK} href="https://www.nts.go.kr/">{t.official}</a>
      </nav>
      <p className="text-sm leading-relaxed text-muted-foreground">{t.rules}</p>
      <details onToggle={(e) => { if (e.currentTarget.open) setFullOpened(true); }} className="border-t border-border pt-3">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold">{t.full}</summary>
        <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{t.fullNote}</p>
        {fullOpened && <div lang={lang === 'ko' ? 'ko' : 'en'}><YearEndSettlementCalculator locale={lang === 'ko' ? 'ko' : 'en'} /></div>}
      </details>
    </section>
  </VizLangProvider>;
}
