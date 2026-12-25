// Vehicle tax (2026-12-25): batch 1 UK VED (cars from 1 April 2017); batch 2 Germany Kfz-Steuer; batch 3 Japan 自動車税種別割 and Singapore road tax; batch 4 Taiwan 使用牌照稅 (below).
// Values: GOV.UK "Vehicle tax rates: cars registered on or after 1 April 2017" and DVLA V149 (rates from 1 April 2026).
export const CAR_TAX_AS_OF = "2026-12-25";
type Tone = "good" | "warn" | "info";
export type CItem = { tone: Tone; text: string; cite: string };
const z = (v: unknown) => Math.max(0, Number(v) || 0);
const UK_CITE = "GOV.UK vehicle tax rates (cars from 1 April 2017); DVLA V149 April 2026";

// [upper g/km, standard (petrol, RDE2 diesel, alternative fuel, zero emission), other diesel]
const FIRST_YEAR: readonly [number, number, number][] = [
  [0, 10, 10], [50, 115, 135], [75, 135, 280], [90, 280, 365], [100, 365, 405], [110, 405, 455], [130, 455, 560],
  [150, 560, 1410], [170, 1410, 2270], [190, 2270, 3420], [225, 3420, 4850], [255, 4850, 5690], [Infinity, 5690, 5690],
];
export const UK_VED_2026 = { standard: 200, standardDdMonthly: 210, supplement: 440, supplementYears: 5, priceLine: 40_000, priceLineEv: 50_000, evSupplementFrom: "2025-04-01" } as const;
export type UkFuel = "petrol" | "dieselRde2" | "dieselOther" | "alternative" | "electric";
const gbp = (v: number) => `£${v.toLocaleString("en-GB")}`;

export function ukVehicleTax(x: { co2: number; fuel: UkFuel; listPrice: number; registered: string }) {
  const P = UK_VED_2026;
  const electric = x.fuel === "electric";
  const co2 = electric ? 0 : z(x.co2);
  const band = FIRST_YEAR.find((b) => co2 <= b[0])!;
  const firstYear = x.fuel === "dieselOther" ? band[2] : band[1];
  const reg = /^\d{4}-\d{2}-\d{2}$/.test(x.registered) ? x.registered : "2026-04-01";
  const line = electric ? P.priceLineEv : P.priceLine;
  const supplementApplies = z(x.listPrice) > line && !(electric && reg < P.evSupplementFrom);
  const yearly = P.standard + (supplementApplies ? P.supplement : 0);
  const sixYears = firstYear + P.supplementYears * yearly;
  const items: CItem[] = [
    { tone: "info", text: `First tax payment (included in the price at registration): ${gbp(firstYear)} for ${electric ? "a zero-emission car" : `${co2} g/km${x.fuel === "dieselOther" ? " on a diesel that does not meet RDE2" : ""}`}.`, cite: UK_CITE },
    { tone: "info", text: `From the second payment: ${gbp(P.standard)} a year (${gbp(P.standardDdMonthly)} in 12 monthly Direct Debits).`, cite: UK_CITE },
    { tone: supplementApplies ? "warn" : "good", text: supplementApplies ? `List price over ${gbp(line)}: expensive car supplement ${gbp(P.supplement)} a year for 5 years from the second payment, so ${gbp(yearly)} a year.` : `No expensive car supplement (list price ${gbp(line)} or less${electric && reg < P.evSupplementFrom ? ", or zero-emission car registered before 1 April 2025" : ""}).`, cite: UK_CITE },
    { tone: "warn", text: "Cars first registered before 1 April 2017 use the older CO2 bands, which are not computed here. Rates from 1 April 2026; they usually rise each April.", cite: UK_CITE },
  ];
  return { asOf: CAR_TAX_AS_OF, firstYear, yearly, supplementApplies, sixYears, items };
}

// Batch 2 (2026-12-25): Germany Kfz-Steuer for passenger cars first registered from 1 July 2009.
// Values: KraftStG § 9 Abs. 1 Nr. 2 Buchst. b and c, § 3d (electric exemption), § 11 Abs. 5 (round down to full euros) — gesetze-im-internet.de.
const DE_CITE = "KraftStG § 9 Abs. 1 Nr. 2, § 3d, § 11 Abs. 5";
// [upper g/km, euro per gram in this band] for first registration from 1 Jan 2021 (§ 9 Abs. 1 Nr. 2 Buchst. c)
const DE_CO2_2021: readonly [number, number][] = [[115, 2.0], [135, 2.2], [155, 2.5], [175, 2.9], [195, 3.4], [Infinity, 4.0]];
export type DeFuel = "petrol" | "diesel" | "electric";
const eur = (v: number) => `${v.toLocaleString("de-DE")} €`;

