// Small-parcel import checks, batch 2 (2026-12-25, 세운 승인 「바로 되는 것 + 직구·아동수당」): EU (DE, FR, ES), Australia, Singapore.
// Same shape as small-parcel-import-2026.ts (JP, GB, CA). General information only: no customs brokerage, no tariff
// classification, no filing. Ordinary duty rates above the low-value limits are not computed.
// Sources read 2026-12-25:
// - European Commission, "Guidance and legal text: temporary flat fee on low value imports, which will apply until 1 July 2028"
//   (2026-06-08): €3 customs duty per item (by tariff classification, not quantity) on distance-sale consignments up to €150,
//   from 1 July 2026 to 1 July 2028, regardless of VAT scheme (IOSS, special arrangements or standard VAT); paid by the declarant.
// - Your Europe "VAT rules and rates": standard VAT DE 19, FR 20, ES 21.
// - ATO "Australian consumers importing goods and services": A$1,000 or less → GST at the point of sale (supplier registered);
//   over A$1,000 per parcel → GST at the border to ABF, plus any customs duty and clearance charges. GST 10%.
// - Singapore Customs "GST on Low-Value Goods": sales value S$400 or less by air or post; GST-registered seller charges GST at
//   checkout; import GST relief when CIF S$400 or less, by air or post, not liquor or tobacco. IRAS: GST 9% from 1 Jan 2024.
// Not covered: United States (de minimis suspended 2025-08-29 under EO 14324, IEEPA tariffs struck down 2026-02; rules still moving).

export const PARCEL2_AS_OF = "2026-12-25";
export type Tone = "warn" | "info" | "good";
export type PItem = { tone: Tone; text: string; cite: string };

export type EuCountry = "de" | "fr" | "es";
export const EU_VAT: Record<EuCountry, number> = { de: 0.19, fr: 0.2, es: 0.21 };
export const EU_FLAT_DUTY = 3;
export const EU_LOW_VALUE_LIMIT = 150;
export const EU_FLAT_FROM = "2026-07-01";
export const EU_FLAT_UNTIL = "2028-07-01";

const EC_CITE = "European Commission, €3 flat duty on low-value imports (2026-06-08)";
const VAT_CITE = "Your Europe, VAT rules and rates";

const round2 = (n: number) => Math.round(n * 100) / 100;

const EU_TEXT = {
  de: {
    vat: (r: number, base: number, v: number) => `Einfuhrumsatzsteuer ${Math.round(r * 100)} % auf Warenwert und Versand (${base.toFixed(2)} €): etwa ${v.toFixed(2)} €. Bei IOSS ist sie schon im Kaufpreis enthalten.`,
    flat: (n: number, d: number) => `Sendung bis 150 €: pauschal 3 € Zoll je Warenart (${n} Warenart${n > 1 ? "en" : ""}) = ${d} €. Den Zoll zahlt der Anmelder (Händler oder Paketdienst); er wird meist im Preis weitergegeben.`,
    over: "Über 150 €: normaler Zoll je nach Ware und Herkunft (hier nicht berechnet, siehe Zolltarif). Die Einfuhrumsatzsteuer kommt dazu.",
    before: "Vor dem 1. Juli 2026 galt bis 150 € kein Zoll. Die 3-€-Pauschale gilt bis 1. Juli 2028.",
    gift: "Pauschale und Steuer betreffen Fernkäufe (Online-Bestellungen). Geschenke von Privat an Privat haben eigene Regeln und sind hier nicht geprüft.",
  },
  fr: {
    vat: (r: number, base: number, v: number) => `TVA à l’importation de ${Math.round(r * 100)} % sur la valeur et le port (${base.toFixed(2)} €) : environ ${v.toFixed(2)} €. Avec l’IOSS, elle est déjà comprise dans le prix payé.`,
    flat: (n: number, d: number) => `Envoi de 150 € ou moins : droit de douane forfaitaire de 3 € par type d’article (${n} type${n > 1 ? "s" : ""}) = ${d} €. Il est payé par le déclarant (vendeur ou transporteur) et souvent répercuté dans le prix.`,
    over: "Au-delà de 150 € : droits de douane normaux selon la marchandise et l’origine (non calculés ici, voir le tarif douanier). La TVA s’ajoute.",
    before: "Avant le 1er juillet 2026, il n’y avait pas de droits de douane jusqu’à 150 €. Le forfait de 3 € s’applique jusqu’au 1er juillet 2028.",
    gift: "Le forfait et la TVA visent les ventes à distance (achats en ligne). Les cadeaux entre particuliers suivent d’autres règles, non vérifiées ici.",
  },
  es: {
    vat: (r: number, base: number, v: number) => `IVA a la importación del ${Math.round(r * 100)} % sobre el valor y el envío (${base.toFixed(2)} €): unos ${v.toFixed(2)} €. Con IOSS ya va incluido en el precio.`,
    flat: (n: number, d: number) => `Envío de hasta 150 €: arancel fijo de 3 € por tipo de artículo (${n} tipo${n > 1 ? "s" : ""}) = ${d} €. Lo paga el declarante (vendedor o transportista) y suele repercutirse en el precio.`,
    over: "Más de 150 €: arancel normal según la mercancía y el origen (no se calcula aquí, consulta el arancel). Se suma el IVA.",
    before: "Antes del 1 de julio de 2026 no había arancel hasta 150 €. El fijo de 3 € se aplica hasta el 1 de julio de 2028.",
    gift: "El fijo y el IVA se refieren a ventas a distancia (compras online). Los regalos entre particulares tienen otras reglas, no comprobadas aquí.",
  },
} as const;

