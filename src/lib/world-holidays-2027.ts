/**
 * 2027 public holidays for the world leave-bridge pages (2026-11-22, think tank round 2).
 * Engine: lib/leave-bridge.ts (opts.holidays). Neighbouring Dec 2026 / early Jan 2028 days are
 * included so year-end windows join up.
 *
 * Sources (checked 2026-11-22):
 * - JP: 内閣府「国民の祝日について」令和9年表 (17 days incl. 3/22 休日) https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html
 * - UK (England & Wales): Banking and Financial Dealings Act 1971 Sch.1 + Royal Proclamation 2026-07-08
 *   (1 Jan, 3 May, 28 Dec 2027). Easter 2027 = 28 March.
 * - US: 5 U.S.C. 6103 federal holidays; Saturday holidays observed Friday, Sunday holidays Monday
 *   (Juneteenth 6/19 Sat → 6/18, July 4 Sun → 7/5, Christmas Sat → 12/24, New Year 2028 Sat → 2027-12-31).
 * - FR: Code du travail L3133-1 jours fériés; Easter Monday 3/29, Ascension 5/6, Pentecost Monday 5/17.
 * - DE: Feiertagsgesetze der Länder; bundesweit 9 Tage, Landes-Feiertage per Bundesland.
 * - CN (round 3): 国务院办公厅关于2027年部分节假日安排的通知（国办发明电〔2026〕10号，2026-11-05）, incl. 调休 workdays.
 * - TW (round 4): 行政院人事行政總處 116年政府行政機關辦公日曆表 (2026-05-21; 121 days off, 0 補行上班 after the 2025-06-13 rule change), incl. 補假.
 * - ES (round 3): BOE-A-2026-21254, Resolución de 8 de octubre de 2026 (fiestas laborales 2027), per comunidad autónoma.
 * - SG (2026-12-25): MOM press release 2026-06-18 "Public holidays for 2027" (11 days; CNY day 2 Sun 7 Feb → Mon 8 Feb).
 *   https://mom.gov.sg/newsroom/press-releases/2026/0618-public-holidays-for-2027
 * - CA (2026-12-25): Canada Labour Code s.166 general holidays (federally regulated employers only; provinces set their own).
 *   Weekend New Year/Canada Day/NDTR/Remembrance/Christmas/Boxing Day → scheduled work day immediately before or after;
 *   modelled as the following Monday/Tuesday (27–28 Dec 2027). Easter Monday is not a Labour Code holiday.
 *   https://www.canada.ca/en/services/jobs/workplace/federal-labour-standards/vacations-holidays.html
 * - AU (2026-12-25): Fair Work Ombudsman "2027 public holidays" by state; area-only days (Hobart Regatta/Show, Recreation Day,
 *   Royal Queensland Show) and the AFL Grand Final eve (date TBC) are not modelled.
 *   https://www.fairwork.gov.au/employment-conditions/public-holidays/2027-public-holidays
 */
export type Country = "jp" | "us" | "uk" | "fr" | "de" | "cn" | "es" | "tw" | "sg" | "ca" | "au";

export const AU_STATES = ["ACT", "NSW", "NT", "QLD", "SA", "TAS", "VIC", "WA"] as const;
export type AuState = (typeof AU_STATES)[number];

export const ES_REGIONS = ["AN", "AR", "AS", "IB", "CN", "CB", "CM", "CL", "CT", "EX", "GA", "MD", "MC", "NC", "PV", "RI", "VC", "CE", "ML"] as const;
export type EsRegion = (typeof ES_REGIONS)[number];

export const DE_STATES = ["BW", "BY", "BE", "BB", "HB", "HH", "HE", "MV", "NI", "NW", "RP", "SL", "SN", "ST", "SH", "TH"] as const;
export type DeState = (typeof DE_STATES)[number];

type Day = { date: string; name: string };

