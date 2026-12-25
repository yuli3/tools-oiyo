// 법인세법상 감가상각 내용연수·상각률 (2026-12-25).
// 원문: 법인세법 시행규칙 [시행 2026. 7. 1.] 별표 4(상각률표), 별표 5(건축물 등, 개정 2024. 11. 11.),
// 별표 6(업종별자산, 개정 2024. 3. 22.), 법인세법 시행령 제28조(내용연수와 상각률). 국가법령정보센터 PDF에서 옮김.
export const KR_DEPRECIATION_AS_OF = '2026-12-25';

export interface LifeRange { base: number; min: number; max: number }

/** 별표 5 건축물 등. special = 비고 3(공장·창고·변전소 등, 진동·부식 노출) 적용 시 범위. */
export const KR_BUILDING_ROWS: { row: 1 | 2 | 3 | 4; label: string; life: LifeRange; special?: LifeRange }[] = [
  { row: 1, label: '차량 및 운반구(운수업·임대업용 제외), 공구, 기구, 금형 및 비품', life: { base: 5, min: 4, max: 6 } },
  { row: 2, label: '선박 및 항공기(어업·운수업·임대업용 제외)', life: { base: 12, min: 9, max: 15 } },
  { row: 3, label: '연와조·블록조·콘크리트조·토조·목조 등 기타 조의 건물(부속설비 포함)과 구축물', life: { base: 20, min: 15, max: 25 }, special: { base: 10, min: 8, max: 12 } },
  { row: 4, label: '철골·철근콘크리트조, 철근콘크리트조, 석조, 연와석조, 철골조의 건물(부속설비 포함)과 구축물', life: { base: 40, min: 30, max: 50 }, special: { base: 20, min: 15, max: 25 } },
];

/** 별표 6 업종별자산: 호별 기준내용연수와 한국표준산업분류 중분류(2자리) 코드. */
export const KR_INDUSTRY_GROUPS: { group: number; life: LifeRange; ksic: string[] }[] = [
  { group: 1, life: { base: 4, min: 3, max: 5 }, ksic: ['15', '85'] },
  { group: 2, life: { base: 5, min: 4, max: 6 }, ksic: ['01', '02', '05', '18', '21', '37', '38', '39', '42', '45', '46', '47', '49', '58', '59', '60', '62', '63', '64', '65', '66', '70', '71', '72', '73', '74', '75', '76', '84', '86', '87', '90', '91', '94', '96', '97', '98', '99'] },
  { group: 3, life: { base: 6, min: 5, max: 7 }, ksic: ['26', '61'] },
  { group: 4, life: { base: 8, min: 6, max: 10 }, ksic: ['14', '20', '34', '41', '52', '55', '56', '68', '95'] },
  { group: 5, life: { base: 10, min: 8, max: 12 }, ksic: ['03', '06', '07', '08', '10', '11', '13', '16', '17', '22', '23', '24', '25', '27', '28', '29', '31', '32', '33'] },
  { group: 6, life: { base: 12, min: 9, max: 15 }, ksic: ['12', '30', '50', '51'] },
  { group: 7, life: { base: 14, min: 11, max: 17 }, ksic: ['19'] },
  { group: 8, life: { base: 16, min: 12, max: 20 }, ksic: ['35'] },
  { group: 9, life: { base: 20, min: 15, max: 25 }, ksic: ['36'] },
];

/** 별표 6 단서: 세세분류가 다른 호를 따르는 중분류. 화면에 그대로 알려 준다. */
export const KR_INDUSTRY_EXCEPTIONS: Record<string, string> = {
  '15': '1511은 제4호(8년)',
  '01': '과수는 제9호(20년)',
  '38': '383 중 재생용 금속·비금속 가공원료 생산은 제5호(10년)',
  '49': '491·49211은 제9호(20년), 49401 택배·49402 늘찬배달은 제4호(8년)',
  '75': '752는 제4호(8년)',
  '76': '부동산 임대는 제외',
  '47': '자동차 판매는 제외',
  '26': '2660은 제4호(8년), 26293·26410 중 중앙통제실 송신용 침입·화재경보 시스템 제조는 제5호(10년)',
  '14': '143·1441은 제5호(10년)',
  '20': '의약품 제외, 2032는 제1호(4년), 20494 중 성냥은 제5호(10년)',
  '03': '03212 중 수생파충류·개구리 양식은 제2호(5년)',
  '07': '0729 중 토탄은 제2호(5년)',
  '08': '08000 중 탐사·채굴지원 일부는 제2호(5년)',
  '13': '134는 제4호(8년)',
  '23': '2312 중 평판디스플레이용·브라운관용 벌브유리는 제2호(5년)',
  '24': '24219 중 우라늄은 제4호(8년)',
  '12': '니코틴 전자담배 용액은 제4호(8년)',
  '50': '50112 외항화물은 제9호(20년)',
  '19': '1910 중 연탄 등은 제2호(5년)',
};

