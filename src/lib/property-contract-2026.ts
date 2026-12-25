// 부동산 계약서 작성 도우미 (2026-12-25, CHOSEUN "문서 대신 작성해주는 도구 … 매매계약서 … 프린트하기, 보내기").
// 정해 둔 양식의 빈칸을 이용자가 넣은 값으로 그대로 채워요. 넣은 말을 고쳐 쓰거나 사안을 판단하지 않아요
// (대법원 2026-02-12 2025두35483 심리불속행 확정: 양식 빈칸을 이용자가 채우는 자동작성은 변호사법 위반 아님).
// 임대차 본문은 법무부 주택임대차 표준계약서(2023-10-06 개정)·상가건물 임대차 표준계약서(2026-05-12 개정)를
// 따랐어요(공공누리 1유형, 출처 표시). 매매는 정부 표준 양식이 없어 민법 조문으로 짠 일반 양식이에요.
import { dueDate } from "./kr-expert-guide-2026.ts";

export const PROPERTY_CONTRACT_AS_OF = "2026-12-25";

export type ContractKind = "sale" | "house-lease" | "shop-lease";
export type PropertyType = "apartment" | "house" | "officetel" | "shop" | "land";
export type LeaseMode = "jeonse" | "deposit-monthly" | "monthly";
export type ShopRegion = "seoul" | "overcrowded" | "metro" | "other";

export type Person = { name?: string; idNo?: string; address?: string; phone?: string };
export type Party = Person & { agent?: Person };
export type Broker = { office?: string; address?: string; rep?: string; regNo?: string; phone?: string; feeRate?: number; fee?: number; vatIncluded?: boolean; explainDate?: string };

export type ContractInput = {
  kind: ContractKind;
  propertyType?: PropertyType;
  leaseMode?: LeaseMode;
  contractDate?: string;
  property: {
    address?: string; landCategory?: string; landArea?: number; landShare?: string;
    structure?: string; use?: string; buildingArea?: number; part?: string; partArea?: number;
  };
  money: {
    total?: number; // 매매대금 또는 보증금(원)
    down?: number; middle?: number; middleDate?: string; balanceDate?: string;
    monthlyRent?: number; rentDay?: number; account?: string;
    vat?: "none" | "excluded" | "included"; // 상가 건물분·차임 부가세
    mgmtFee?: number; mgmtNote?: string;
  };
  sale?: { handoverDate?: string; penaltyIsDown?: boolean };
  lease?: {
    handoverDate?: string; endDate?: string;
    contractType?: "new" | "renew-agreed" | "renew-right";
    prev?: { start?: string; end?: string; deposit?: number; rent?: number };
    repair?: { need?: boolean; what?: string; by?: string };
    landlordRepair?: string; tenantRepair?: string;
    unpaidTax?: "none" | "some"; priorFixedDate?: "none" | "some";
    business?: string; region?: ShopRegion;
    rebuild?: { plan?: boolean; when?: string; months?: number };
    detailAddressConsent?: boolean;
  };
  seller: Party; buyer: Party; // 매매: 매도인·매수인, 임대차: 임대인·임차인
  broker?: Broker;
  clauses?: string[]; clauseValues?: Record<string, string>; customClauses?: string[];
};

export type DocRow = [string, string];
export type DocSection = { heading?: string; note?: string; rows?: DocRow[]; paras?: string[]; list?: string[]; signers?: { role: string; person: Party; corp?: boolean }[]; brokerBlock?: Broker };
export type Missing = { step: "what" | "property" | "money" | "people" | "clauses"; field: string; hint: string };
export type Deadline = { label: string; date: string; basis: string; note?: string; link?: string };
export type CheckItem = { text: string; link?: string; linkLabel?: string };

export const KIND_LABEL: Record<ContractKind, string> = { sale: "매매", "house-lease": "주택 전세·월세", "shop-lease": "상가·사무실 임대차" };
export const TYPE_LABEL: Record<PropertyType, string> = { apartment: "아파트", house: "단독·다가구·빌라", officetel: "오피스텔", shop: "상가·사무실", land: "토지" };
export const MODE_LABEL: Record<LeaseMode, string> = { jeonse: "전세", "deposit-monthly": "보증금 있는 월세", monthly: "월세" };
export const REGION_LIMIT: Record<ShopRegion, { label: string; limit: number }> = {
  seoul: { label: "서울특별시", limit: 900_000_000 },
  overcrowded: { label: "수도권 과밀억제권역(서울 제외)·부산광역시", limit: 690_000_000 },
  metro: { label: "광역시(과밀억제권역·군 제외)·세종·파주·화성·안산·용인·김포·경기 광주", limit: 540_000_000 },
  other: { label: "그 밖의 지역", limit: 370_000_000 },
};

export function roles(kind: ContractKind): [string, string] {
  return kind === "sale" ? ["매도인", "매수인"] : ["임대인", "임차인"];
}

// ── 숫자·날짜 표기 ──
const DIGIT = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
const SMALL = ["", "십", "백", "천"];
const BIG = ["", "만", "억", "조"];
/** 1억2천3백만 → "일억이천삼백만". 계약서 금액은 한글로 적어 고쳐 쓰기를 막아요. */
export function koreanAmount(n: number): string {
  const v = Math.floor(Math.abs(n));
  if (!v) return "영";
  let out = "";
  const s = String(v);
  const groups: string[] = [];
  for (let i = s.length; i > 0; i -= 4) groups.unshift(s.slice(Math.max(0, i - 4), i));
  groups.forEach((g, gi) => {
    const big = BIG[groups.length - 1 - gi];
    let part = "";
    const d = g.padStart(4, "0");
    for (let k = 0; k < 4; k++) {
      const x = Number(d[k]);
      if (x) part += DIGIT[x] + SMALL[3 - k];
    }
    if (part) out += part + big;
  });
  return out;
}
const comma = (n: number) => Math.round(n).toLocaleString("ko-KR");
export function moneyText(n?: number): string {
  return n && n > 0 ? `금 ${koreanAmount(n)}원정 (₩${comma(n)})` : "금 ________원정 (₩________)";
}
const BLANK_DATE = "____년 __월 __일";
export function dateText(s?: string): string {
  return isDate(s) ? `${s!.slice(0, 4)}년 ${Number(s!.slice(5, 7))}월 ${Number(s!.slice(8, 10))}일` : BLANK_DATE;
}
export function isDate(s?: string): boolean {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}
const blank = (s?: string, w = "________") => (s && s.trim() ? s.trim() : w);
const area = (n?: number) => (n && n > 0 ? `${n.toLocaleString("ko-KR", { maximumFractionDigits: 2 })}㎡` : "______㎡");
const pyeong = (n?: number) => (n && n > 0 ? ` (약 ${(n / 3.305785).toFixed(1)}평)` : "");

// ── 특약 목록: 고르면 문장을 그대로 넣어요. {값}은 이용자가 채워요. ──
export type ClauseDef = {
  id: string; kinds: ContractKind[]; types?: PropertyType[]; title: string; text: string;
  vars?: { key: string; label: string; kind?: "money" | "date" | "text" | "number" }[];
  why: string; recommended?: boolean; needsAgreement?: boolean;
};

