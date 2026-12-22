// 거래처 점검 (2026-12-23, 세운 카드 「1~4번 바로 시작」 2번).
// 엑셀·CSV에서 사업자등록번호와 거래일을 찾고, 국세청 상태조회 결과와 맞춰 신고 전에 확인할 거래를 골라요.
// 브라우저 밖으로 나가는 것은 사업자등록번호뿐이에요. 상호·금액·날짜는 이 파일의 함수가 브라우저 안에서만 써요.
// 하지 않는 것: 매입세액 공제 여부 확정, 세액 계산. 국세청 응답과 날짜를 견줘 "확인할 거래"로만 표시해요.
// 근거: 부가가치세법 제5조③(폐업하면 과세기간은 폐업일까지), 제32조(세금계산서), 제36조(영수증을 발급하는 간이과세자), 제39조(공제하지 않는 매입세액).
import { normDate, splitLine } from "./bookkeeping-bridge-2026.ts";

export const PARTNER_AS_OF = "2026-12-23";
export const PARTNER_API = "https://nts.oiyo.net/v1/business/status";
export const PARTNER_CHUNK = 100;
export const PARTNER_MAX_NUMBERS = 2000;
export const PARTNER_CITES = [
  "부가가치세법 제5조③ 폐업하는 경우의 과세기간은 폐업일까지",
  "부가가치세법 제36조 간이과세자 등의 영수증 발급",
  "부가가치세법 제39조① 공제하지 않는 매입세액",
];

/** 국세청 상태조회 한 줄 (api-oiyo nts/src/bizno.mjs normalizeStatusRow와 같은 모양) */
export interface VendorStatus {
  businessNumber: string;
  registered: boolean;
  status?: string;
  statusCode?: string;
  taxType?: string;
  taxTypeCode?: string;
  closedDate?: string;
  taxTypeChangedDate?: string;
  invoiceApplyDate?: string;
  previousTaxType?: string;
}

export interface PartnerRow {
  /** 파일에서 몇 번째 줄인지(1부터) */
  line: number;
  raw: string;
  /** 하이픈 없는 10자리. 번호가 틀리면 null */
  digits: string | null;
  name: string;
  date: string | null;
  supply: number | null;
  vat: number | null;
}

export const formatBizNo = (d: string) => `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}`;

/** 사업자등록번호 검증번호(마지막 자리) 확인. 국세청에 있는 번호인지는 조회해야 알아요. */
export function validBizNo(digits: string): boolean {
  if (!/^\d{10}$/.test(digits)) return false;
  const n = [...digits].map(Number);
  const w = [1, 3, 7, 1, 3, 7, 1, 3, 5];
  const sum = w.reduce((s, x, i) => s + x * n[i], 0) + Math.floor((n[8] * 5) / 10);
  return (10 - (sum % 10)) % 10 === n[9];
}

const digitsOf = (cell: string) => {
  const t = cell.trim();
  return /^\d{3}[-\s]?\d{2}[-\s]?\d{5}$/.test(t) ? t.replace(/\D/g, "") : null;
};
const HEAD_NUMBER = /사업자\s?(등록)?\s?번호|^등록번호$/;
const HEAD_NAME = /상호|거래처|업체|회사명|법인명/;
const HEAD_DATES = [/작성\s?일/, /거래\s?일|공급\s?일/, /일자|날짜|date/i];
const HEAD_SUPPLY = [/공급\s?가액/, /합계|금액/];
const HEAD_VAT = /세액|부가세/;

const money = (cell: string | undefined) => {
  const t = (cell ?? "").replace(/[,\s원₩]/g, "");
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};
const firstMatch = (head: string[], res: RegExp[]) => {
  for (const re of res) {
    const i = head.findIndex((h) => re.test(h));
    if (i >= 0) return i;
  }
  return -1;
};

export interface PartnerColumn {
  index: number;
  label: string;
  distinct: number;
}

/**
 * 표에서 사업자등록번호 열을 찾아 거래 줄로 읽어요.
 * WHY 서로 다른 번호가 가장 많은 열: 홈택스 세금계산서 목록에는 공급자와 공급받는자 번호가 둘 다 있고, 내 번호는 모든 줄이 같아요.
 */