/** Hubraum in cm³, CO2 in g/km (WLTP, Fahrzeugschein), Erstzulassung YYYY-MM-DD. Annual tax for a Pkw. */
export function deKfzSteuer(x: { ccm: number; co2: number; fuel: DeFuel; registered: string; year?: number }) {
  const reg = /^\d{4}-\d{2}-\d{2}$/.test(x.registered) ? x.registered : "2026-01-01";
  const year = Number(x.year) || 2027;
  const electric = x.fuel === "electric";
  if (electric) {
    const regYear = Number(reg.slice(0, 4));
    const inWindow = reg >= "2011-05-18" && reg <= "2030-12-31";
    const endDate = `${Math.min(regYear + 10, 2035)}${regYear + 10 > 2035 ? "-12-31" : reg.slice(4)}`;
    const items: CItem[] = [
      { tone: inWindow ? "good" : "warn", text: inWindow ? `Elektroauto: steuerfrei für zehn Jahre ab Erstzulassung, längstens bis 31.12.2035 — hier bis ${endDate}.` : "Die Steuerbefreiung gilt nur für Elektroautos mit Erstzulassung vom 18.05.2011 bis 31.12.2030.", cite: DE_CITE },
      { tone: "warn", text: "Nach Ende der Befreiung richtet sich die Steuer nach dem zulässigen Gesamtgewicht (§ 9 Abs. 2); das wird hier nicht berechnet.", cite: DE_CITE },
    ];
    return { asOf: CAR_TAX_AS_OF, base: 0, co2Part: 0, yearly: 0, exemptUntil: inWindow ? endDate : null, covered: true, items };
  }
  const covered = reg >= "2009-07-01";
  const ccm = z(x.ccm), co2 = Math.floor(z(x.co2));
  const base = Math.ceil(ccm / 100) * (x.fuel === "diesel" ? 9.5 : 2);
  const free = reg >= "2014-01-01" ? 95 : reg >= "2012-01-01" ? 110 : 120;
  let co2Part = 0;
  if (reg >= "2021-01-01") {
    let lower = 95;
    for (const [upper, rate] of DE_CO2_2021) { if (co2 > lower) co2Part += (Math.min(co2, upper) - lower) * rate; lower = upper; }
  } else co2Part = Math.max(0, co2 - free) * 2;
  const yearly = Math.floor(base + co2Part + 1e-9);
  const items: CItem[] = [
    { tone: "info", text: `Sockelbetrag: ${Math.ceil(ccm / 100)} × ${x.fuel === "diesel" ? "9,50" : "2"} € je angefangene 100 cm³ = ${eur(Math.round(base * 100) / 100)}.`, cite: DE_CITE },
    { tone: "info", text: reg >= "2021-01-01" ? `CO2-Anteil (Erstzulassung ab 2021, gestaffelt 2,00 bis 4,00 € je g über 95 g/km): ${eur(Math.round(co2Part * 100) / 100)}.` : `CO2-Anteil: 2 € je g über ${free} g/km = ${eur(Math.round(co2Part * 100) / 100)}.`, cite: DE_CITE },
    { tone: "good", text: `Jahressteuer ${year}: ${eur(yearly)} (auf volle Euro abgerundet). Ab 500 € halbjährlich, ab 1.000 € vierteljährlich zahlbar, dann mit 3 % bzw. 6 % Aufschlag.`, cite: DE_CITE },
  ];
  if (!covered) items.push({ tone: "warn", text: "Für Erstzulassungen bis 30.06.2009 gelten Sätze nach Schadstoffklasse; das wird hier nicht berechnet.", cite: DE_CITE });
  return { asOf: CAR_TAX_AS_OF, base: Math.round(base * 100) / 100, co2Part: Math.round(co2Part * 100) / 100, yearly: covered ? yearly : null, exemptUntil: null, covered, items };
}