export const CLAUSES: ClauseDef[] = [
  // 매매
  { id: "s-mortgage", kinds: ["sale"], title: "잔금 때 근저당 말소", recommended: true,
    text: "매도인은 잔금 지급일까지 위 부동산에 설정된 근저당권 등 제한물권(채권최고액 {amount})을 모두 말소하여야 한다. 잔금으로 말소하는 경우 매수인은 잔금 중 해당 금액을 채권자에게 직접 상환할 수 있다.",
    vars: [{ key: "amount", label: "채권최고액(등기부 을구)", kind: "money" }], why: "등기부 을구에 근저당이 있으면 잔금과 동시에 지워져야 매수인이 빚을 떠안지 않아요." },
  { id: "s-tenant", kinds: ["sale"], title: "세입자 그대로 넘겨받기",
    text: "매수인은 현 임차인의 임대차(보증금 {deposit}, 월 차임 {rent}, 기간 {until}까지)를 승계하며, 승계한 보증금은 매매대금에서 공제한다.",
    vars: [{ key: "deposit", label: "현 임차인 보증금", kind: "money" }, { key: "rent", label: "월 차임", kind: "money" }, { key: "until", label: "임대차 끝나는 날", kind: "date" }], why: "세입자가 있으면 보증금을 돌려줄 의무가 새 주인에게 넘어가요(주택임대차보호법 제3조 제4항)." },
  { id: "s-vacate", kinds: ["sale"], types: ["apartment", "house", "officetel"], title: "잔금일까지 이사·전출",
    text: "매도인(현 거주자 포함)은 잔금일까지 위 부동산을 비워 매수인에게 인도하고, 전입된 세대를 모두 전출시킨다.",
    why: "매수인이 들어가 살 계획이면 전입세대가 남아 있지 않아야 대출·전입이 막히지 않아요." },
  { id: "s-defect", kinds: ["sale"], types: ["apartment", "house", "officetel", "shop"], title: "숨은 하자(누수 등) 수리",
    text: "위 부동산은 계약 당시의 현 상태로 매매한다. 다만 잔금일부터 {months}개월 안에 발견된 누수·균열 등 계약 당시 매수인이 알 수 없었던 중대한 하자는 매도인이 수리하거나 수리비를 부담한다.",
    vars: [{ key: "months", label: "책임 기간(개월)", kind: "number" }], why: "민법 제580조·제582조는 숨은 하자를 안 날부터 6개월 안에 청구하게 해요. 기간을 정해 두면 다툼이 줄어요.", needsAgreement: true },
  { id: "s-settle", kinds: ["sale"], types: ["apartment", "house", "officetel", "shop"], title: "관리비·공과금 잔금일 정산", recommended: true,
    text: "관리비·전기·수도·가스 요금 등 공과금은 잔금일을 기준으로 그 전은 매도인이, 그 후는 매수인이 부담하여 정산한다.",
    why: "잔금일을 기준으로 나누면 누가 얼마를 낼지 바로 정리돼요." },
  { id: "s-loan", kinds: ["sale"], title: "대출이 안 나오면 해제",
    text: "매수인의 주택담보대출이 매수인의 귀책사유 없이 {date}까지 승인되지 않으면 매수인은 이 계약을 해제할 수 있고, 매도인은 받은 계약금을 즉시 돌려준다.",
    vars: [{ key: "date", label: "대출 승인 기한", kind: "date" }], why: "규제 변경 등으로 대출이 막혀도 계약금을 잃지 않게 하는 약속이에요. 상대가 동의해야 넣을 수 있어요.", needsAgreement: true },
  { id: "s-permit", kinds: ["sale"], title: "토지거래허가 조건",
    text: "이 계약은 부동산 거래신고 등에 관한 법률 제11조에 따른 토지거래허가를 받는 것을 조건으로 하며, 허가를 받지 못한 경우 계약은 효력을 잃고 매도인은 받은 금전을 즉시 돌려준다.",
    why: "토지거래허가구역이면 허가 전 계약은 효력이 없어요(부동산거래신고법 제11조 제6항)." },
  { id: "s-vat-separate", kinds: ["sale"], types: ["shop"], title: "건물분 부가세 별도",
    text: "건물분 부가가치세는 매매대금과 별도로 매수인이 부담하고, 매도인은 세금계산서를 발급한다.",
    why: "사업용 건물을 팔면 건물값에 부가세가 붙을 수 있어요. 포함인지 별도인지 적지 않으면 다투기 쉬워요." },
  { id: "s-vat-transfer", kinds: ["sale"], types: ["shop"], title: "사업 포괄양도(부가세 없음)",
    text: "이 거래는 부가가치세법 제10조 제9항 제2호에 따른 사업의 포괄적 양도로 하며, 매수인은 같은 업종으로 사업을 이어간다. 포괄적 양도로 인정되지 않아 부가가치세가 생기면 매수인이 부담한다.",
    why: "임대사업을 통째로 넘기면 부가세 없이 거래할 수 있어요. 조건이 까다로워 세무서·세무 전문가 확인을 권해요.", needsAgreement: true },
  // 주택 임대차 (법무부 표준계약서 특약)
  { id: "h-movein", kinds: ["house-lease"], title: "전입·확정일자 전 담보 설정 금지", recommended: true,
    text: "주택을 인도받은 임차인은 {date}까지 주민등록(전입신고)과 주택임대차계약서상 확정일자를 받기로 하고, 임대인은 위 약정일자의 다음날까지 임차주택에 저당권 등 담보권을 설정할 수 없다. 임대인이 이를 위반하여 담보권을 설정한 경우 임차인은 임대차계약을 해제 또는 해지할 수 있고, 임대인은 그로 인한 손해를 배상하여야 한다.",
    vars: [{ key: "date", label: "전입·확정일자 받을 날", kind: "date" }], why: "대항력은 전입 다음날 0시에 생겨요. 그 사이 근저당이 먼저 잡히면 보증금이 뒤로 밀려요(법무부 표준계약서 특약)." },
  { id: "h-priority", kinds: ["house-lease"], title: "숨긴 선순위·체납 세금 있으면 해제", recommended: true,
    text: "임차인은 계약 체결 시를 기준으로 임대인이 미리 알리지 않은 선순위 임대차 정보(주택임대차보호법 제3조의6 제3항)가 있거나 미납 또는 체납한 국세·지방세가 {amount}을 초과하는 것을 확인한 경우, 임대차기간이 시작하는 날까지 제5조에도 불구하고 계약금 등을 포기하지 않고 이 계약을 해제할 수 있다.",
    vars: [{ key: "amount", label: "허용할 체납액 한도", kind: "money" }], why: "체납 세금과 먼저 들어온 세입자 보증금은 내 보증금보다 먼저 받아 가요(법무부 표준계약서 특약)." },
  { id: "h-mediation", kinds: ["house-lease"], title: "소송 전 분쟁조정 먼저",
    text: "이 계약과 관련하여 분쟁이 있는 경우 임대인 또는 임차인은 법원에 소를 제기하기 전에 먼저 주택임대차분쟁조정위원회에 조정을 신청한다.",
    why: "조정은 60일(최대 90일) 안에 결과가 나오고 비용이 적어요(법무부 표준계약서 특약)." },
  { id: "h-guarantee", kinds: ["house-lease"], title: "전세보증보험 가입 협조",
    text: "임대인은 임차인이 주택도시보증공사 등의 전세보증금반환보증에 가입하는 데 필요한 서류 제공 등에 협조한다.",
    why: "보증보험은 집주인 서류가 필요할 때가 있어요. 미리 약속해 두면 가입이 막히지 않아요.", needsAgreement: true },
  { id: "h-loan", kinds: ["house-lease"], title: "전세대출이 안 나오면 해제",
    text: "임차인의 전세자금대출이 임차인의 귀책사유 없이 임대인 또는 주택의 사정으로 {date}까지 승인되지 않으면 임차인은 이 계약을 해제할 수 있고, 임대인은 받은 계약금을 즉시 돌려준다.",
    vars: [{ key: "date", label: "대출 승인 기한", kind: "date" }], why: "집 쪽 사정(근저당·위반건축물 등)으로 대출이 거절되면 계약금을 잃지 않게 해요.", needsAgreement: true },
  { id: "h-mortgage", kinds: ["house-lease"], title: "잔금 때 근저당 말소·감액",
    text: "임대인은 잔금 지급일까지 임차주택에 설정된 근저당권(채권최고액 {amount})을 {how}하고, 이를 확인할 수 있는 등기사항증명서를 임차인에게 준다.",
    vars: [{ key: "amount", label: "현재 채권최고액", kind: "money" }, { key: "how", label: "말소 또는 '○○원으로 감액'", kind: "text" }], why: "선순위 근저당이 크면 경매 때 보증금을 못 받을 수 있어요." },
  { id: "h-pet", kinds: ["house-lease"], title: "반려동물",
    text: "임차인은 {what}을(를) 기를 수 있으며, 이로 인한 훼손은 계약 종료 시 원상복구한다.",
    vars: [{ key: "what", label: "반려동물(예: 고양이 1마리)", kind: "text" }], why: "나중에 다툼이 잦은 항목이라 미리 적어 두는 게 좋아요.", needsAgreement: true },
  // 상가 임대차 (법무부 표준계약서 특약 + 자주 쓰는 약속)
  { id: "c-mediation", kinds: ["shop-lease"], title: "소송 전 분쟁조정·성실 응대", recommended: true,
    text: "이 계약과 관련하여 분쟁이 있는 경우 임대인 또는 임차인은 법원에 소를 제기하기 전에 먼저 상가건물임대차분쟁조정위원회에 조정을 신청하여야 하며, 임차인이 조정을 신청한 경우 임대인은 조정 절차에 성실하게 응한다.",
    why: "법무부 상가 표준계약서(2026-05-12) 조정 특약이에요." },
  { id: "c-closure", kinds: ["shop-lease"], title: "집합금지로 폐업하면 해지",
    text: "임차인은 「감염병의 예방 및 관리에 관한 법률」 제49조제1항제2호에 따른 집합 제한 또는 금지 조치(같은 항 제2호의2에 따라 운영시간을 제한한 조치를 포함한다)를 총 3개월 이상 받음으로써 발생한 경제사정의 중대한 변동으로 폐업한 경우에는 임대차계약을 해지할 수 있다. 이 해지는 임대인이 계약해지의 통고를 받은 날부터 3개월이 지나면 효력이 발생한다.",
    why: "상가건물 임대차보호법 제11조의2 제1항·제2항 문장을 그대로 옮겼어요. 계약서에 안 적어도 법으로 인정되는 권리예요." },
  { id: "c-rentfree", kinds: ["shop-lease"], title: "공사 기간 월세 면제(렌트프리)",
    text: "임대인은 임차인의 내부 공사 기간을 고려하여 인도일부터 {months}개월 동안 차임을 받지 않는다. 관리비는 {fee}.",
    vars: [{ key: "months", label: "면제 개월 수", kind: "number" }, { key: "fee", label: "관리비는? (예: 임차인이 낸다)", kind: "text" }], why: "인테리어 기간 월세를 서로 어떻게 할지 적어 두면 첫 달 다툼이 없어요.", needsAgreement: true },
  { id: "c-fitout", kinds: ["shop-lease"], title: "인테리어·시설 원상복구 범위",
    text: "임차인이 설치한 시설 중 {keep}은(는) 계약 종료 시 철거하지 않고 그대로 둘 수 있으며, 그 밖의 시설은 원상복구한다.",
    vars: [{ key: "keep", label: "남겨 둬도 되는 시설", kind: "text" }], why: "어디까지 뜯어야 하는지가 보증금 반환 다툼의 단골이에요.", needsAgreement: true },
  // 공통
  { id: "x-sign-agent", kinds: ["sale", "house-lease", "shop-lease"], title: "대리인 계약 확인",
    text: "대리인과 계약하는 경우 대리인은 본인의 인감증명서와 위임장을 첨부하며, 계약금 등 모든 대금은 등기사항증명서상 소유자 명의 계좌로 지급한다.",
    why: "대리 계약 사기를 막는 기본 장치예요." },
];

