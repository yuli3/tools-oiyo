// 대전 공공일자리 한눈에 (2026-12-09). 세운: "공공일자리 트래커. 일단 대전 특화."
// 같은 날 세운: "이제 사용자가 선택한 주소로 확대." → 전국 시도·시군구로 넓혔다(kr-regions.ts). 대전은 구청·동 게시판까지 더 깊게 본다.
// 수집기(scripts/daejeon-jobs/collect.ts)와 화면(components/tools/jobs/DaejeonJobs.tsx)이 같이 쓰는 순수 함수.
// - 출처별 HTML 목록을 읽어 공고 줄로 바꾸고(parse*), 제목·기관으로 묶음·대상·자치구를 고른다(classify).
// - 공고문이 우선이다. 여기서 고른 값은 화면에서 거르기 위한 추정이고, 자격은 "공고 확인"을 기본으로 둔다.

export type Bucket = "A" | "B" | "C" | "D";
export type Target = "청년" | "어르신" | "저소득" | "장애인" | "누구나";
import { fieldsOf } from "./job-fields.ts";
import { homeOfOrg } from "./kr-org-homes.ts";
import {
  SIDO,
  SIDO_BY_CODE,
  regionOf,
  sidosOfAreaCodes,
  sidosOfPlace,
  type SidoCode,
} from "./kr-regions.ts";
export type { SidoCode } from "./kr-regions.ts";

/** 시군구 이름(예: "유성구", "수원시"), 시도 전체면 "대전 전역", 여러 시도면 "여러 지역", 근무지가 없으면 "전국" */
export type District = string;
export type Stage = "모집" | "결과";
export type SourceId =
  | "djcity"
  | "alio"
  | "gojobs"
  | "koreakr"
  | "junggu"
  | "seogu"
  | "daedeok"
  | "donggu"
  | "nts"
  | "nec";

export interface Job {
  id: string;
  source: SourceId;
  url: string;
  org: string;
  title: string;
  postedAt: string; // YYYY-MM-DD
  applyEnd?: string; // YYYY-MM-DD, 출처에 있을 때만
  applyStart?: string;
  bucket: Bucket;
  kind: string; // "관심 없는"으로 접을 때 쓰는 종류 이름 (예: "대덕구 · 기간제")
  employment: string; // 정규·임기제·기간제·공무직·인턴·재정지원·기타
  targets: Target[];
  district: District;
  sidos: SidoCode[]; // 근무 시도. 비어 있으면 근무지를 모르는 전국 공고
  stage: Stage;
  /** 제목으로 고른 직무 꼬리표(job-fields.ts). 옛 자료에는 없어서 화면이 제목으로 다시 고른다. */
  fields?: string[];
  /** 고용형태(정규직·무기계약직·임기제·기간제·인턴·공공근로). 옛 자료에는 없어서 화면이 empTypeOf로 다시 고른다. */
  empType?: EmpType;
  /** 뽑는 사람 수(공고 상세나 제목에 적힌 것만). 모르면 없음. */
  headcount?: number;
  /** 직렬·근무분야 원문(잡알리오 "근무분야", 나라일터 "채용직급"). 예: "간호직", "기간제근로자(사무원)" */
  series?: string;
  /** 기관 본사 시도(kr-org-homes.ts). 근무지와 다를 수 있다. */
  home?: SidoCode;
  /** 공고 상세를 읽었으면 true(수집기가 다시 읽지 않으려고 쓴다). */
  detail?: boolean;
}

// ---------- 고용형태 ----------
// 세운 12-24: "공공일자리를 정규직과 비정규직, 무기계약직 등 전부 포함." "정규직 or 무기계약직 or 기간제 등"

export type EmpType =
  "regular" | "permanent" | "term" | "contract" | "intern" | "public" | "other";

export const EMP_TYPES: { id: EmpType; label: string; hint: string }[] = [
  { id: "regular", label: "정규직", hint: "공무원 공채·공공기관 정규직" },
  {
    id: "permanent",
    label: "무기계약직",
    hint: "공무직·업무직처럼 기간 없는 계약",
  },
  { id: "term", label: "임기제", hint: "임기제 공무원·개방형 직위" },
  { id: "contract", label: "기간제", hint: "기간제·계약직·대체인력·시간강사" },
  { id: "intern", label: "인턴", hint: "체험형·채용형 인턴" },
  { id: "public", label: "공공근로", hint: "공공근로·노인일자리·지역공동체" },
  { id: "other", label: "모름", hint: "공고에 고용형태가 안 적힘" },
];

/** 잡알리오 "고용형태" 칸 → EmpType */
export function empTypeOfLabel(label: string | undefined): EmpType | undefined {
  if (!label) return undefined;
  if (/인턴/.test(label)) return "intern";
  if (/무기계약/.test(label)) return "permanent";
  if (/비정규|계약/.test(label)) return "contract";
  if (/정규/.test(label)) return "regular";
  return undefined;
}

