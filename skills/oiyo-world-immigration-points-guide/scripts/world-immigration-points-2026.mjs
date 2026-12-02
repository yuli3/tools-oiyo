// GENERATED from tools-oiyo src/lib/world-immigration-points-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Immigration points pack (2026-12-02): Canada Express Entry CRS, Australia skilled points test,
// Japan Highly Skilled Professional (b) points, UK Skilled Worker salary check.
// Read on 2026-12-02:
// - Canada: IRCC "Comprehensive Ranking System (CRS) criteria" (canada.ca, page details 2026-11-03; points changed on 3 Nov 2026).
// - Australia: Home Affairs "Points table for Skilled Independent visa (subclass 189)" (read in a browser; the page is script-rendered).
// - Japan: e-Gov law text of 平成26年法務省令第37号, 第1条第1項第2号 (高度専門職1号ロ).
// - UK: GOV.UK "Skilled Worker visa: Your job" and "When you can be paid less" (updated 2026-11-30).
// Not verified and therefore not computed: Canada high-wage job offer points (how they sit under the section cap),
// CRS draw cut-offs, Australia's pass mark and state nomination points (not on the page read), Japan categories (a) and (c),
// the Japan 80-point permanent residence route, UK hourly minimums, going rates per occupation code, health and education pay scales.
export const IMMI_AS_OF = "2026-12-02";
export const IMMI_NOTE = "General information worked out from official points tables. This is not immigration advice, no application is made for you, and a score here does not mean a visa will be granted. For your own case, check the official tool or a registered adviser.";
                                                                                      
const int = (n         ) => Math.max(0, Math.floor(Number(n) || 0));
const pos = (n         ) => Math.max(0, Number(n) || 0);
const four = (a         )           => { const v = Array.isArray(a) ? a : []; return [0, 1, 2, 3].map((i) => int(v[i])); };
const allAtLeast = (a          , n        ) => a.every((x) => x >= n);

// ── 1. Canada: Comprehensive Ranking System ──
                                                                                                                         
                                                         
/** [with spouse, without spouse] */
const CA_AGE                                   = { 18: [90, 99], 19: [95, 105], 30: [95, 105], 31: [90, 99], 32: [85, 94], 33: [80, 88], 34: [75, 83], 35: [70, 77], 36: [65, 72], 37: [60, 66], 38: [55, 61], 39: [50, 55], 40: [45, 50], 41: [35, 39], 42: [25, 28], 43: [15, 17], 44: [5, 6] };
const CA_EDU                                        = { none: [0, 0], secondary: [28, 30], one_year: [84, 90], two_year: [91, 98], bachelor: [112, 120], two_or_more: [119, 128], master: [126, 135], phd: [140, 150] };
const CA_SPOUSE_EDU                              = { none: 0, secondary: 2, one_year: 6, two_year: 7, bachelor: 8, two_or_more: 9, master: 10, phd: 10 };
const CA_WORK                     = [[0, 0], [35, 40], [46, 53], [56, 64], [63, 72], [70, 80]];
const CA_SPOUSE_WORK = [0, 5, 7, 8, 9, 10];
const CA_HIGH_WAGE                             = { none: 0, x1_3: 20, x1_5: 40, x2: 70 };
const caFirstLang = (clb        , i       ) => (clb >= 10 ? [32, 34] : clb === 9 ? [29, 31] : clb === 8 ? [22, 23] : clb === 7 ? [16, 17] : clb === 6 ? [8, 9] : clb >= 4 ? [6, 6] : [0, 0])[i];
const caSecondLang = (clb        ) => (clb >= 9 ? 6 : clb >= 7 ? 3 : clb >= 5 ? 1 : 0);
const caSpouseLang = (clb        ) => (clb >= 9 ? 5 : clb >= 7 ? 3 : clb >= 5 ? 1 : 0);
const caAge = (age        , i       ) => (age >= 20 && age <= 29 ? [100, 110][i] : (CA_AGE[age] ?? [0, 0])[i]);