export function readPartners(text: string, column?: number) {
  const lines = text.split(/\r?\n/).map((t, i) => ({ cells: splitLine(t), line: i + 1, empty: !t.trim() })).filter((l) => !l.empty);
  const headAt = lines.slice(0, 15).findIndex((l) => l.cells.some((c) => HEAD_NUMBER.test(c)) && !l.cells.some((c) => digitsOf(c)));
  const head = headAt >= 0 ? lines[headAt].cells : [];
  const body = lines.slice(headAt + 1);
  const width = Math.max(0, ...lines.map((l) => l.cells.length));

  const columns: PartnerColumn[] = [];
  for (let i = 0; i < width; i++) {
    const found = body.map((l) => digitsOf(l.cells[i] ?? "")).filter((d): d is string => d !== null);
    const named = HEAD_NUMBER.test(head[i] ?? "");
    // 머리글이 없으면 검증번호가 맞는 칸이 절반을 넘는 열만 봐요(전화번호 10자리를 거르려고).
    if (!found.length || (!named && (head.length > 0 && columns.length > 0 || found.filter(validBizNo).length * 2 <= found.length))) continue;
    columns.push({ index: i, label: (head[i] ?? "").trim() || `${i + 1}번째 열`, distinct: new Set(found).size });
  }
  const picked = columns.find((c) => c.index === column) ?? [...columns].sort((a, b) => b.distinct - a.distinct)[0];
  if (!picked) return { rows: [] as PartnerRow[], columns, column: null, hasDate: false, skipped: body.length };

  const at = picked.index;
  const names = head.map((h, i) => ({ h, i })).filter(({ h }) => HEAD_NAME.test(h)).map(({ i }) => i);
  const nameAt = names.find((i) => i > at) ?? names[names.length - 1] ?? -1;
  let dateAt = firstMatch(head, HEAD_DATES);
  if (!head.length) dateAt = Array.from({ length: width }, (_, i) => i).find((i) => i !== at && body.every((l) => normDate(l.cells[i] ?? "") !== null)) ?? -1;
  const supplyAt = firstMatch(head, HEAD_SUPPLY);
  const vatAt = head.findIndex((h) => HEAD_VAT.test(h));

  const rows: PartnerRow[] = [];
  let skipped = 0;
  for (const { cells, line } of body) {
    const raw = (cells[at] ?? "").trim();
    // 합계 줄이나 번호가 빈 줄은 거래가 아니에요.
    if (!/\d/.test(raw)) { skipped++; continue; }
    const digits = digitsOf(raw);
    rows.push({
      line, raw,
      digits: digits && validBizNo(digits) ? digits : null,
      name: nameAt >= 0 ? (cells[nameAt] ?? "").trim() : "",
      date: dateAt >= 0 ? normDate(cells[dateAt] ?? "") : null,
      supply: supplyAt >= 0 ? money(cells[supplyAt]) : null,
      vat: vatAt >= 0 ? money(cells[vatAt]) : null,
    });
  }
  return { rows, columns, column: at, hasDate: rows.some((r) => r.date), skipped };
}

export const uniqueNumbers = (rows: PartnerRow[]) => [...new Set(rows.flatMap((r) => (r.digits ? [r.digits] : [])))];

export type Level = "check" | "note" | "ok" | "pending";
export interface Verdict {
  level: Level;
  /** 짧은 이름표 */
  tag: string;
  why: string;
}
const v = (level: Level, tag: string, why: string): Verdict => ({ level, tag, why });

