// Parcel import duty, batch 3 (2026-12-25): Taiwan overseas online shopping (跨境網購).
// General information only: not customs advice.
// Sources: 財政部電子申報繳稅服務網「境外網購注意事項」(updated 115-09-11): express goods with dutiable value NT$2,000 or less are exempt
// from customs duty, commodity tax and business tax; the exemption does not apply from the 7th import in a half-year (Jan–Jun, Jul–Dec;
// postal counted per recipient, express per taxpayer); tobacco, alcohol and tariff-quota farm goods excluded; business tax =
// (dutiable value + duty + commodity tax + tobacco and alcohol tax + health levy) × rate. 財政部「營業稅稅額計算表」: general rate 5 %.
// Not computed: the duty rate for the HS code (the user enters it), commodity tax, tobacco and alcohol tax.

export const PARCEL3_AS_OF = "2026-12-25";
export type Tone = "warn" | "info" | "good";
export type PItem = { tone: Tone; text: string; cite: string };
export const TW_PARCEL = { exemptUpTo: 2000, maxExemptPerHalfYear: 6, businessTaxRate: 0.05 } as const;

const money = (n: unknown) => Math.max(0, Number(n) || 0);

export function twParcel(x: { value: number; dutyRatePct?: number; importsThisHalfYear?: number; excluded?: boolean }) {
  const value = money(x.value);
  const dutyRate = money(x.dutyRatePct) / 100;
  const count = Math.max(1, Math.floor(Number(x.importsThisHalfYear) || 1));
  const overCount = count > TW_PARCEL.maxExemptPerHalfYear;
  const exempt = !x.excluded && !overCount && value <= TW_PARCEL.exemptUpTo;
  const duty = exempt ? 0 : Math.round(value * dutyRate);
  const businessTax = exempt ? 0 : Math.round((value + duty) * TW_PARCEL.businessTaxRate);
  const total = duty + businessTax;
  const items: PItem[] = [
    exempt
      ? { tone: "good", text: `完稅價格 ${value.toLocaleString("zh-TW")} 元未超過 2,000 元，免徵關稅、貨物稅及營業稅。`, cite: "財政部 境外網購注意事項" }
      : value <= TW_PARCEL.exemptUpTo
        ? { tone: "warn", text: x.excluded ? "菸、酒及關稅配額農產品不適用 2,000 元免稅。" : `這是本半年第 ${count} 次進口，第 7 次起不適用 2,000 元免稅（半年為 1–6 月、7–12 月）。`, cite: "財政部 境外網購注意事項" }
        : { tone: "warn", text: `完稅價格 ${value.toLocaleString("zh-TW")} 元超過 2,000 元，全額課徵稅費。`, cite: "財政部 境外網購注意事項" },
    { tone: "info", text: exempt ? "免稅時應繳稅額為 0。" : `關稅約 ${duty.toLocaleString("zh-TW")} 元（輸入的稅率 ${(dutyRate * 100).toFixed(1)}%），營業稅 = (完稅價格 + 關稅) × 5% ≈ ${businessTax.toLocaleString("zh-TW")} 元。`, cite: "財政部 營業稅稅額計算表" },
    { tone: "info", text: "免稅次數：郵包以收件人、快遞以納稅義務人計算，每年 1 月 1 日及 7 月 1 日重新起算。", cite: "財政部 境外網購注意事項" },
    { tone: "warn", text: "關稅稅率依貨品分類號列而定，請以關務署稅則查詢為準。貨物稅、菸酒稅未計入。", cite: "—" },
  ];
  return { asOf: PARCEL3_AS_OF, exempt, duty, businessTax, total, items };
}

export const PARCEL3_SOURCES = {
  tw: ["https://www.etax.nat.gov.tw/etwmain/tax-info/network-transaction-taxtation-area/consumer/oversea-online-shopping-notice", "https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-saving-manual/national/business-tax/6opmkDW"],
} as const;