export function caCrsScore(x   
                                                                                                                      
                                                                                                           
                                                                                        
                                                                                                
 ) {
  const withSpouse = !!x.spouse, i        = withSpouse ? 0 : 1;
  const age = int(x.age), edu              = x.education in CA_EDU ? x.education : "none";
  const first = four(x.firstClb), second = four(x.secondClb);
  const cwy = Math.min(5, int(x.canadianWorkYears)), fwy = int(x.foreignWorkYears);
  const highWage             = x.highWage && x.highWage in CA_HIGH_WAGE ? x.highWage : "none";

  // A. Core / human capital
  const agePts = caAge(age, i), eduPts = CA_EDU[edu][i];
  const firstPts = first.reduce((s, c) => s + caFirstLang(c, i), 0);
  const secondPts = Math.min(withSpouse ? 22 : 24, second.reduce((s, c) => s + caSecondLang(c), 0));
  const workPts = CA_WORK[cwy][i], highWagePts = cwy >= 1 ? CA_HIGH_WAGE[highWage] : 0;
  const labourPts = Math.min(withSpouse ? 140 : 150, workPts + highWagePts);
  const core = agePts + eduPts + firstPts + secondPts + labourPts;

  // B. Spouse or common-law partner
  const sp = x.spouse;
  const spouse = sp ? CA_SPOUSE_EDU[sp.education in CA_SPOUSE_EDU ? sp.education : "none"] + four(sp.clb).reduce((s, c) => s + caSpouseLang(c), 0) + CA_SPOUSE_WORK[Math.min(5, int(sp.canadianWorkYears))] : 0;

  // C. Skill transferability (each group max 50, section max 100)
  const langCol = allAtLeast(first, 9) ? 2 : allAtLeast(first, 7) ? 1 : 0;
  const cwCol = cwy >= 2 ? 2 : cwy === 1 ? 1 : 0;
  const eduRow = edu === "two_or_more" || edu === "master" || edu === "phd" ? [0, 25, 50] : edu === "one_year" || edu === "two_year" || edu === "bachelor" ? [0, 13, 25] : [0, 0, 0];
  const fwRow = fwy >= 3 ? [0, 25, 50] : fwy >= 1 ? [0, 13, 25] : [0, 0, 0];
  const eduGroup = Math.min(50, eduRow[langCol] + eduRow[cwCol]);
  const foreignGroup = Math.min(50, fwRow[langCol] + fwRow[cwCol]);
  const certGroup = x.tradeCertificate ? (allAtLeast(first, 7) ? 50 : allAtLeast(first, 5) ? 25 : 0) : 0;
  const transfer = Math.min(100, eduGroup + foreignGroup + certGroup);

  // D. Additional points
  const french = x.firstLanguage === "french" ? first : second, english = x.firstLanguage === "french" ? second : first;
  const frenchPts = allAtLeast(french, 7) ? (allAtLeast(english, 5) ? 50 : 25) : 0;
  const studyPts = x.canadianStudy === "three_plus" ? 30 : x.canadianStudy === "one_or_two" ? 15 : 0;
  const additional = Math.min(600, (x.sibling ? 15 : 0) + frenchPts + studyPts + (x.nomination ? 600 : 0));

  const total = core + spouse + transfer + additional;
  const cite = "IRCC, CRS criteria (page details 2026-11-03)";
  const items             = [
    { tone: "info", text: `Core ${core}: age ${agePts}, education ${eduPts}, first language ${firstPts}, second language ${secondPts}, labour market integration ${labourPts} (Canadian work ${workPts}${highWagePts ? `, high-wage work ${highWagePts}` : ""}). The ${withSpouse ? "with-spouse" : "no-spouse"} column is used.`, cite },
    ...(withSpouse ? [{ tone: "info"         , text: `Spouse or partner ${spouse} of 40: education up to 10, language up to 20, Canadian work up to 10.`, cite }] : []),
    { tone: "info", text: `Skill transferability ${transfer} of 100: education group ${eduGroup}, foreign work group ${foreignGroup}, trade certificate ${certGroup}. Each group stops at 50.`, cite },
    { tone: additional ? "good" : "info", text: `Additional ${additional}: sibling ${x.sibling ? 15 : 0}, French ${frenchPts}, study in Canada ${studyPts}, provincial nomination ${x.nomination ? 600 : 0}.`, cite },
    { tone: "warn", text: "Points changed on 3 November 2026. High-wage job offer points (50, 70 or 100) are not added here, because the page read does not show how they sit under the section maximum.", cite: "Not computed" },
    { tone: "warn", text: "Draw cut-offs change every round and are not shown. If your English scores are mixed around CLB 5, the French bonus here uses the lower 25.", cite: "Not modelled" },
  ];
  return { total, core, spouse, transfer, additional, parts: { age: agePts, education: eduPts, firstLanguage: firstPts, secondLanguage: secondPts, canadianWork: workPts, highWage: highWagePts, french: frenchPts }, withSpouse, items };
}

// ── 2. Australia: skilled migration points table (subclass 189) ──
                                                                
                                                                                                       
                                                                                                 