export function clausesFor(kind: ContractKind, type?: PropertyType): ClauseDef[] {
  return CLAUSES.filter((c) => c.kinds.includes(kind) && (!c.types || !type || c.types.includes(type)));
}

function fillClause(c: ClauseDef, values: Record<string, string> = {}): string {
  return c.text.replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = (values[`${c.id}.${k}`] ?? "").trim();
    const def = c.vars?.find((x) => x.key === k);
    if (!v) return def?.kind === "money" ? "금 ________원" : def?.kind === "date" ? BLANK_DATE : "________";
    if (def?.kind === "money") { const n = Number(v.replace(/[^\d]/g, "")); return n ? `금 ${koreanAmount(n)}원(₩${comma(n)})` : v; }
    if (def?.kind === "date") return dateText(v);
    return v;
  });
}

// ── 기한 ──
function plus(from: string | undefined, rule: { days?: number; months?: number; tax?: boolean }): string | null {
  if (!isDate(from)) return null;
  return dueDate(rule, from!)?.due ?? null;
}

// ── 본체 ──
export function buildPropertyContract(x: ContractInput) {
  const kind = x.kind;
  const [rA, rB] = roles(kind);
  const type: PropertyType = x.propertyType ?? (kind === "shop-lease" ? "shop" : kind === "house-lease" ? "apartment" : "apartment");
  const mode: LeaseMode = x.leaseMode ?? (x.kind === "shop-lease" || (x.money?.monthlyRent ?? 0) > 0 ? "deposit-monthly" : "jeonse");
  const p = x.property ?? {};
  const m = x.money ?? {};
  const L = x.lease ?? {};
  const missing: Missing[] = [];
  const warnings: string[] = [];
  const need = (ok: unknown, step: Missing["step"], field: string, hint: string) => { if (!ok) missing.push({ step, field, hint }); };

  const total = m.total && m.total > 0 ? m.total : 0;
  const down = m.down && m.down > 0 ? m.down : 0;
  const middle = m.middle && m.middle > 0 ? m.middle : 0;
  const balance = total ? Math.max(0, total - down - middle) : 0;
  const isSale = kind === "sale";
  const isLease = !isSale;
  const hasRent = isLease && mode !== "jeonse";

  // 빠진 칸 (이 칸이 비면 문서에 밑줄로 남아요)
  need(p.address, "property", "소재지(도로명주소)", "등기사항증명서 표제부나 건축물대장 첫 장에 있어요.");
  if (type !== "land") need(p.buildingArea || p.partArea, "property", isSale ? "건물(전용) 면적" : "임차할 부분 면적", "아파트·오피스텔은 등기부 표제부의 전용면적, 그 밖은 건축물대장 면적을 적어요.");
  if (type === "land" || type === "house") need(p.landCategory, "property", "토지 지목", "토지대장·등기부 표제부의 지목(예: 대, 전, 답)이에요.");
  need(total, "money", isSale ? "매매대금" : "보증금", isSale ? "서로 합의한 전체 금액이에요." : "전세금 또는 월세 보증금이에요.");
  need(down, "money", "계약금", "흔히 전체 금액의 10% 안팎이에요.");
  need(m.balanceDate, "money", "잔금 날짜", "잔금일에 열쇠·서류를 주고받아요.");
  if (hasRent) { need(m.monthlyRent, "money", "월 차임(월세)", "매달 내는 금액이에요."); need(m.rentDay, "money", "월세 내는 날", "예: 매월 25일"); }
  if (isLease) { need(L.handoverDate, "money", "인도일(입주일)", "보통 잔금일과 같은 날이에요."); need(L.endDate, "money", "임대차 끝나는 날", "주택은 2년, 상가는 1년보다 짧게 정해도 임차인은 그 기간을 주장할 수 있어요."); }
  if (isSale) need(x.sale?.handoverDate || m.balanceDate, "money", "인도일", "보통 잔금일과 같은 날이에요.");
  if (kind === "shop-lease") need(L.business, "property", "업종(임차 목적)", "예: 일반음식점, 사무실");
  need(x.seller?.name, "people", `${rA} 이름`, isSale ? "등기사항증명서 갑구의 소유자와 같아야 해요." : "등기사항증명서 갑구의 소유자와 같아야 해요.");
  need(x.buyer?.name, "people", `${rB} 이름`, "신분증의 이름 그대로 적어요.");
  need(x.seller?.address, "people", `${rA} 주소`, "신분증·주민등록상 주소예요.");
  need(x.buyer?.address, "people", `${rB} 주소`, "신분증·주민등록상 주소예요.");

  // 숫자 점검
  if (total && down + middle > total) warnings.push(`계약금과 중도금을 더한 값(₩${comma(down + middle)})이 ${isSale ? "매매대금" : "보증금"}(₩${comma(total)})보다 커요.`);
  if (total && down && (down / total < 0.05 || down / total > 0.2)) warnings.push(`계약금이 전체의 ${((down / total) * 100).toFixed(1)}%예요. 흔한 범위(10% 안팎)와 다르면 해제할 때 잃거나 물어 줄 돈(민법 제565조)이 그만큼 달라져요.`);
  if (middle && !isDate(m.middleDate)) missing.push({ step: "money", field: "중도금 날짜", hint: "중도금을 넣었으면 날짜도 넣어요." });
  if (isDate(m.middleDate) && isDate(m.balanceDate) && m.middleDate! > m.balanceDate!) warnings.push("중도금 날짜가 잔금 날짜보다 늦어요.");
  if (isDate(x.contractDate) && isDate(m.balanceDate) && m.balanceDate! < x.contractDate!) warnings.push("잔금 날짜가 계약일보다 빨라요.");
  if (isLease && isDate(L.handoverDate) && isDate(L.endDate)) {
    if (L.endDate! <= L.handoverDate!) warnings.push("임대차 끝나는 날이 인도일보다 빠르거나 같아요.");
    else if (kind === "house-lease" && shorterThanYears(L.handoverDate!, L.endDate!, 2)) warnings.push("주택 임대차를 2년보다 짧게 정해도 임차인은 2년을 주장할 수 있어요(주택임대차보호법 제4조 제1항). 임차인은 짧은 기간이 유효하다고 주장할 수도 있어요.");
    else if (kind === "shop-lease" && shorterThanYears(L.handoverDate!, L.endDate!, 1)) warnings.push("상가 임대차를 1년보다 짧게 정해도 임차인은 1년을 주장할 수 있어요(상가건물 임대차보호법 제9조 제1항).");
  }
  if (x.seller?.agent?.name || x.buyer?.agent?.name) warnings.push("대리인이 있어요. 본인의 위임장과 인감증명서(본인서명사실확인서)를 받아 두고, 대금은 소유자 본인 계좌로만 보내요.");
  if (x.seller?.idNo || x.buyer?.idNo) warnings.push("주민등록번호를 넣었어요. 이 번호는 이 기기 화면과 인쇄물에만 쓰이고 보내기 링크에는 들어가지 않아요.");

  // 상가: 환산보증금
  let converted: number | undefined;
  let protectedFully: boolean | undefined;
  if (kind === "shop-lease" && total) {
    converted = total + (hasRent ? (m.monthlyRent ?? 0) * 100 : 0);
    const region = L.region ? REGION_LIMIT[L.region] : undefined;
    if (region) {
      protectedFully = converted <= region.limit;
      warnings.push(protectedFully
        ? `환산보증금 ₩${comma(converted)}은 ${region.label} 기준 ₩${comma(region.limit)} 이하라 확정일자 우선변제·차임 5% 상한 등 상가건물 임대차보호법이 모두 적용돼요(시행령 제2조).`
        : `환산보증금 ₩${comma(converted)}이 ${region.label} 기준 ₩${comma(region.limit)}을 넘어요. 대항력·갱신요구권(10년)·권리금 보호는 적용되지만 확정일자 우선변제는 안 돼요. 전세권 설정을 함께 생각해 보세요(같은 법 제2조 제3항).`);
    }
  }

  // ── 문서 ──
  const sections: DocSection[] = [];
  const title = isSale ? `${TYPE_LABEL[type] === "토지" ? "토지" : "부동산"} 매매계약서` : kind === "house-lease" ? "주택임대차계약서" : "상가건물 임대차계약서";
  const intro = isSale
    ? `${rA}(${blank(x.seller?.name, "          ")})과 ${rB}(${blank(x.buyer?.name, "          ")})은 아래 부동산에 관하여 다음과 같이 매매계약을 체결한다.`
    : `${rA}(${blank(x.seller?.name, "          ")})과 ${rB}(${blank(x.buyer?.name, "          ")})은 아래와 같이 임대차 계약을 체결한다.`;
  sections.push({ paras: [intro], note: isLease ? `${MODE_LABEL[mode]}${kind === "house-lease" ? ` · ${contractTypeLabel(L.contractType)}` : ""}` : TYPE_LABEL[type] });

  const propRows: DocRow[] = [["소재지", blank(p.address)]];
  propRows.push(["토지", `지목 ${blank(p.landCategory, "____")} · 면적 ${area(p.landArea)}${p.landShare ? ` · 대지권 ${p.landShare}` : ""}`]);
  if (type !== "land") propRows.push(["건물", `구조 ${blank(p.structure, "____")} · 용도 ${blank(p.use, "____")} · 면적 ${area(p.buildingArea)}${pyeong(p.buildingArea)}`]);
  if (isLease) propRows.push(["임차할 부분", `${blank(p.part, "동·층·호 정확히")} · 면적 ${area(p.partArea)}`]);
  sections.push({ heading: isSale ? "1. 부동산의 표시" : kind === "house-lease" ? "1. 임차주택의 표시" : "1. 임차 상가건물의 표시", rows: propRows,
    note: kind === "shop-lease" ? "임차할 부분을 특정하기 위해 도면을 붙이는 것이 좋아요." : undefined });

  if (kind === "house-lease") {
    const rows: DocRow[] = [["계약의 종류", contractTypeLabel(L.contractType)]];
    if (L.contractType && L.contractType !== "new") rows.push(["갱신 전 계약", `기간 ${dateText(L.prev?.start)} ~ ${dateText(L.prev?.end)} · 보증금 ${moneyText(L.prev?.deposit)} · 차임 월 ${moneyText(L.prev?.rent)}`]);
    rows.push(["미납 국세·지방세", L.unpaidTax === "some" ? "있음 (중개대상물 확인·설명서 또는 별지에 적음)" : L.unpaidTax === "none" ? `없음 (${rA} 서명 또는 날인 ______)` : "□ 없음  □ 있음"]);
    rows.push(["선순위 확정일자 현황", L.priorFixedDate === "some" ? "해당 있음 (중개대상물 확인·설명서 또는 별지에 적음)" : L.priorFixedDate === "none" ? `해당 없음 (${rA} 서명 또는 날인 ______)` : "□ 해당 없음  □ 해당 있음"]);
    sections.push({ rows, note: "주택임대차계약서를 제출하고 임대차 신고 접수를 마치면 확정일자를 따로 받을 필요가 없어요." });
  }

  // 제1조 돈
  const moneyRows: DocRow[] = [[isSale ? "매매대금" : "보증금", moneyText(total)]];
  if (isSale && type === "shop") moneyRows.push(["부가가치세", m.vat === "included" ? "매매대금에 포함" : m.vat === "excluded" ? "매매대금과 별도" : m.vat === "none" ? "해당 없음" : "□ 포함  □ 별도  □ 해당 없음"]);
  moneyRows.push(["계약금", `${moneyText(down)}은 계약 시에 지급하고 영수함. 영수자 (        인)`]);
  if (middle || m.middleDate) moneyRows.push(["중도금", `${moneyText(middle)}은 ${dateText(m.middleDate)}에 지급하며`]);
  moneyRows.push(["잔금", `${moneyText(balance)}은 ${dateText(m.balanceDate)}에 지급한다.`]);
  if (hasRent) {
    moneyRows.push(["차임(월세)", `${moneyText(m.monthlyRent)}은 매월 ${m.rentDay ? `${m.rentDay}일` : "__일"}에 지급한다.${kind === "shop-lease" ? ` 부가세 ${m.vat === "included" ? "포함" : m.vat === "excluded" ? "불포함" : "□ 불포함 □ 포함"}` : ""}`]);
  }
  if (m.account) moneyRows.push(["입금계좌", m.account]);
  if (kind === "shop-lease" && converted) moneyRows.push(["환산보증금", moneyText(converted)]);
  if (isLease) moneyRows.push(["관리비", m.mgmtFee ? `정액 월 ${moneyText(m.mgmtFee)}${m.mgmtFee >= 100_000 ? " (월 10만원 이상이면 항목별 금액을 별지에 적어요)" : ""}${m.mgmtNote ? ` · ${m.mgmtNote}` : ""}` : m.mgmtNote ? m.mgmtNote : "________ (정액이면 금액, 아니면 항목과 나누는 방식)"]);
  sections.push({
    heading: isSale ? "제1조 (매매대금)" : "제1조 (보증금과 차임 및 관리비)",
    paras: [isSale ? `${rB}은 위 부동산의 매매대금을 아래와 같이 ${rA}에게 지급하기로 한다.` : `위 부동산의 임대차에 관하여 ${rA}과 ${rB}은 합의에 의하여 보증금과 차임 및 관리비를 아래와 같이 지급하기로 한다.`],
    rows: moneyRows,
  });

  // 본문 조항
  const arts: { h: string; t: string[] }[] = isSale ? saleArticles(x, rA, rB) : kind === "house-lease" ? houseArticles(x, rA, rB) : shopArticles(x, rA, rB);
  arts.forEach((a) => sections.push({ heading: a.h, paras: a.t }));

  // 특약
  const special: string[] = [];
  if (kind === "house-lease") {
    special.push(`주택의 철거 또는 재건축에 관한 구체적 계획: ${L.rebuild?.plan ? `있음 (공사시기: ${blank(L.rebuild.when, "____")}, 소요기간: ${L.rebuild.months ?? "__"}개월)` : L.rebuild?.plan === false ? "없음" : "□ 없음 □ 있음"}`);
    special.push(`상세주소가 없는 경우 임차인의 상세주소부여 신청에 대한 소유자 동의 여부: ${L.detailAddressConsent === true ? "동의" : L.detailAddressConsent === false ? "미동의" : "□ 동의 □ 미동의"}`);
  }
  const chosen = (x.clauses ?? []).map((id) => CLAUSES.find((c) => c.id === id)).filter((c): c is ClauseDef => !!c && c.kinds.includes(kind));
  chosen.forEach((c) => {
    special.push(fillClause(c, x.clauseValues));
    c.vars?.forEach((v) => { if (!(x.clauseValues?.[`${c.id}.${v.key}`] ?? "").trim()) missing.push({ step: "clauses", field: `특약 「${c.title}」 ${v.label}`, hint: "비워 두면 밑줄로 남아 손으로 적을 수 있어요." }); });
  });
  (x.customClauses ?? []).map((s) => s.trim()).filter(Boolean).forEach((s) => special.push(s));
  sections.push({ heading: "특약사항", list: special.length ? special : ["(없음)"] });

  sections.push({ paras: [`본 계약을 증명하기 위하여 계약 당사자가 이의 없음을 확인하고 각각 서명·날인 후 ${rA}, ${rB}${x.broker?.office ? ", 개업공인중개사" : ""}는 매 장마다 간인하여 각각 1통씩 보관한다.`, dateText(x.contractDate)] });
  sections.push({ signers: [{ role: rA, person: x.seller ?? {} }, { role: rB, person: x.buyer ?? {} }] });
  if (x.broker?.office || x.broker?.regNo) sections.push({ heading: "개업공인중개사", brokerBlock: x.broker });

  // 기한
  const deadlines: Deadline[] = [];
  const c30 = plus(x.contractDate, { days: 30 });
  const bal = m.balanceDate;
  if (isSale) {
    if (c30) deadlines.push({ label: "부동산 거래신고", date: c30, basis: "부동산 거래신고 등에 관한 법률 제3조 제1항(계약일부터 30일)", note: x.broker?.office ? "중개사가 있으면 중개사가 신고해요." : "직거래면 매도인·매수인이 함께 신고해요(한쪽이 거부하면 단독 신고 가능).", link: "https://rtms.molit.go.kr/" });
    const t60 = plus(bal, { days: 60, tax: true });
    if (t60) deadlines.push({ label: "취득세 신고·납부", date: t60, basis: "지방세법 제20조 제1항(취득일부터 60일)", note: "취득일은 잔금일과 등기일 중 빠른 날이에요(지방세법 시행령 제20조).", link: "https://www.wetax.go.kr/" });
    const r60 = plus(bal, { days: 60 });
    if (r60) deadlines.push({ label: "소유권이전등기 신청", date: r60, basis: "부동산등기 특별조치법 제2조 제1항(잔금일부터 60일)", link: "https://www.iros.go.kr/" });
  } else {
    if (c30 && kind === "house-lease") deadlines.push({ label: "주택 임대차 신고", date: c30, basis: "부동산 거래신고 등에 관한 법률 제6조의2(계약일부터 30일)", note: "수도권·광역시·세종·도의 시 지역에서 보증금 6천만원 또는 월세 30만원을 넘으면 신고해요. 신고하면 확정일자가 함께 부여돼요.", link: "https://rtms.molit.go.kr/" });
    const move = plus(L.handoverDate, { days: 14 });
    if (move && kind === "house-lease") deadlines.push({ label: "전입신고", date: move, basis: "주민등록법 제16조 제1항(새 거주지로 옮긴 날부터 14일)", note: "보증금을 지키려면 이사한 날 바로 전입신고·확정일자를 받는 게 좋아요. 대항력은 다음날 0시에 생겨요(주택임대차보호법 제3조 제1항).", link: "https://www.gov.kr/" });
    if (kind === "shop-lease" && isDate(L.handoverDate)) deadlines.push({ label: "사업자등록·확정일자", date: L.handoverDate!, basis: "상가건물 임대차보호법 제3조·제5조", note: "인도와 사업자등록을 마친 다음날부터 대항력이 생겨요. 확정일자는 세무서에서 받아요.", link: "https://www.hometax.go.kr/" });
    if (isDate(L.endDate)) {
      const from = plus(L.endDate, { months: -6 });
      const to = plus(L.endDate, { months: kind === "house-lease" ? -2 : -1 });
      if (from && to) deadlines.push({ label: "갱신 요구할 수 있는 기간", date: `${from} ~ ${to}`, basis: kind === "house-lease" ? "주택임대차보호법 제6조의3(만료 6개월 전부터 2개월 전까지, 1회 2년)" : "상가건물 임대차보호법 제10조(만료 6개월 전부터 1개월 전까지, 전체 10년까지)" });
    }
  }

  const checklist = buildChecklist(kind, type, !!x.broker?.office);
  const text = toText(title, sections);
  return {
    title, kind, type, mode, sections, text, missing, warnings, deadlines, checklist,
    numbers: { total, down, middle, balance, downPct: total ? Math.round((down / total) * 1000) / 10 : 0, converted, protectedFully },
    source: isSale
      ? "민법 제563조~제585조를 바탕으로 한 일반 매매 양식이에요(정부 표준 매매계약서는 없어요)."
      : kind === "house-lease"
        ? "법무부 주택임대차 표준계약서(2023-10-06 개정)를 따랐어요. 공공누리 1유형."
        : "법무부 상가건물 임대차 표준계약서(2026-05-12 개정)를 따랐어요. 공공누리 1유형.",
    asOf: PROPERTY_CONTRACT_AS_OF,
    disclaimer: "넣은 값을 정해 둔 양식에 그대로 채운 초안이에요. 법률 자문이나 서류 작성 대행이 아니에요. 서명 전에 등기사항증명서와 상대방 신분을 꼭 확인하고, 다툼이 생기면 대한법률구조공단 132나 분쟁조정위원회에 물어보세요.",
  };
}

