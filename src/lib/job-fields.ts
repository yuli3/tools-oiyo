// 공공일자리 직무 꼬리표 (2026-12-14). 세운: "사무(행정, 회계, ...), 의사, 간호사 등 세부 영역을 포함하거나 제외하거나 하는 필터링."
// 공고 제목(과 기관 이름)에 있는 낱말로 고른다. 한 공고에 여러 개가 붙을 수 있고, 아무것도 못 고르면 빈 배열("여러 직무·미분류").
// 추정이라 틀릴 수 있다는 점을 화면에 밝힌다.

export type FieldGroupId = "office" | "health" | "pro" | "tech" | "field";

export interface JobField {
  id: string;
  label: string;
  group: FieldGroupId;
  re: RegExp;
  /** 이 낱말이 있으면 붙이지 않는다(예: "간호조무사"는 간호사가 아님). */
  not?: RegExp;
}

export const FIELD_GROUPS: { id: FieldGroupId; label: string }[] = [
  { id: "office", label: "사무" },
  { id: "health", label: "보건의료" },
  { id: "pro", label: "전문·교육" },
  { id: "tech", label: "기술·시설" },
  { id: "field", label: "현장·돌봄" },
];

export const JOB_FIELDS: JobField[] = [
  // 사무
  {
    id: "admin",
    label: "행정·일반사무",
    group: "office",
    re: /행정|사무(?!소|국|처|관리)|사무보조|사무원|교무실무|행정실무|사무실무|교육실무|서무|업무보조|업무지원(?!직)|행정지원|자료정리|기록물|민원안내/,
    not: /행정복지센터|행정안전부|행정학|행정연구원|행정전문화|사무소|사무총장|사무처장/,
  },
  {
    id: "account",
    label: "회계·재무",
    group: "office",
    re: /회계|재무|세무|경리|예산|결산|계약(?:업무|담당|분야)|감사(?:분야|직|담당)|출납|급여/,
    not: /대학회계|회계연도|특별회계|교육비특별회계|기획예산처|예산정책처|예산실|세무서|국세청|실업급여|구직급여|예산군/,
  },
  {
    id: "hr",
    label: "인사·총무·홍보",
    group: "office",
    re: /인사|총무|노무(?!원|사)|홍보|기획(?!관|국|예산|재정)|마케팅|대외협력|국제교류|비서(?!실)|통번역|통역|번역/,
    not: /인사혁신처|인사위원회|인사발령|기획재정부|인사교류|전입/,
  },
  {
    id: "counsel",
    label: "민원·상담",
    group: "office",
    re: /상담(?!심리)|콜센터|민원|안내원|직업상담|취업지원|고객센터|고객상담/,
    not: /심리상담|전문상담교사|임상심리/,
  },
  // 보건의료
  {
    id: "doctor",
    label: "의사",
    group: "health",
    re: /의사|전공의|전문의(?!료)|전임의|레지던트|공중보건의|진료의|의무직|의무사무관|촉탁의|임상교수|한의사|치과의/,
    not: /수의사|의사결정|의사소통|의사상자/,
  },
  {
    id: "nurse",
    label: "간호사",
    group: "health",
    re: /간호사|간호직|간호(?=\s*(?:분야|[,)]))|보건교사|조산사/,
    not: /간호조무|간호학원/,
  },
  {
    id: "pharm",
    label: "약사",
    group: "health",
    re: /약사|약무직|약제/,
    not: /농약|약사법/,
  },
  {
    id: "medtech",
    label: "의료기사",
    group: "health",
    re: /방사선사|임상병리|물리치료|작업치료|치과위생|의무기록|보건의료정보|의료기사|응급구조|치료사|의료기술|보건직|영양사|위생사|검사요원/,
  },
  {
    id: "aide",
    label: "간호조무·요양",
    group: "health",
    re: /간호조무|간호보조|요양보호|간병|병동보조|병동지원|의료직\s*\d급|환자이송|의료지원/,
  },
  // 전문·교육
  {
    id: "it",
    label: "전산·IT",
    group: "pro",
    re: /전산|정보화|정보보안|정보보호|IT\b|ICT|개발자|프로그래머|소프트웨어|SW\b|데이터|빅데이터|AI\b|인공지능|시스템\s?(?:운영|관리|개발)|네트워크|홈페이지|웹(?:개발|디자인)|정보통신|사이버/,
    not: /데이터처|개인정보/,
  },
  {
    id: "research",
    label: "연구",
    group: "pro",
    re: /연구(?:직|원|사|교수|인력|분야)|박사후|포닥|Post-?Doc|학예|연구단|위촉연구|연구보조/i,
    not: /연구원\s*(?:\d{4}|제\d|직원|채용|공개|신입|하반기|상반기)/,
  },
  {
    id: "teach",
    label: "교육·강사",
    group: "pro",
    re: /교사|교원|강사|교수|교육공무직|돌봄전담|방과후|늘봄|특수교육|유치원|보육교사|교육실무|사서|조교|튜터|지도사|지도원|코치|지도자/,
    not: /연구교수|임상교수|교육청\s*$|교수학습/,
  },
  {
    id: "welfare",
    label: "사회복지·심리",
    group: "pro",
    re: /사회복지|복지사|사례관리|심리상담|임상심리|정신건강|통합사례|아동보호|청소년(?:지도|상담)|자활|생활지원사|생활지도/,
  },
  {
    id: "law",
    label: "법무·전문자격",
    group: "pro",
    re: /변호사|법무|노무사|회계사|세무사|감정평가|변리사|법률|소송|송무|수의사|수의직/,
    not: /법무부(?!.*(?:변호사|법무관))/,
  },
  {
    id: "culture",
    label: "문화·디자인·방송",
    group: "pro",
    re: /디자인|영상|촬영|방송|편집|아나운서|기자|큐레이터|전시|공연|무대|음향|조명|지휘자|단원|연주|해설사|도슨트|체육|운동|트레이너|스포츠|건강운동/,
    not: /전시(?:관|장)\s*(?:청소|안내|관리)|영상의학|방송통신|방송미디어통신|문화체육관광부/,
  },
  // 기술·시설
  {
    id: "elec",
    label: "전기·기계·통신",
    group: "tech",
    re: /(?<!안)전기|기계(?!약)|통신(?!위원회)|전자(?!문서)|설비|공업|화공|원자력|발전|정비|보일러|소방|안전관리|가스|승강기|항공|조종|정비사/,
    not: /소방본부|소방서|소방학교|소방청|승강기안전공단|방송통신|방송미디어통신|전자고등학교|전자고|서부발전|남부발전|동서발전|중부발전|남동발전|수력원자력|전기안전공사|원자력(?:의학원|안전재단|환경공단|연료)|발전(?:소|재단|연구원)|한국전력|소방산업/,
  },
  {
    id: "build",
    label: "건축·토목·환경",
    group: "tech",
    re: /건축|토목|시설직|시설\d급|도시계획|조경|측량|지적|환경직|수질|상하수도|수도|녹지|산림|임업|농업|수산|축산|농촌지도|환경(?:연구|기술)/,
    not: /환경미화|환경공단|환경부|산림청|산림조합|산림환경연구소|산림재난|농업기술(?:원|센터)|해양수산부|농수산대학교?|수산대학|농림축산식품부|수도권|수도병원/,
  },
  {
    id: "facility",
    label: "시설관리",
    group: "tech",
    re: /시설관리|시설물|청사\s?관리|청사관리|시설\s?유지|유지보수|유지관리|영선|시설원|관리원|시설\s?운영|체육시설|테니스장|수영장|공원관리|주차/,
  },
  // 현장·돌봄
  {
    id: "drive",
    label: "운전",
    group: "field",
    re: /운전|운행|기사(?!\s*시험)|버스|차량|배송|운송|집배|우편물|우정실무/,
    not: /기사(?:자격|\s*이상)|산업기사|의료기사|전기기사|차량(?:등록|관리과)/,
  },
  {
    id: "clean",
    label: "경비·청소·환경미화",
    group: "field",
    re: /환경미화|미화|청소|환경관리(?:직|사|원)|환경실무|경비|방호|당직(?:원|전담|근무|요원)|숙직|청원경찰|보안요원|보안검색|순찰|수위|화장실|가로환경|재활용|수거|지킴이|감시원|단속|산불/,
    not: /청소년|경비함|해양경비/,
  },
  {
    id: "cook",
    label: "조리·급식",
    group: "field",
    re: /조리|급식|취사|영양|주방|식당|배식/,
  },
  {
    id: "care",
    label: "돌봄·보육",
    group: "field",
    re: /돌봄|보육|아이돌보미|육아|활동지원|장애인활동|노인일자리|노인맞춤|생활지원|도우미/,
  },
  {
    id: "labor",
    label: "공공근로·단순노무",
    group: "field",
    re: /공공근로|지역공동체|희망일자리|단순노무|근로사업|일자리사업|환경정비|제초|예초|풀베기|방역|제설|해안관리|하천/,
  },
];