// Batch 3 (2026-12-25): Japan 自動車税(種別割) for private passenger cars, and Singapore road tax for cars.
// Japan values: 総務省「2019年10月1日、自動車の税が大きく変わります」(rates before and after the cut); 群馬県「自動車税種別割」(重課 and 月割, updated 2026-04-01).
// Singapore values: LTA OneMotoring "Tax structure for cars" (6-monthly road tax formulas, 0.782 multiplier, EV additional flat component) and "Road tax" (surcharge after 10 years).
const JP_CITE = "総務省 自動車税の税率（2019年10月1日改正）; 群馬県 自動車税種別割";
// [upper cc, rate for first registration from 2019-10-01, rate for earlier registration]
const JP_RATES: readonly [number, number, number][] = [
  [1000, 25000, 29500], [1500, 30500, 34500], [2000, 36000, 39500], [2500, 43500, 45000], [3000, 50000, 51000],
  [3500, 57000, 58000], [4000, 65500, 66500], [4500, 75500, 76500], [6000, 87000, 88000], [Infinity, 110000, 111000],
];
export type JpFuel = "gasoline" | "diesel" | "hybrid" | "electric";
const yen = (v: number) => `${v.toLocaleString("ja-JP")}円`;

/** 自家用乗用車の年税額。cc = 総排気量、registered = 初回新規登録日 (YYYY-MM-DD)、fiscalYear = 年度 (4月始まり)。 */
export function jpAutomobileTax(x: { cc: number; fuel: JpFuel; registered: string; fiscalYear?: number }) {
  const reg = /^\d{4}-\d{2}-\d{2}$/.test(x.registered) ? x.registered : "2026-04-01";
  const fy = Number(x.fiscalYear) || 2026;
  const electric = x.fuel === "electric";
  const band = electric ? JP_RATES[0] : JP_RATES.find((b) => z(x.cc) <= b[0])!;
  const newRates = reg >= "2019-10-01";
  const yearly = newRates ? band[1] : band[2];
  const regY = Number(reg.slice(0, 4)), regM = Number(reg.slice(5, 7));
  const regFy = regM >= 4 ? regY : regY - 1;
  const firstYearMonths = regFy === fy ? (regM >= 4 ? 15 - regM : 3 - regM) : null; // months from the month after registration to March
  const heavyYears = x.fuel === "diesel" ? 11 : 13;
  const elapsed = fy - regY - (reg.slice(5) > "04-01" ? 1 : 0); // full years passed on 1 April of the fiscal year
  const heavy = (x.fuel === "gasoline" || x.fuel === "diesel") && elapsed >= heavyYears;
  const items: CItem[] = [
    { tone: "info", text: `${electric ? "電気自動車" : `総排気量${z(x.cc).toLocaleString("ja-JP")}cc`}・${newRates ? "2019年10月1日以後" : "2019年9月30日以前"}の初回新規登録：年税額${yen(yearly)}。`, cite: JP_CITE },
    { tone: "info", text: firstYearMonths !== null && firstYearMonths > 0 ? `${fy}年度の途中で新規登録した場合は、登録の翌月から3月までの${firstYearMonths}か月分を月割で納めます（年税額の約${firstYearMonths}/12）。` : "毎年4月1日の所有者に1年分が課税され、5月ごろ納税通知書が届きます（都道府県により異なります）。", cite: JP_CITE },
    { tone: heavy ? "warn" : "good", text: heavy ? `初回新規登録から${heavyYears}年を超えているため、税率がおおむね15％重くなります（重課）。正確な額は都道府県の税率表で確認してください。` : "重課の対象外です（ガソリン車13年・ディーゼル車11年超が対象。電気・ハイブリッド車などは対象外）。", cite: JP_CITE },
    { tone: "warn", text: "グリーン化特例（新車登録の翌年度の軽減）、軽自動車税、営業用の税率はここでは計算しません。", cite: JP_CITE },
  ];
  return { asOf: CAR_TAX_AS_OF, yearly, newRates, heavy, firstYearMonths, items };
}