export const HOLIDAYS_2027: Record<Country, Day[]> = {
  jp: [
    { date: "2027-01-01", name: "元日" }, { date: "2027-01-11", name: "成人の日" }, { date: "2027-02-11", name: "建国記念の日" },
    { date: "2027-02-23", name: "天皇誕生日" }, { date: "2027-03-21", name: "春分の日" }, { date: "2027-03-22", name: "振替休日" },
    { date: "2027-04-29", name: "昭和の日" }, { date: "2027-05-03", name: "憲法記念日" }, { date: "2027-05-04", name: "みどりの日" },
    { date: "2027-05-05", name: "こどもの日" }, { date: "2027-07-19", name: "海の日" }, { date: "2027-08-11", name: "山の日" },
    { date: "2027-09-20", name: "敬老の日" }, { date: "2027-09-23", name: "秋分の日" }, { date: "2027-10-11", name: "スポーツの日" },
    { date: "2027-11-03", name: "文化の日" }, { date: "2027-11-23", name: "勤労感謝の日" },
  ],
  us: [
    { date: "2026-12-25", name: "Christmas Day" }, { date: "2027-01-01", name: "New Year's Day" },
    { date: "2027-01-18", name: "Martin Luther King Jr. Day" }, { date: "2027-02-15", name: "Washington's Birthday" },
    { date: "2027-05-31", name: "Memorial Day" }, { date: "2027-06-18", name: "Juneteenth (observed)" },
    { date: "2027-07-05", name: "Independence Day (observed)" }, { date: "2027-09-06", name: "Labor Day" },
    { date: "2027-10-11", name: "Columbus Day" }, { date: "2027-11-11", name: "Veterans Day" },
    { date: "2027-11-25", name: "Thanksgiving Day" }, { date: "2027-12-24", name: "Christmas Day (observed)" },
    { date: "2027-12-31", name: "New Year's Day 2028 (observed)" },
  ],
  uk: [
    { date: "2026-12-25", name: "Christmas Day" }, { date: "2026-12-28", name: "Boxing Day (substitute)" },
    { date: "2027-01-01", name: "New Year's Day" }, { date: "2027-03-26", name: "Good Friday" }, { date: "2027-03-29", name: "Easter Monday" },
    { date: "2027-05-03", name: "Early May bank holiday" }, { date: "2027-05-31", name: "Spring bank holiday" },
    { date: "2027-08-30", name: "Summer bank holiday" }, { date: "2027-12-27", name: "Christmas Day (substitute)" },
    { date: "2027-12-28", name: "Boxing Day (substitute)" }, { date: "2028-01-03", name: "New Year's Day (substitute)" },
  ],
  fr: [
    { date: "2026-12-25", name: "Noël" }, { date: "2027-01-01", name: "Jour de l’an" }, { date: "2027-03-29", name: "Lundi de Pâques" },
    { date: "2027-05-01", name: "Fête du Travail" }, { date: "2027-05-06", name: "Ascension" }, { date: "2027-05-08", name: "Victoire 1945" },
    { date: "2027-05-17", name: "Lundi de Pentecôte" }, { date: "2027-07-14", name: "Fête nationale" }, { date: "2027-08-15", name: "Assomption" },
    { date: "2027-11-01", name: "Toussaint" }, { date: "2027-11-11", name: "Armistice" }, { date: "2027-12-25", name: "Noël" },
  ],
  de: [
    { date: "2026-12-25", name: "1. Weihnachtstag" }, { date: "2026-12-26", name: "2. Weihnachtstag" },
    { date: "2027-01-01", name: "Neujahr" }, { date: "2027-03-26", name: "Karfreitag" }, { date: "2027-03-29", name: "Ostermontag" },
    { date: "2027-05-01", name: "Tag der Arbeit" }, { date: "2027-05-06", name: "Christi Himmelfahrt" }, { date: "2027-05-17", name: "Pfingstmontag" },
    { date: "2027-10-03", name: "Tag der Deutschen Einheit" }, { date: "2027-12-25", name: "1. Weihnachtstag" }, { date: "2027-12-26", name: "2. Weihnachtstag" },
  ],
  cn: [
    ...["01", "02", "03"].map((d) => ({ date: `2027-01-${d}`, name: "元旦" })),
    ...["05", "06", "07", "08", "09", "10", "11", "12", "13"].map((d) => ({ date: `2027-02-${d}`, name: "春节" })),
    ...["03", "04", "05"].map((d) => ({ date: `2027-04-${d}`, name: "清明节" })),
    ...["01", "02", "03", "04", "05"].map((d) => ({ date: `2027-05-${d}`, name: "劳动节" })),
    { date: "2027-06-09", name: "端午节" }, { date: "2027-09-15", name: "中秋节" },
    ...["01", "02", "03", "04", "05", "06", "07"].map((d) => ({ date: `2027-10-${d}`, name: "国庆节" })),
  ],
  tw: [
    { date: "2026-12-25", name: "行憲紀念日" }, { date: "2027-01-01", name: "開國紀念日" },
    { date: "2027-02-04", name: "春節（除夕前一日）" }, { date: "2027-02-05", name: "除夕" }, { date: "2027-02-06", name: "春節" }, { date: "2027-02-07", name: "春節" },
    { date: "2027-02-08", name: "春節" }, { date: "2027-02-09", name: "春節補假" }, { date: "2027-02-10", name: "春節補假" },
    { date: "2027-02-28", name: "和平紀念日" }, { date: "2027-03-01", name: "和平紀念日補假" },
    { date: "2027-04-04", name: "兒童節" }, { date: "2027-04-05", name: "清明節" }, { date: "2027-04-06", name: "兒童節補假" },
    { date: "2027-04-30", name: "勞動節補假" }, { date: "2027-05-01", name: "勞動節" },
    { date: "2027-06-09", name: "端午節" }, { date: "2027-09-15", name: "中秋節" }, { date: "2027-09-28", name: "教師節" },
    { date: "2027-10-10", name: "國慶日" }, { date: "2027-10-11", name: "國慶日補假" }, { date: "2027-10-25", name: "臺灣光復暨金門古寧頭大捷紀念日" },
    { date: "2027-12-24", name: "行憲紀念日補假" }, { date: "2027-12-25", name: "行憲紀念日" }, { date: "2027-12-31", name: "開國紀念日補假（2028）" },
  ],
  // Fiestas comunes a toda España (las 9 que tienen todas las comunidades); el resto va en ES_REGION_2027.
  es: [
    { date: "2026-12-25", name: "Natividad del Señor" }, { date: "2027-01-01", name: "Año Nuevo" }, { date: "2027-01-06", name: "Epifanía del Señor" },
    { date: "2027-03-26", name: "Viernes Santo" }, { date: "2027-05-01", name: "Fiesta del Trabajo" }, { date: "2027-10-12", name: "Fiesta Nacional de España" },
    { date: "2027-11-01", name: "Todos los Santos" }, { date: "2027-12-06", name: "Día de la Constitución" }, { date: "2027-12-08", name: "Inmaculada Concepción" },
    { date: "2027-12-25", name: "Natividad del Señor" },
  ],
  sg: [
    { date: "2026-12-25", name: "Christmas Day" }, { date: "2027-01-01", name: "New Year's Day" },
    { date: "2027-02-06", name: "Chinese New Year" }, { date: "2027-02-07", name: "Chinese New Year (day 2)" }, { date: "2027-02-08", name: "Chinese New Year (Monday in lieu)" },
    { date: "2027-03-10", name: "Hari Raya Puasa" }, { date: "2027-03-26", name: "Good Friday" }, { date: "2027-05-01", name: "Labour Day" },
    { date: "2027-05-17", name: "Hari Raya Haji" }, { date: "2027-05-20", name: "Vesak Day" }, { date: "2027-08-09", name: "National Day" },
    { date: "2027-10-28", name: "Deepavali" }, { date: "2027-12-25", name: "Christmas Day" },
  ],
  ca: [
    { date: "2026-12-25", name: "Christmas Day" }, { date: "2026-12-28", name: "Boxing Day (day off in lieu)" },
    { date: "2027-01-01", name: "New Year's Day" }, { date: "2027-03-26", name: "Good Friday" }, { date: "2027-05-24", name: "Victoria Day" },
    { date: "2027-07-01", name: "Canada Day" }, { date: "2027-09-06", name: "Labour Day" },
    { date: "2027-09-30", name: "National Day for Truth and Reconciliation" }, { date: "2027-10-11", name: "Thanksgiving Day" },
    { date: "2027-11-11", name: "Remembrance Day" }, { date: "2027-12-27", name: "Christmas Day (day off in lieu)" },
    { date: "2027-12-28", name: "Boxing Day (day off in lieu)" },
  ],
  // Days every state and territory shares; the rest is in AU_STATE_2027.
  au: [
    { date: "2026-12-25", name: "Christmas Day" }, { date: "2027-01-01", name: "New Year's Day" }, { date: "2027-01-26", name: "Australia Day" },
    { date: "2027-03-26", name: "Good Friday" }, { date: "2027-03-29", name: "Easter Monday" }, { date: "2027-12-25", name: "Christmas Day" },
    { date: "2027-12-27", name: "Additional public holiday for Christmas Day" }, { date: "2027-12-28", name: "Boxing Day (additional day)" },
  ],
};