/** 제목(+직렬 원문)과 묶음으로 고용형태를 고른다. 잡알리오처럼 출처가 준 값이 있으면 그쪽이 먼저. */
export function empTypeOf(
  job: Pick<Job, "title" | "bucket"> & { series?: string; label?: string },
): EmpType {
  const fromLabel = empTypeOfLabel(job.label);
  if (fromLabel) return fromLabel;
  const t = `${job.title} ${job.series ?? ""}`;
  if (job.bucket === "C") return "public";
  if (
    /임기제|개방형\s*직위|공모\s*직위|임기\s*\d년|임원|(?:상임|비상임)\s*(?:이사|감사)|이사장|원장\s*(?:초빙|공모|모집)/.test(
      t,
    )
  )
    return "term";
  if (
    /무기계약|공무직|업무직|운영직|무기직|교육공무직|환경공무관|상용직/.test(t)
  )
    return "permanent";
  if (/인턴/.test(t)) return "intern";
  if (
    /기간제|계약직|계약근로|대체\s*(인력|근로)|휴직\s*대체|단기|일용|시간강사|기간제\s*교|촉탁|위촉|비정규|조사원|상시계약|한시|파트타임|시간제\s*근로|국비계약|프로젝트\s*계약|연구\s*보조|계약제|계약집배원|소포원|겸임|강사|코치|지킴이|전담인력|전문위원|수련생|레지던트|임상\s*\(?진료\)?\s*교수|박사후|위촉연구/.test(
      t,
    )
  )
    return "contract";
  if (
    /공개경쟁|경력경쟁|임용시험|채용시험|정규직|신규\s*(직원|채용)|신입\s*(직원|사원)|공무원|직원\s*(채용|공개)|경력직|별정직|일반직|전문직|연구직|기술직|사무행정직|약무직|보건직|간호직|전입/.test(
      t,
    )
  )
    return "regular";
  return "other";
}

/** 제목·직렬 글에서 뽑는 사람 수. "총 6명", "각 1명"(여러 칸이면 더함), "○명"은 모름. */
export function headcountOf(text: string): number | undefined {
  const total = text.match(/총\s*(\d{1,4})\s*명/);
  if (total) return Number(total[1]);
  let sum = 0;
  let found = false;
  for (const m of text.matchAll(/(\d{1,4})\s*명/g)) {
    // "각 1명"은 앞에 나열된 수만큼 곱해야 해서 모른다고 둔다.
    if (/각\s*$/.test(text.slice(0, m.index))) return undefined;
    sum += Number(m[1]);
    found = true;
  }
  return found && sum > 0 ? sum : undefined;
}

/** 공고 상세의 표(th → td) */
export function thTable(html: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of html.matchAll(
    /<th[^>]*>([\s\S]*?)<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/gi,
  )) {
    const k = text(m[1]);
    if (k && !(k in out))
      out[k] = m[2]
        .split(/<br\s*\/?>/i)
        .map(text)
        .filter(Boolean)
        .join("\n");
  }
  return out;
}

export interface Detail {
  headcount?: number;
  series?: string;
  empLabel?: string;
  place?: string;
}

/** 잡알리오 상세(recruitview.do): 근무분야·고용형태·근무지·채용인원 */
export function parseAlioDetail(html: string): Detail {
  const t = thTable(html);
  const n = t["채용인원"]?.match(/(\d{1,4})\s*명/);
  return {
    headcount: n ? Number(n[1]) : undefined,
    series: t["근무분야"]?.replace(/^기타\((.+)\)$/, "$1") || undefined,
    empLabel: t["고용형태"] || undefined,
    place: t["근무지"] || undefined,
  };
}

/** 나라일터 상세(apmView.do): 채용직급 줄마다 "직급 N명", 근무지역 */
export function parseGojobsDetail(html: string): Detail {
  const t = thTable(html);
  const lines = (t["채용직급"] ?? "")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  let sum = 0;
  let known = lines.length > 0;
  const names: string[] = [];
  for (const l of lines) {
    const m = l.match(/^(.*?)\s*(\d{1,4})\s*명$/);
    if (m) {
      sum += Number(m[2]);
      names.push(m[1].trim());
    } else {
      known = false;
      names.push(l);
    }
  }
  return {
    headcount: known && sum > 0 ? sum : undefined,
    series: names.filter(Boolean).join(", ").slice(0, 120) || undefined,
    place: t["근무지역"] || undefined,
  };
}

/** 상세에서 읽은 값을 공고에 붙인다(직무 꼬리표·고용형태도 다시 고른다). */
export function withDetail(job: Job, d: Detail): Job {
  const series = d.series ?? job.series;
  const fields = [
    ...new Set([...fieldsOf(job.title), ...(series ? fieldsOf(series) : [])]),
  ];
  return {
    ...job,
    headcount: d.headcount ?? job.headcount,
    series,
    fields,
    empType: empTypeOf({ ...job, series, label: d.empLabel }),
  };
}

export interface Feed {
  updatedAt: string; // ISO
  region?: SidoCode | "etc" | "all"; // 시도별 파일이면 그 시도, "etc"는 근무지를 모르는 공고, "all"은 전부
  sources: {
    id: SourceId;
    name: string;
    url: string;
    ok: boolean;
    count: number;
    error?: string;
  }[];
  jobs: Job[];
}