export function auSkilledPoints(x   
                                                                                                                            
                                                                                                                                                                 
 ) {
  const age = int(x.age), ow = pos(x.overseasWorkYears), aw = pos(x.australianWorkYears);
  const agePts = age >= 18 && age < 25 ? 25 : age < 33 && age >= 25 ? 30 : age >= 33 && age < 40 ? 25 : age >= 40 && age < 45 ? 15 : 0;
  const englishPts = x.english === "superior" ? 20 : x.english === "proficient" ? 10 : 0;
  const overseasPts = ow >= 8 ? 15 : ow >= 5 ? 10 : ow >= 3 ? 5 : 0;
  const australianPts = aw >= 8 ? 20 : aw >= 5 ? 15 : aw >= 3 ? 10 : aw >= 1 ? 5 : 0;
  const workPts = Math.min(20, overseasPts + australianPts);
  const qualPts = x.qualification === "doctorate" ? 20 : x.qualification === "bachelor" ? 15 : x.qualification === "diploma_trade" || x.qualification === "recognised_award" ? 10 : 0;
  const extras = (x.specialistEducation ? 10 : 0) + (x.australianStudy ? 5 : 0) + (x.professionalYear ? 5 : 0) + (x.communityLanguage ? 5 : 0) + (x.regionalStudy ? 5 : 0);
  const partnerPts = x.partner === "single_or_au_partner" || x.partner === "skilled_partner" ? 10 : x.partner === "english_partner" ? 5 : 0;
  const total = agePts + englishPts + workPts + qualPts + extras + partnerPts;
  const ageOk = age >= 18 && age < 45;
  const cite = "Home Affairs, points table for subclass 189";
  const items             = [
    { tone: "info", text: `Age ${agePts}, English ${englishPts}, skilled employment ${workPts}, qualification ${qualPts}, other items ${extras}, partner ${partnerPts}.`, cite },
    { tone: "info", text: `Employment: overseas ${overseasPts} plus Australian ${australianPts}${overseasPts + australianPts > 20 ? ", capped at 20" : ""}. Only work in your nominated or a closely related occupation in the last 10 years counts, at 20 hours a week or more.`, cite },
    ...(ageOk ? [] : [{ tone: "warn"         , text: "The age table covers 18 to under 45. Outside that range no age points are listed.", cite }]),
    { tone: "info", text: "Only your highest qualification scores. Competent English scores 0 but is still a level on the table.", cite },
    { tone: "warn", text: "The pass mark, state or territory nomination points and invitation round cut-offs are not on the page read, so they are not shown. You must also have an occupation on the list, a skills assessment and an invitation.", cite: "Not computed" },
  ];
  return { total, parts: { age: agePts, english: englishPts, overseasWork: overseasPts, australianWork: australianPts, work: workPts, qualification: qualPts, extras, partner: partnerPts }, items };
}

// ── 3. Japan: Highly Skilled Professional (i)(b), advanced specialised / technical activities ──
                                                                         
                                                                           
                                                              
                                                                  
export const JP_HSP_PASS = 70;
export const JP_HSP_MIN_SALARY = 3_000_000;
export function jpHspPoints(x   
                                                                                                                                                           
                                                                                                                                
                                                                                                                                           
 ) {
  const age = int(x.age), salary = pos(x.annualSalary), career = pos(x.careerYears);
  const degreePts = (x.degree === "doctor" ? 30 : x.degree === "mba" ? 25 : x.degree === "master" ? 20 : x.degree === "bachelor" ? 10 : 0) + (x.multipleFields && (x.degree === "doctor" || x.degree === "mba" || x.degree === "master") ? 5 : 0);
  const careerPts = career >= 10 ? 20 : career >= 7 ? 15 : career >= 5 ? 10 : career >= 3 ? 5 : 0;
  // Salary rows open to each age band: under 30 from 4m, 30–34 from 5m, 35–39 from 6m, 40+ from 8m.
  const floor = age < 30 ? 4_000_000 : age < 35 ? 5_000_000 : age < 40 ? 6_000_000 : 8_000_000;
  const salaryPts = salary < floor ? 0 : salary >= 10_000_000 ? 40 : 10 + Math.floor((salary - 4_000_000) / 1_000_000) * 5;
  const agePts = age < 30 ? 15 : age < 35 ? 10 : age < 40 ? 5 : 0;
  const researchPts = x.research ? 15 : 0;
  const qualPts = x.qualification === "two_or_more" || x.qualification === "two_items" ? 10 : x.qualification === "one" ? 5 : 0;
  const employerPts = x.employer === "innovation_sme" ? 20 : x.employer === "innovation" ? 10 : 0;
  // Intermediate Japanese does not score when a Japanese degree or advanced Japanese already scores.
  const japanesePts = x.japanese === "advanced" ? 15 : x.japanese === "intermediate" && !x.japaneseDegree ? 10 : 0;
  const bonus = employerPts + (x.smeResearch ? 5 : 0) + (x.foreignQualification ? 5 : 0) + (x.japaneseDegree ? 10 : 0) + japanesePts + (x.growthField ? 10 : 0) + (x.designatedUniversity ? 10 : 0) + (x.training ? 5 : 0) + (x.financialBusiness ? 10 : 0) + (x.localGovernmentSupport ? 10 : 0);
  const total = degreePts + careerPts + salaryPts + agePts + researchPts + qualPts + bonus;
  const salaryOk = salary >= JP_HSP_MIN_SALARY, pass = total >= JP_HSP_PASS && salaryOk;
  const cite = "平成26年法務省令第37号 第1条第1項第2号";
  const items             = [
    { tone: pass ? "good" : "info", text: pass ? `${total} points: at or above the ${JP_HSP_PASS}-point line, and the salary is at least ¥3,000,000.` : total >= JP_HSP_PASS ? `${total} points reaches ${JP_HSP_PASS}, but the salary is under ¥3,000,000, which this category requires.` : `${total} points: ${JP_HSP_PASS - total} short of the ${JP_HSP_PASS}-point line.`, cite },
    { tone: "info", text: `Degree ${degreePts}, career ${careerPts}, salary ${salaryPts}, age ${agePts}, research ${researchPts}, qualifications ${qualPts}, special additions ${bonus}.`, cite },
    ...(salary >= 4_000_000 && salary < floor ? [{ tone: "warn"         , text: `At age ${age} salary points start at ¥${floor.toLocaleString("en-US")}, so this salary scores 0.`, cite }] : []),
    ...(x.japanese === "intermediate" && x.japaneseDegree ? [{ tone: "info"         , text: "Intermediate Japanese is not added on top of a degree from a Japanese university.", cite }] : []),
    { tone: "warn", text: "This is category (b) only. Categories (a) research and (c) business management, and the faster permanent residence routes, are not computed. Which exams, universities and fields qualify is set by ministerial notice.", cite: "Not computed" },
  ];
  return { total, pass, salaryOk, parts: { degree: degreePts, career: careerPts, salary: salaryPts, age: agePts, research: researchPts, qualification: qualPts, bonus }, items };
}