/** State and territory public holidays 2027 on weekdays (Fair Work Ombudsman list). */
export const AU_STATE_2027: { date: string; name: string; states: AuState[] }[] = [
  { date: "2027-03-01", name: "Labour Day", states: ["WA"] },
  { date: "2027-03-08", name: "Canberra Day", states: ["ACT"] },
  { date: "2027-03-08", name: "Adelaide Cup Day", states: ["SA"] },
  { date: "2027-03-08", name: "Eight Hours Day", states: ["TAS"] },
  { date: "2027-03-08", name: "Labour Day", states: ["VIC"] },
  { date: "2027-04-26", name: "Anzac Day (Monday)", states: ["ACT", "NSW", "NT", "QLD", "WA"] },
  { date: "2027-05-03", name: "May Day", states: ["NT"] },
  { date: "2027-05-03", name: "Labour Day", states: ["QLD"] },
  { date: "2027-05-31", name: "Reconciliation Day", states: ["ACT"] },
  { date: "2027-06-07", name: "Western Australia Day", states: ["WA"] },
  { date: "2027-06-14", name: "King's Birthday", states: ["ACT", "NSW", "NT", "SA", "TAS", "VIC"] },
  { date: "2027-08-02", name: "Picnic Day", states: ["NT"] },
  { date: "2027-09-27", name: "King's Birthday", states: ["WA"] },
  { date: "2027-10-04", name: "Labour Day", states: ["ACT", "NSW", "SA"] },
  { date: "2027-10-04", name: "King's Birthday", states: ["QLD"] },
  { date: "2027-11-02", name: "Melbourne Cup", states: ["VIC"] },
];

