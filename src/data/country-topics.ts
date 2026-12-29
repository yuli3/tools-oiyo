// "Same topic, other countries" links (2026-11-22). The country tool pages were each built in their own
// locale with no way across: a reader on the Japanese tenancy checker could not find the English, French
// or Taiwanese one. One slug per country per topic; DebtReliefPage and DeToolPage render the group.
import { debtReliefTools } from './debt-relief.ts';
import { deTools } from './de-tools.ts';

export const COUNTRY_TOPICS: Record<string, readonly string[]> = {
  taxCalendar: ['jp-tax-calendar', 'canada-tax-deadlines-2027', 'australia-tax-due-dates-2026-27', 'us-tax-deadline-calendar', 'calendrier-fiscal-entreprise', 'calendario-fiscal-autonomos-2026', 'china-tax-filing-calendar-2026', 'uk-self-assessment-deadlines-2026', 'taiwan-tax-filing-calendar-2026', 'de:steuerkalender-2026'],
  selfEmployedTax: ['aoiro-shinkoku-deduction-calculator', 'self-employment-tax-qbi-calculator', 'micro-entrepreneur-cotisations-impot', 'cuota-autonomos-tramos-irpf', 'china-business-income-tax-calculator', 'uk-self-employed-tax-ni-calculator', 'taiwan-income-tax-calculator', 'singapore-income-tax-calculator', 'de:einkommensteuer-rechner-2026', 'de:gewerbesteuer-rechner-einzelunternehmer-2026', 'taiwan-professional-practice-income-expense-rate', 'singapore-self-employed-medisave-calculator-2026', 'australia-sole-trader-tax-offset-calculator'],
  vatThreshold: ['consumption-tax-invoice-check', 'franchise-tva-seuils', 'iva-tipos-recargo-equivalencia', 'china-small-scale-vat-threshold', 'uk-vat-registration-threshold-check', 'taiwan-business-tax-threshold', 'small-business-vat-registration-check', 'de:kleinunternehmer-grenze-rechner'],
  taxPenalty: ['kasanzei-entaizei-calculator', 'irs-penalty-interest-calculator', 'interet-de-retard-majoration', 'recargo-extemporaneo-sanciones-plazos', 'china-late-payment-surcharge-appeal', 'hmrc-late-filing-penalty-interest-calculator', 'taiwan-late-tax-penalty-appeal'],
  depreciation: ['genka-shokyaku-calculator', 'canada-cca-depreciation-calculator', 'australia-instant-asset-write-off-calculator', 'singapore-capital-allowance-calculator', 'macrs-section-179-calculator', 'amortissement-lineaire-degressif', 'amortizacion-tablas-oficiales', 'china-depreciation-calculator', 'uk-capital-allowances-aia-calculator', 'taiwan-depreciation-calculator', 'de:afa-rechner-2026', 'kr-tax-depreciation-useful-life-calculator'],
  taxAdviserScope: ['zeirishi-law-scope', 'irs-representation-scope', 'conseil-fiscal-qui-peut', 'quien-puede-asesorar-impuestos', 'china-tax-agent-scope', 'uk-tax-adviser-registration-free-help', 'taiwan-tax-agent-scope'],
  jobEnding: ['japan-dismissal-unemployment-checker', 'canada-ei-regular-benefits-calculator', 'uk-redundancy-notice-tribunal-calculator', 'us-wage-layoff-deadline-checker', 'indemnite-licenciement-delais-prudhommes', 'indemnizacion-despido-paro-plazos', 'china-severance-compensation-calculator', 'taiwan-severance-notice-calculator', 'singapore-notice-period-calculator', 'de:kuendigungsfrist-rechner'],
  tenancy: ['japan-rental-deposit-notice-checker', 'england-tenancy-deposit-notice-checker', 'california-new-york-security-deposit-notice', 'depot-de-garantie-preavis-irl', 'fianza-alquiler-preaviso-actualizacion', 'china-rental-contract-deposit-check', 'taiwan-rental-deposit-termination', 'de:widerruf-kaution-verjaehrung-rechner', 'ontario-rent-deposit-interest-increase-calculator'],
  coolingOff: ['japan-cooling-off-deadline', 'cheongyak-cheolhoe-deadline-calculator', 'ontario-contract-cooling-off-calculator', 'australia-unsolicited-sale-cooling-off', 'singapore-direct-sales-cooling-off', 'uk-consumer-cancellation-period', 'ftc-cooling-off-rule-deadline', 'delai-retractation-achat-distance', 'plazo-desistimiento-compra-online', 'china-7-day-return-deadline', 'taiwan-7-day-cancellation', 'de:widerruf-kaution-verjaehrung-rechner'],
  withholding: ['withholding-tax-non-resident-payments', 'nonresident-withholding-tax-calculator', 'uk-non-resident-withholding-tax-calculator', 'china-non-resident-enterprise-withholding-tax', 'singapore-non-resident-withholding-tax-calculator', 'canada-part-xiii-non-resident-tax-calculator', 'australia-non-resident-withholding-tax-calculator'],
  inheritance: ['japan-inheritance-gift-tax-deadline', 'uk-inheritance-tax-threshold-deadline', 'us-estate-gift-tax-exclusion-2026', 'droits-succession-abattement-delai', 'taiwan-estate-tax-filing-deadline', 'segunda-oportunidad-plazo-sucesiones', 'de:erbschaftsteuer-rechner-2026', 'china-statutory-inheritance-share-calculator', 'singapore-intestate-succession-calculator', 'canada-final-return-deadline-after-death', 'australia-inherited-house-cgt-exemption-check'],
  limitation: ['singapore-small-claims-tribunal-limit-deadline', 'ontario-small-claims-limitation-deadline', 'nsw-debt-claim-time-limit-small-claims', 'japan-shometsu-jiko-shogaku-sosho', 'uk-limitation-period-small-claims', 'california-statute-of-limitations-small-claims', 'delai-prescription-dette-injonction', 'taiwan-statute-limitation-small-claims', 'china-small-claims-threshold', 'de:widerruf-kaution-verjaehrung-rechner'],
  employerCost: ['japan-employer-social-insurance-cost', 'canada-employer-payroll-cost-calculator', 'australia-employer-super-cost-calculator', 'singapore-employer-cpf-cost-calculator', 'uk-employer-national-insurance-2026', 'us-employer-payroll-tax-fica-2026', 'coste-empresa-seguridad-social-2026', 'singapore-cpf-contribution-calculator-2026', 'de:arbeitgeberkosten-rechner-2026', 'china-employer-social-insurance-housing-fund-cost', 'taiwan-employer-labor-health-insurance-cost', 'cout-employeur-cotisations-patronales-2026'],
  companyCalendar: ['japan-hojin-shinkoku-kigen-calendar', 'uk-company-accounts-ct600-deadlines', 'us-business-tax-return-due-dates', 'delai-approbation-depot-comptes-annuels', 'china-annual-report-cit-deadline-calendar', 'taiwan-company-act-22-1-filing-deadline', 'singapore-acra-annual-return-deadline', 'canada-corporation-t2-annual-return-deadlines', 'australia-asic-annual-review-deadlines'],
  eInvoicing: ['japan-invoice-keika-sochi-70', 'facturation-electronique-calendrier-entreprise', 'verifactu-plazo-obligatorio-2027', 'de:e-rechnung-pflicht-ab-wann'],
  taxResidency: ['us-substantial-presence-test-calculator', 'uk-statutory-residence-test-calculator', 'residencia-fiscal-espana-183-dias', 'taiwan-tax-resident-183-31-days', 'australia-tax-residency-tests-check', 'canada-tax-residency-status-check', 'de:unbeschraenkte-steuerpflicht-wohnsitz-6-monate', 'china-tax-resident-183-days-check', 'singapore-tax-residency-183-days-check'],
  takeHome: ['uk-take-home-pay-calculator-2026', 'us-take-home-pay-calculator-2026', 'canada-take-home-pay-calculator-2026', 'australia-take-home-pay-calculator-2026-27', 'de:einkommensteuer-rechner-2026'],
  taxReturnSeason: ['kakutei-shinkoku-2027-calculator', 'kakutei-shinkoku-hitsuyo-hantei', 'us-tax-refund-estimator-2026', 'us-earned-income-tax-credit-calculator-2026', 'us-tips-overtime-senior-deduction-calculator', 'uk-self-assessment-deadlines-2026', 'uk-dividend-capital-gains-tax-calculator', 'australia-medicare-levy-surcharge-calculator', 'singapore-property-tax-calculator', 'china-annual-tax-settlement-refund-estimator', 'renta-devolucion-estimacion'],
  proOffice: ['professional-office-tools', 'senmonka-jimusho-tools', 'cabinet-conseil-outils', 'despacho-profesional-herramientas', 'zhuanye-shiwusuo-gongju'],
  debtRelief: ['personal-rehabilitation-calculator', 'kojin-saisei-calculator', 'uk-debt-relief-options', 'us-bankruptcy-income-worksheet', 'france-surendettement-budget', 'taiwan-debt-clearance-checker', 'segunda-oportunidad-plazo-sucesiones', 'de:pfaendungsfreigrenze-rechner-2026', 'kyuryo-sashiosae-calculator', 'us-wage-garnishment-limit-calculator', 'saisie-sur-salaire-bareme-2026', 'singapore-debt-repayment-scheme-eligibility', 'canada-consumer-proposal-eligibility-check', 'australia-debt-agreement-eligibility-check', 'china-private-loan-interest-cap-calculator'],
  retirementSavings: ['nisa-limit-planner', 'lifetime-isa-bonus-calculator', 'uk-pension-tax-relief-calculator', 'us-401k-ira-limits-calculator', 'personal-pension-tax-calculator', 'hong-kong-tvc-tax-deduction-calculator'],
  minimumWage: ['smic-2026-verifier-salaire-minimum', 'salario-minimo-2026-2027-comprobar', 'china-minimum-wage-check', 'taiwan-minimum-wage-2027', 'canada-federal-minimum-wage-check', 'australia-national-minimum-wage-check', 'de:minijob-rechner-2026'],
  parentalPay: ['conge-maternite-indemnites-2026', 'permiso-nacimiento-20-semanas-calcular', 'taiwan-parental-leave-allowance-2026', 'canada-ei-maternity-parental-calculator', 'australia-parental-leave-pay-calculator', 'singapore-maternity-leave-pay-calculator', 'parental-pay-calculator-2026'],
  corporateTax: ['corporate-tax-calculator-2026', 'canada-corporate-tax-small-business-calculator', 'australia-company-tax-rate-calculator', 'singapore-corporate-tax-ya2026-calculator', 'taiwan-profit-seeking-enterprise-income-tax'],
  childBenefit: ['complemento-ayuda-infancia-capi-2026', 'china-childcare-subsidy-3600-calculator', 'taiwan-childcare-allowance-calculator', 'singapore-child-support-package-calculator', 'parental-pay-calculator-2026', 'us-child-tax-credit-calculator-2026', 'canada-child-benefit-calculator-2026-27', 'australia-family-tax-benefit-a-calculator-2026-27', 'allocations-familiales-calcul-2026', 'de:kindergeld-rechner-2026'],
  parcelImport: ['china-cross-border-ecommerce-import-tax', 'japan-import-10000-yen-duty-free', 'uk-parcel-import-vat-duty-135', 'canada-mail-import-20-exemption', 'droits-de-douane-colis-150-euros', 'aduana-paquetes-150-euros-calculo', 'australia-overseas-purchase-gst-1000', 'singapore-low-value-goods-gst-400', 'de:zoll-pakete-150-euro-rechner', 'taiwan-overseas-shopping-2000-duty-calculator', 'us-de-minimis-suspended-import-duty-calculator'],
  studentLoan: ['us-student-loan-rap-calculator-2026', 'jasso-shotoku-rendo-henkan-keisan', 'de:bafoeg-rueckzahlung-rechner', 'china-national-student-loan-repayment-calculator', 'taiwan-student-loan-repayment-calculator', 'canada-student-loan-repayment-calculator', 'pret-etudiant-garanti-etat-calcul', 'singapore-moe-tuition-fee-loan-calculator'],
  legalAid: ['houterasu-eligibility-check', 'aide-juridictionnelle-plafonds-2026', 'uk-civil-legal-aid-means-test-calculator', 'us-legal-aid-income-eligibility-2026', 'de:prozesskostenhilfe-rechner-raten-2026'],
  medicalCap: ['us-aca-out-of-pocket-maximum-2026-2027', 'kogaku-ryoyohi-keisan-2026-08', 'de:zuzahlung-belastungsgrenze-rechner-2026', 'australia-medicare-safety-net-2026-calculator', 'england-prescription-prepayment-certificate-calculator', 'franchise-medicale-participation-forfaitaire-plafond-2026', 'copago-farmaceutico-2026-tope-mensual'],
  homeLoan: ['uk-mortgage-loan-to-income-calculator', 'simulateur-pret-immobilier-taux-endettement-35', 'hipoteca-cuota-comision-amortizacion-anticipada', 'taiwan-youth-home-loan-calculator', 'australia-mortgage-serviceability-buffer-calculator', 'us-home-sale-capital-gains-exclusion', 'ontario-land-transfer-tax-calculator', 'de:baufinanzierung-rechner-kuendigung-489-bgb', 'housing-loan-deduction-calculator', 'pmi-removal-date-calculator', 'canada-mortgage-stress-test-calculator', 'housing-provident-fund-combo-loan-calculator', 'cpf-housing-refund-calculator', 'uk-stamp-duty-calculator-2026', 'de:grunderwerbsteuer-rechner-bundeslaender', 'taiwan-house-land-income-tax-2-calculator', 'frais-de-notaire-calcul-2026'],
};

