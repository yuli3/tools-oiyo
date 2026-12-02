// Prestación por desempleo, plusvalía municipal y estimación de la Renta (2026-12-02). Cálculo: lib/es-gap-pack-2026.ts
import { useState } from "react";
import { ES_GAP_AS_OF, esParo, esPlusvalia, esRentaEstimate } from "../../../lib/es-gap-pack-2026";
import { ES_TAX_NOTE } from "../../../lib/es-tax-pack-2026";
import RollNumber from "../../motion/RollNumber";
import { Items } from "../nts/Items";
import NumberField from "../payroll/NumberField";
import { track } from "../viz/track";

const eur = (n: number) => `${n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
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
const Note = () => <p className="text-xs leading-5 text-muted-foreground">{ES_TAX_NOTE} Lo que escribes se queda en tu navegador. Actualizado: {ES_GAP_AS_OF}.</p>;

export function EsParo() {
  const [x, upd] = use("calculo-paro-prestacion-desempleo", { base: 1_800, contributedDays: 720, min: 0, max: 0 });
  const r = esParo(x);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Base reguladora mensual" value={x.base} onChange={(v) => upd({ base: v })} suffix="€" step={50} />
        <NumberField label="Días cotizados en los últimos 6 años" value={x.contributedDays} onChange={(v) => upd({ contributedDays: v })} suffix="días" step={30} />
        <NumberField label="Cuantía mínima (SEPE, opcional)" value={x.min} onChange={(v) => upd({ min: v })} suffix="€" step={10} />
        <NumberField label="Cuantía máxima (SEPE, opcional)" value={x.max} onChange={(v) => upd({ max: v })} suffix="€" step={10} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Big label="Primeros 180 días (bruto al mes)" value={eur(r.first)} />
        <Big label="Desde el día 181" value={eur(r.after)} />
        <Big label="Duración" value={`${r.days ?? 0} días`} />
      </div>
      <Card title={r.days ? `${eur(r.first)} al mes durante 6 meses, luego ${eur(r.after)}` : "Sin prestación contributiva"} items={r.items} />
      <Note />
    </div>
  );
}

export function EsPlusvalia() {
  const [x, upd] = use("plusvalia-municipal-calculo", { landValue: 60_000, coefficient: 0.1, years: 8, months: 0, reduction: 0, salePrice: 250_000, purchasePrice: 200_000, landShare: 40, rate: 30 });
  const r = esPlusvalia(x);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Valor catastral del suelo" value={x.landValue} onChange={(v) => upd({ landValue: v })} suffix="€" step={1_000} />
        <NumberField label="Años desde la compra" value={x.years} onChange={(v) => upd({ years: v })} suffix="años" step={1} />
        {x.years < 1 && <NumberField label="Meses completos" value={x.months} onChange={(v) => upd({ months: v })} suffix="meses" step={1} />}
        <NumberField label="Coeficiente de tu ordenanza" value={x.coefficient} onChange={(v) => upd({ coefficient: v })} step={0.01} />
        <NumberField label="Tipo de gravamen de tu ayuntamiento" value={x.rate} onChange={(v) => upd({ rate: v })} suffix="%" step={1} />
        <NumberField label="Precio de compra" value={x.purchasePrice} onChange={(v) => upd({ purchasePrice: v })} suffix="€" step={5_000} />
        <NumberField label="Precio de venta" value={x.salePrice} onChange={(v) => upd({ salePrice: v })} suffix="€" step={5_000} />
        <NumberField label="Parte del suelo en el valor catastral" value={x.landShare} onChange={(v) => upd({ landShare: v })} suffix="%" step={1} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Big label="Cuota estimada" value={eur(r.tax)} />
        <Big label="Base (método objetivo)" value={eur(r.objective)} />
        <Big label="Base (método real)" value={eur(r.real ?? 0)} />
      </div>
      <Card title={r.method === "sin incremento" ? "Sin incremento: no se paga" : `Se aplica el método ${r.method}: ${eur(r.tax)}`} items={r.items} />
      <Note />
    </div>
  );
}

export function EsRenta() {
  const [x, upd] = use("renta-devolucion-estimacion", { base: 28_000, minimo: 5_550, deductions: 0, withheld: 4_500 });
  const r = esRentaEstimate(x);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Base liquidable general" value={x.base} onChange={(v) => upd({ base: v })} suffix="€" step={1_000} />
        <NumberField label="Retenciones del año" value={x.withheld} onChange={(v) => upd({ withheld: v })} suffix="€" step={100} />
        <NumberField label="Mínimo personal y familiar" value={x.minimo} onChange={(v) => upd({ minimo: v })} suffix="€" step={100} />
        <NumberField label="Deducciones en cuota" value={x.deductions} onChange={(v) => upd({ deductions: v })} suffix="€" step={100} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Big label={r.status === "devolver" ? "A devolver (estimado)" : r.status === "pagar" ? "A pagar (estimado)" : "Resultado"} value={eur(Math.abs(r.diff))} />
        <Big label="Cuota aproximada" value={eur(r.cuota)} />
      </div>
      <Card title={r.status === "devolver" ? "Te retuvieron de más" : r.status === "pagar" ? "Te retuvieron de menos" : "Resultado cero"} items={r.items} />
      <Note />
    </div>
  );
}
