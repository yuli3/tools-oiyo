// 다른 나라 공공일자리 (2026-12-09). 세운: "다른 나라도 바로 가능한 것은 진행."
// 키 없이 읽히는 공식 공개 데이터만 쓴다.
// - 미국 연방: USAJOBS Historic JOA API (data.usajobs.gov/api/historicjoa, 키 없음). 마감일이 오늘 이후인 공고만.
// - 프랑스: Choisir le Service Public 공개 데이터(data.gouv.fr, Licence Ouverte 2.0, 주 1회 CSV). 게시 마감이 오늘 이후인 공고만.
// 수집은 scripts/world-jobs/collect.ts가 GitHub Actions에서 하고, 지역(주·데파르트망)별 파일로 나눈다.

export type Country = "us" | "fr";

export interface WorldJob {
  id: string;
  url: string;
  org: string;
  title: string;
  place: string; // 화면에 보이는 근무지 한 줄
  regions: string[]; // 지역 코드 (미국 주 2글자 소문자·remote·abroad, 프랑스 데파르트망 번호·inconnu)
  open?: string; // YYYY-MM-DD
  close?: string; // YYYY-MM-DD
  tags: string[]; // 고용 형태·급여·대상 같은 짧은 꼬리표
  publicOpen?: boolean; // 미국: 일반인 지원 가능("The public")
}

export interface WorldFeed {
  country: Country;
  region: string;
  updatedAt: string;
  jobs: WorldJob[];
}

export interface WorldIndex {
  country: Country;
  updatedAt: string;
  counts: Record<string, number>;
  total: number;
  source: { name: string; url: string; license: string };
}

export interface Region {
  code: string;
  name: string;
}

// ---------- 미국 ----------
export const US_REGIONS: Region[] = [
  ["al", "Alabama"],
  ["ak", "Alaska"],
  ["az", "Arizona"],
  ["ar", "Arkansas"],
  ["ca", "California"],
  ["co", "Colorado"],
  ["ct", "Connecticut"],
  ["de", "Delaware"],
  ["dc", "District of Columbia"],
  ["fl", "Florida"],
  ["ga", "Georgia"],
  ["hi", "Hawaii"],
  ["id", "Idaho"],
  ["il", "Illinois"],
  ["in", "Indiana"],
  ["ia", "Iowa"],
  ["ks", "Kansas"],
  ["ky", "Kentucky"],
  ["la", "Louisiana"],
  ["me", "Maine"],
  ["md", "Maryland"],
  ["ma", "Massachusetts"],
  ["mi", "Michigan"],
  ["mn", "Minnesota"],
  ["ms", "Mississippi"],
  ["mo", "Missouri"],
  ["mt", "Montana"],
  ["ne", "Nebraska"],
  ["nv", "Nevada"],
  ["nh", "New Hampshire"],
  ["nj", "New Jersey"],
  ["nm", "New Mexico"],
  ["ny", "New York"],
  ["nc", "North Carolina"],
  ["nd", "North Dakota"],
  ["oh", "Ohio"],
  ["ok", "Oklahoma"],
  ["or", "Oregon"],
  ["pa", "Pennsylvania"],
  ["ri", "Rhode Island"],
  ["sc", "South Carolina"],
  ["sd", "South Dakota"],
  ["tn", "Tennessee"],
  ["tx", "Texas"],
  ["ut", "Utah"],
  ["vt", "Vermont"],
  ["va", "Virginia"],
  ["wa", "Washington"],
  ["wv", "West Virginia"],
  ["wi", "Wisconsin"],
  ["wy", "Wyoming"],
  ["pr", "Puerto Rico"],
  ["gu", "Guam"],
  ["vi", "U.S. Virgin Islands"],
  ["as", "American Samoa"],
  ["mp", "Northern Mariana Islands"],
  ["remote", "Remote (anywhere in the U.S.)"],
  ["abroad", "Outside the U.S."],
].map(([code, name]) => ({ code, name }));

const US_BY_NAME = new Map(
  US_REGIONS.map((r) => [r.name.toLowerCase(), r.code]),
);
US_BY_NAME.set("virgin islands", "vi");
US_BY_NAME.set("u.s. virgin islands", "vi");
US_BY_NAME.set("northern mariana islands", "mp");
US_BY_NAME.set("district of columbia", "dc");
const US_ABBR = new Map(US_REGIONS.map((r) => [r.code.toUpperCase(), r.code]));

