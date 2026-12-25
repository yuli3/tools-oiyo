// Small-parcel import check, batch 2 (2026-12-25): EU (DE, FR, ES), Australia, Singapore, China cross-border retail. Logic: lib/world-parcel-import-2-2026.ts
import { useState } from "react";
import { PARCEL2_AS_OF, auParcel, cnCrossBorder, euParcel, sgParcel, type EuCountry } from "../../../lib/world-parcel-import-2-2026";
import LaborResult from "../labor/LaborResult";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

type Country = EuCountry | "au" | "sg" | "cn";
const TOOL_ID: Record<Country, string> = {
  de: "zoll-pakete-150-euro-rechner", fr: "droits-de-douane-colis-150-euros", es: "aduana-paquetes-150-euros-calculo",
  au: "australia-overseas-purchase-gst-1000", sg: "singapore-low-value-goods-gst-400", cn: "china-cross-border-ecommerce-import-tax",
};

const EU_UI = {
  de: { value: "Warenwert der Sendung", shipping: "Versandkosten", lines: "Verschiedene Warenarten im Paket", head: (t: number, low: boolean) => low ? `Etwa ${t.toFixed(2)} € Zoll und Einfuhrumsatzsteuer` : "Über 150 €: normaler Zoll plus Einfuhrumsatzsteuer", note: `Allgemeine Information nach EU-Kommission und Your Europe. Keine Zollauskunft. Stand ${PARCEL2_AS_OF}. Eingaben bleiben im Browser.`, dates: "Daten" },
  fr: { value: "Valeur des marchandises", shipping: "Frais de port", lines: "Types d’articles différents dans le colis", head: (t: number, low: boolean) => low ? `Environ ${t.toFixed(2)} € de droits et de TVA` : "Plus de 150 € : droits normaux et TVA", note: `Information générale d’après la Commission européenne et L’Europe est à vous. Pas un avis de douane. À jour au ${PARCEL2_AS_OF}. Vos saisies restent dans le navigateur.`, dates: "Dates" },
  es: { value: "Valor de la mercancía", shipping: "Gastos de envío", lines: "Tipos de artículo distintos en el paquete", head: (t: number, low: boolean) => low ? `Unos ${t.toFixed(2)} € de arancel e IVA` : "Más de 150 €: arancel normal e IVA", note: `Información general según la Comisión Europea y Tu Europa. No es una resolución aduanera. Actualizado ${PARCEL2_AS_OF}. Tus datos no salen del navegador.`, dates: "Fechas" },
} as const;

export default function ParcelImport2({ country }: { country: Country }) {
  const [value, setValue] = useState(country === "au" ? 300 : country === "sg" ? 150 : country === "cn" ? 1000 : 40);
  const [yearSoFar, setYearSoFar] = useState(0);
  const [vatPct, setVatPct] = useState(13);
  const [ctPct, setCtPct] = useState(0);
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
  if (country === "cn") {
    const r = cnCrossBorder({ value, boughtThisYear: yearSoFar, vatRate: vatPct / 100, consumptionRate: ctPct / 100 });
    return (
      <div className="space-y-4">
        <NumberField label="本次订单金额（含运费、保险）" value={value} onChange={(v) => upd(() => setValue(v))} suffix="元" step={100} />
        <NumberField label="今年已用的跨境电商额度" value={yearSoFar} onChange={(v) => upd(() => setYearSoFar(v))} suffix="元" step={500} />
        <NumberField label="增值税率" value={vatPct} onChange={(v) => upd(() => setVatPct(v))} suffix="%" step={1} />
        <NumberField label="消费税率（化妆品、贵重首饰等，没有填 0）" value={ctPct} onChange={(v) => upd(() => setCtPct(v))} suffix="%" step={1} />
        <LaborResult headline={r.where === "limit" ? `限值内：约 ${r.tax.toFixed(2)} 元综合税` : r.where === "full" ? `超过 5,000 元：全额征税，约 ${r.tax.toFixed(2)} 元（不含关税）` : "超出跨境电商零售进口范围，按一般贸易"} sub={`今年还剩额度 ${r.yearRemaining.toLocaleString("zh-CN")} 元`} items={r.items} dates={[]} datesTitle="日期"
          note={`一般信息，依据财关税〔2016〕18号和〔2018〕49号，不是海关认定。核对日 ${PARCEL2_AS_OF}。输入内容不会离开浏览器。`} />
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