function contractTypeLabel(t?: string): string {
  return t === "renew-agreed" ? "합의에 의한 재계약" : t === "renew-right" ? "계약갱신요구권 행사에 의한 갱신계약" : t === "new" ? "신규 계약" : "□ 신규 □ 합의 재계약 □ 갱신요구권 행사 갱신";
}

// 시작일부터 끝나는 날까지(양 끝 포함)가 years년보다 짧은지. 보통 계약은 「시작일 + N년 - 1일」에 끝나므로
// 끝나는 날 다음날과 시작일 + N년을 비교한다(2027-01-01 ~ 2028-12-31 = 2년, 2027-03-01 ~ 2029-02-28 = 2년).
export function shorterThanYears(start: string, end: string, years: number): boolean {
  const [y1, m1, d1] = start.split("-").map(Number); const [y2, m2, d2] = end.split("-").map(Number);
  const dayAfterEnd = Date.UTC(y2, m2 - 1, d2 + 1);
  const target = Date.UTC(y1 + years, m1 - 1, d1);
  return dayAfterEnd < target;
}

function saleArticles(x: ContractInput, rA: string, rB: string) {
  const hand = x.sale?.handoverDate || x.money?.balanceDate;
  const penalty = x.sale?.penaltyIsDown !== false;
  return [
    { h: "제2조 (소유권 이전 등)", t: [`${rA}은 매매대금의 잔금을 받음과 동시에 소유권이전등기에 필요한 모든 서류를 ${rB}에게 교부하고 등기절차에 협력하며, 위 부동산을 ${dateText(hand)}에 ${rB}에게 인도한다.`] },
    { h: "제3조 (제한물권 등의 소멸)", t: [`${rA}은 위 부동산에 설정된 저당권, 지상권, 임차권 등 소유권의 행사를 제한하는 사유가 있거나 제세공과금 기타 부담금의 미납금 등이 있을 때에는 잔금 수수일까지 그 권리의 하자 및 부담 등을 제거하여 완전한 소유권을 ${rB}에게 이전한다. 다만, 승계하기로 합의하는 권리 및 금액은 그러하지 아니하다.`] },
    { h: "제4조 (지방세 등)", t: [`위 부동산에 관하여 발생한 수익의 귀속과 제세공과금 등의 부담은 위 부동산의 인도일을 기준으로 하되, 지방세의 납부의무 및 납부책임은 지방세법의 규정에 의한다.`, "※ 재산세·종합부동산세는 매년 6월 1일 현재 소유자에게 나와요(지방세법 제114조). 잔금일이 6월 1일 앞뒤면 누가 낼지 특약으로 정해 두세요."] },
    { h: "제5조 (계약의 해제)", t: [`${rB}이 ${rA}에게 중도금(중도금이 없을 때에는 잔금)을 지급하기 전까지 ${rA}은 계약금의 배액을 상환하고, ${rB}은 계약금을 포기하고 이 계약을 해제할 수 있다(민법 제565조).`] },
    { h: "제6조 (채무불이행과 손해배상)", t: [`${rA} 또는 ${rB}이 이 계약상의 내용에 대하여 불이행이 있을 경우 그 상대방은 불이행한 자에 대하여 서면으로 최고하고 계약을 해제할 수 있다. 이 경우 계약 당사자는 계약해제에 따른 손해배상을 각각 상대방에게 청구할 수 있으며${penalty ? ", 손해배상에 대하여 별도의 약정이 없는 한 계약금을 손해배상의 기준으로 본다(민법 제398조)" : ""}.`] },
    ...(x.broker?.office ? [
      { h: "제7조 (중개보수)", t: [`중개보수는 거래가액의 ${x.broker.feeRate ?? "____"}%인 ${moneyText(x.broker.fee)}(부가가치세 ${x.broker.vatIncluded ? "포함" : "불포함"})으로 하며 ${rA}과 ${rB}이 각각 지급한다. 다만, 개업공인중개사의 고의 또는 과실 없이 이 계약이 무효·취소 또는 해제되어도 중개보수는 지급한다.`] },
      { h: "제8조 (중개대상물 확인·설명서 교부)", t: [`개업공인중개사는 중개대상물 확인·설명서를 작성하고 업무보증관계증서(공제증서 등) 사본을 첨부하여 ${dateText(x.broker.explainDate || x.contractDate)} 거래당사자 쌍방에게 교부한다.`] },
    ] : []),
  ];
}