export function usRegionOf(loc: {
  city?: string | null;
  state?: string | null;
  country?: string | null;
}): string | undefined {
  const city = (loc.city ?? "").trim();
  const state = (loc.state ?? "").trim();
  const country = (loc.country ?? "").trim();
  if (/anywhere in the u\.?s\.?|remote job|^remote$/i.test(`${city} ${state}`))
    return "remote";
  if (country && !/^united states/i.test(country)) return "abroad";
  const byName = US_BY_NAME.get(state.toLowerCase());
  if (byName) return byName;
  const abbr = US_ABBR.get(state.toUpperCase());
  if (abbr) return abbr;
  const m = city.match(/,\s*([A-Z]{2})$/);
  if (m && US_ABBR.has(m[1])) return US_ABBR.get(m[1]);
  return undefined;
}

interface JoaLocation {
  positionLocationCity?: string | null;
  positionLocationState?: string | null;
  positionLocationCountry?: string | null;
}
export interface JoaRecord {
  usajobsControlNumber: number | string;
  hiringAgencyName?: string | null;
  hiringDepartmentName?: string | null;
  positionTitle?: string | null;
  positionOpenDate?: string | null;
  positionCloseDate?: string | null;
  positionOpeningStatus?: string | null;
  appointmentType?: string | null;
  workSchedule?: string | null;
  minimumSalary?: number | null;
  maximumSalary?: number | null;
  salaryType?: string | null;
  teleworkEligible?: string | null;
  hiringpaths?: { hiringPath?: string | null }[] | null;
  positionlocations?: JoaLocation[] | null;
}

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

function usPay(r: JoaRecord): string | undefined {
  const lo = r.minimumSalary ?? undefined;
  const hi = r.maximumSalary ?? undefined;
  if (!lo && !hi) return undefined;
  const per = /hour/i.test(r.salaryType ?? "")
    ? "/hr"
    : /year|annum/i.test(r.salaryType ?? "")
      ? "/yr"
      : "";
  if (lo && hi && lo !== hi) return `${money(lo)}–${money(hi)}${per}`;
  return `${money((lo ?? hi)!)}${per}`;
}

/** USAJOBS Historic JOA 한 건 → 공고. 이미 마감됐거나 취소된 공고는 undefined. */
export function parseUsJoa(r: JoaRecord, today: string): WorldJob | undefined {
  const close = r.positionCloseDate?.slice(0, 10) || undefined;
  const open = r.positionOpenDate?.slice(0, 10) || undefined;
  if (close && close < today) return undefined;
  if (open && open > today) return undefined;
  if (r.positionOpeningStatus && /cancel/i.test(r.positionOpeningStatus))
    return undefined;
  const title = (r.positionTitle ?? "").trim();
  if (!title) return undefined;
  const locs = r.positionlocations ?? [];
  const regions = [
    ...new Set(
      locs
        .map((l) =>
          usRegionOf({
            city: l.positionLocationCity,
            state: l.positionLocationState,
            country: l.positionLocationCountry,
          }),
        )
        .filter((x): x is string => !!x),
    ),
  ];
  const names = locs
    .map((l) => {
      const c = (l.positionLocationCity ?? "").trim();
      const s = (l.positionLocationState ?? "").trim();
      const code = usRegionOf({
        city: c,
        state: s,
        country: l.positionLocationCountry,
      });
      if (code === "remote") return "Remote";
      if (code === "abroad")
        return [c, l.positionLocationCountry].filter(Boolean).join(", ");
      return c && code && code.length === 2
        ? `${c.replace(/,\s*[A-Z]{2}$/, "")}, ${code.toUpperCase()}`
        : c || s;
    })
    .filter(Boolean);
  const place =
    names.length === 0
      ? "Location in posting"
      : names.length <= 2
        ? names.join(" · ")
        : `${names.slice(0, 2).join(" · ")} +${names.length - 2} more`;
  const paths = (r.hiringpaths ?? [])
    .map((h) => (h.hiringPath ?? "").trim())
    .filter(Boolean);
  const publicOpen = paths.some((p) => /^the public$/i.test(p));
  const tags = [
    r.appointmentType,
    r.workSchedule,
    usPay(r),
    r.teleworkEligible === "Y" ? "Telework eligible" : undefined,
  ].filter((x): x is string => !!x);
  const org = [r.hiringAgencyName, r.hiringDepartmentName]
    .filter((x, i, a) => x && a.indexOf(x) === i)
    .join(" · ");
  return {
    id: `us:${r.usajobsControlNumber}`,
    url: `https://www.usajobs.gov/job/${r.usajobsControlNumber}`,
    org: org || "U.S. federal agency",
    title,
    place,
    regions: regions.length ? regions : ["unknown"],
    open,
    close,
    tags,
    publicOpen,
  };
}