export const SOURCE_NAMES: Record<SourceId, { name: string; home: string }> = {
  djcity: {
    name: "대전시 타기관 채용정보 (시·5개 구·의회·교육청·공사공단)",
    home: "https://www.daejeon.go.kr/drh/MediaList.do?notiType=NOTI_05&menuSeq=2563",
  },
  alio: {
    name: "잡알리오 (공공기관·연구기관, 근무지별)",
    home: "https://job.alio.go.kr/recruit.do",
  },
  gojobs: {
    name: "나라일터 (국가기관·지자체·교육청·공공기관, 최근 공고)",
    home: "https://www.gojobs.go.kr/apmList.do",
  },
  koreakr: {
    name: "정책브리핑 채용정보 (중앙부처·지자체·공공기관)",
    home: "https://www.korea.kr/archive/recruitInfoList.do",
  },
  junggu: {
    name: "중구청 채용공고",
    home: "https://www.djjunggu.go.kr/prog/saeolGosi/GOSI_05/sub03_08/list.do",
  },
  seogu: {
    name: "서구청 채용공고",
    home: "https://www.seogu.go.kr/prog/saeolGosi/05/kor/sub04_02_05/list.do",
  },
  daedeok: {
    name: "대덕구청 채용공고",
    home: "https://www.daedeok.go.kr/dpt/dpt04/DPT040202_cmmBoardList.do",
  },
  donggu: {
    name: "동구청 채용공고",
    home: "https://www.donggu.go.kr/dg/kor/article/recruitAnnounce",
  },
  nts: {
    name: "국세청 공고 (대전청·대전 세무서)",
    home: "https://www.nts.go.kr/nts/na/ntt/selectNttList.do?mi=2206&bbsId=1122",
  },
  nec: {
    name: "선거관리위원회 공지사항 (17개 시도·구시군 선관위 채용)",
    home: "https://www.nec.go.kr/site/nec/main.do",
  },
};

