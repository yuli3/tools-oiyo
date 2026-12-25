// Legal aid eligibility: Japan (法テラス), France (aide juridictionnelle); bundle D 2026-12-25: England & Wales, Germany (PKH), US (LSC). Logic: lib/world-legal-aid-2026.ts
import { useState } from "react";
import { AID_AS_OF, FR_MAX_PEOPLE, dePkhRate, frAideJuridictionnelle, jpHouterasu, ukCivilLegalAid, usLscEligibility } from "../../../lib/world-legal-aid-2026";
import LaborResult from "../labor/LaborResult";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

type Country = "jp" | "fr" | "uk" | "de" | "us";
const TOOL_ID: Record<Country, string> = { jp: "houterasu-eligibility-check", fr: "aide-juridictionnelle-plafonds-2026", uk: "uk-civil-legal-aid-means-test-calculator", de: "prozesskostenhilfe-rechner-raten-2026", us: "us-legal-aid-income-eligibility-2026" };
const box = "flex min-h-11 items-center gap-2 text-sm";

export default function WorldLegalAid({ country }: { country: Country }) {
  const [people, setPeople] = useState(1);
  const [a, setA] = useState(country === "jp" ? 200_000 : country === "uk" ? 2_300 : country === "de" ? 2_200 : country === "us" ? 30_000 : 14_000);
  const [b, setB] = useState(country === "jp" ? 60_000 : country === "uk" ? 600 : country === "de" ? 700 : 5_000);
  const [c, setC] = useState(country === "jp" ? 500_000 : country === "uk" ? 3_000 : 0);
  const [kids, setKids] = useState(0);
  const [flag, setFlag] = useState(country === "de");
  const [big, setBig] = useState(true);
  const [t23, setT23] = useState(false);
  const upd = (f: () => void) => { f(); track("tool_calculate", { tool_id: TOOL_ID[country] }, true); };

  if (country === "jp") {
    const r = jpHouterasu({ people, bigCity: big, tokyo23: t23, monthlyTakeHome: a, rentOrLoan: b, cashSavings: c });
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="同居の家族人数（本人を含む）" value={people} onChange={(v) => upd(() => setPeople(Math.max(1, Math.round(v))))} suffix="人" min={1} />
          <NumberField label="手取りの平均月収（賞与を含む、本人＋配偶者）" value={a} onChange={(v) => upd(() => setA(v))} suffix="円" step={5_000} />
          <NumberField label="家賃・住宅ローン（月）" value={b} onChange={(v) => upd(() => setB(v))} suffix="円" step={1_000} />
          <NumberField label="現金・預貯金" value={c} onChange={(v) => upd(() => setC(v))} suffix="円" step={100_000} />
        </div>
        <label className={box}><input type="checkbox" className="size-5" checked={big} onChange={(e) => upd(() => setBig(e.target.checked))} />東京都特別区・大阪市など（生活保護の一級地）に住んでいる</label>
        <label className={box}><input type="checkbox" className="size-5" checked={t23} onChange={(e) => upd(() => setT23(e.target.checked))} />東京都特別区（23区）に住んでいる</label>
        <LaborResult headline={r.eligible ? "無料法律相談の資力基準を満たします" : "資力基準を超えています"} items={r.items} dates={[]} datesTitle="日付" note={`一般的な情報です。利用の可否は法テラスが判断します。法テラス公表基準、確認 ${AID_AS_OF}。入力はブラウザの外に送られません。`} />
      </div>
    );
  }
  if (country === "uk") {
    const r = ukCivilLegalAid({ grossMonthly: a, disposableMonthly: b, capital: c, children: kids, passported: flag });
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Gross income a month (you and your partner)" value={a} onChange={(v) => upd(() => setA(v))} suffix="GBP" step={50} />
          <NumberField label="Disposable income a month (after tax, housing, childcare)" value={b} onChange={(v) => upd(() => setB(v))} suffix="GBP" step={25} />
          <NumberField label="Savings and other capital" value={c} onChange={(v) => upd(() => setC(v))} suffix="GBP" step={500} />
          <NumberField label="Child dependants" value={kids} onChange={(v) => upd(() => setKids(Math.max(0, Math.round(v))))} min={0} />
        </div>
        <label className={box}><input type="checkbox" className="size-5" checked={flag} onChange={(e) => upd(() => setFlag(e.target.checked))} />I get Universal Credit, Income Support, income-based JSA or ESA, or Pension Credit Guarantee Credit</label>
        <LaborResult headline={r.eligible ? "You may pass the legal aid means test" : "Over a means test limit"} items={r.items} dates={[]} datesTitle="Dates" note={`General information from GOV.UK. The Legal Aid Agency decides. Checked 2026-12-25. Nothing you type leaves your browser.`} />
      </div>
    );
  }
  if (country === "de") {
    const r = dePkhRate({ netIncome: a, employed: flag, housing: b, under7: kids });
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Nettoeinkommen im Monat" value={a} onChange={(v) => upd(() => setA(v))} suffix="€" step={50} />
          <NumberField label="Miete und Heizung im Monat" value={b} onChange={(v) => upd(() => setB(v))} suffix="€" step={25} />
          <NumberField label="Kinder unter 7 Jahren mit Unterhalt" value={kids} onChange={(v) => upd(() => setKids(Math.max(0, Math.round(v))))} min={0} />
        </div>
        <label className={box}><input type="checkbox" className="size-5" checked={flag} onChange={(e) => upd(() => setFlag(e.target.checked))} />Ich bin erwerbstätig</label>
        <LaborResult headline={r.rate === 0 ? "Prozesskostenhilfe ohne Raten (Einkommen)" : `Monatsrate etwa ${r.rate} €`} items={r.items} dates={[]} datesTitle="Termine" note={`Allgemeine Information nach PKHB 2026 und § 115 ZPO. Das Gericht entscheidet. Stand 2026-12-25. Eingaben bleiben im Browser.`} />
      </div>
    );
  }
  if (country === "us") {
    const r = usLscEligibility({ householdSize: people, annualIncome: a, region: flag ? "alaska" : undefined });
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="People in your household" value={people} onChange={(v) => upd(() => setPeople(Math.max(1, Math.round(v))))} min={1} />
          <NumberField label="Household income a year (before tax)" value={a} onChange={(v) => upd(() => setA(v))} suffix="USD" step={500} />
        </div>
        <label className={box}><input type="checkbox" className="size-5" checked={flag} onChange={(e) => upd(() => setFlag(e.target.checked))} />I live in Alaska</label>
        <LaborResult headline={r.eligible ? "Within the usual legal aid income limit" : "Over the usual legal aid income limit"} sub={`125% limit for ${people}: $${r.limit.toLocaleString("en-US")}`} items={r.items} dates={[]} datesTitle="Dates" note={`General information from the Legal Services Corporation guidelines. Each legal aid office decides. Checked 2026-12-25. Nothing you type leaves your browser.`} />
      </div>
    );
  }
  const r = frAideJuridictionnelle({ people, rfr: a, movable: b, property: c });
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField label={`Personnes du foyer fiscal (1 à ${FR_MAX_PEOPLE})`} value={people} onChange={(v) => upd(() => setPeople(Math.max(1, Math.round(v))))} suffix="pers." min={1} />
        <NumberField label="Revenu fiscal de référence (annuel)" value={a} onChange={(v) => upd(() => setA(v))} suffix="€" step={100} />
        <NumberField label="Patrimoine mobilier (épargne, placements)" value={b} onChange={(v) => upd(() => setB(v))} suffix="€" step={500} />
        <NumberField label="Patrimoine immobilier hors résidence principale" value={c} onChange={(v) => upd(() => setC(v))} suffix="€" step={1_000} />
      </div>
      <LaborResult headline={r.rate === null ? "Non couvert ici" : r.rate > 0 ? `Aide juridictionnelle ${r.rate === 100 ? "totale (100 %)" : `partielle (${r.rate} %)`}` : "Pas d'aide juridictionnelle"} items={r.items} dates={[]} datesTitle="Dates" note={`Information générale. Le bureau d'aide juridictionnelle décide. Plafonds Service-Public, vérifiés le ${AID_AS_OF}. Rien de ce que vous saisissez ne quitte votre navigateur.`} />
    </div>
  );
}
