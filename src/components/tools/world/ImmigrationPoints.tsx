// Immigration points: Canada CRS, Australia skilled points, Japan HSP (b), UK Skilled Worker salary (2026-12-02).
// Engine: lib/world-immigration-points-2026.ts
import { useState, type ReactNode } from "react";
import { IMMI_AS_OF, IMMI_NOTE, JP_HSP_PASS, UK_SW_ROUTES, type AuEnglish, type AuPartner, type AuQualification, type CaEducation, type CaHighWage, type JpDegree, type JpEmployer, type JpJapanese, type JpQualification, type UkRoute, auSkilledPoints, caCrsScore, jpHspPoints, ukSkilledWorkerSalary } from "../../../lib/world-immigration-points-2026";
import RollNumber from "../../motion/RollNumber";
import { Items } from "../nts/Items";
import ChoiceChips from "../payroll/ChoiceChips";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

type YN = "y" | "n";
const YES_NO = [{ value: "n", label: "No" }, { value: "y", label: "Yes" }] as const;
const use = <T,>(id: string, init: T) => {
  const [x, setX] = useState(init);
  const upd = (p: Partial<T>) => { setX({ ...x, ...p }); track("tool_calculate", { tool_id: id }, true); };
  return [x, upd] as const;
};
const Big = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-md border border-border bg-background px-4 py-3">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="mt-1 font-mono text-2xl font-bold text-foreground"><RollNumber value={value} /></p>
  </div>
);
const Card = ({ title, items }: { title: string; items: { tone: string; text: string; cite: string }[] }) => (
  <div className="rounded-md border border-border bg-card px-4 py-4 text-sm" aria-live="polite">
    <p className="text-lg font-semibold text-foreground">{title}</p>
    <Items items={items} />
  </div>
);
const Note = () => <p className="text-xs leading-5 text-muted-foreground">{IMMI_NOTE} What you type stays in your browser. Updated: {IMMI_AS_OF}.</p>;
const Step = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
  <section className="space-y-3 rounded-md border border-border bg-card px-4 py-4">
    <h2 className="text-base font-semibold text-foreground"><span className="mr-2 font-mono text-muted-foreground">{n}</span>{title}</h2>
    {children}
  </section>
);
const Check = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <label className="flex min-h-11 items-center gap-3 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground">
    <input type="checkbox" checked={checked} onChange={(e) => onChange((e.target as HTMLInputElement).checked)} className="h-5 w-5 shrink-0" />
    {label}
  </label>
);
/** Share of a score bar; the text beside it carries the same number. */
const Bar = ({ label, value, max }: { label: string; value: number; max: number }) => (
  <div>
    <div className="flex justify-between text-sm"><span className="text-muted-foreground">{label}</span><span className="font-mono font-semibold text-foreground">{value} / {max}</span></div>
    <progress className="mt-1 h-2 w-full" value={Math.min(value, max)} max={max} aria-label={`${label}: ${value} of ${max}`} />
  </div>
);

const CA_EDU: { value: CaEducation; label: string }[] = [
  { value: "none", label: "Less than secondary" }, { value: "secondary", label: "Secondary" }, { value: "one_year", label: "1-year credential" }, { value: "two_year", label: "2-year program" },
  { value: "bachelor", label: "Bachelor's or 3+ years" }, { value: "two_or_more", label: "Two or more (one 3+ years)" }, { value: "master", label: "Master's or professional" }, { value: "phd", label: "Doctorate" },
];
const CLB: { value: string; label: string }[] = [{ value: "0", label: "None" }, { value: "4", label: "4" }, { value: "5", label: "5" }, { value: "6", label: "6" }, { value: "7", label: "7" }, { value: "8", label: "8" }, { value: "9", label: "9" }, { value: "10", label: "10+" }];
const YEARS5: { value: string; label: string }[] = [{ value: "0", label: "None" }, { value: "1", label: "1" }, { value: "2", label: "2" }, { value: "3", label: "3" }, { value: "4", label: "4" }, { value: "5", label: "5+" }];
const all4 = (s: string) => { const n = Number(s); return [n, n, n, n]; };