// ---------- 글자 다듬기 ----------

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  middot: "·",
};
export function unescapeHtml(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) =>
      String.fromCodePoint(parseInt(n, 16)),
    )
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}
export function text(html: string): string {
  return unescapeHtml(
    html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}
/** 2026.12.09 · 2026-12-09 · 26.12.24 → 2026-12-09 */
export function ymd(s: string | undefined): string | undefined {
  if (!s) return undefined;
  const m = s.match(/(\d{2,4})[.\-/년]\s*(\d{1,2})[.\-/월]\s*(\d{1,2})/);
  if (!m) return undefined;
  const y = m[1].length === 2 ? `20${m[1]}` : m[1];
  return `${y}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
}
function rows(html: string): string[] {
  const body =
    html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/gi)?.join("") ?? html;
  return body.match(/<tr\b[\s\S]*?<\/tr>/gi) ?? [];
}
function cells(tr: string): string[] {
  return (tr.match(/<td\b[\s\S]*?<\/td>/gi) ?? []).map((td) => td);
}

// ---------- 분류 ----------

const RESULT_WORDS =
  /(합격자|결과\s*(공고|발표|알림)|선발\s*결과|선정\s*결과|최종\s*결과|면접\s*(시험\s*)?(계획|일정|대상)|서류\s*전형\s*(합격|결과)|필기\s*시험\s*(합격|장소)|응시자\s*(명단|안내)|시험\s*장소|취소\s*공고)/;
const NOT_JOB =
  /(자원봉사|위원\s*(모집|위촉|공모)|위탁\s*(관리|운영)?\s*(참여|기관|단체|사업자)|입찰|공시송달|분묘|매각|임대|사업자\s*모집|참여\s*(기업|업체|단체)\s*모집|셀러|수강생|교육생\s*모집|프로그램\s*참가|기자단|서포터즈|모니터단|명예\s|청년\s*네트워크|평가위원|자문위원|심의위원)/;
const JOB_WORDS =
  /(채용|모집|임용|선발|구인|근로자|공무직|임기제|기간제|인턴|일자리|공공근로|채용시험|직원|연구원|강사|조사원|요원|상담사|지킴이|도우미|사무원|관리원)/;

export function isJobTitle(title: string): boolean {
  if (NOT_JOB.test(title)) return false;
  return JOB_WORDS.test(title);
}

export function stageOf(title: string): Stage {
  return RESULT_WORDS.test(title) ? "결과" : "모집";
}

/** 노인일자리·공공근로 사업을 "운영하는 직원"을 뽑는 공고(참여자 모집이 아님) */
const STAFF =
  /(담당자|전담\s*인력|코디네이터|매니저|사회복지사|관리자|수행\s*인력)/;

export function bucketOf(title: string, org: string): Bucket {
  const t = `${title} ${org}`;
  if (
    !STAFF.test(title) &&
    /(공공근로|지역공동체\s*일자리|노인\s*일자리|시니어|어르신\s*일자리|자활\s*(근로|사업|센터)|장애인\s*일자리|희망\s*일자리|행정\s*체험\s*연수|대학생\s*(아르바이트|행정))/.test(
      t,
    )
  )
    return "C";
  if (/(교육청|교육지원청|학교|교육공무직|기간제\s*교사|강사|유치원)/.test(t))
    return "D";
  if (
    /(기간제|공무직|대체\s*인력|대체|인턴|계약직|단기|비정규|일용|무기계약|시간제\s*근로|조사원|요원|모니터)/.test(
      title,
    )
  )
    return "B";
  return "A";
}

export function employmentOf(title: string, bucket: Bucket): string {
  if (bucket === "C") return "재정지원";
  if (/임기제/.test(title)) return "임기제";
  if (/공무직|무기계약/.test(title)) return "공무직";
  if (/인턴/.test(title)) return "인턴";
  if (/기간제|계약직|단기|대체|일용|조사원|비정규/.test(title)) return "기간제";
  if (
    /(공개경쟁|경력경쟁|임용시험|신규\s*(직원|채용)|정규직|공무원)/.test(title)
  )
    return "정규";
  return "기타";
}

export function targetsOf(title: string, org: string): Target[] {
  const t = `${title} ${org}`;
  const out: Target[] = [];
  if (/(청년|인턴|대학생|39세|34세|만\s*18세\s*이상\s*39세)/.test(t))
    out.push("청년");
  if (
    !STAFF.test(title) &&
    /(노인|시니어|어르신|65세|60세\s*이상|장년)/.test(t)
  )
    out.push("어르신");
  if (
    /(공공근로|지역공동체|자활\s*(근로|사업|센터)|저소득|취약계층|기초생활)/.test(
      t,
    )
  )
    out.push("저소득");
  if (/장애인/.test(t)) out.push("장애인");
  return out.length ? out : ["누구나"];
}

const DONG_TO_GU: Record<string, District> = {};
const DONGS: Record<Exclude<District, "대전 전역">, string[]> = {
  동구: [
    "중앙동",
    "신인동",
    "효동",
    "판암1동",
    "판암2동",
    "용운동",
    "대동",
    "자양동",
    "가양1동",
    "가양2동",
    "용전동",
    "성남동",
    "홍도동",
    "삼성동",
    "대청동",
    "산내동",
  ],
  중구: [
    "은행선화동",
    "목동",
    "중촌동",
    "대흥동",
    "문창동",
    "석교동",
    "대사동",
    "부사동",
    "용두동",
    "오류동",
    "태평1동",
    "태평2동",
    "유천1동",
    "유천2동",
    "문화1동",
    "문화2동",
    "산성동",
  ],
  서구: [
    "복수동",
    "도마1동",
    "도마2동",
    "정림동",
    "변동",
    "용문동",
    "탄방동",
    "둔산1동",
    "둔산2동",
    "둔산3동",
    "괴정동",
    "가장동",
    "내동",
    "갈마1동",
    "갈마2동",
    "월평1동",
    "월평2동",
    "월평3동",
    "만년동",
    "가수원동",
    "도안동",
    "관저1동",
    "관저2동",
    "기성동",
  ],
  유성구: [
    "진잠동",
    "학하동",
    "상대동",
    "원신흥동",
    "온천1동",
    "온천2동",
    "노은1동",
    "노은2동",
    "노은3동",
    "신성동",
    "전민동",
    "구즉동",
    "관평동",
  ],
  대덕구: [
    "오정동",
    "대화동",
    "회덕동",
    "비래동",
    "송촌동",
    "중리동",
    "법1동",
    "법2동",
    "신탄진동",
    "석봉동",
    "덕암동",
    "목상동",
  ],
};
for (const [gu, list] of Object.entries(DONGS))
  for (const d of list) DONG_TO_GU[d] = gu as District;

export function districtOf(title: string, org: string): District {
  const t = `${org} ${title}`;
  const m = t.match(/(대덕구|유성구|동구|중구|서구)/);
  if (m) return m[1] as District;
  for (const [dong, gu] of Object.entries(DONG_TO_GU))
    if (t.includes(dong)) return gu;
  return "대전 전역";
}

/** 대전에서만 읽는 출처(시청 통합 게시판·구청 게시판·대전 세무서 등) */
const DAEJEON_ONLY = new Set<SourceId>([
  "djcity",
  "junggu",
  "seogu",
  "daedeok",
  "donggu",
  "nts",
]);

/** 근무 시도와 시군구. place는 잡알리오 근무지 칸처럼 출처가 따로 준 근무지 글. */
export function placeOf(
  source: SourceId,
  org: string,
  title: string,
  place?: string,
): { sidos: SidoCode[]; district: District } {
  let sidos: SidoCode[];
  if (DAEJEON_ONLY.has(source)) sidos = ["daejeon"];
  else if (place) sidos = sidosOfPlace(place);
  else {
    const r = regionOf(org, title).sido;
    sidos = r ? [r] : [];
  }
  if (!sidos.length && place) {
    const r = regionOf(org, title).sido;
    if (r) sidos = [r];
  }
  if (sidos.length > 1) return { sidos, district: "여러 지역" };
  if (!sidos.length) return { sidos, district: "전국" };
  if (sidos[0] === "daejeon")
    return { sidos, district: districtOf(title, org) };
  const r = regionOf(org, title, place);
  return {
    sidos,
    district:
      r.sido === sidos[0] && r.sigungu
        ? r.sigungu
        : `${SIDO_BY_CODE[sidos[0]].short} 전역`,
  };
}

export function classify(raw: {
  source: SourceId;
  url: string;
  org: string;
  title: string;
  postedAt: string;
  applyStart?: string;
  applyEnd?: string;
  idKey: string;
  place?: string;
  /** 출처가 준 고용형태 글(잡알리오 "정규직"·"무기계약직"·"비정규직"·"청년인턴(체험형)") */
  empLabel?: string;
}): Job {
  const org = raw.org.replace(/^\[|\]$/g, "").trim();
  const bucket = bucketOf(raw.title, org);
  const employment = employmentOf(raw.title, bucket);
  const { sidos, district } = placeOf(raw.source, org, raw.title, raw.place);
  const orgShort =
    org
      .replace(
        /^(서울특별시|부산광역시|대구광역시|인천광역시|광주광역시|대전광역시|울산광역시|세종특별자치시|경기도|강원특별자치도|충청북도|충청남도|전북특별자치도|전라남도|경상북도|경상남도|제주특별자치도|전남광주통합특별시)\s*/,
        "",
      )
      .replace(/청$/, "") || org;
  return {
    id: `${raw.source}:${raw.idKey}`,
    source: raw.source,
    url: raw.url,
    org,
    title: raw.title,
    postedAt: raw.postedAt,
    applyStart: raw.applyStart,
    applyEnd: raw.applyEnd,
    bucket,
    kind: `${orgShort} · ${employment}`,
    employment,
    targets: targetsOf(raw.title, org),
    district,
    sidos,
    stage: stageOf(raw.title),
    fields: fieldsOf(raw.title),
    empType: empTypeOf({ title: raw.title, bucket, label: raw.empLabel }),
    headcount: headcountOf(raw.title),
    home: homeOfOrg(org),
  };
}

type Raw = Parameters<typeof classify>[0];

// ---------- 출처별 목록 읽기 ----------

const DJ_ORG: Record<string, string> = {
  "[대전시]": "대전광역시",
  "[동구]": "대전 동구청",
  "[중구]": "대전 중구청",
  "[서구]": "대전 서구청",
  "[유성구]": "대전 유성구청",
  "[대덕구]": "대전 대덕구청",
};
const EMINWON: Record<string, string> = {
  seogu: "http://eminwon.seogu.go.kr/",
  yuseonggu: "http://eminwon.yuseong.go.kr/",
  djjunggu: "http://eminwon.djjunggu.go.kr/",
  donggu: "http://eminwon.donggu.go.kr/",
  daedeokgu: "http://eminwon.daedeok.go.kr/",
};
export function eminwonUrl(orgCd: string, no: string): string | undefined {
  const base = EMINWON[orgCd];
  if (!base) return undefined;
  return `${base}emwp/gov/mogaha/ntis/web/ofr/action/OfrAction.do?subCheck=Y&jndinm=OfrNotAncmtEJB&context=NTIS&method=selectOfrNotAncmt&methodnm=selectOfrNotAncmtRegst&not_ancmt_mgt_no=${no}`;
}

/** 대전시 「타기관 채용정보」(NOTI_05): 번호 | 기관 | 분류 | 제목 | 등록일. 자치구 글은 새올(eminwon) 원문으로 연결. */
export function parseDjCity(html: string): Raw[] {
  const out: Raw[] = [];
  for (const tr of rows(html)) {
    const td = cells(tr);
    if (td.length < 5) continue;
    const num = text(td[0]);
    const org = text(td[1]);
    const title = text(td[3]);
    const postedAt = ymd(text(td[4]));
    if (!/^\d+$/.test(num) || !title || !postedAt) continue;
    const pop = td[3].match(/popupCenterNew\('([^']+)'\s*,\s*'([^']+)'\)/);
    const med =
      td[3].match(/fn_detail\(\s*'?(\d+)'?/) ?? td[3].match(/medSeq=(\d+)/);
    let url = SOURCE_NAMES.djcity.home;
    let idKey = num;
    if (pop) {
      url = eminwonUrl(pop[1], pop[2]) ?? url;
      idKey = `${pop[1]}-${pop[2]}`;
    } else if (med) {
      url = `https://www.daejeon.go.kr/drh/MediaView.do?notiType=NOTI_05&menuSeq=2563&medSeq=${med[1]}`;
      idKey = `med-${med[1]}`;
    } else {
      const href = td[3].match(/href="(https?:[^"]+)"/);
      if (href) url = unescapeHtml(href[1]);
    }
    out.push({
      source: "djcity",
      url,
      org: DJ_ORG[org] ?? org.replace(/^\[|\]$/g, ""),
      title,
      postedAt,
      idKey,
    });
  }
  return out;
}

