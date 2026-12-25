// Small-parcel import check, batch 2 (2026-12-25): EU (DE, FR, ES), Australia, Singapore. Logic: lib/world-parcel-import-2-2026.ts
import { useState } from "react";
import { PARCEL2_AS_OF, auParcel, euParcel, sgParcel, type EuCountry } from "../../../lib/world-parcel-import-2-2026";
import LaborResult from "../labor/LaborResult";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

type Country = EuCountry | "au" | "sg";
const TOOL_ID: Record<Country, string> = {
  de: "zoll-pakete-150-euro-rechner", fr: "droits-de-douane-colis-150-euros", es: "aduana-paquetes-150-euros-calculo",
  au: "australia-overseas-purchase-gst-1000", sg: "singapore-low-value-goods-gst-400",
};

const EU_UI = {
  de: { value: "Warenwert der Sendung", shipping: "Versandkosten", lines: "Verschiedene Warenarten im Paket", head: (t: number, low: boolean) => low ? `Etwa ${t.toFixed(2)} € Zoll und Einfuhrumsatzsteuer` : "Über 150 €: normaler Zoll plus Einfuhrumsatzsteuer", note: `Allgemeine Information nach EU-Kommission und Your Europe. Keine Zollauskunft. Stand ${PARCEL2_AS_OF}. Eingaben bleiben im Browser.`, dates: "Daten" },
  fr: { value: "Valeur des marchandises", shipping: "Frais de port", lines: "Types d’articles différents dans le colis", head: (t: number, low: boolean) => low ? `Environ ${t.toFixed(2)} € de droits et de TVA` : "Plus de 150 € : droits normaux et TVA", note: `Information générale d’après la Commission européenne et L’Europe est à vous. Pas un avis de douane. À jour au ${PARCEL2_AS_OF}. Vos saisies restent dans le navigateur.`, dates: "Dates" },
  es: { value: "Valor de la mercancía", shipping: "Gastos de envío", lines: "Tipos de artículo distintos en el paquete", head: (t: number, low: boolean) => low ? `Unos ${t.toFixed(2)} € de arancel e IVA` : "Más de 150 €: arancel normal e IVA", note: `Información general según la Comisión Europea y Tu Europa. No es una resolución aduanera. Actualizado ${PARCEL2_AS_OF}. Tus datos no salen del navegador.`, dates: "Fechas" },
} as const;

export default function ParcelImport2({ country }: { country: Country }) {
  const [value, setValue] = useState(country === "au" ? 300 : country === "sg" ? 150 : 40);
  const [shipping, setShipping] = useState(5);
  const [lines, setLines] = useState(1);
  const [registered, setRegistered] = useState(true);
  const [cif, setCif] = useState(170);
  const [sea, setSea] = useState(false);
  const [liquor, setLiquor] = useState(false);
  const upd = (f: () => void) => { f(); track("tool_calculate", { tool_id: TOOL_ID[country] }, true); };
  const check = (label: string, on: boolean, set: (b: boolean) => void) => (
    <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5" checked={on} onChange={(e) => upd(() => set(e.target.checked))} />{label}</label>
  );

  if (country === "au") {
    const r = auParcel({ value, sellerRegistered: registered });
    return (
      <div className="space-y-4">
        <NumberField label="Customs value of the whole parcel" value={value} onChange={(v) => upd(() => setValue(v))} suffix="AUD" step={50} />
        {check("The seller or marketplace charges Australian GST", registered, setRegistered)}
        <LaborResult headline={r.where === "border" ? "Over A$1,000: GST (and maybe duty) at the border" : r.where === "checkout" ? `GST at checkout: about A$${r.gst.toFixed(2)}` : "No GST"} items={r.items} dates={[]} datesTitle="Dates"
          note={`General information from the ATO. Not a customs ruling; duty rates are not calculated. Checked ${PARCEL2_AS_OF}. Nothing you type leaves your browser.`} />
      </div>
    );
  }
  if (country === "sg") {
    const r = sgParcel({ value, cif, sellerRegistered: registered, airOrPost: !sea, liquorOrTobacco: liquor });
    return (
      <div className="space-y-4">
        <NumberField label="Sales value of the goods" value={value} onChange={(v) => upd(() => setValue(v))} suffix="SGD" step={10} />
        <NumberField label="CIF value (goods + freight + insurance)" value={cif} onChange={(v) => upd(() => setCif(v))} suffix="SGD" step={10} />
        {check("The seller or marketplace is GST-registered in Singapore", registered, setRegistered)}
        {check("It comes by sea", sea, setSea)}
        {check("Liquor or tobacco", liquor, setLiquor)}
        <LaborResult headline={r.where === "relief" ? "No GST at import" : r.where === "checkout" ? `GST in the price: about S$${r.gst.toFixed(2)}` : `GST at import: about S$${r.gst.toFixed(2)}`} items={r.items} dates={[]} datesTitle="Dates"
          note={`General information from Singapore Customs and IRAS. Not a customs ruling. Checked ${PARCEL2_AS_OF}. Nothing you type leaves your browser.`} />
      </div>
    );
  }
  const ui = EU_UI[country];
  const r = euParcel({ country, value, shipping, lines });
  return (
    <div className="space-y-4">
      <NumberField label={ui.value} value={value} onChange={(v) => upd(() => setValue(v))} suffix="€" step={5} />
      <NumberField label={ui.shipping} value={shipping} onChange={(v) => upd(() => setShipping(v))} suffix="€" step={1} />
      <NumberField label={ui.lines} value={lines} onChange={(v) => upd(() => setLines(Math.max(1, Math.round(v))))} step={1} />
      <LaborResult headline={ui.head(r.total, r.low)} items={r.items} dates={[]} datesTitle={ui.dates} note={ui.note} />
    </div>
  );
}