export function CaCrs() {
  const [x, upd] = use("canada-express-entry-crs-calculator", {
    age: 30, education: "bachelor" as CaEducation, firstLanguage: "english" as "english" | "french", firstClb: "9", secondClb: "0", canadianWork: "0", highWage: "none" as CaHighWage, foreignWork: "3",
    trade: "n" as YN, hasSpouse: "n" as YN, spEdu: "bachelor" as CaEducation, spClb: "7", spWork: "0", sibling: false, study: "none" as "none" | "one_or_two" | "three_plus", nomination: false,
  });
  const r = caCrsScore({
    age: x.age, education: x.education, firstLanguage: x.firstLanguage, firstClb: all4(x.firstClb), secondClb: all4(x.secondClb), canadianWorkYears: Number(x.canadianWork), highWage: x.highWage,
    foreignWorkYears: Number(x.foreignWork), tradeCertificate: x.trade === "y", spouse: x.hasSpouse === "y" ? { education: x.spEdu, clb: all4(x.spClb), canadianWorkYears: Number(x.spWork) } : null,
    sibling: x.sibling, canadianStudy: x.study, nomination: x.nomination,
  });
  return (
    <div className="space-y-4">
      <Step n={1} title="You">
        <NumberField label="Age" value={x.age} onChange={(v) => upd({ age: v })} suffix="years" step={1} />
        <ChoiceChips<CaEducation> legend="Highest education" value={x.education} options={CA_EDU} onChange={(v) => upd({ education: v })} />
        <ChoiceChips<YN> legend="Will a spouse or partner come with you? (not a Canadian citizen or permanent resident)" value={x.hasSpouse} options={YES_NO} onChange={(v) => upd({ hasSpouse: v })} />
      </Step>
      <Step n={2} title="Language">
        <ChoiceChips<"english" | "french"> legend="First official language" value={x.firstLanguage} options={[{ value: "english", label: "English" }, { value: "french", label: "French" }]} onChange={(v) => upd({ firstLanguage: v })} />
        <ChoiceChips<string> legend="First language: your lowest CLB level across the four skills" value={x.firstClb} options={CLB} onChange={(v) => upd({ firstClb: v })} />
        <ChoiceChips<string> legend={`Second language (${x.firstLanguage === "english" ? "French" : "English"}): lowest level across the four skills`} value={x.secondClb} options={CLB} onChange={(v) => upd({ secondClb: v })} />
        <p className="text-xs text-muted-foreground">Using your lowest skill for all four gives a cautious score. Higher skills can add a few points each.</p>
      </Step>
      <Step n={3} title="Work">
        <ChoiceChips<string> legend="Skilled work in Canada (years)" value={x.canadianWork} options={YEARS5} onChange={(v) => upd({ canadianWork: v })} />
        {x.canadianWork !== "0" && (
          <ChoiceChips<CaHighWage> legend="12 months in a high-wage occupation in Canada?" value={x.highWage} options={[{ value: "none", label: "No" }, { value: "x1_3", label: "1.3× median wage" }, { value: "x1_5", label: "1.5× median" }, { value: "x2", label: "2× median" }]} onChange={(v) => upd({ highWage: v })} />
        )}
        <ChoiceChips<string> legend="Skilled work outside Canada (years)" value={x.foreignWork} options={[{ value: "0", label: "None" }, { value: "1", label: "1–2" }, { value: "3", label: "3+" }]} onChange={(v) => upd({ foreignWork: v })} />
        <ChoiceChips<YN> legend="Canadian certificate of qualification in a trade?" value={x.trade} options={YES_NO} onChange={(v) => upd({ trade: v })} />
      </Step>
      {x.hasSpouse === "y" && (
        <Step n={4} title="Spouse or partner">
          <ChoiceChips<CaEducation> legend="Their highest education" value={x.spEdu} options={CA_EDU} onChange={(v) => upd({ spEdu: v })} />
          <ChoiceChips<string> legend="Their lowest CLB level across the four skills" value={x.spClb} options={CLB} onChange={(v) => upd({ spClb: v })} />
          <ChoiceChips<string> legend="Their skilled work in Canada (years)" value={x.spWork} options={YEARS5} onChange={(v) => upd({ spWork: v })} />
        </Step>
      )}
      <Step n={x.hasSpouse === "y" ? 5 : 4} title="Extra points">
        <ChoiceChips<"none" | "one_or_two" | "three_plus"> legend="Post-secondary study completed in Canada" value={x.study} options={[{ value: "none", label: "None" }, { value: "one_or_two", label: "1 or 2 years" }, { value: "three_plus", label: "3+ years" }]} onChange={(v) => upd({ study: v })} />
        <div className="grid gap-2 sm:grid-cols-2">
          <Check label="Brother or sister in Canada (citizen or permanent resident, 18+)" checked={x.sibling} onChange={(v) => upd({ sibling: v })} />
          <Check label="Provincial or territorial nomination" checked={x.nomination} onChange={(v) => upd({ nomination: v })} />
        </div>
      </Step>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="CRS score" value={String(r.total)} />
        <Big label="Out of" value="1,200" />
      </div>
      <div className="space-y-3 rounded-md border border-border bg-card px-4 py-4">
        <Bar label="Core" value={r.core} max={r.withSpouse ? 530 : 570} />
        {r.withSpouse && <Bar label="Spouse or partner" value={r.spouse} max={40} />}
        <Bar label="Skill transferability" value={r.transfer} max={100} />
        <Bar label="Additional" value={r.additional} max={600} />
      </div>
      <Card title={`${r.total} CRS points`} items={r.items} />
      <Note />
    </div>
  );
}