/** 잡알리오 목록: 체크 | 번호 | 제목(recruitview.do?idx=) | 기관 | 근무지 | 고용형태 | 등록일 | 마감일 | 상태 */
export function parseAlio(html: string): Raw[] {
  const out: Raw[] = [];
  for (const tr of rows(html)) {
    const idx = tr.match(/recruitview\.do\?idx=(\d+)/);
    if (!idx) continue;
    const td = cells(tr).map(text);
    const ti = td.findIndex(
      (c, i) => i > 0 && c.length > 8 && !/^\d+$/.test(c),
    );
    if (ti < 0) continue;
    const title = td[ti];
    const org = td[ti + 1] ?? "";
    const place = td[ti + 2] ?? "";
    const empLabel = td[ti + 3] || undefined;
    const postedAt = ymd(td[ti + 4]);
    const applyEnd = ymd(td[ti + 5]);
    if (!postedAt) continue;
    out.push({
      source: "alio",
      url: `https://job.alio.go.kr/recruitview.do?idx=${idx[1]}`,
      org,
      title,
      postedAt,
      applyEnd,
      idKey: idx[1],
      place: place || "전국",
      empLabel,
    });
  }
  return out;
}

/** 나라일터 목록: 번호 | 제목(fn_apmView('020','401660')) | 기관 | 등록일 | 마감일 | 조회 */
export function parseGojobs(html: string): Raw[] {
  const out: Raw[] = [];
  for (const tr of rows(html)) {
    const v = tr.match(/fn_apmView\('(\d+)'\s*,\s*'(\d+)'\)/);
    if (!v) continue;
    const td = cells(tr).map(text);
    if (td.length < 5) continue;
    const title = td[1].replace(/^제목\s*/, "");
    const org = td[2];
    const postedAt = ymd(td[3]);
    const applyEnd = ymd(td[4]);
    if (!postedAt) continue;
    out.push({
      source: "gojobs",
      url: `https://www.gojobs.go.kr/apmView.do?empmnsn=${v[2]}`,
      org,
      title,
      postedAt,
      applyEnd,
      idKey: v[2],
    });
  }
  return out;
}