/** 국세청 상태와 거래일을 견줘요. 공제가 되는지 안 되는지는 정하지 않아요. */
export function judge(row: PartnerRow, st: VendorStatus | undefined): Verdict {
  if (!row.digits) return v("check", "번호 오류", "사업자등록번호 자릿수나 검증번호가 맞지 않아요. 사업자등록증을 보고 번호를 다시 확인하세요.");
  if (!st) return v("pending", "조회 전", "아직 국세청 상태를 조회하지 않았어요.");
  if (!st.registered) return v("check", "미등록", "국세청에 없는 번호예요. 사업자등록증 사본을 다시 받아 확인하세요.");
  if (st.statusCode === "03") {
    if (st.closedDate && row.date) {
      return row.date > st.closedDate
        ? v("check", "폐업 뒤 거래", `${st.closedDate}에 폐업했는데 거래일이 ${row.date}예요. 이 세금계산서의 매입세액은 공제받지 못할 수 있어요.`)
        : v("note", "거래 뒤 폐업", `거래할 때는 영업 중이었고 ${st.closedDate}에 폐업했어요. 앞으로 거래하거나 수정세금계산서를 받을 때 주의하세요.`);
    }
    return v("check", "폐업", `폐업한 사업자예요(폐업일 ${st.closedDate ?? "확인 안 됨"}). 거래일이 폐업일보다 뒤인지 확인하세요.`);
  }
  if (st.statusCode === "02") return v("check", "휴업", "지금 휴업 중이에요. 거래일에 영업했는지, 세금계산서가 맞게 발급됐는지 물어보세요.");
  // 지금 과세유형이 거래일의 유형과 다를 수 있어요. 국세청은 마지막 전환일과 직전 유형만 알려 줘요.
  if (row.date && st.taxTypeChangedDate && st.taxTypeChangedDate > row.date) {
    return v("note", "거래 뒤 유형 전환", `${st.taxTypeChangedDate}에 과세유형이 ${st.previousTaxType ? `${st.previousTaxType}에서 ` : ""}${st.taxType ?? "지금 유형"}(으)로 바뀌었어요. 거래일에는 이전 유형이었어요.`);
  }
  const hasVat = (row.vat ?? 0) !== 0;
  if (st.taxTypeCode === "02") {
    return hasVat
      ? v("check", "간이과세자", "세금계산서를 발급하지 않는 간이과세자인데 세액이 적혀 있어요. 받은 증빙이 무엇인지 확인하세요.")
      : v("note", "간이과세자", "세금계산서를 발급하지 않는 간이과세자예요. 이곳에서 받은 영수증으로는 매입세액을 공제받지 못해요.");
  }
  if (st.taxTypeCode === "07" && row.date && st.invoiceApplyDate && st.invoiceApplyDate > row.date) {
    return v("check", "발급 적용일 전", `세금계산서를 발급할 수 있게 된 날이 ${st.invoiceApplyDate}인데 거래일이 그보다 앞서요.`);
  }
  if (st.taxTypeCode === "04") {
    return hasVat
      ? v("check", "면세사업자", "면세사업자인데 세액이 적혀 있어요. 세금계산서가 아니라 계산서를 받아야 하는 거래인지 확인하세요.")
      : v("ok", "면세사업자", "면세사업자예요. 세금계산서 대신 계산서를 받아요.");
  }
  if (st.taxTypeCode === "05" || st.taxTypeCode === "06") return v("note", "고유번호 단체", "사업자가 아닌 단체·기관 번호예요. 세금계산서를 발급하는 곳인지 확인하세요.");
  return v("ok", st.taxTypeCode === "07" ? "간이(발급 가능)" : "정상", st.taxTypeCode === "07" ? "세금계산서를 발급하는 간이과세자예요." : "영업 중인 사업자예요.");
}

export function checkPartners(rows: PartnerRow[], statuses: Map<string, VendorStatus>) {
  const lines = rows.map((row) => ({ row, status: row.digits ? statuses.get(row.digits) : undefined, verdict: judge(row, row.digits ? statuses.get(row.digits) : undefined) }));
  const of = (level: Level) => lines.filter((l) => l.verdict.level === level);
  const check = of("check");
  const tags = new Map<string, number>();
  for (const l of lines) if (l.verdict.level === "check" || l.verdict.level === "note") tags.set(l.verdict.tag, (tags.get(l.verdict.tag) ?? 0) + 1);
  return {
    lines, check, note: of("note"), ok: of("ok"), pending: of("pending"),
    vatToCheck: check.reduce((s, l) => s + Math.abs(l.row.vat ?? 0), 0),
    tags: [...tags].map(([tag, n]) => ({ tag, n })).sort((a, b) => b.n - a.n),
  };
}
export type PartnerLine = ReturnType<typeof checkPartners>["lines"][number];