/** 调休: weekend days that are working days in 2027 (same notice). */
export const WORKDAYS_2027: Partial<Record<Country, string[]>> = {
  cn: ["2027-01-31", "2027-02-14", "2027-05-08", "2027-09-26", "2027-10-09"],
};

/** Fiestas autonómicas 2027 (BOE-A-2026-21254 anexo). Island days in Canarias and Arán are not modelled. */
export const ES_REGION_2027: { date: string; name: string; regions: EsRegion[] }[] = [
  { date: "2027-03-01", name: "Día de Andalucía", regions: ["AN"] },
  { date: "2027-03-01", name: "Día de les Illes Balears", regions: ["IB"] },
  { date: "2027-03-10", name: "Fiesta del Eid Fitr", regions: ["ML"] },
  { date: "2027-03-19", name: "San José", regions: ["GA", "MD", "MC", "NC", "VC"] },
  { date: "2027-03-25", name: "Jueves Santo", regions: ["AN", "AR", "AS", "IB", "CN", "CB", "CM", "CL", "EX", "GA", "MD", "MC", "NC", "PV", "RI", "CE", "ML"] },
  { date: "2027-03-29", name: "Lunes de Pascua", regions: ["IB", "CT", "NC", "PV", "RI", "VC"] },
  { date: "2027-04-23", name: "San Jorge / Día de Aragón", regions: ["AR"] },
  { date: "2027-04-23", name: "Fiesta de Castilla y León", regions: ["CL"] },
  { date: "2027-05-17", name: "Día de las Letras Gallegas", regions: ["GA"] },
  { date: "2027-05-17", name: "Fiesta del Sacrificio (Eid al-Adha)", regions: ["CE", "ML"] },
  { date: "2027-05-27", name: "Corpus Christi", regions: ["CM"] },
  { date: "2027-05-31", name: "Día de Castilla-La Mancha", regions: ["CM"] },
  { date: "2027-06-09", name: "Día de la Región de Murcia", regions: ["MC"] },
  { date: "2027-06-09", name: "Día de La Rioja", regions: ["RI"] },
  { date: "2027-06-24", name: "Sant Joan", regions: ["CT"] },
  { date: "2027-07-28", name: "Día de las Instituciones de Cantabria", regions: ["CB"] },
  { date: "2027-08-05", name: "Nuestra Señora de África", regions: ["CE"] },
  { date: "2027-08-16", name: "Lunes siguiente a la Asunción", regions: ["AN", "AR", "AS", "CN", "CL", "MD"] },
  { date: "2027-09-08", name: "Día de Asturias", regions: ["AS"] },
  { date: "2027-09-08", name: "Día de Extremadura", regions: ["EX"] },
  { date: "2027-09-11", name: "Diada Nacional de Catalunya", regions: ["CT"] },
  { date: "2027-09-15", name: "La Bien Aparecida", regions: ["CB"] },
  { date: "2027-10-07", name: "Aniversario del primer Gobierno Vasco", regions: ["PV"] },
  { date: "2027-10-09", name: "Día de la Comunitat Valenciana", regions: ["VC"] },
  { date: "2027-10-11", name: "Lunes (traslado del 15 de agosto)", regions: ["EX"] },
];