/** 정책브리핑 채용정보: 공고명 | 기관명 | 게시일 | 마감일. 근무지는 기관명·제목에서 고른다. */
export function parseKoreaKr(html: string): Raw[] {
  const out: Raw[] = [];
  for (const tr of rows(html)) {
    const id = tr.match(/recruitInfoView\.do\?dataId=(\d+)/);
    if (!id) continue;
    const td = cells(tr).map(text);
    if (td.length < 4) continue;
    const [title, org, posted, end] = td;
    const postedAt = ymd(posted);
    if (!postedAt) continue;
    out.push({
      source: "koreakr",
      url: `https://www.korea.kr/archive/recruitInfoView.do?dataId=${id[1]}`,
      org,
      title,
      postedAt,
      applyEnd: ymd(end),
      idKey: id[1],
    });
  }
  return out;
}

/** 중구·서구 새올 게시판: 번호 | 공고번호 | 제목 | 담당부서 | 등록일 | 게재기간(시작 ~ 끝) */
export function parseSaeolBoard(
  html: string,
  source: "junggu" | "seogu",
  base: string,
): Raw[] {
  const out: Raw[] = [];
  const gu = source === "junggu" ? "대전 중구청" : "대전 서구청";
  for (const tr of rows(html)) {
    const td = cells(tr);
    if (td.length < 6) continue;
    const num = text(td[0]);
    if (!/^\d+$/.test(num)) continue;
    const title = text(td[2]).replace(/\s*새글\s*$/, "");
    const dept = text(td[3]);
    const postedAt = ymd(text(td[4]));
    const period = text(td[5]).split("~");
    // 중구는 fn_search_detail('번호'), 서구는 data-key-no="번호". 둘 다 새올 공고 관리번호다.
    const det =
      td[2].match(/fn_search_detail\(\s*'?([\w-]+)'?/)?.[1] ??
      td[2].match(/data-key-no="([\w-]+)"/)?.[1];
    if (!postedAt) continue;
    const url = det
      ? new URL(`view.do?notAncmtMgtNo=${det}`, base).toString()
      : base;
    out.push({
      source,
      url,
      org: `${gu} ${dept}`.trim(),
      title,
      postedAt,
      applyStart: ymd(period[0]),
      applyEnd: ymd(period[1]),
      idKey: det ?? num,
    });
  }
  return out;
}

/** 대덕구 채용공고: … | 제목 | 작성자 | 채용마감일 | 첨부 | 작성일 | 조회수 */
export function parseDaedeok(html: string): Raw[] {
  const out: Raw[] = [];
  for (const tr of rows(html)) {
    const href = tr.match(
      /href="(\/dpt\/dpt04\/DPT040202_cmmBoardView\.do\?[^"]+)"/,
    );
    if (!href) continue;
    const seq = href[1].match(/ntatcSeq=(\d+)/)?.[1] ?? href[1];
    const a = tr.match(/<a[^>]*DPT040202_cmmBoardView[^>]*>([\s\S]*?)<\/a>/);
    // 링크 안의 모바일용 <p>(날짜 | 작성자 | 제목)를 빼고 남은 글자가 제목
    const title = a ? text(a[1].replace(/<p\b[\s\S]*?<\/p>/gi, "")) : "";
    const td = cells(tr).map(text);
    const category = td[1] ?? "";
    if (/합격자/.test(category)) continue;
    // 칸: 번호 | 구분 | 제목 | 작성자 | 채용마감일 | 첨부 | 작성일 | 조회수
    const applyEnd = ymd(td[4]);
    const postedAt = ymd(td[6]) ?? ymd(td[2]);
    if (!title || !postedAt) continue;
    out.push({
      source: "daedeok",
      url: `https://www.daedeok.go.kr${unescapeHtml(href[1])}`,
      org: "대전 대덕구청",
      title,
      postedAt,
      applyEnd,
      idKey: seq,
    });
  }
  return out;
}