export function AuPoints() {
  const [x, upd] = use("australia-skilled-visa-points-calculator", {
    age: 30, english: "proficient" as AuEnglish, overseas: 3, australian: 0, qualification: "bachelor" as AuQualification, partner: "single_or_au_partner" as AuPartner,
    specialist: false, study: false, year: false, language: false, regional: false,
  });
  const r = auSkilledPoints({ age: x.age, english: x.english, overseasWorkYears: x.overseas, australianWorkYears: x.australian, qualification: x.qualification, partner: x.partner, specialistEducation: x.specialist, australianStudy: x.study, professionalYear: x.year, communityLanguage: x.language, regionalStudy: x.regional });
  return (
    <div className="space-y-4">
      <Step n={1} title="You">
        <NumberField label="Age when invited" value={x.age} onChange={(v) => upd({ age: v })} suffix="years" step={1} />
        <ChoiceChips<AuEnglish> legend="English" value={x.english} options={[{ value: "competent", label: "Competent" }, { value: "proficient", label: "Proficient" }, { value: "superior", label: "Superior" }]} onChange={(v) => upd({ english: v })} />
        <ChoiceChips<AuQualification> legend="Highest qualification" value={x.qualification} options={[{ value: "none", label: "None of these" }, { value: "recognised_award", label: "Award recognised by assessing authority" }, { value: "diploma_trade", label: "Australian diploma or trade" }, { value: "bachelor", label: "Bachelor or higher" }, { value: "doctorate", label: "Doctorate (PhD)" }]} onChange={(v) => upd({ qualification: v })} />
      </Step>
      <Step n={2} title="Skilled work in the last 10 years">
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField label="Outside Australia" value={x.overseas} onChange={(v) => upd({ overseas: v })} suffix="years" step={1} />
          <NumberField label="In Australia" value={x.australian} onChange={(v) => upd({ australian: v })} suffix="years" step={1} />
        </div>
      </Step>
      <Step n={3} title="Partner">
        <ChoiceChips<AuPartner> legend="Which fits?" value={x.partner} options={[{ value: "single_or_au_partner", label: "Single, or partner is Australian citizen or PR" }, { value: "skilled_partner", label: "Partner applies too: under 45, competent English, skills assessed" }, { value: "english_partner", label: "Partner applies too with competent English" }, { value: "other", label: "None of these" }]} onChange={(v) => upd({ partner: v })} />
      </Step>
      <Step n={4} title="Other items (5 or 10 points each)">
        <div className="grid gap-2 sm:grid-cols-2">
          <Check label="Australian study requirement met (5)" checked={x.study} onChange={(v) => upd({ study: v })} />
          <Check label="Studied while living in regional Australia (5)" checked={x.regional} onChange={(v) => upd({ regional: v })} />
          <Check label="Professional Year in Australia (5)" checked={x.year} onChange={(v) => upd({ year: v })} />
          <Check label="Credentialled community language (5)" checked={x.language} onChange={(v) => upd({ language: v })} />
          <Check label="Australian research master's or doctorate in STEM or ICT (10)" checked={x.specialist} onChange={(v) => upd({ specialist: v })} />
        </div>
      </Step>
      <Big label="Points" value={String(r.total)} />
      <div className="space-y-3 rounded-md border border-border bg-card px-4 py-4">
        <Bar label="Age" value={r.parts.age} max={30} />
        <Bar label="English" value={r.parts.english} max={20} />
        <Bar label="Skilled employment" value={r.parts.work} max={20} />
        <Bar label="Qualification" value={r.parts.qualification} max={20} />
        <Bar label="Other items" value={r.parts.extras} max={30} />
        <Bar label="Partner" value={r.parts.partner} max={10} />
      </div>
      <Card title={`${r.total} points on the table`} items={r.items} />
      <Note />
    </div>
  );
}

