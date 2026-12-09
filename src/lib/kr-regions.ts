// 시도·시군구 목록과 글에서 지역 고르기 (2026-12-09, 공공일자리 트래커 전국 확대용).
// - 2026-07-01 광주광역시·전라남도가 전남광주통합특별시로 합쳐졌다(잡알리오 근무지 목록도 같은 이름). 시군구 이름은 그대로라 옛 이름(광주·전남)도 같은 곳으로 읽는다.
// - 인천은 2026-07-01 중구·동구가 제물포구·영종구로, 서구가 서구·검단구로 바뀌었다. 옛 이름도 읽는다.
// - 같은 이름이 여러 시도에 있는 시군구(중구·동구·서구·남구·북구·강서구·고성군·광주시)는 시도가 같이 나올 때만 고른다.

export type SidoCode =
  | "seoul"
  | "busan"
  | "daegu"
  | "incheon"
  | "gwangju-jeonnam"
  | "daejeon"
  | "ulsan"
  | "sejong"
  | "gyeonggi"
  | "gangwon"
  | "chungbuk"
  | "chungnam"
  | "jeonbuk"
  | "gyeongbuk"
  | "gyeongnam"
  | "jeju";

export interface Sido {
  code: SidoCode;
  name: string; // 화면 이름
  short: string; // 짧은 이름
  aliases: RegExp; // 글에서 이 시도를 가리키는 말
  alio: string[]; // 잡알리오 근무지 코드
  sigungu: string[];
}