/** 거래처에 보낼 확인 문자. 단정하지 않고 묻기만 해요. */
export function inquiryText({ row, verdict }: PartnerLine): string {
  const who = row.name ? `${row.name} 담당자님, 안녕하세요.` : "담당자님, 안녕하세요.";
  const deal = [row.date ? `${row.date} 거래` : "저희와의 거래", row.supply !== null ? `(공급가액 ${row.supply.toLocaleString("ko-KR")}원)` : ""].filter(Boolean).join(" ");
  const ask: Record<string, string> = {
    "번호 오류": "보내 주신 사업자등록번호가 확인되지 않습니다. 사업자등록증 사본을 다시 보내 주실 수 있을까요?",
    미등록: "보내 주신 사업자등록번호가 국세청에서 조회되지 않습니다. 사업자등록증 사본을 다시 보내 주실 수 있을까요?",
    휴업: "국세청 조회에서 휴업으로 나옵니다. 거래일에 영업 중이셨는지 확인 부탁드립니다.",
    간이과세자: "국세청 조회에서 세금계산서를 발급하지 않는 간이과세자로 나옵니다. 발급하신 증빙 종류를 확인 부탁드립니다.",
    "발급 적용일 전": "거래일이 세금계산서 발급 적용일보다 앞섭니다. 발급하신 증빙을 확인 부탁드립니다.",
    면세사업자: "국세청 조회에서 면세사업자로 나옵니다. 세금계산서와 계산서 중 어느 것이 맞는지 확인 부탁드립니다.",
  };
  const body = ask[verdict.tag] ?? "국세청 조회에서 폐업으로 나옵니다. 거래일과 폐업일, 사업을 이어받은 사업자가 있는지 확인 부탁드립니다.";
  return `${who}\n부가세 신고 자료를 정리하다가 ${deal} 관련해 여쭙니다.\n${body}\n감사합니다.`;
}