function houseArticles(x: ContractInput, rA: string, rB: string) {
  const L = x.lease ?? {};
  const rep = L.repair ?? {};
  return [
    { h: "제2조 (임대차기간)", t: [`${rA}은 임차주택을 임대차 목적대로 사용·수익할 수 있는 상태로 ${dateText(L.handoverDate)}까지 ${rB}에게 인도하고, 임대차기간은 인도일로부터 ${dateText(L.endDate)}까지로 한다.`] },
    { h: "제3조 (입주 전 수리)", t: [`${rA}과 ${rB}은 임차주택의 수리가 필요한 시설물 및 비용부담에 관하여 다음과 같이 합의한다.`, `수리 필요 시설: ${rep.need ? `있음 (수리할 내용: ${blank(rep.what)})` : rep.need === false ? "없음" : "□ 없음 □ 있음 (수리할 내용: ________)"}`, ...(rep.need ? [`수리 완료 시기: ${rep.by ? rep.by : `잔금지급 기일인 ${dateText(x.money?.balanceDate)}까지`}`, `약정한 수리 완료 시기까지 수리하지 않은 경우 수리비를 ${rB}이 ${rA}에게 지급하여야 할 보증금 또는 차임에서 공제한다.`] : [])] },
    { h: "제4조 (임차주택의 사용·관리·수선)", t: [
      `① ${rB}은 ${rA}의 동의 없이 임차주택의 구조변경 및 전대나 임차권 양도를 할 수 없으며, 임대차 목적인 주거 이외의 용도로 사용할 수 없다.`,
      `② ${rA}은 계약 존속 중 임차주택을 사용·수익에 필요한 상태로 유지하여야 하고, ${rB}은 ${rA}이 임차주택의 보존에 필요한 행위를 하는 때 이를 거절하지 못한다.`,
      `③ ${rA}과 ${rB}은 계약 존속 중에 발생하는 임차주택의 수리 및 비용부담에 관하여 다음과 같이 합의한다. 다만, 합의되지 아니한 기타 수선비용에 관한 부담은 민법, 판례 기타 관습에 따른다.`,
      `   ${rA}부담: ${L.landlordRepair?.trim() || "난방, 상·하수도, 전기시설 등 주요설비의 노후·불량으로 인한 수선"}`,
      `   ${rB}부담: ${L.tenantRepair?.trim() || `${rB}의 고의·과실에 의한 파손, 전구 등 통상의 간단한 수선, 소모품 교체`}`,
      `④ ${rB}이 ${rA}의 부담에 속하는 수선비용을 지출한 때에는 ${rA}에게 그 상환을 청구할 수 있다.`,
    ] },
    { h: "제5조 (계약의 해제)", t: [`${rB}이 ${rA}에게 중도금(중도금이 없을 때는 잔금)을 지급하기 전까지, ${rA}은 계약금의 배액을 상환하고, ${rB}은 계약금을 포기하고 이 계약을 해제할 수 있다.`] },
    { h: "제6조 (채무불이행과 손해배상)", t: ["당사자 일방이 채무를 이행하지 아니하는 때에는 상대방은 상당한 기간을 정하여 그 이행을 최고하고 계약을 해제할 수 있으며, 그로 인한 손해배상을 청구할 수 있다. 다만, 채무자가 미리 이행하지 아니할 의사를 표시한 경우의 계약해제는 최고를 요하지 아니한다."] },
    { h: "제7조 (계약의 해지)", t: [`① ${rB}은 본인의 과실 없이 임차주택의 일부가 멸실 기타 사유로 인하여 임대차의 목적대로 사용할 수 없는 경우에는 계약을 해지할 수 있다.`, `② ${rA}은 ${rB}이 2기의 차임액에 달하도록 연체하거나, 제4조 제1항을 위반한 경우 계약을 해지할 수 있다.`] },
    { h: "제8조 (갱신요구와 거절)", t: [`① ${rB}은 임대차기간이 끝나기 6개월 전부터 2개월 전까지의 기간에 계약갱신을 요구할 수 있다. 다만, ${rA}은 자신 또는 그 직계존속·직계비속의 실거주 등 주택임대차보호법 제6조의3 제1항 각 호의 사유가 있는 경우에 한하여 계약갱신의 요구를 거절할 수 있다.`, `② ${rA}이 실거주를 사유로 갱신을 거절하였음에도 불구하고 갱신요구가 거절되지 아니하였더라면 갱신되었을 기간이 만료되기 전에 정당한 사유 없이 제3자에게 주택을 임대한 경우, ${rA}은 갱신거절로 인하여 ${rB}이 입은 손해를 배상하여야 한다.`, "③ 제2항에 따른 손해배상액은 주택임대차보호법 제6조의3 제6항에 의한다."] },
    { h: "제9조 (계약의 종료)", t: [`임대차계약이 종료된 경우에 ${rB}은 임차주택을 원래의 상태로 복구하여 ${rA}에게 반환하고, 이와 동시에 ${rA}은 보증금을 ${rB}에게 반환하여야 한다. 다만, 시설물의 노후화나 통상 생길 수 있는 파손 등은 ${rB}의 원상복구의무에 포함되지 아니한다.`] },
    { h: "제10조 (비용의 정산)", t: [`① ${rB}은 계약종료 시 공과금과 관리비를 정산하여야 한다.`, `② ${rB}은 이미 납부한 관리비 중 장기수선충당금을 ${rA}(소유자인 경우)에게 반환 청구할 수 있다. 다만, 관리사무소 등 관리주체가 장기수선충당금을 정산하는 경우에는 그 관리주체에게 청구할 수 있다.`] },
    { h: "제11조 (분쟁의 해결)", t: [`${rA}과 ${rB}은 본 임대차계약과 관련한 분쟁이 발생하는 경우, 당사자 간의 협의 또는 주택임대차분쟁조정위원회의 조정을 통해 호혜적으로 해결하기 위해 노력한다.`] },
    ...brokerArticles(x, rA, rB, 12),
  ];
}