/** EU low-value parcel from outside the EU, bought online. `lines` = number of different kinds of goods (tariff lines). */
export function euParcel(x: { country: EuCountry; value: number; shipping?: number; lines?: number; date?: string }) {
  const t = EU_TEXT[x.country];
  const value = Math.max(0, x.value || 0);
  const shipping = Math.max(0, x.shipping || 0);
  const lines = Math.max(1, Math.round(x.lines || 1));
  const date = x.date ?? PARCEL2_AS_OF;
  const flatPeriod = date >= EU_FLAT_FROM && date < EU_FLAT_UNTIL;
  const low = value <= EU_LOW_VALUE_LIMIT;
  const rate = EU_VAT[x.country];
  const flatDuty = low && flatPeriod ? EU_FLAT_DUTY * lines : 0;
  const base = value + shipping + flatDuty;
  const vat = round2(base * rate);
  const items: PItem[] = [];
  if (low && flatPeriod) items.push({ tone: "warn", text: t.flat(lines, flatDuty), cite: EC_CITE });
  if (!low) items.push({ tone: "warn", text: t.over, cite: EC_CITE });
  items.push({ tone: "info", text: t.vat(rate, base, vat), cite: VAT_CITE });
  items.push({ tone: "info", text: t.before, cite: EC_CITE });
  items.push({ tone: "info", text: t.gift, cite: EC_CITE });
  return { asOf: PARCEL2_AS_OF, low, flatDuty, vatRate: rate, vat, total: round2(flatDuty + vat), dutyComputed: low, items };
}

const ATO_CITE = "ATO, Australian consumers importing goods and services";
export const AU_LOW_VALUE_LIMIT = 1000;
export const AU_GST = 0.1;

/** Australia: goods bought from an overseas seller. `value` = customs value of the whole parcel in AUD. */
export function auParcel(x: { value: number; sellerRegistered?: boolean }) {
  const v = Math.max(0, x.value || 0);
  const registered = x.sellerRegistered ?? true;
  const gst = round2(v * AU_GST);
  const items: PItem[] = [];
  let where: "checkout" | "none" | "border";
  if (v <= AU_LOW_VALUE_LIMIT) {
    if (registered) {
      where = "checkout";
      items.push({ tone: "info", text: `A$${v} is A$1,000 or less: the seller charges 10% GST at checkout (about A$${gst.toFixed(2)}), the same as buying in Australia. Nothing more to pay at the border.`, cite: ATO_CITE });
    } else {
      where = "none";
      items.push({ tone: "good", text: `A$${v} is A$1,000 or less and the seller is not registered for GST (under the A$75,000 threshold): no GST is charged.`, cite: ATO_CITE });
    }
    items.push({ tone: "info", text: "GST-free goods such as most food are not taxed either way.", cite: ATO_CITE });
  } else {
    where = "border";
    items.push({ tone: "warn", text: `Over A$1,000 for the parcel: GST of 10% (about A$${gst.toFixed(2)} on the goods; the border amount also counts transport, insurance and any duty) is paid to the Australian Border Force before delivery.`, cite: ATO_CITE });
    items.push({ tone: "warn", text: "Customs duty and clearance charges may also apply (duty rates are not calculated here).", cite: ATO_CITE });
    items.push({ tone: "info", text: "If the seller also charged GST at checkout, ask the seller for a refund of that GST: the Border Force does not refund border GST.", cite: ATO_CITE });
  }
  return { asOf: PARCEL2_AS_OF, where, gst: where === "none" ? 0 : gst, items };
}

const SGC_CITE = "Singapore Customs, GST on Low-Value Goods";
const IRAS_CITE = "IRAS, GST rate 9% from 1 January 2024";
export const SG_LOW_VALUE_LIMIT = 400;
export const SG_GST = 0.09;