export const FIELD_BY_ID = Object.fromEntries(
  JOB_FIELDS.map((f) => [f.id, f]),
) as Record<string, JobField>;

/** 제목에서 고른 직무 꼬리표 id들. 못 고르면 빈 배열. */
export function fieldsOf(title: string): string[] {
  // 기관 이름이 제목 앞에 붙어 오는 일이 많아 대괄호 머리말은 떼고 본다.
  const t = title.replace(/^\s*\[[^\]]{1,30}\]\s*/, "");
  const out: string[] = [];
  for (const f of JOB_FIELDS) {
    if (!f.re.test(t)) continue;
    if (f.not) {
      // 빼는 낱말을 지운 뒤에도 남아 있으면 붙인다.
      const rest = t.replace(new RegExp(f.not.source, `${f.not.flags}g`), " ");
      if (!f.re.test(rest)) continue;
    }
    out.push(f.id);
  }
  return out;
}

export type FieldMode = "in" | "out";
/** 꼬리표·묶음 id → 보기("in")·빼기("out"). "none"은 미분류 공고. */
export type FieldFilter = Record<string, FieldMode>;

const idsOfKey = (key: string): string[] =>
  FIELD_BY_ID[key]
    ? [key]
    : JOB_FIELDS.filter((f) => f.group === key).map((f) => f.id);