function shopArticles(x: ContractInput, rA: string, rB: string) {
  const L = x.lease ?? {};
  return [
    { h: "제2조 (임대차기간)", t: [`${rA}은 임차 상가건물을 임대차 목적대로 사용·수익할 수 있는 상태로 ${dateText(L.handoverDate)}까지 ${rB}에게 인도하고, 임대차기간은 인도일로부터 ${dateText(L.endDate)}까지로 한다.`] },
    { h: "제3조 (임차목적)", t: [`${rB}은 임차 상가건물을 ${blank(L.business, "(업종)")}을 위한 용도로 사용한다.`] },
    { h: "제4조 (사용·관리·수선)", t: [`① ${rB}은 ${rA}의 동의 없이 임차 상가건물의 구조·용도 변경 및 전대나 임차권 양도를 할 수 없다.`, `② ${rA}은 계약 존속 중 임차 상가건물을 사용·수익에 필요한 상태로 유지하여야 하고, ${rB}은 ${rA}이 임차 상가건물의 보존에 필요한 행위를 하는 때 이를 거절하지 못한다.`, `③ ${rB}이 ${rA}의 부담에 속하는 수선비용을 지출한 때에는 ${rA}에게 그 상환을 청구할 수 있다.`] },
    { h: "제5조 (계약의 해제)", t: [`${rB}이 ${rA}에게 중도금(중도금이 없을 때는 잔금)을 지급하기 전까지, ${rA}은 계약금의 배액을 상환하고, ${rB}은 계약금을 포기하고 계약을 해제할 수 있다.`] },
    { h: "제6조 (채무불이행과 손해배상)", t: ["당사자 일방이 채무를 이행하지 아니하는 때에는 상대방은 상당한 기간을 정하여 그 이행을 최고하고 계약을 해제할 수 있으며, 그로 인한 손해배상을 청구할 수 있다. 다만, 채무자가 미리 이행하지 아니할 의사를 표시한 경우의 계약해제는 최고를 요하지 아니한다."] },
    { h: "제7조 (계약의 해지)", t: [`① ${rB}은 본인의 과실 없이 임차 상가건물의 일부가 멸실 기타 사유로 인하여 임대차의 목적대로 사용, 수익할 수 없는 때에는 그 부분의 비율에 의한 차임의 감액을 청구할 수 있다. 이 경우에 그 잔존부분만으로 임차의 목적을 달성할 수 없는 때에는 ${rB}은 계약을 해지할 수 있다.`, `② ${rA}은 ${rB}이 3기의 차임액에 달하도록 차임을 연체하거나, 제4조 제1항을 위반한 경우 계약을 해지할 수 있다.`] },
    { h: "제8조 (계약의 종료와 권리금회수기회 보호)", t: [
      `① 계약이 종료된 경우에 ${rB}은 임차 상가건물을 원상회복하여 ${rA}에게 반환하고, 이와 동시에 ${rA}은 보증금을 ${rB}에게 반환하여야 한다.`,
      `② ${rA}은 임대차기간이 끝나기 6개월 전부터 임대차 종료 시까지 「상가건물 임대차보호법」 제10조의4 제1항 각 호의 어느 하나에 해당하는 행위를 함으로써 권리금 계약에 따라 ${rB}이 주선한 신규임차인이 되려는 자로부터 권리금을 지급받는 것을 방해하여서는 아니 된다. 다만, 같은 법 제10조 제1항 각 호의 어느 하나에 해당하는 사유가 있는 경우에는 그러하지 아니하다.`,
      `③ ${rA}이 제2항을 위반하여 ${rB}에게 손해를 발생하게 한 때에는 그 손해를 배상할 책임이 있다. 이 경우 그 손해배상액은 신규임차인이 ${rB}에게 지급하기로 한 권리금과 임대차 종료 당시의 권리금 중 낮은 금액을 넘지 못한다.`,
      `④ ${rB}은 ${rA}에게 신규임차인이 되려는 자의 보증금 및 차임을 지급할 자력 또는 그 밖에 임차인으로서의 의무를 이행할 의사 및 능력에 관하여 자신이 알고 있는 정보를 제공하여야 한다.`,
    ] },
    { h: "제9조 (재건축 등 계획과 갱신거절)", t: [`${rA}이 계약 체결 당시 공사시기 및 소요기간 등을 포함한 철거 또는 재건축 계획을 ${rB}에게 구체적으로 고지하고 그 계획에 따르는 경우, ${rA}은 ${rB}이 상가건물 임대차보호법 제10조 제1항 제7호에 따라 계약갱신을 요구하더라도 계약갱신의 요구를 거절할 수 있다.`] },
    { h: "제10조 (비용의 정산)", t: [`① ${rB}은 계약이 종료된 경우 공과금과 관리비를 정산하여야 한다.`, `② ${rB}이 장기수선충당금을 납부한 경우, ${rB}은 이미 납부한 장기수선충당금을 소유자에게 반환 청구할 수 있다. 다만, 임차 상가건물에 관한 장기수선충당금을 정산하는 주체가 소유자가 아닌 경우에는 그 자에게 청구할 수 있다.`] },
    ...brokerArticles(x, rA, rB, 11),
  ];
}