/** Singapore: goods bought from overseas. `value` = sales value in SGD; `cif` = value plus freight and insurance. */
export function sgParcel(x: { value: number; cif?: number; sellerRegistered?: boolean; airOrPost?: boolean; liquorOrTobacco?: boolean }) {
  const v = Math.max(0, x.value || 0);
  const cif = Math.max(v, x.cif ?? v);
  const registered = x.sellerRegistered ?? true;
  const airOrPost = x.airOrPost ?? true;
  const items: PItem[] = [];
  let where: "checkout" | "relief" | "import";
  let gst: number;
  if (registered && v <= SG_LOW_VALUE_LIMIT && airOrPost) {
    where = "checkout";
    gst = round2(v * SG_GST);
    items.push({ tone: "info", text: `S$${v} (S$400 or less) from a GST-registered seller: 9% GST (about S$${gst.toFixed(2)}) is in the checkout price and is not charged again at import.`, cite: SGC_CITE });
  } else if (!x.liquorOrTobacco && airOrPost && cif <= SG_LOW_VALUE_LIMIT) {
    where = "relief";
    gst = 0;
    items.push({ tone: "good", text: `CIF value S$${cif} is S$400 or less by air or post, and it is not liquor or tobacco: import GST relief applies, so no GST is collected at import.`, cite: SGC_CITE });
  } else {
    where = "import";
    gst = round2(cif * SG_GST);
    items.push({ tone: "warn", text: `9% GST is collected at import on the CIF value (about S$${gst.toFixed(2)} on S$${cif}; duty, if any, is added to the base).`, cite: SGC_CITE });
    if (x.liquorOrTobacco) items.push({ tone: "warn", text: "Liquor and tobacco never get the S$400 import GST relief, and they carry duty (not calculated here).", cite: SGC_CITE });
    if (!airOrPost) items.push({ tone: "info", text: "Goods coming by sea are outside the S$400 low-value rules.", cite: SGC_CITE });
  }
  items.push({ tone: "info", text: "With a GST-registered seller, each item of S$400 or less is looked at on its own, even if the whole order is above S$400.", cite: SGC_CITE });
  items.push({ tone: "info", text: "GST rate: 9% since 1 January 2024.", cite: IRAS_CITE });
  return { asOf: PARCEL2_AS_OF, where, gst, items };
}

// China: cross-border e-commerce retail imports (跨境电商零售进口), added 2026-12-25 (bundle C).
// 财关税〔2016〕18号 art. 3: within the limits, customs duty 0%; import VAT and consumption tax at 70% of the statutory amount.
// 财关税〔2018〕49号 (gov.cn): single purchase limit raised to RMB 5,000, yearly personal limit to RMB 26,000, from 2019-01-01;
// a single item over 5,000 within the yearly limit pays full duty, VAT and consumption tax; over the yearly limit = general trade.
const CN_CITE = "财关税〔2016〕18号; 财关税〔2018〕49号 (gov.cn)";
export const CN_SINGLE_LIMIT = 5000;
export const CN_YEAR_LIMIT = 26000;
export const CN_RATE_FACTOR = 0.7;

/** China cross-border e-commerce retail import. `value` = price incl. shipping and insurance (RMB). Rates are fractions. */
export function cnCrossBorder(x: { value: number; boughtThisYear?: number; vatRate?: number; consumptionRate?: number; singleItem?: boolean }) {
  const v = Math.max(0, x.value || 0);
  const before = Math.max(0, x.boughtThisYear || 0);
  const vat = Math.min(0.2, Math.max(0, x.vatRate ?? 0.13));
  const ct = Math.min(0.6, Math.max(0, x.consumptionRate ?? 0));
  const consumption = ct > 0 ? v / (1 - ct) * ct : 0;
  const vatAmount = (v + consumption) * vat;
  const statutory = consumption + vatAmount;
  const yearAfter = before + v;
  const items: PItem[] = [];
  let where: "limit" | "full" | "general";
  let tax: number;
  if (yearAfter > CN_YEAR_LIMIT) {
    where = "general";
    tax = 0;
    items.push({ tone: "warn", text: `本次购买后年度累计 ${yearAfter.toLocaleString("zh-CN")} 元，超过个人年度限值 26,000 元：按一般贸易管理，不适用跨境电商零售进口政策（此处不计算关税）。`, cite: CN_CITE });
  } else if (v > CN_SINGLE_LIMIT) {
    where = x.singleItem === false ? "general" : "full";
    tax = where === "full" ? round2(statutory) : 0;
    items.push({ tone: "warn", text: x.singleItem === false ? "超过 5,000 元且不止一件商品：不能通过跨境电商零售渠道进口。" : `单件超过 5,000 元：按货物税率全额征收关税（此处不计算）、进口环节增值税和消费税，不含关税约 ${tax.toFixed(2)} 元。`, cite: CN_CITE });
  } else {
    where = "limit";
    tax = round2(statutory * CN_RATE_FACTOR);
    items.push({ tone: "info", text: `在单次 5,000 元、年度 26,000 元限值内：关税 0%，增值税${ct > 0 ? "和消费税" : ""}按法定应纳税额的 70% 征收，约 ${tax.toFixed(2)} 元。`, cite: CN_CITE });
  }
  items.push({ tone: "info", text: `今年累计 ${Math.min(yearAfter, 999_999_999).toLocaleString("zh-CN")} 元 / 年度限值 26,000 元。`, cite: CN_CITE });
  items.push({ tone: "warn", text: "增值税率（多数商品 13%）和消费税视商品而定，请核对你的商品适用税率。", cite: CN_CITE });
  return { asOf: PARCEL2_AS_OF, where, tax, yearRemaining: Math.max(0, CN_YEAR_LIMIT - yearAfter), items };
}