// ---------- 프랑스 ----------
const FR_DEPS: [string, string][] = [
  ["01", "Ain"],
  ["02", "Aisne"],
  ["03", "Allier"],
  ["04", "Alpes-de-Haute-Provence"],
  ["05", "Hautes-Alpes"],
  ["06", "Alpes-Maritimes"],
  ["07", "Ardèche"],
  ["08", "Ardennes"],
  ["09", "Ariège"],
  ["10", "Aube"],
  ["11", "Aude"],
  ["12", "Aveyron"],
  ["13", "Bouches-du-Rhône"],
  ["14", "Calvados"],
  ["15", "Cantal"],
  ["16", "Charente"],
  ["17", "Charente-Maritime"],
  ["18", "Cher"],
  ["19", "Corrèze"],
  ["2A", "Corse-du-Sud"],
  ["2B", "Haute-Corse"],
  ["21", "Côte-d'Or"],
  ["22", "Côtes-d'Armor"],
  ["23", "Creuse"],
  ["24", "Dordogne"],
  ["25", "Doubs"],
  ["26", "Drôme"],
  ["27", "Eure"],
  ["28", "Eure-et-Loir"],
  ["29", "Finistère"],
  ["30", "Gard"],
  ["31", "Haute-Garonne"],
  ["32", "Gers"],
  ["33", "Gironde"],
  ["34", "Hérault"],
  ["35", "Ille-et-Vilaine"],
  ["36", "Indre"],
  ["37", "Indre-et-Loire"],
  ["38", "Isère"],
  ["39", "Jura"],
  ["40", "Landes"],
  ["41", "Loir-et-Cher"],
  ["42", "Loire"],
  ["43", "Haute-Loire"],
  ["44", "Loire-Atlantique"],
  ["45", "Loiret"],
  ["46", "Lot"],
  ["47", "Lot-et-Garonne"],
  ["48", "Lozère"],
  ["49", "Maine-et-Loire"],
  ["50", "Manche"],
  ["51", "Marne"],
  ["52", "Haute-Marne"],
  ["53", "Mayenne"],
  ["54", "Meurthe-et-Moselle"],
  ["55", "Meuse"],
  ["56", "Morbihan"],
  ["57", "Moselle"],
  ["58", "Nièvre"],
  ["59", "Nord"],
  ["60", "Oise"],
  ["61", "Orne"],
  ["62", "Pas-de-Calais"],
  ["63", "Puy-de-Dôme"],
  ["64", "Pyrénées-Atlantiques"],
  ["65", "Hautes-Pyrénées"],
  ["66", "Pyrénées-Orientales"],
  ["67", "Bas-Rhin"],
  ["68", "Haut-Rhin"],
  ["69", "Rhône"],
  ["70", "Haute-Saône"],
  ["71", "Saône-et-Loire"],
  ["72", "Sarthe"],
  ["73", "Savoie"],
  ["74", "Haute-Savoie"],
  ["75", "Paris"],
  ["76", "Seine-Maritime"],
  ["77", "Seine-et-Marne"],
  ["78", "Yvelines"],
  ["79", "Deux-Sèvres"],
  ["80", "Somme"],
  ["81", "Tarn"],
  ["82", "Tarn-et-Garonne"],
  ["83", "Var"],
  ["84", "Vaucluse"],
  ["85", "Vendée"],
  ["86", "Vienne"],
  ["87", "Haute-Vienne"],
  ["88", "Vosges"],
  ["89", "Yonne"],
  ["90", "Territoire de Belfort"],
  ["91", "Essonne"],
  ["92", "Hauts-de-Seine"],
  ["93", "Seine-Saint-Denis"],
  ["94", "Val-de-Marne"],
  ["95", "Val-d'Oise"],
  ["971", "Guadeloupe"],
  ["972", "Martinique"],
  ["973", "Guyane"],
  ["974", "La Réunion"],
  ["975", "Saint-Pierre-et-Miquelon"],
  ["976", "Mayotte"],
  ["977", "Saint-Barthélemy"],
  ["978", "Saint-Martin"],
  ["986", "Wallis-et-Futuna"],
  ["987", "Polynésie française"],
  ["988", "Nouvelle-Calédonie"],
  ["etranger", "Étranger"],
];
export const FR_REGIONS: Region[] = FR_DEPS.map(([code, name]) => ({
  code,
  name: code === "etranger" ? name : `${name} (${code})`,
}));
const FR_CODES = new Set(FR_DEPS.map(([c]) => c));