function brokerArticles(x: ContractInput, rA: string, rB: string, n: number) {
  const b = x.broker;
  if (!b?.office) return [];
  return [
    { h: `제${n}조 (중개보수 등)`, t: [`중개보수는 거래 가액의 ${b.feeRate ?? "____"}%인 ${moneyText(b.fee)}(부가가치세 ${b.vatIncluded ? "포함" : "불포함"})으로 ${rA}과 ${rB}이 각각 부담한다. 다만, 개업공인중개사의 고의 또는 과실로 인하여 중개의뢰인간의 거래행위가 무효·취소 또는 해제된 경우에는 그러하지 아니하다.`] },
    { h: `제${n + 1}조 (중개대상물 확인·설명서 교부)`, t: [`개업공인중개사는 중개대상물 확인·설명서를 작성하고 업무보증관계증서(공제증서 등) 사본을 첨부하여 ${dateText(b.explainDate || x.contractDate)} ${rA}과 ${rB}에게 각각 교부한다.`] },
  ];
}

function buildChecklist(kind: ContractKind, type: PropertyType, hasBroker: boolean): { when: string; items: CheckItem[] }[] {
  const before: CheckItem[] = [
    { text: "등기사항증명서를 계약 당일 다시 떼어 소유자 이름, 근저당·압류·가처분을 확인해요.", link: "https://www.iros.go.kr/", linkLabel: "인터넷등기소" },
  ];
  if (type !== "land") before.push({ text: kind === "shop-lease" ? "건축물대장에서 위반건축물 표시와 용도(하려는 업종을 할 수 있는 용도인지)를 확인해요." : "건축물대장에서 위반건축물 표시와 실제 용도(주택인지 근린생활시설인지)를 확인해요.", link: "https://www.gov.kr/", linkLabel: "정부24" });
  before.push({ text: "토지이용계획(용도지역·토지거래허가구역)을 확인해요.", link: "https://www.eum.go.kr/", linkLabel: "토지이음" });
  if (kind === "sale") {
    before.push({ text: "주변 실거래가와 비교해요.", link: "https://rt.molit.go.kr/", linkLabel: "국토교통부 실거래가" });
    before.push({ text: "취득세와 중개보수를 미리 계산해요.", link: "https://tools.oiyo.net/ko/first-home-tax-calculator/", linkLabel: "취득세 계산" });
  } else {
    before.push({ text: "임대인 동의를 받아 미납 국세·지방세와 확정일자 부여 현황(먼저 들어온 세입자 보증금)을 확인해요.", link: "https://www.hometax.go.kr/", linkLabel: "홈택스" });
    if (kind === "house-lease") before.push({ text: "보증금이 집값에 견줘 안전한지, 전세보증보험에 들 수 있는지 봐요.", link: "https://tools.oiyo.net/ko/jeonse-guarantee-calculator/", linkLabel: "전세보증금 안전성" });
    if (kind === "shop-lease") before.push({ text: "임대료 인상 한도(5%)와 권리금 보호 기간을 확인해요.", link: "https://tools.oiyo.net/ko/commercial-rent-increase-checker/", linkLabel: "상가 임대료 인상률 점검" });
  }
  if (hasBroker) before.push({ text: "중개사무소 등록과 공제(보증보험) 가입 여부를 확인하고, 중개보수 상한을 넘지 않는지 봐요.", link: "https://tools.oiyo.net/ko/brokerage-calculator/", linkLabel: "중개보수 계산" });
  const signing: CheckItem[] = [
    { text: "상대방 신분증을 보고 진위를 확인해요(정부24 주민등록증 진위확인, ARS 1382).", link: "https://www.gov.kr/", linkLabel: "정부24" },
    { text: "계약금·잔금은 등기부상 소유자 본인 명의 계좌로만 보내요." },
    { text: "대리인이면 위임장과 인감증명서(본인서명사실확인서)를 받고, 가능하면 소유자와 통화로 확인해요." },
    { text: "모든 장에 간인(겹쳐 찍는 도장)하고 당사자 수만큼 출력해 한 통씩 나눠 가져요." },
  ];
  const after: CheckItem[] = kind === "sale"
    ? [{ text: "계약일부터 30일 안에 부동산 거래신고를 해요.", link: "https://rtms.molit.go.kr/", linkLabel: "부동산거래관리시스템" }, { text: "잔금 날 등기부를 다시 떼어 새 권리가 없는지 본 뒤 잔금을 보내요." }, { text: "직접 등기하려면 비용과 서류를 미리 봐요.", link: "https://tools.oiyo.net/ko/self-registration-cost-calculator/", linkLabel: "셀프 등기 비용" }]
    : kind === "house-lease"
      ? [{ text: "계약일부터 30일 안에 임대차 신고를 해요(신고하면 확정일자도 같이 받아요).", link: "https://tools.oiyo.net/ko/housing-lease-report-checker/", linkLabel: "임대차 신고 대상 확인" }, { text: "이사한 날 전입신고를 하고 이사 기간 내내 주민등록을 유지해요." }, { text: "보증금을 못 돌려받으면 내용증명부터 보내요.", link: "https://tools.oiyo.net/ko/demand-letter-builder/", linkLabel: "내용증명 작성 도우미" }]
      : [{ text: "인도받은 날 바로 사업자등록과 확정일자를 받아요.", link: "https://www.hometax.go.kr/", linkLabel: "홈택스" }, { text: "만료 6개월 전부터 1개월 전 사이에 갱신을 요구할 수 있어요(전체 10년까지)." }];
  after.push({ text: kind === "shop-lease" ? "서면 대신 부동산거래 전자계약을 쓸 수도 있어요. 상가 확정일자는 세무서에서 사업자등록과 함께 받아요." : "서면 대신 전자계약을 쓰면 신고·확정일자가 자동으로 처리돼요.", link: "https://irts.molit.go.kr/", linkLabel: "부동산거래 전자계약시스템" });
  return [{ when: "계약 전", items: before }, { when: "계약하는 날", items: signing }, { when: "계약 뒤", items: after }];
}