/** Landes-Feiertage 2027, nur die auf Werktage fallen oder Brücken bilden (Sonntage wie 15.8. und 31.10. bewirken nichts). */
export const DE_STATE_2027: { date: string; name: string; states: DeState[] }[] = [
  { date: "2027-01-06", name: "Heilige Drei Könige", states: ["BW", "BY", "ST"] },
  { date: "2027-03-08", name: "Internationaler Frauentag", states: ["BE", "MV"] },
  { date: "2027-05-27", name: "Fronleichnam", states: ["BW", "BY", "HE", "NW", "RP", "SL"] },
  { date: "2027-09-20", name: "Weltkindertag", states: ["TH"] },
  { date: "2027-11-01", name: "Allerheiligen", states: ["BW", "BY", "NW", "RP", "SL"] },
  { date: "2027-11-17", name: "Buß- und Bettag", states: ["SN"] },
];

/** Optional company-closure blocks people commonly get, by country. Off by default except JP 年末年始. */
export const OPTIONAL_2027: Record<Country, { id: string; dates: string[]; defaultOn: boolean }[]> = {
  jp: [
    { id: "nenmatsu", dates: ["2026-12-29", "2026-12-30", "2026-12-31", "2027-01-02", "2027-01-03", "2027-12-29", "2027-12-30", "2027-12-31", "2028-01-01", "2028-01-02", "2028-01-03"], defaultOn: true },
    { id: "obon", dates: ["2027-08-13", "2027-08-16"], defaultOn: false },
  ],
  us: [{ id: "black-friday", dates: ["2027-11-26"], defaultOn: false }],
  uk: [],
  fr: [{ id: "solidarite", dates: [], defaultOn: false }, { id: "alsace", dates: ["2027-03-26", "2027-12-26"], defaultOn: false }],
  de: [{ id: "heiligabend", dates: ["2027-12-24", "2027-12-31"], defaultOn: false }],
  cn: [],
  tw: [],
  es: [{ id: "nochebuena", dates: ["2027-12-24", "2027-12-31"], defaultOn: false }],
  sg: [{ id: "cny-eve", dates: ["2027-02-05"], defaultOn: false }],
  ca: [{ id: "easter-monday", dates: ["2027-03-29"], defaultOn: false }, { id: "civic", dates: ["2027-08-02"], defaultOn: false }],
  au: [],
};

export function holidays2027(country: Country, opts: { state?: DeState | AuState; region?: EsRegion; options?: string[] } = {}): Set<string> {
  const set = new Set(HOLIDAYS_2027[country].map((d) => d.date));
  if (country === "de" && opts.state) for (const h of DE_STATE_2027) if (h.states.includes(opts.state as DeState)) set.add(h.date);
  if (country === "au" && opts.state) for (const h of AU_STATE_2027) if (h.states.includes(opts.state as AuState)) set.add(h.date);
  if (country === "es" && opts.region) for (const h of ES_REGION_2027) if (h.regions.includes(opts.region)) set.add(h.date);
  for (const o of OPTIONAL_2027[country]) {
    if (!(opts.options ?? OPTIONAL_2027[country].filter((x) => x.defaultOn).map((x) => x.id)).includes(o.id)) continue;
    for (const d of o.dates) set.add(d);
  }
  // Journée de solidarité: many employers make Pentecost Monday a working day.
  if (country === "fr" && opts.options?.includes("solidarite")) set.delete("2027-05-17");
  return set;
}

export function holidayName(country: Country, date: string, region?: string): string | null {
  const base = HOLIDAYS_2027[country].find((d) => d.date === date)?.name;
  if (base) return base;
  if (country === "de") return DE_STATE_2027.find((d) => d.date === date)?.name ?? null;
  if (country === "es") return ES_REGION_2027.find((d) => d.date === date && (!region || d.regions.includes(region as EsRegion)))?.name ?? null;
  if (country === "au") return AU_STATE_2027.find((d) => d.date === date && (!region || d.states.includes(region as AuState)))?.name ?? null;
  return null;
}

export function workdays2027(country: Country): Set<string> {
  return new Set(WORKDAYS_2027[country] ?? []);
}
