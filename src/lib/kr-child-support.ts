// 양육비 계산 (2026-12-17). 서울가정법원 「2021년 양육비 산정기준표」(2021-12-22 공표, 2022-03-01 시행).
// 표와 산정 순서는 찾기쉬운 생활법령정보(easylaw.go.kr) 「양육비 결정」 쪽 그림을 2026-12-17에 읽어 옮겼어요.
// 순서: 표준양육비(자녀 만 나이 × 부모 합산 세전 월소득) → 가산·감산 → 총액 × 비양육자 소득 비율 = 비양육자가 낼 양육비.
// 표준양육비는 자녀 2명인 4인 가구 기준 자녀 1명당 평균이에요. 법적 구속력은 없는 가이드라인이에요.
export const CHILD_SUPPORT_AS_OF = "2026-12-17";
export const CHILD_SUPPORT_SOURCE = "https://www.easylaw.go.kr/CSA/template/hwp/csm/1659/1-1-2-2/parsed/content.view.html";

/** 부모 합산 월소득 구간 아래 끝(만 원). 마지막은 1,200만 원 이상. */
export const INCOME_FLOORS = [0, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1200] as const;
export const AGE_BANDS = ["0~2세", "3~5세", "6~8세", "9~11세", "12~14세", "15~18세"] as const;
type Cell = { avg: number; min: number; max: number | null };
const c = (avg: number, min: number, max: number | null): Cell => ({ avg, min, max });

export const TABLE: Cell[][] = [
  [c(621000, 264000, 686000), c(752000, 687000, 848000), c(945000, 849000, 1021000), c(1098000, 1022000, 1171000), c(1245000, 1172000, 1323000), c(1401000, 1324000, 1491000), c(1582000, 1492000, 1685000), c(1789000, 1686000, 1893000), c(1997000, 1894000, 2046000), c(2095000, 2047000, 2151000), c(2207000, 2152000, null)],
  [c(631000, 268000, 695000), c(759000, 696000, 854000), c(949000, 855000, 1031000), c(1113000, 1032000, 1189000), c(1266000, 1190000, 1344000), c(1422000, 1345000, 1510000), c(1598000, 1511000, 1702000), c(1807000, 1703000, 1912000), c(2017000, 1913000, 2066000), c(2116000, 2067000, 2180000), c(2245000, 2181000, null)],
  [c(648000, 272000, 707000), c(767000, 708000, 863000), c(959000, 864000, 1049000), c(1140000, 1050000, 1216000), c(1292000, 1217000, 1385000), c(1479000, 1386000, 1546000), c(1614000, 1547000, 1732000), c(1850000, 1733000, 1957000), c(2065000, 1958000, 2101000), c(2137000, 2102000, 2224000), c(2312000, 2225000, null)],
  [c(667000, 281000, 724000), c(782000, 725000, 885000), c(988000, 886000, 1075000), c(1163000, 1076000, 1240000), c(1318000, 1241000, 1406000), c(1494000, 1407000, 1562000), c(1630000, 1563000, 1758000), c(1887000, 1759000, 2012000), c(2137000, 2013000, 2158000), c(2180000, 2159000, 2292000), c(2405000, 2293000, null)],
  [c(679000, 295000, 734000), c(790000, 735000, 894000), c(998000, 895000, 1139000), c(1280000, 1140000, 1351000), c(1423000, 1352000, 1510000), c(1598000, 1511000, 1654000), c(1711000, 1655000, 1847000), c(1984000, 1848000, 2071000), c(2159000, 2072000, 2191000), c(2223000, 2192000, 2349000), c(2476000, 2350000, null)],
  [c(703000, 319000, 830000), c(957000, 831000, 1092000), c(1227000, 1093000, 1314000), c(1402000, 1315000, 1503000), c(1604000, 1504000, 1699000), c(1794000, 1700000, 1879000), c(1964000, 1880000, 2063000), c(2163000, 2064000, 2204000), c(2246000, 2205000, 2393000), c(2540000, 2394000, 2711000), c(2883000, 2712000, null)],
];

export function ageBand(age: number): number {
  const a = Math.max(0, Math.floor(age));
  return a <= 2 ? 0 : a <= 5 ? 1 : a <= 8 ? 2 : a <= 11 ? 3 : a <= 14 ? 4 : 5;
}
/** 합산 월소득(원)이 들어가는 구간 번호. */
export function incomeBand(monthlyWon: number): number {
  const man = Math.max(0, monthlyWon) / 10_000;
  let i = 0;
  INCOME_FLOORS.forEach((f, j) => {
    if (man >= f) i = j;
  });
  return i;
}
export const incomeLabel = (i: number) => (i === INCOME_FLOORS.length - 1 ? "1,200만 원 이상" : `${INCOME_FLOORS[i].toLocaleString("ko-KR")}~${(INCOME_FLOORS[i + 1] - 1).toLocaleString("ko-KR")}만 원`);

export type SupportInput = { childAges: number[]; custodialIncome: number; otherIncome: number; adjustPct: number };
export function childSupport(input: SupportInput) {
  const combined = Math.max(0, input.custodialIncome) + Math.max(0, input.otherIncome);
  const ib = incomeBand(combined);
  const children = input.childAges.map((age) => ({ age, band: ageBand(age), ...TABLE[ageBand(age)][ib] }));
  const standard = children.reduce((s, ch) => s + ch.avg, 0);
  const total = Math.round(standard * (1 + input.adjustPct / 100));
  const share = combined > 0 ? Math.max(0, input.otherIncome) / combined : 0.5;
  const pay = Math.round((total * share) / 1_000) * 1_000;
  return { combined, incomeBand: ib, children, standard, total, share, pay, custodialPart: total - pay };
}