/** 복사·MCP용 글 버전. 화면·인쇄는 sections를 그려요. */
export function toText(title: string, sections: DocSection[]): string {
  const out: string[] = [title, ""];
  for (const s of sections) {
    if (s.heading) out.push(`[${s.heading}]`);
    if (s.note) out.push(`(${s.note})`);
    s.paras?.forEach((t) => out.push(t));
    s.rows?.forEach(([k, v]) => out.push(`- ${k}: ${v}`));
    s.list?.forEach((t, i) => out.push(`${i + 1}. ${t}`));
    s.signers?.forEach(({ role, person }) => {
      out.push(`${role}  성명 ${blank(person.name)}  (서명 또는 날인)`);
      out.push(`  주소 ${blank(person.address)} / 주민등록번호 ${blank(person.idNo, "______-_______")} / 전화 ${blank(person.phone)}`);
      if (person.agent?.name) out.push(`  대리인 ${person.agent.name} / 주소 ${blank(person.agent.address)} / 주민등록번호 ${blank(person.agent.idNo, "______-_______")}`);
    });
    if (s.brokerBlock) {
      const b = s.brokerBlock;
      out.push(`- 사무소 ${blank(b.office)} / 소재지 ${blank(b.address)} / 대표 ${blank(b.rep)} (서명 및 날인) / 등록번호 ${blank(b.regNo)} / 전화 ${blank(b.phone)}`);
    }
    out.push("");
  }
  return out.join("\n").trim();
}

/** 보내기 링크에 넣을 값: 주민등록번호는 빼요. */
export function stripForShare(x: ContractInput): ContractInput {
  const clean = (p?: Party): Party | undefined => (p ? { ...p, idNo: undefined, agent: p.agent ? { ...p.agent, idNo: undefined } : undefined } : p);
  return { ...x, seller: clean(x.seller) ?? {}, buyer: clean(x.buyer) ?? {} };
}