/** 엑셀이 수식으로 읽는 글자(=,+,-,@)로 시작하는 상호는 앞에 '를 붙여 글로 둬요. */
const csvCell = (x: string | number | null | undefined) => {
  const raw = x === null || x === undefined ? "" : String(x);
  const s = typeof x === "string" && /^[=+\-@\t]/.test(raw) ? `'${raw}` : raw;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const LEVEL_KO: Record<Level, string> = { check: "확인 필요", note: "참고", ok: "이상 없음", pending: "조회 전" };

export function partnersCsv(lines: PartnerLine[], checkedAt: string): string {
  const order: Level[] = ["check", "note", "pending", "ok"];
  const sorted = [...lines].sort((a, b) => order.indexOf(a.verdict.level) - order.indexOf(b.verdict.level) || a.row.line - b.row.line);
  return [
    ["판정", "이름표", "사업자등록번호", "상호", "거래일", "공급가액", "세액", "국세청 상태", "폐업일", "과세유형", "설명", "원본 줄", "조회 시각"],
    ...sorted.map(({ row, status, verdict }) => [
      LEVEL_KO[verdict.level], verdict.tag, row.digits ? formatBizNo(row.digits) : row.raw, row.name, row.date, row.supply, row.vat,
      status?.status ?? "", status?.closedDate ?? "", status?.taxType ?? "", verdict.why, row.line, checkedAt,
    ]),
  ].map((r) => r.map(csvCell).join(",")).join("\r\n");
}

/** 점검 기록(근거 영수증). 거래처 번호와 상호는 적지 않아 그대로 보고서에 붙일 수 있어요. */
export function partnerReceipt(r: ReturnType<typeof checkPartners>, checkedAt: string): string {
  return [
    "거래처 점검 기록",
    `조회 시각: ${checkedAt}`,
    `거래 ${r.lines.length}건: 확인 필요 ${r.check.length}건, 참고 ${r.note.length}건, 이상 없음 ${r.ok.length}건${r.pending.length ? `, 조회 못 함 ${r.pending.length}건` : ""}`,
    ...(r.tags.length ? [`내용: ${r.tags.map((t) => `${t.tag} ${t.n}건`).join(", ")}`] : []),
    "자료: 국세청 사업자등록 상태조회(공공데이터포털 15081808), OIYO가 조회",
    "방법: 거래일을 폐업일, 과세유형 전환일, 세금계산서 발급 적용일과 견줌",
    ...PARTNER_CITES.map((c) => `근거: ${c}`),
    "조회 시점의 상태이며, 공제 여부는 증빙과 사실관계로 따로 확인해야 함",
  ].join("\n");
}

/** 100개씩 나눠 조회해요. 중간에 실패하면 그때까지 받은 결과와 이유를 같이 돌려줘요. */
export async function fetchStatuses(numbers: string[], onProgress: (done: number) => void = () => {}, fetcher: typeof fetch = fetch) {
  const got = new Map<string, VendorStatus>();
  let checkedAt = "";
  for (let i = 0; i < numbers.length; i += PARTNER_CHUNK) {
    const chunk = numbers.slice(i, i + PARTNER_CHUNK);
    try {
      const res = await fetcher(PARTNER_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ business_numbers: chunk }) });
      if (res.status === 429) return { got, checkedAt, error: "조회가 몰려 잠시 멈췄어요. 1분 뒤에 이어서 조회해 주세요." };
      const json = (await res.json()) as { statusChecked?: boolean; checkedAt?: string; results?: VendorStatus[] };
      if (!res.ok || !json.statusChecked || !json.results) return { got, checkedAt, error: "국세청 상태조회가 응답하지 않아요. 잠시 뒤 다시 하거나 홈택스 「사업자 상태 조회」를 이용하세요." };
      for (const r of json.results) got.set(r.businessNumber.replace(/\D/g, ""), r);
      checkedAt = json.checkedAt ?? checkedAt;
    } catch {
      return { got, checkedAt, error: "인터넷 연결이나 조회 서버에 문제가 있어요. 잠시 뒤 이어서 조회해 주세요." };
    }
    onProgress(Math.min(i + PARTNER_CHUNK, numbers.length));
  }
  return { got, checkedAt, error: "" };
}

// 예시: 000으로 시작하는 번호는 실제로 쓰이지 않아요. 상태도 지어낸 값이라 국세청에 조회하지 않아요.
export const PARTNER_SAMPLE = `작성일자,공급자사업자등록번호,상호,공급가액,세액,공급받는자사업자등록번호
2026-10-05,000-00-00107,보리밭상회(예시),1200000,120000,000-00-00903
2026-11-20,000-00-00204,한빛포장(예시),850000,85000,000-00-00903
2026-10-31,000-00-00301,온누리물류(예시),430000,43000,000-00-00903
2026-12-02,000-00-00408,동네인쇄(예시),220000,22000,000-00-00903
2026-12-10,000-00-00505,바른식자재(예시),1760000,176000,000-00-00903
2026-12-15,000-00-00602,새길디자인(예시),990000,99000,000-00-00903`;
export const PARTNER_SAMPLE_STATUS: VendorStatus[] = [
  { businessNumber: "000-00-00107", registered: true, status: "계속사업자", statusCode: "01", taxType: "부가가치세 일반과세자", taxTypeCode: "01" },
  { businessNumber: "000-00-00204", registered: true, status: "폐업자", statusCode: "03", closedDate: "2026-10-31" },
  { businessNumber: "000-00-00301", registered: true, status: "폐업자", statusCode: "03", closedDate: "2026-12-05" },
  { businessNumber: "000-00-00408", registered: true, status: "계속사업자", statusCode: "01", taxType: "부가가치세 간이과세자", taxTypeCode: "02" },
  { businessNumber: "000-00-00505", registered: true, status: "계속사업자", statusCode: "01", taxType: "부가가치세 일반과세자", taxTypeCode: "01" },
  { businessNumber: "000-00-00602", registered: true, status: "휴업자", statusCode: "02", taxType: "부가가치세 일반과세자", taxTypeCode: "01" },
];