/** 필터에 맞는 공고인가. 빼기가 먼저고, 보기가 하나라도 있으면 그중 하나에 들어야 한다. */
export function matchesFields(
  fields: string[] | undefined,
  filter: FieldFilter,
): boolean {
  const mine = fields ?? [];
  const ins = new Set<string>();
  const outs = new Set<string>();
  let noneIn = false;
  let noneOut = false;
  for (const [key, mode] of Object.entries(filter)) {
    if (key === "none") {
      if (mode === "in") noneIn = true;
      else noneOut = true;
      continue;
    }
    for (const id of idsOfKey(key)) (mode === "in" ? ins : outs).add(id);
  }
  // 세부를 따로 고른 것은 묶음보다 우선한다(묶음 보기 + 세부 빼기, 묶음 빼기 + 세부 보기).
  for (const [key, mode] of Object.entries(filter))
    if (FIELD_BY_ID[key]) {
      (mode === "in" ? outs : ins).delete(key);
    }
  if (mine.length === 0) {
    if (noneOut) return false;
    return ins.size === 0 || noneIn;
  }
  // 붙은 꼬리표가 모두 빼기에 들면 숨긴다(하나라도 남으면 보여 준다).
  if (outs.size > 0 && mine.every((id) => outs.has(id))) return false;
  if (ins.size === 0 && !noneIn) return true;
  return mine.some((id) => ins.has(id));
}

/** 누를 때마다 없음 → 보기 → 빼기 → 없음. */
export function cycleField(filter: FieldFilter, key: string): FieldFilter {
  const next = { ...filter };
  if (!next[key]) next[key] = "in";
  else if (next[key] === "in") next[key] = "out";
  else delete next[key];
  return next;
}

/** 저장한 값·주소에서 온 값을 아는 꼬리표만 남겨 읽는다. */
export function parseFieldFilter(v: unknown): FieldFilter {
  const out: FieldFilter = {};
  if (!v || typeof v !== "object") return out;
  for (const [key, mode] of Object.entries(v as Record<string, unknown>)) {
    const known =
      key === "none" ||
      !!FIELD_BY_ID[key] ||
      FIELD_GROUPS.some((g) => g.id === key);
    if (known && (mode === "in" || mode === "out")) out[key] = mode;
  }
  return out;
}