export function JpHsp() {
  const [x, upd] = use("japan-highly-skilled-professional-points-calculator", {
    age: 30, degree: "master" as JpDegree, multi: false, career: 5, salary: 6_000_000, research: false, qualification: "none" as JpQualification, japanese: "none" as JpJapanese, employer: "none" as JpEmployer,
    jpDegree: false, topUni: false, growth: false, foreignQual: false, smeRd: false, training: false, finance: false, local: false,
  });
  const r = jpHspPoints({ age: x.age, degree: x.degree, multipleFields: x.multi, careerYears: x.career, annualSalary: x.salary, research: x.research, qualification: x.qualification, japanese: x.japanese, employer: x.employer, japaneseDegree: x.jpDegree, designatedUniversity: x.topUni, growthField: x.growth, foreignQualification: x.foreignQual, smeResearch: x.smeRd, training: x.training, financialBusiness: x.finance, localGovernmentSupport: x.local });
  return (
    <div className="space-y-4">
      <Step n={1} title="You">
        <NumberField label="Age" value={x.age} onChange={(v) => upd({ age: v })} suffix="years" step={1} />
        <ChoiceChips<JpDegree> legend="Highest degree" value={x.degree} options={[{ value: "none", label: "None" }, { value: "bachelor", label: "Bachelor's" }, { value: "master", label: "Master's" }, { value: "mba", label: "MBA or MOT" }, { value: "doctor", label: "Doctorate" }]} onChange={(v) => upd({ degree: v })} />
        <NumberField label="Years of experience in this work" value={x.career} onChange={(v) => upd({ career: v })} suffix="years" step={1} />
      </Step>
      <Step n={2} title="Pay">
        <NumberField label="Annual salary in Japan" value={x.salary} onChange={(v) => upd({ salary: v })} suffix="¥" step={100_000} quick={[500_000, 1_000_000, 2_000_000]} />
      </Step>
      <Step n={3} title="Japanese and qualifications">
        <ChoiceChips<JpJapanese> legend="Japanese" value={x.japanese} options={[{ value: "none", label: "None of these" }, { value: "intermediate", label: "Intermediate (JLPT N2 level)" }, { value: "advanced", label: "Advanced (N1 level) or Japanese major" }]} onChange={(v) => upd({ japanese: v })} />
        <ChoiceChips<JpQualification> legend="Japanese national qualifications or designated IT exams related to the work" value={x.qualification} options={[{ value: "none", label: "None" }, { value: "one", label: "One" }, { value: "two_or_more", label: "Two or more" }]} onChange={(v) => upd({ qualification: v })} />
        <div className="grid gap-2 sm:grid-cols-2">
          <Check label="Degree from a Japanese university (10)" checked={x.jpDegree} onChange={(v) => upd({ jpDegree: v })} />
          <Check label="Degree from a university designated by the Minister (10)" checked={x.topUni} onChange={(v) => upd({ topUni: v })} />
          <Check label="Master's or doctorates in more than one field (5)" checked={x.multi} onChange={(v) => upd({ multi: v })} />
          <Check label="Research record: patent, 3 funded projects or 3 papers (15)" checked={x.research} onChange={(v) => upd({ research: v })} />
          <Check label="Recognised foreign qualification or award (5)" checked={x.foreignQual} onChange={(v) => upd({ foreignQual: v })} />
          <Check label="Completed designated training (5)" checked={x.training} onChange={(v) => upd({ training: v })} />
        </div>
      </Step>
      <Step n={4} title="Your employer and the work">
        <ChoiceChips<JpEmployer> legend="Employer has innovation support designated by the Minister?" value={x.employer} options={[{ value: "none", label: "No" }, { value: "innovation", label: "Yes (10)" }, { value: "innovation_sme", label: "Yes, and it is an SME (20)" }]} onChange={(v) => upd({ employer: v })} />
        <div className="grid gap-2 sm:grid-cols-2">
          <Check label="SME with research spending over 3% of revenue (5)" checked={x.smeRd} onChange={(v) => upd({ smeRd: v })} />
          <Check label="Work in a designated growth-field project (10)" checked={x.growth} onChange={(v) => upd({ growth: v })} />
          <Check label="Work in a designated financial business (10)" checked={x.finance} onChange={(v) => upd({ finance: v })} />
          <Check label="Employer supported by a local government scheme (10)" checked={x.local} onChange={(v) => upd({ local: v })} />
        </div>
      </Step>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Points" value={String(r.total)} />
        <Big label="Line to reach" value={String(JP_HSP_PASS)} />
      </div>
      <div className="space-y-3 rounded-md border border-border bg-card px-4 py-4">
        <Bar label="Total against the 70-point line" value={r.total} max={JP_HSP_PASS} />
        <Bar label="Degree" value={r.parts.degree} max={35} />
        <Bar label="Career" value={r.parts.career} max={20} />
        <Bar label="Salary" value={r.parts.salary} max={40} />
        <Bar label="Age" value={r.parts.age} max={15} />
      </div>
      <Card title={r.pass ? `${r.total} points: reaches 70` : `${r.total} points`} items={r.items} />
      <Note />
    </div>
  );
}