/** 국세청 공고: 대전지방국세청·대전 세무서 글만. */
export function parseNts(html: string): Raw[] {
  const out: Raw[] = [];
  for (const tr of rows(html)) {
    const td = cells(tr).map(text);
    if (td.length < 5) continue;
    const title = td[1].replace(/^N\s+/, "");
    const dept = td[2];
    if (!/대전/.test(`${title} ${dept}`)) continue;
    const sn = tr.match(/nttSn=(\d+)|fn_?\w*\(\s*'?(\d{4,})'?/);
    const id = sn?.[1] ?? sn?.[2] ?? td[0];
    const postedAt = ymd(td[4]) ?? ymd(td.join(" "));
    if (!postedAt) continue;
    out.push({
      source: "nts",
      url: sn
        ? `https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2206&nttSn=${id}`
        : SOURCE_NAMES.nts.home,
      org: dept.includes("대전") ? dept : "국세청",
      title,
      postedAt,
      idKey: id,
    });
  }
  return out;
}

/** 시도 선거관리위원회 누리집(https://{site}.nec.go.kr/{site}/). 채용은 「알림 > 공지사항」(B0000265)에 올라온다.
 *  menuNo는 누리집마다 다르다(2026-12-17 각 누리집 메뉴에서 확인). 광주·전남은 통합 뒤 jg 하나로 바뀌었다. */
export const NEC_SITES: { site: string; sido: SidoCode; menuNo: string }[] = [
  { site: "su", sido: "seoul", menuNo: "200007" },
  { site: "bs", sido: "busan", menuNo: "300007" },
  { site: "dg", sido: "daegu", menuNo: "400007" },
  { site: "ic", sido: "incheon", menuNo: "500007" },
  { site: "jg", sido: "gwangju-jeonnam", menuNo: "2000641" },
  { site: "dj", sido: "daejeon", menuNo: "700007" },
  { site: "us", sido: "ulsan", menuNo: "800007" },
  { site: "sj", sido: "sejong", menuNo: "900007" },
  { site: "gg", sido: "gyeonggi", menuNo: "1000007" },
  { site: "gw", sido: "gangwon", menuNo: "1100007" },
  { site: "cb", sido: "chungbuk", menuNo: "1200007" },
  { site: "cn", sido: "chungnam", menuNo: "1300007" },
  { site: "jb", sido: "jeonbuk", menuNo: "1400007" },
  { site: "gb", sido: "gyeongbuk", menuNo: "1600007" },
  { site: "gn", sido: "gyeongnam", menuNo: "1700007" },
  { site: "jj", sido: "jeju", menuNo: "1800007" },
];
export function necListUrl(site: string, menuNo: string, page: number): string {
  return `https://${site}.nec.go.kr/${site}/bbs/B0000265/list.do?menuNo=${menuNo}&pageIndex=${page}`;
}

/** 선관위 공지사항 목록: <span class="title"><a href="…view.do?nttId=…"><em class="cateItem">[유성구]</em> 제목</a></span> … <span class="date">YYYY-MM-DD</span>
 *  [유성구]처럼 구·시·군 위원회 이름이 붙고, 시도 위원회 글은 [대전광역시]처럼 시도 이름이 붙는다. 근무 시도는 누리집으로 정한다. */
export function parseNec(html: string, site: string, sido: SidoCode): Raw[] {
  const out: Raw[] = [];
  const sidoName = SIDO_BY_CODE[sido].name;
  const re =
    /<span class="title">\s*<a href="([^"]*view\.do\?nttId=(\d+)[^"]*)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<span class="date">([^<]+)<\/span>/g;
  for (const m of html.matchAll(re)) {
    const inner = m[3];
    const cate = text(inner.match(/<em[^>]*>([\s\S]*?)<\/em>/)?.[1] ?? "")
      .replace(/^\[|\]$/g, "")
      .trim();
    // 제목 앞에 "[동구]"를 한 번 더 적은 글이 있다.
    const title = text(inner.replace(/<em[^>]*>[\s\S]*?<\/em>/, ""))
      .replace(/^(\[[^\]]+\]\s*)+/, "")
      .trim();
    const postedAt = ymd(m[4]);
    if (!title || !postedAt) continue;
    const local =
      cate && !SIDO.some((s) => s.name === cate || s.short === cate);
    const org = local
      ? `${sidoName} ${cate}선거관리위원회`
      : `${sidoName}선거관리위원회`;
    out.push({
      source: "nec",
      url: new URL(unescapeHtml(m[1]), `https://${site}.nec.go.kr/`).toString(),
      org,
      title,
      postedAt,
      idKey: `${site}-${m[2]}`,
      place: sidoName,
    });
  }
  return out;
}

// ---------- 합치기 ----------

const norm = (s: string) =>
  s
    .replace(/[\s()[\]「」『』〔〕·,.\-_]/g, "")
    .replace(/(재공고|추가모집|공고)$/g, "");

/** 같은 공고가 여러 출처에 있으면 하나로 합친다. 마감일이 있는 쪽, 그다음 원문(구청·기관)에 가까운 쪽을 남긴다. */
export function mergeJobs(list: Job[]): Job[] {
  const rank: Record<SourceId, number> = {
    daedeok: 0,
    junggu: 0,
    seogu: 0,
    donggu: 0,
    alio: 1,
    gojobs: 1,
    nts: 1,
    nec: 1,
    djcity: 2,
    koreakr: 3,
  };
  const byKey = new Map<string, Job>();
  for (const j of list) {
    // 전국으로 넓히면서 "기간제 근로자 채용" 같은 짧은 제목이 다른 기관끼리 겹친다. 긴 제목만 같은 시도 안에서 합친다.
    const t = norm(j.title);
    const key = t.length >= 10 ? `${j.sidos.join(",")}|${t}` : j.id;
    const prev = byKey.get(key);
    if (!prev) {
      byKey.set(key, j);
      continue;
    }
    const better =
      (j.applyEnd ? 0 : 1) * 10 + rank[j.source] <
      (prev.applyEnd ? 0 : 1) * 10 + rank[prev.source]
        ? j
        : prev;
    const other = better === j ? prev : j;
    const listPage = (u: string) =>
      /list\.do|MediaList|apmList|recruit\.do$/.test(u);
    byKey.set(key, {
      ...better,
      url:
        listPage(better.url) && !listPage(other.url) ? other.url : better.url,
      applyEnd: better.applyEnd ?? other.applyEnd,
      applyStart: better.applyStart ?? other.applyStart,
      district: / 전역$|^전국$/.test(better.district)
        ? other.district
        : better.district,
      headcount: better.headcount ?? other.headcount,
      series: better.series ?? other.series,
    });
  }
  return [...byKey.values()].sort((a, b) =>
    b.postedAt < a.postedAt ? -1 : b.postedAt > a.postedAt ? 1 : 0,
  );
}

// ---------- 화면에서 쓰는 계산 ----------

/** 마감까지 남은 날 (오늘 마감 = 0). 마감일이 없으면 undefined. */
export function daysLeft(
  job: Pick<Job, "applyEnd">,
  today: string,
): number | undefined {
  if (!job.applyEnd) return undefined;
  const a = Date.parse(`${today}T00:00:00Z`);
  const b = Date.parse(`${job.applyEnd}T00:00:00Z`);
  return Math.round((b - a) / 86400000);
}