export type CountryLink = { key: string; href: string; flag: string; title: string; lang: string };

function resolve(key: string): CountryLink {
  if (key.startsWith('de:')) {
    const t = deTools.find((x) => x.slug === key.slice(3));
    if (!t) throw new Error(`unknown German tool ${key}`);
    return { key, href: `/de/${t.slug}/`, flag: '🇩🇪', title: t.title, lang: 'de' };
  }
  const t = debtReliefTools.find((x) => x.slug === key);
  if (!t) throw new Error(`unknown country tool ${key}`);
  return { key, href: `/${t.locale}/${t.slug}/`, flag: [...t.jurisdiction][0] === '🌐' ? '🌐' : t.jurisdiction.split(' ')[0], title: t.title, lang: t.languageTag };
}

/** Other countries' tools on the same topics as `key` (a slug, or `de:<slug>`), first topic first, no duplicates. */
export function otherCountryLinks(key: string): CountryLink[] {
  const seen = new Set([key]);
  const out: CountryLink[] = [];
  for (const keys of Object.values(COUNTRY_TOPICS)) {
    if (!keys.includes(key)) continue;
    for (const k of keys) {
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(resolve(k));
    }
  }
  return out;
}

export const OTHER_COUNTRIES_HEADING: Record<string, string> = {
  ko: '같은 주제, 다른 나라', en: 'Same topic in other countries', ja: '同じテーマの他の国', fr: 'Même sujet, autres pays',
  es: 'Mismo tema en otros países', zh: '其他国家和地区的同类工具', 'zh-Hant': '其他國家和地區的同類工具', de: 'Gleiches Thema in anderen Ländern',
};
export const WORLD_GUIDE_LABEL: Record<string, string> = {
  ko: '나라별 도구 전체 보기', en: 'All countries: world law guide', ja: '国別ツールの一覧', fr: 'Tous les pays', es: 'Todos los países',
  zh: '查看全部国家', 'zh-Hant': '查看全部國家', de: 'Alle Länder im Überblick',
};