const gbp = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;
export function UkSkilledWorker() {
  const [x, upd] = use("uk-skilled-worker-visa-salary-check", { salary: 40_000, goingRate: 38_000, route: "standard" as UkRoute });
  const r = ukSkilledWorkerSalary(x);
  return (
    <div className="space-y-4">
      <Step n={1} title="The job offer">
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField label="Salary offered (a year)" value={x.salary} onChange={(v) => upd({ salary: v })} suffix="£" step={500} quick={[1_000, 5_000, 10_000]} />
          <NumberField label="Going rate for the occupation code" value={x.goingRate} onChange={(v) => upd({ goingRate: v })} suffix="£" step={500} />
        </div>
        <p className="text-xs text-muted-foreground">Find the going rate for your 4-digit occupation code in the GOV.UK table linked under Sources.</p>
      </Step>
      <Step n={2} title="Which rule fits you?">
        <ChoiceChips<UkRoute> legend="Route" value={x.route} options={(Object.keys(UK_SW_ROUTES) as UkRoute[]).map((k) => ({ value: k, label: UK_SW_ROUTES[k].label }))} onChange={(v) => upd({ route: v })} />
      </Step>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label="Salary needed" value={gbp(r.required)} />
        <Big label={r.meets ? "Above the line by" : "Short by"} value={gbp(r.meets ? x.salary - r.required : r.shortfall)} />
      </div>
      <div className="rounded-md border border-border bg-card px-4 py-4">
        <Bar label="Your salary against the amount needed (£)" value={Math.round(x.salary)} max={r.required} />
      </div>
      <Card title={r.meets ? "Meets the salary rule on this route" : "Does not meet the salary rule on this route"} items={r.items} />
      <Note />
    </div>
  );
}
