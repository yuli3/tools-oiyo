// GENERATED from tools-oiyo src/lib/es-gap-pack-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Spain gap pack (2026-12-02, country gap scan batch 1): prestación por desempleo, plusvalía municipal, estimación de la Renta.
// Facts read on 2026-12-02:
// - SEPE, preguntas frecuentes: 70 % de la base reguladora los primeros 180 días y 60 % después; base = media de los últimos 180 días.
// - Real Decreto-ley 26/2021 (copia de Hacienda, Norm@doc 74472): arts. 104.5 y 107 TRLHL.
// Not read: cuantías mínima y máxima de 2026 (IPREM), coeficientes máximos vigentes en 2026 (cambiaron varias veces; BOE no accesible),
// tipo máximo del art. 108, plazos del art. 110, reducción por rendimientos del trabajo.
import { esIrpf, MINIMO_PERSONAL,             } from "./es-tax-pack-2026.mjs";
export const ES_GAP_AS_OF = "2026-12-02";
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;
const eur = (n        ) => `${r2(n).toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

export const ES_PARO_PCT = { first: 0.7, after: 0.6, days: 180 }         ;
export const ES_PARO_DURATION                     = [[2160, 720], [1980, 660], [1800, 600], [1620, 540], [1440, 480], [1260, 420], [1080, 360], [900, 300], [720, 240], [540, 180], [360, 120]];
export function esParo(x                                                                        ) {
  const base = pos(x.base);
  const clamp = (n        ) => { let v = n; if (pos(x.max)) v = Math.min(v, pos(x.max)); if (pos(x.min)) v = Math.max(v, pos(x.min)); return r2(v); };
  const first = clamp(base * ES_PARO_PCT.first), after = clamp(base * ES_PARO_PCT.after);
  const days = x.contributedDays == null ? null : ES_PARO_DURATION.find(([d]) => pos(x.contributedDays) >= d)?.[1] ?? 0;
  const items           = [
    { tone: "info", text: `Los primeros 180 días se cobra el 70 % de la base reguladora (${eur(first)} al mes) y desde el día 181 el 60 % (${eur(after)}).`, cite: "SEPE, preguntas frecuentes" },
    { tone: "info", text: "La base reguladora es la media de las bases de cotización de los últimos 180 días trabajados.", cite: "SEPE, preguntas frecuentes" },
  ];
  if (days !== null) items.push(days > 0
    ? { tone: "info", text: `Con ${pos(x.contributedDays)} días cotizados en los últimos 6 años corresponden ${days} días de prestación.`, cite: "LGSS art. 269" }
    : { tone: "warn", text: "Con menos de 360 días cotizados no hay prestación contributiva. Puede existir derecho a un subsidio, que aquí no se calcula.", cite: "LGSS art. 269" });
  items.push({ tone: "warn", text: pos(x.min) || pos(x.max) ? "Se han aplicado los topes mínimo y máximo que has escrito." : "La prestación tiene un mínimo y un máximo que dependen del IPREM y de los hijos a cargo. Las cuantías de 2026 no se han podido comprobar: consúltalas en «Cuantías anuales» del SEPE y escríbelas para aplicarlas.", cite: "no comprobado: cuantías 2026" });
  items.push({ tone: "warn", text: "Importes brutos. No se calculan la cotización a la Seguridad Social ni la retención de IRPF.", cite: "no comprobado" });
  return { first, after, days, items };
}

/** Coeficientes máximos originales del RDL 26/2021 (solo como referencia histórica; los vigentes se actualizan cada año). */
export const ES_PLUSVALIA_2021 = [0.14, 0.13, 0.15, 0.16, 0.17, 0.17, 0.16, 0.12, 0.1, 0.09, 0.08, 0.08, 0.08, 0.08, 0.1, 0.12, 0.16, 0.2, 0.26, 0.36, 0.45]         ;
export function esPlusvalia(x                                                                                                                                                                              ) {
  const land = pos(x.landValue) * (1 - Math.min(15, pos(x.reduction)) / 100);
  const years = Math.min(20, Math.floor(pos(x.years)));
  const coef = years < 1 ? pos(x.coefficient) * Math.min(11, Math.floor(pos(x.months))) / 12 : pos(x.coefficient);
  const objective = r2(land * coef);
  const hasReal = x.salePrice != null && x.purchasePrice != null && pos(x.salePrice) + pos(x.purchasePrice) > 0;
  const gain = hasReal ? pos(x.salePrice) - pos(x.purchasePrice) : null;
  const real = gain === null ? null : r2(Math.max(0, gain) * Math.min(100, pos(x.landShare) || 100) / 100);
  const exempt = gain !== null && gain <= 0;
  const base = exempt ? 0 : real !== null ? Math.min(objective, real) : objective;
  const method                                         = exempt ? "sin incremento" : real !== null && real < objective ? "real" : "objetivo";
  const tax = r2(base * pos(x.rate) / 100);
  const items           = [
    { tone: "info", text: `Método objetivo: valor catastral del suelo ${eur(land)} × coeficiente ${coef.toLocaleString("es-ES", { maximumFractionDigits: 4 })} = ${eur(objective)}.${years < 1 ? " Con menos de un año, el coeficiente anual se prorratea por meses completos." : ""}`, cite: "TRLHL art. 107.1 y 107.4 (RDL 26/2021)" },
  ];
  if (real !== null && !exempt) items.push({ tone: "info", text: `Método real: incremento ${eur(gain )} × parte del suelo en el valor catastral = ${eur(real)}. Si es menor que la base objetiva, puedes pedir que se aplique.`, cite: "TRLHL art. 104.5 y 107.5" });
  if (exempt) items.push({ tone: "good", text: "No hay incremento de valor entre la compra y la venta: la transmisión no está sujeta al impuesto. Hay que declararla y aportar las escrituras.", cite: "TRLHL art. 104.5" });
  items.push({ tone: "warn", text: "El coeficiente y el tipo los fija la ordenanza fiscal de tu ayuntamiento dentro de los máximos legales. Los máximos se actualizaron varias veces durante 2026 y no se han podido comprobar en el BOE: escribe los de tu ordenanza.", cite: "no comprobado: coeficientes máximos 2026" });
  items.push({ tone: "warn", text: "No se calculan bonificaciones, el plazo de presentación ni las transmisiones por herencia o donación, donde el valor de referencia es el declarado en el Impuesto sobre Sucesiones y Donaciones.", cite: "TRLHL art. 104.5; resto no comprobado" });
  return { objective, real, base, method, tax, items };
}

export function esRentaEstimate(x                                                                          ) {
  const q = esIrpf(pos(x.base), pos(x.minimo) || MINIMO_PERSONAL);
  const cuota = Math.max(0, q.total - pos(x.deductions));
  const diff = r2(cuota - pos(x.withheld));
  const status                                = diff < -0.5 ? "devolver" : diff > 0.5 ? "pagar" : "cero";
  const items           = [
    { tone: "info", text: `Cuota íntegra aproximada ${eur(q.total)}: estatal ${eur(q.estatal)} y autonómica ${eur(q.autonomica)}, con la escala de la Comunidad de Madrid de 2025 como ejemplo.`, cite: "LIRPF art. 63; AEAT Manual Renta 2025" },
    { tone: "info", text: `Menos deducciones ${eur(pos(x.deductions))} y retenciones ${eur(pos(x.withheld))}: ${status === "devolver" ? `a devolver ${eur(-diff)}` : status === "pagar" ? `a pagar ${eur(diff)}` : "resultado cero"}.`, cite: "Cálculo propio" },
    { tone: "warn", text: "Cada comunidad autónoma tiene su escala: fuera de Madrid el resultado cambia. Escribe la base liquidable general que aparece en tu borrador o en la declaración del año anterior; la reducción por rendimientos del trabajo no se calcula aquí.", cite: "no comprobado: otras escalas y reducciones" },
    { tone: "warn", text: "No incluye la base del ahorro, la tributación conjunta ni las deducciones autonómicas. El resultado oficial es el de Renta WEB.", cite: "Alcance de esta estimación" },
  ];
  return { cuota: r2(cuota), estatal: q.estatal, autonomica: q.autonomica, diff, status, items };
}