const SG_CITE = "LTA OneMotoring, Tax structure for cars; Road tax (surcharge for vehicles over 10 years)";
const MULT = 0.782;
const r2c = (v: number) => Math.round(v * 100) / 100;
export type SgFuel = "petrol" | "electric";
const sgd = (v: number) => `S$${v.toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** engineCc for petrol/CNG cars, powerKw for electric cars, ageYears = full years since registration. */
export function sgRoadTax(x: { fuel: SgFuel; engineCc?: number; powerKw?: number; ageYears?: number }) {
  let base: number;
  let afc = 0;
  if (x.fuel === "electric") {
    const pr = z(x.powerKw);
    base = pr <= 7.5 ? 200 : pr <= 30 ? 200 + 2 * (pr - 7.5) : pr <= 230 ? 250 + 3.75 * (pr - 30) : 1525 + 10 * (pr - 230);
    afc = 350;
  } else {
    const ec = z(x.engineCc);
    base = ec <= 600 ? 200 : ec <= 1000 ? 200 + 0.125 * (ec - 600) : ec <= 1600 ? 250 + 0.375 * (ec - 1000) : ec <= 3000 ? 475 + 0.75 * (ec - 1600) : 1525 + (ec - 3000);
  }
  const roadTax6 = r2c(base * MULT);
  const age = Math.floor(z(x.ageYears));
  const surchargePct = age >= 10 ? Math.min(50, (age - 9) * 10) : 0;
  const surcharge6 = r2c(roadTax6 * surchargePct / 100);
  const sixMonthly = r2c(roadTax6 + surcharge6 + afc);
  const items: CItem[] = [
    { tone: "info", text: x.fuel === "electric" ? `Electric car, power rating ${z(x.powerKw)} kW: road tax ${sgd(roadTax6)} plus the additional flat component ${sgd(afc)} every 6 months.` : `Engine ${z(x.engineCc).toLocaleString("en-SG")} cc: road tax ${sgd(roadTax6)} every 6 months (formula × 0.782).`, cite: SG_CITE },
    { tone: surchargePct ? "warn" : "good", text: surchargePct ? `Car more than ${Math.min(age, 14)} years old: surcharge ${surchargePct} % of road tax (${sgd(surcharge6)} per 6 months).` : "No age surcharge (it starts once a car is more than 10 years old).", cite: SG_CITE },
    { tone: "info", text: `About ${sgd(sixMonthly)} every 6 months, ${sgd(r2c(sixMonthly * 2))} a year. Renew for 6 or 12 months; GIRO defaults to 6-monthly.`, cite: SG_CITE },
    { tone: "warn", text: "Diesel cars also pay a special tax, and rebates announced for a year are not included. Check the amount on OneMotoring before paying.", cite: SG_CITE },
  ];
  return { asOf: CAR_TAX_AS_OF, roadTax6, surchargePct, surcharge6, afc, sixMonthly, yearly: r2c(sixMonthly * 2), items };
}

// Batch 4 (2026-12-25): Taiwan 使用牌照稅, private passenger cars (自用小客車). Values: 財政部稅務入口網 使用牌照稅稅額表 (元/年) and 電動車免稅期間.
const TW_CITE = "財政部稅務入口網 使用牌照稅（自用小客車稅額、電動車免稅、開徵期間）";
const TW_RATES: readonly [number, number][] = [[500, 1620], [600, 2160], [1200, 4320], [1800, 7120], [2400, 11230], [3000, 15210], [4200, 28220], [5400, 46170], [6600, 69690], [7800, 117000], [Infinity, 151200]];
export type TwFuel = "gasoline" | "electric";
const ntd = (v: number) => `${v.toLocaleString("zh-TW")}元`;

/** 自用小客車全年使用牌照稅 (cc = 汽缸總排氣量). Electric cars are exempt through 2030-12-31 (民國119年12月31日). */
export function twVehicleLicenseTax(x: { fuel: TwFuel; cc?: number; year?: number }) {
  const year = Math.round(Number(x.year) || 2027);
  if (x.fuel === "electric") {
    const exempt = year <= 2030;
    return {
      asOf: CAR_TAX_AS_OF, yearly: exempt ? 0 : null, exempt, band: null,
      items: [
        exempt
          ? { tone: "good" as const, text: "電動車使用牌照稅免徵至民國119年（2030年）12月31日，目前全年應納0元。", cite: TW_CITE }
          : { tone: "warn" as const, text: "電動車免稅期間至民國119年（2030年）12月31日，之後的稅額尚未公告，本工具不計算。", cite: TW_CITE },
      ],
    };
  }
  const cc = z(x.cc);
  const i = TW_RATES.findIndex(([max]) => cc <= max);
  const [max, tax] = TW_RATES[i];
  const min = i === 0 ? 0 : TW_RATES[i - 1][0] + 1;
  const band = max === Infinity ? `${min.toLocaleString("zh-TW")} cc以上` : `${min.toLocaleString("zh-TW")}–${max.toLocaleString("zh-TW")} cc`;
  return {
    asOf: CAR_TAX_AS_OF, yearly: tax, exempt: false, band,
    items: [
      { tone: "info" as const, text: `自用小客車 ${band}：使用牌照稅全年 ${ntd(tax)}。`, cite: TW_CITE },
      { tone: "info" as const, text: "每年4月1日至4月30日開徵（全年一次繳納）。", cite: TW_CITE },
      { tone: "warn" as const, text: "這是全年稅額。年中新領牌照、過戶、報停或身障免稅等情形，依地方稅務局通知為準；燃料費由交通部另行徵收，不含在內。", cite: TW_CITE },
    ],
  };
}