/** 접수 중으로 볼지: 마감일이 오늘 이후이거나, 마감일을 모르면 등록 후 21일 안. */
export function isOpen(
  job: Pick<Job, "applyEnd" | "postedAt" | "stage">,
  today: string,
): boolean {
  if (job.stage === "결과") return false;
  const d = daysLeft(job, today);
  if (d !== undefined) return d >= 0;
  const age =
    (Date.parse(`${today}T00:00:00Z`) -
      Date.parse(`${job.postedAt}T00:00:00Z`)) /
    86400000;
  return age <= 21;
}

export interface Profile {
  age?: number;
  gu?: District;
  basicPension?: boolean;
}

/** "할 수 있는"을 자동으로 붙일지: 공고 제목·대상으로만 고르는 넉넉한 추정. 확정은 공고문. */
export function mightFit(job: Job, p: Profile): boolean | undefined {
  if (p.age === undefined && !p.gu) return undefined;
  if (p.age !== undefined) {
    if (
      job.targets.includes("어르신") &&
      !job.targets.includes("누구나") &&
      p.age < 60
    )
      return false;
    if (
      job.targets.includes("청년") &&
      job.targets.length === 1 &&
      (p.age < 15 || p.age > 39)
    )
      return false;
    if (/노인\s*일자리|시니어/.test(job.title) && p.age < 60) return false;
    if (/공익활동/.test(job.title) && (p.age < 65 || p.basicPension === false))
      return false;
    if (p.age < 18 && job.bucket !== "C") return false;
  }
  // 공공근로·노인일자리는 사는 시군구에서만 신청할 수 있다. 시군구를 모르는 공고(○○ 전역)는 남긴다.
  if (
    p.gu &&
    job.bucket === "C" &&
    !/ 전역$|^전국$|^여러 지역$/.test(job.district) &&
    job.district !== p.gu
  )
    return false;
  return true;
}

/** "하고 싶은 / 할 수 있는 / 관심 없는" 기기 안 기록 */
export interface Picks {
  want: string[]; // job id
  can: string[]; // job id (사람이 직접)
  cannot: string[]; // job id (자동 추정을 사람이 끔)
  hideKinds: string[]; // kind 이름
  hideIds: string[];
}
export const EMPTY_PICKS: Picks = {
  want: [],
  can: [],
  cannot: [],
  hideKinds: [],
  hideIds: [],
};

export function encodePicks(p: Picks): string {
  const json = JSON.stringify(p);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function decodePicks(s: string): Picks | undefined {
  try {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const v = JSON.parse(new TextDecoder().decode(bytes));
    if (!v || typeof v !== "object") return undefined;
    const arr = (x: unknown) =>
      Array.isArray(x)
        ? x.filter((y) => typeof y === "string").slice(0, 500)
        : [];
    return {
      want: arr(v.want),
      can: arr(v.can),
      cannot: arr(v.cannot),
      hideKinds: arr(v.hideKinds),
      hideIds: arr(v.hideIds),
    };
  } catch {
    return undefined;
  }
}

/** 공고 하나를 캘린더(.ics)로 */
export function jobIcs(job: Job, now: string): string {
  const day = (job.applyEnd ?? job.postedAt).replace(/-/g, "");
  const esc = (s: string) =>
    s.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//tools.oiyo.net//public-jobs//KO",
    "BEGIN:VEVENT",
    `UID:${job.id.replace(/[^\w-]/g, "-")}@tools.oiyo.net`,
    `DTSTAMP:${now.replace(/[-:]/g, "").replace(/\.\d+/, "")}`,
    `DTSTART;VALUE=DATE:${day}`,
    `SUMMARY:${esc(`[마감] ${job.org} · ${job.title}`)}`,
    `DESCRIPTION:${esc(`원문 공고: ${job.url}`)}`,
    `URL:${job.url}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

/** 인사혁신처 공공취업정보 API(apis.data.go.kr/1760000/PblJobService/getList) XML. 나라일터 공고와 같은 자료라 출처는 gojobs로 둔다.
 *  item: areacode(시군구 코드, 여러 개면 쉼표) | begindate | enddate | idx | insttname | regdate | title | type01(공고유형) | type02(기관구분) */
export function parseMpmApi(xml: string): Raw[] {
  const out: Raw[] = [];
  for (const item of xml.match(/<item>[\s\S]*?<\/item>/g) ?? []) {
    const tag = (k: string) =>
      unescapeHtml(
        item.match(new RegExp(`<${k}>([\\s\\S]*?)</${k}>`))?.[1] ?? "",
      ).trim();
    const idx = tag("idx");
    const title = tag("title");
    const org = tag("insttname");
    const d8 = (v: string) =>
      /^\d{8}$/.test(v)
        ? `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}`
        : undefined;
    const postedAt = d8(tag("regdate"));
    if (!idx || !title || !postedAt) continue;
    const sidos = sidosOfAreaCodes(tag("areacode"));
    out.push({
      source: "gojobs",
      url: `https://www.gojobs.go.kr/apmView.do?empmnsn=${idx}`,
      org,
      title,
      postedAt,
      applyStart: d8(tag("begindate")),
      applyEnd: d8(tag("enddate")),
      idKey: idx,
      // 시도 이름으로 바꿔 넘기면 placeOf가 근무지 칸처럼 읽는다. 코드가 없으면(00000) 기관 이름으로 고른다.
      place: sidos.length
        ? sidos.map((c) => SIDO_BY_CODE[c].short.replace("·", ",")).join(",")
        : undefined,
    });
  }
  return out;
}