export const SIDO: Sido[] = [
  {
    code: "seoul",
    name: "서울특별시",
    short: "서울",
    aliases: /서울/,
    alio: ["R3010"],
    sigungu: [
      "종로구",
      "중구",
      "용산구",
      "성동구",
      "광진구",
      "동대문구",
      "중랑구",
      "성북구",
      "강북구",
      "도봉구",
      "노원구",
      "은평구",
      "서대문구",
      "마포구",
      "양천구",
      "강서구",
      "구로구",
      "금천구",
      "영등포구",
      "동작구",
      "관악구",
      "서초구",
      "강남구",
      "송파구",
      "강동구",
    ],
  },
  {
    code: "busan",
    name: "부산광역시",
    short: "부산",
    aliases: /부산/,
    alio: ["R3014"],
    sigungu: [
      "중구",
      "서구",
      "동구",
      "영도구",
      "부산진구",
      "동래구",
      "남구",
      "북구",
      "해운대구",
      "사하구",
      "금정구",
      "강서구",
      "연제구",
      "수영구",
      "사상구",
      "기장군",
    ],
  },
  {
    code: "daegu",
    name: "대구광역시",
    short: "대구",
    aliases: /대구/,
    alio: ["R3013"],
    sigungu: [
      "중구",
      "동구",
      "서구",
      "남구",
      "북구",
      "수성구",
      "달서구",
      "달성군",
      "군위군",
    ],
  },
  {
    code: "incheon",
    name: "인천광역시",
    short: "인천",
    aliases: /인천/,
    alio: ["R3011"],
    sigungu: [
      "제물포구",
      "영종구",
      "중구",
      "동구",
      "미추홀구",
      "연수구",
      "남동구",
      "부평구",
      "계양구",
      "서구",
      "검단구",
      "강화군",
      "옹진군",
    ],
  },
  {
    code: "gwangju-jeonnam",
    name: "전남광주통합특별시",
    short: "광주·전남",
    aliases:
      /(전남광주|광주광역|광주\s*(동구|서구|남구|북구|광산구)|광주(?!시)|전라남도|전남)/,
    alio: ["R3027", "R3015", "R3023"],
    sigungu: [
      "동구",
      "서구",
      "남구",
      "북구",
      "광산구",
      "목포시",
      "여수시",
      "순천시",
      "나주시",
      "광양시",
      "담양군",
      "곡성군",
      "구례군",
      "고흥군",
      "보성군",
      "화순군",
      "장흥군",
      "강진군",
      "해남군",
      "영암군",
      "무안군",
      "함평군",
      "영광군",
      "장성군",
      "완도군",
      "진도군",
      "신안군",
    ],
  },
  {
    code: "daejeon",
    name: "대전광역시",
    short: "대전",
    aliases: /(대전|대덕연구)/,
    alio: ["R3012"],
    sigungu: ["동구", "중구", "서구", "유성구", "대덕구"],
  },
  {
    code: "ulsan",
    name: "울산광역시",
    short: "울산",
    aliases: /울산/,
    alio: ["R3016"],
    sigungu: ["중구", "남구", "동구", "북구", "울주군"],
  },
  {
    code: "sejong",
    name: "세종특별자치시",
    short: "세종",
    aliases: /세종(특별|시|청사|\s)/,
    alio: ["R3026"],
    sigungu: [],
  },
  {
    code: "gyeonggi",
    name: "경기도",
    short: "경기",
    aliases: /경기(?!장|력|침체|회복|부양|도시락)/,
    alio: ["R3017"],
    sigungu: [
      "수원시",
      "성남시",
      "의정부시",
      "안양시",
      "부천시",
      "광명시",
      "평택시",
      "동두천시",
      "안산시",
      "고양시",
      "과천시",
      "구리시",
      "남양주시",
      "오산시",
      "시흥시",
      "군포시",
      "의왕시",
      "하남시",
      "용인시",
      "파주시",
      "이천시",
      "안성시",
      "김포시",
      "화성시",
      "광주시",
      "양주시",
      "포천시",
      "여주시",
      "연천군",
      "가평군",
      "양평군",
    ],
  },
  {
    code: "gangwon",
    name: "강원특별자치도",
    short: "강원",
    aliases: /강원/,
    alio: ["R3018"],
    sigungu: [
      "춘천시",
      "원주시",
      "강릉시",
      "동해시",
      "태백시",
      "속초시",
      "삼척시",
      "홍천군",
      "횡성군",
      "영월군",
      "평창군",
      "정선군",
      "철원군",
      "화천군",
      "양구군",
      "인제군",
      "고성군",
      "양양군",
    ],
  },
  {
    code: "chungbuk",
    name: "충청북도",
    short: "충북",
    aliases: /(충청북도|충북)/,
    alio: ["R3020"],
    sigungu: [
      "청주시",
      "충주시",
      "제천시",
      "보은군",
      "옥천군",
      "영동군",
      "증평군",
      "진천군",
      "괴산군",
      "음성군",
      "단양군",
    ],
  },
  {
    code: "chungnam",
    name: "충청남도",
    short: "충남",
    aliases: /(충청남도|충남)/,
    alio: ["R3019"],
    sigungu: [
      "천안시",
      "공주시",
      "보령시",
      "아산시",
      "서산시",
      "논산시",
      "계룡시",
      "당진시",
      "금산군",
      "부여군",
      "서천군",
      "청양군",
      "홍성군",
      "예산군",
      "태안군",
    ],
  },
  {
    code: "jeonbuk",
    name: "전북특별자치도",
    short: "전북",
    aliases: /(전라북도|전북)/,
    alio: ["R3024"],
    sigungu: [
      "전주시",
      "군산시",
      "익산시",
      "정읍시",
      "남원시",
      "김제시",
      "완주군",
      "진안군",
      "무주군",
      "장수군",
      "임실군",
      "순창군",
      "고창군",
      "부안군",
    ],
  },
  {
    code: "gyeongbuk",
    name: "경상북도",
    short: "경북",
    aliases: /(경상북도|경북)/,
    alio: ["R3021"],
    sigungu: [
      "포항시",
      "경주시",
      "김천시",
      "안동시",
      "구미시",
      "영주시",
      "영천시",
      "상주시",
      "문경시",
      "경산시",
      "의성군",
      "청송군",
      "영양군",
      "영덕군",
      "청도군",
      "고령군",
      "성주군",
      "칠곡군",
      "예천군",
      "봉화군",
      "울진군",
      "울릉군",
    ],
  },
  {
    code: "gyeongnam",
    name: "경상남도",
    short: "경남",
    aliases: /(경상남도|경남)/,
    alio: ["R3022"],
    sigungu: [
      "창원시",
      "진주시",
      "통영시",
      "사천시",
      "김해시",
      "밀양시",
      "거제시",
      "양산시",
      "의령군",
      "함안군",
      "창녕군",
      "고성군",
      "남해군",
      "하동군",
      "산청군",
      "함양군",
      "거창군",
      "합천군",
    ],
  },
  {
    code: "jeju",
    name: "제주특별자치도",
    short: "제주",
    aliases: /제주/,
    alio: ["R3025"],
    sigungu: ["제주시", "서귀포시"],
  },
];

export const SIDO_BY_CODE = Object.fromEntries(
  SIDO.map((s) => [s.code, s]),
) as Record<SidoCode, Sido>;

/** 시군구 이름 → 그 이름이 있는 시도들 */
const HOMES = new Map<string, SidoCode[]>();
for (const s of SIDO)
  for (const g of s.sigungu) HOMES.set(g, [...(HOMES.get(g) ?? []), s.code]);
/** "수원시" → "수원"처럼 시·군을 뗀 짧은 이름도 읽는다(두 글자 이상이고 다른 낱말과 겹치지 않는 것만). */
const SHORT = new Map<string, string>();
for (const g of HOMES.keys()) {
  const m = g.match(/^(.{2,})(시|군)$/);
  if (
    m &&
    HOMES.get(g)!.length === 1 &&
    !/^(광주|고성|중|동|서|남|북|영동|영천|영주|여주|양주|진주|청주|상주|공주|전주|원주|충주|경주|나주|김천|사천|포천|이천|과천|순천|홍천|제천|인제|광양|보성|성주|함양|화성|양산|안성|음성)$/.test(
      m[1],
    )
  )
    SHORT.set(m[1], g);
}
const NAMES = [...HOMES.keys(), ...SHORT.keys()].sort(
  (a, b) => b.length - a.length,
);
const NAME_RE = new RegExp(
  `(?<![가-힣])(${NAMES.join("|")})(?:청|시청|군청|구청)?`,
  "g",
);