/** 별표 4 상각률(원문 단위 1/1000). 내용연수 → [정액법, 정률법]. */
const RATE_TABLE: Record<number, [number, number]> = {
  2: [500, 777], 3: [333, 632], 4: [250, 528], 5: [200, 451], 6: [166, 394], 7: [142, 349], 8: [125, 313], 9: [111, 284], 10: [100, 259],
  11: [90, 239], 12: [83, 221], 13: [76, 206], 14: [71, 193], 15: [66, 182], 16: [62, 171], 17: [58, 162], 18: [55, 154], 19: [52, 146], 20: [50, 140],
  21: [48, 133], 22: [46, 128], 23: [44, 123], 24: [42, 118], 25: [40, 113], 26: [39, 109], 27: [37, 106], 28: [36, 102], 29: [35, 99], 30: [34, 96],
  31: [33, 93], 32: [32, 90], 33: [31, 87], 34: [30, 85], 35: [29, 83], 36: [28, 80], 37: [27, 78], 38: [27, 76], 39: [26, 74], 40: [25, 73],
  41: [25, 71], 42: [24, 69], 43: [24, 68], 44: [23, 66], 45: [23, 65], 46: [22, 64], 47: [22, 62], 48: [21, 61], 49: [21, 60], 50: [20, 59],
  51: [20, 58], 52: [20, 56], 53: [19, 55], 54: [19, 54], 55: [19, 54], 56: [18, 53], 57: [18, 52], 58: [18, 51], 59: [17, 50], 60: [17, 49],
};

export function krDepreciationRate(years: number): { straightLine: number; decliningBalance: number } | null {
  const r = RATE_TABLE[years];
  return r ? { straightLine: r[0] / 1000, decliningBalance: r[1] / 1000 } : null;
}

export function krIndustryGroup(ksic: string) {
  const code = String(ksic ?? '').trim().padStart(2, '0').slice(0, 2);
  const g = KR_INDUSTRY_GROUPS.find((x) => x.ksic.includes(code));
  return g ? { ...g, code, exception: KR_INDUSTRY_EXCEPTIONS[code] ?? null } : null;
}

export interface KrDepreciationInput {
  /** building = 별표 5, industry = 별표 6 */
  basis: 'building' | 'industry';
  /** 별표 5 호(1~4) */
  row?: number;
  /** 별표 5 비고 3 대상(공장·창고·변전소 등, 진동·부식) */
  special?: boolean;
  /** 별표 6: 한국표준산업분류 중분류 2자리 */
  ksic?: string;
  /** 신고한 내용연수(범위 안). 없거나 신고하지 않았으면 기준내용연수 */
  reportedYears?: number;
  cost: number;
  method?: 'straight' | 'declining';
}

export function krDepreciation(i: KrDepreciationInput) {
  const cost = Math.max(0, Number(i.cost) || 0);
  const method = i.method === 'declining' ? 'declining' : 'straight';
  let range: LifeRange | null = null;
  let label = '';
  let note: string | null = null;
  if (i.basis === 'building') {
    const r = KR_BUILDING_ROWS.find((x) => x.row === Number(i.row));
    if (!r) return { error: 'row는 1~4(별표 5의 호)여야 해요.' };
    range = i.special && r.special ? r.special : r.life;
    label = `별표 5 제${r.row}호 ${r.label}${i.special && r.special ? ' · 비고 3 적용' : ''}`;
  } else {
    const g = krIndustryGroup(i.ksic ?? '');
    if (!g) return { error: '한국표준산업분류 중분류 2자리(예: 25, 62)를 넣어 주세요. 별표 6 표에 없는 코드예요.' };
    range = g.life;
    label = `별표 6 제${g.group}호 · 중분류 ${g.code}`;
    note = g.exception;
  }
  const rep = Number(i.reportedYears);
  const reported = Number.isFinite(rep) && rep >= range.min && rep <= range.max;
  const years = reported ? Math.round(rep) : range.base;
  const rate = krDepreciationRate(years)!;
  const r = method === 'declining' ? rate.decliningBalance : rate.straightLine;
  const schedule: { year: number; limit: number; bookValue: number }[] = [];
  let book = cost;
  for (let y = 1; y <= years; y++) {
    const limit = Math.min(book, Math.round(method === 'declining' ? book * r : cost * r));
    book -= limit;
    schedule.push({ year: y, limit, bookValue: book });
  }
  return {
    basis: label,
    range,
    years,
    usedReported: reported,
    reportedOutOfRange: Number.isFinite(rep) && rep > 0 && !reported,
    method,
    rate: r,
    firstYearLimit: schedule[0]?.limit ?? 0,
    schedule,
    exception: note,
    rules: [
      '내용연수범위 = 기준내용연수 ± 25%. 그 안에서 고른 연수를 신고해야 쓰고, 기한 안에 신고하지 않으면 기준내용연수와 그 상각률을 써요(시행령 제28조 ①2).',
      '신고 기한: 영업 개시일(신설법인) 또는 기준내용연수가 다른 자산을 새로 취득한 날·새 업종을 시작한 날이 속하는 사업연도의 법인세 신고기한까지 관할세무서장에게(제28조 ③).',
      '한 번 적용한 내용연수는 그 뒤 사업연도에도 계속 써요(제28조 ④). 신고는 연 단위로 해요(제28조 ⑤).',
      '상각범위액은 세법상 한도예요. 사업연도 중 취득분 월할, 1년 미만 사업연도, 정률법 잔존가액 처리는 이 계산에 넣지 않았어요.',
    ],
    asOf: KR_DEPRECIATION_AS_OF,
  };
}