// ── 4. UK: Skilled Worker salary check ──
                                                                                                           
export const UK_SW_ROUTES                                                                   = {
  standard: { floor: 41_700, share: 1, label: "Standard" },
  new_entrant: { floor: 33_400, share: 0.7, label: "Under 26, student, recent graduate or in professional training" },
  stem_phd: { floor: 33_400, share: 0.8, label: "Relevant STEM PhD" },
  non_stem_phd: { floor: 37_500, share: 0.9, label: "Relevant non-STEM PhD" },
  salary_list: { floor: 33_400, share: 1, label: "Job on the immigration salary list" },
  postdoc: { floor: 33_400, share: 0.7, label: "Postdoctoral position in science or higher education" },
};
export function ukSkilledWorkerSalary(x                                                        ) {
  const route          = x.route && x.route in UK_SW_ROUTES ? x.route : "standard", r = UK_SW_ROUTES[route];
  const salary = pos(x.salary), goingRate = pos(x.goingRate);
  const rateNeeded = Math.ceil(goingRate * r.share);
  const required = Math.max(r.floor, rateNeeded), meets = goingRate > 0 && salary >= required;
  const gbp = (n        ) => `£${Math.round(n).toLocaleString("en-GB")}`;
  const cite = route === "standard" ? "GOV.UK, Skilled Worker visa: Your job" : "GOV.UK, Skilled Worker visa: When you can be paid less";
  const items             = [
    goingRate <= 0
      ? { tone: "warn", text: "Type the going rate for your occupation code from the GOV.UK table. Without it only the fixed minimum can be compared.", cite }
      : { tone: meets ? "good" : "warn", text: meets ? `${gbp(salary)} meets the ${gbp(required)} needed on this route.` : `${gbp(salary)} is ${gbp(required - salary)} under the ${gbp(required)} needed on this route.`, cite },
    { tone: "info", text: `${r.label}: the higher of ${gbp(r.floor)} a year and ${Math.round(r.share * 100)}% of the going rate (${gbp(rateNeeded)}).`, cite },
    ...(route === "new_entrant" || route === "postdoc" ? [{ tone: "info"         , text: "On this route your total stay in the UK cannot be more than 4 years, including time on a Graduate visa.", cite }] : []),
    ...(route === "non_stem_phd" ? [{ tone: "info"         , text: "The job must also be on the PhD salary discount list.", cite }] : []),
    { tone: "warn", text: "Hourly minimums, healthcare and education pay scales, the going rate table itself and whether the job code is eligible are not computed. Medium-skilled jobs are eligible only in limited cases.", cite: "Not computed" },
  ];
  return { route, floor: r.floor, share: r.share, rateNeeded, required, meets, shortfall: Math.max(0, required - salary), items };
}