/** 시도를 안 다음에만 읽는 구 짧은 이름(예: "서울성북경찰서"의 성북). 흔한 낱말과 겹치는 것(연수·수영·수성 등)은 뺀다. */
const GU_SHORT: Partial<Record<SidoCode, RegExp>> = {};
for (const s of SIDO) {
  const shorts = s.sigungu
    .filter(
      (g) =>
        /구$/.test(g) &&
        g.length >= 3 &&
        (HOMES.get(g)?.length ?? 0) <= 1 &&
        !/^(연수|수영|수성|남동|동래|중랑|영도|사상)구$/.test(g),
    )
    .map((g) => g.slice(0, -1));
  if (shorts.length)
    s.code &&
      (GU_SHORT[s.code] = new RegExp(
        `(?:(?<![가-힣])|(?<=${s.short.replace("·", "|")}))(${shorts.join("|")})(?=구|경찰서|세무서|소방서|우체국|보건소|교육지원청|고용센터|\\s|$)`,
      ));
}

export interface Region {
  sido?: SidoCode;
  sigungu?: string;
}

/** 시도 이름이 처음 나오는 곳 */
function firstSido(t: string): SidoCode | undefined {
  let best: { at: number; code: SidoCode } | undefined;
  for (const s of SIDO) {
    const m = s.aliases.exec(t);
    if (m && (!best || m.index < best.at)) best = { at: m.index, code: s.code };
  }
  // "광주시"는 경기도 광주시다(광주광역시는 "광주광역시"·"광주 ○구"로 쓴다).
  if (
    best?.code === "gwangju-jeonnam" &&
    /(?<![가-힣])광주시(?!\s*(동구|서구|남구|북구|광산구))/.test(t) &&
    !/광주광역|전남광주|전라남도|전남/.test(t)
  )
    return "gyeonggi";
  return best?.code;
}

/** 기관 이름·제목·근무지 글에서 시도와 시군구를 고른다. 못 고르면 빈 값. */
export function regionOf(...parts: (string | undefined)[]): Region {
  const t = parts.filter(Boolean).join(" ");
  let sido = firstSido(t);
  let sigungu: string | undefined;
  for (const m of t.matchAll(NAME_RE)) {
    const full = SHORT.get(m[1]) ?? m[1];
    const homes = HOMES.get(full) ?? [];
    if (sido) {
      if (homes.includes(sido)) {
        sigungu = full;
        break;
      }
      continue;
    }
    if (homes.length === 1) {
      sido = homes[0];
      sigungu = full;
      break;
    }
  }
  if (sido && !sigungu) {
    const m = GU_SHORT[sido]?.exec(t);
    if (m) sigungu = `${m[1]}구`;
  }
  return { sido, sigungu };
}

/** 잡알리오 근무지 칸(예: "대전", "서울,경기", "전국")에서 시도들 */
export function sidosOfPlace(place: string): SidoCode[] {
  const out = new Set<SidoCode>();
  for (const part of place.split(/[,·/\s]+/).filter(Boolean)) {
    const exact = SIDO.find(
      (s) => s.short === part || s.name === part || s.name.startsWith(part),
    )?.code;
    const code = exact ?? firstSido(part) ?? regionOf(part).sido;
    if (code) out.add(code);
  }
  return [...out];
}

/** 행정표준코드(시군구 5자리)의 앞 두 자리 → 시도. 인사혁신처 공공취업정보 API의 areacode에 쓴다.
 *  강원(42→51)·전북(45→52)은 특별자치도 출범 뒤 바뀐 코드도 함께 받는다. 전남광주는 옛 광주(29)·전남(46) 코드를 읽는다. */
const AREA_PREFIX: Record<string, SidoCode> = {
  "11": "seoul",
  "26": "busan",
  "27": "daegu",
  "28": "incheon",
  "29": "gwangju-jeonnam",
  "30": "daejeon",
  "31": "ulsan",
  "36": "sejong",
  "41": "gyeonggi",
  "42": "gangwon",
  "51": "gangwon",
  "43": "chungbuk",
  "44": "chungnam",
  "45": "jeonbuk",
  "52": "jeonbuk",
  "46": "gwangju-jeonnam",
  "47": "gyeongbuk",
  "48": "gyeongnam",
  "50": "jeju",
};
/** "11110,36110" → ["seoul","sejong"]. "00000"(전국·미지정)이나 모르는 코드는 뺀다. */
export function sidosOfAreaCodes(codes: string): SidoCode[] {
  const out = new Set<SidoCode>();
  for (const c of codes.split(/[,\s]+/)) {
    const s = AREA_PREFIX[c.slice(0, 2)];
    if (s) out.add(s);
  }
  return [...out];
}