/** "Bouches du Rhône (13)" 또는 주소의 우편번호 "13 010 Marseille" → "13". */
export function frDepartementOf(
  localisation: string,
  address = "",
): string | undefined {
  const m = localisation.match(/\((2[AB]|\d{2,3})\)\s*$/i);
  if (m && FR_CODES.has(m[1].toUpperCase())) return m[1].toUpperCase();
  // 우편번호는 보통 주소 끝쪽에 있다(앞의 "BP 70217" 같은 사서함 번호를 피한다).
  const pcs = address
    .replace(/\b(\d{2})\s(\d{3})\b/g, "$1$2")
    .match(/\b\d{5}\b/g);
  const p = pcs?.[pcs.length - 1];
  if (p) {
    if (p.startsWith("97") || p.startsWith("98")) {
      const d = p.slice(0, 3);
      if (FR_CODES.has(d)) return d;
    }
    if (p.startsWith("20")) return Number(p) < 20200 ? "2A" : "2B";
    const d = p.slice(0, 2);
    if (FR_CODES.has(d)) return d;
  }
  return undefined;
}

const frDate = (s: string | undefined) => {
  const m = (s ?? "").match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : undefined;
};

/** 공고 주소: 슬러그는 아무 글자나 받아 주고 "-reference-<번호>/"로 공고를 찾는다(2026-12-09 확인). */
export function frOfferUrl(title: string, ref: string): string {
  const slug = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
  return `https://choisirleservicepublic.gouv.fr/offre-emploi/${slug || "offre"}-reference-${encodeURIComponent(ref)}/`;
}

/** CSP CSV 한 줄(머리글 → 값) → 공고. 게시가 끝난 공고는 undefined. */
export function parseFrCsp(
  row: Record<string, string>,
  today: string,
): WorldJob | undefined {
  const ref = (row["Référence"] ?? "").trim();
  const title = (row["Intitulé du poste"] ?? "").trim();
  if (!ref || !title) return undefined;
  const close = frDate(row["Date de fin de publication par défaut"]);
  const open =
    frDate(row["Date de première publication"]) ??
    frDate(row["Date de début de publication par défaut"]);
  if (!close || close < today) return undefined;
  if (open && open > today) return undefined;
  const loc = (row["Localisation du poste"] ?? "").trim();
  const addr = (
    row["Lieu d'affectation (sans géolocalisation)"] ||
    row["Lieu d'affectation"] ||
    ""
  ).trim();
  const dep = frDepartementOf(loc, addr);
  const city = addr
    .split(":")
    .pop()
    ?.replace(/^\s*\d{2}\s?\d{3}\s*/, "")
    .trim();
  const place =
    [loc.replace(/\s*\(\w+\)\s*$/, ""), city && city.length < 40 ? city : ""]
      .filter(Boolean)
      .join(" · ") || "Lieu dans l'offre";
  const versant = (row["Versant"] ?? "")
    .replace(/^Fonction Publique /i, "FP ")
    .trim();
  const tags = [
    versant,
    (row["Catégorie"] ?? "").replace(/\s*\(.*\)$/, "").trim(),
    /uniquement aux contractuels/i.test(row["Nature de l'emploi"] ?? "")
      ? "Contractuels"
      : /titulaires et aux contractuels/i.test(row["Nature de l'emploi"] ?? "")
        ? "Titulaires et contractuels"
        : /titulaires/i.test(row["Nature de l'emploi"] ?? "")
          ? "Titulaires"
          : "",
    (row["Télétravail"] ?? "").trim() &&
    !/^non$/i.test((row["Télétravail"] ?? "").trim())
      ? "Télétravail"
      : "",
  ].filter(Boolean);
  return {
    id: `fr:${ref}`,
    url: frOfferUrl(title, ref),
    org:
      (row["Employeur"] ?? "").trim() ||
      (row["Organisme de rattachement"] ?? "").trim() ||
      "Employeur public",
    title,
    place,
    regions: [dep ?? "inconnu"],
    open,
    close,
    tags,
  };
}

/** 세미콜론 CSV(따옴표 안 줄바꿈 허용) → 행 배열. */
export function parseSemicolonCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  const s = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += ch;
    } else if (ch === '"' && cell === "") q = true;
    else if (ch === ";") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && s[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

// ---------- 공통 ----------
export function daysUntil(
  close: string | undefined,
  today: string,
): number | undefined {
  if (!close) return undefined;
  return Math.round(
    (Date.parse(`${close}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) /
      86400000,
  );
}

/** 지역별로 나누기. 한 공고가 여러 지역이면 각 지역 파일에 들어간다. */
export function splitByRegion(jobs: WorldJob[]): Map<string, WorldJob[]> {
  const out = new Map<string, WorldJob[]>();
  for (const j of jobs)
    for (const r of j.regions) {
      const list = out.get(r) ?? [];
      list.push(j);
      out.set(r, list);
    }
  for (const list of out.values())
    list.sort(
      (a, b) =>
        (a.close ?? "9999").localeCompare(b.close ?? "9999") ||
        a.title.localeCompare(b.title),
    );
  return out;
}
