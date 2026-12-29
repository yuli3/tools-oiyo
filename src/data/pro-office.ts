// 전문가 사무소 허브 (2026-11-23, 세운 요청: 세무·노무·행정·법무 전문가 스킬을 모아 나라별로 특화, 사무소를 방문한 느낌, 상담 때 쓰는 필수 프로그램급).
// 새 계산은 없어요. 이미 있는 도구(tools.oiyo.net), MCP 도구(api.oiyo.net), Claude 스킬(oiyo-skills)을 "건물 → 층(나라) → 방(분야)"으로 묶어요.
// 한국 층은 pro-competencies.ts(직업 × 역량)에서, 해외 층은 world-law-intake-2026.ts WORLD_TOOLS와 HELP에서 가져와요.
// 이름 경계: 우리는 자격사 사무소가 아니에요. "세무사" 같은 자격 이름을 도구 이름에 쓰지 않고, 방 이름은 분야(세무·노무·행정·법무)로만 불러요.
import { COMPETENCIES, SKILLS, TOOL_NAMES, isGap, type JobId } from "./pro-competencies.ts";
import { lawGuides } from "./law-guides.ts";
import { HELP, WORLD_TOOLS, type Area, type Country } from "../lib/world-law-intake-2026.ts";

export const OFFICE_AS_OF = "2026-11-23";
export type BaseRoomId = "tax" | "labor" | "admin" | "legal" | "trade" | "plan";
/** 한국 본관에만 있는 방 (2026-11-23, CHOSEUN "다른 사무소·다른 직업"): 보험·부동산·창업경영·복지의료. 해외 층에는 아직 없어요. */
export type KrRoomId = "insurance" | "realty" | "biz" | "welfare";
export type RoomId = BaseRoomId | KrRoomId;
export type OfficeLocale = "ko" | "en" | "ja" | "fr" | "es" | "zh";
export type FloorId = "KR" | Country | "CA" | "AU";
export type OfficeTool = { href: string; title: string; who: "pro" | "public"; mcp?: string };
export type OfficeSkill = { id: string; zip: string };
export type Room = { id: RoomId; tools: OfficeTool[]; skills: OfficeSkill[]; help: string[]; gaps: number };
export type Floor = { id: FloorId; flag: string; mcp: string; rooms: Room[] };

export const ROOMS: BaseRoomId[] = ["tax", "labor", "admin", "legal", "trade", "plan"];
export const KR_ROOMS: RoomId[] = ["tax", "labor", "admin", "legal", "trade", "insurance", "realty", "biz", "welfare", "plan"];
export const ALL_ROOM_IDS: RoomId[] = KR_ROOMS;
const zip = (dir: string) => `/downloads/${dir === "kr-tax-advisor" ? "oiyo-kr-tax-advisor" : dir}-skill.zip`;

// ── 한국 본관: 직업 → 방 ──
const KR_JOBS: Record<Exclude<RoomId, "plan">, JobId[]> = { tax: ["tax", "cpa"], labor: ["labor", "safety"], admin: ["admin"], legal: ["court", "family", "patent"], trade: ["customs"], insurance: ["actuary", "adjuster", "agent"], realty: ["broker", "appraiser", "architect", "housing"], biz: ["mgmt", "franchise"], welfare: ["social", "medic"] };
const KR_HELP: Record<Exclude<RoomId, "plan">, string[]> = {
  tax: ["국세상담센터 126", "홈택스 상담·전자신고"],
  labor: ["고용노동부 고객상담센터 1350", "근로복지공단 1588-0075"],
  admin: ["정부민원안내콜센터 110", "정부24 민원"],
  legal: ["대한법률구조공단 132", "법원 전자소송·인터넷등기소"],
  trade: [],
  insurance: ["금융감독원 1332 (보험 민원·분쟁조정)", "내보험다보여·내보험찾아줌"],
  realty: ["주택도시보증공사 1566-9009", "대한법률구조공단 132 (주택임대차분쟁조정)", "인터넷등기소"],
  biz: ["중소기업 통합콜센터 1357", "소상공인시장진흥공단 1588-5302"],
  welfare: ["보건복지상담센터 129", "복지로", "한국의료분쟁조정중재원 1670-2545"],
};
// 사무소에서 만든 보충 도구(상담 실무용). 맨 앞에 보여요.
const KR_OFFICE_TOOLS: Partial<Record<RoomId, OfficeTool[]>> = {
  tax: [{ href: "/ko/income-tax-filing-mistake-check/", title: "종합소득세 신고 전 실수 점검", who: "public" }, { href: "/ko/client-deadline-board/", title: "고객별 신고 마감 보드", who: "pro" }, { href: "/ko/client-document-request/", title: "고객 자료 요청 문자", who: "pro" }, { href: "/ko/life-event-navigator/#misreport", title: "3.3%로 잘못 신고됐을 때", who: "public" }, { href: "/ko/year-end-settlement-consult-prep/", title: "연말정산 준비서", who: "public" }, { href: "/ko/inheritance-consult-prep/", title: "상속 상담 준비서", who: "public" }, { href: "/ko/midyear-leaver-year-end-settlement/", title: "중도퇴사자 연말정산 미리보기", who: "public" }, { href: "/ko/simplified-withholding-tax-calculator/", title: "간이세액표 월 원천징수", who: "pro" }, { href: "/ko/free-expert-representation-check/", title: "국선대리인 요건 확인", who: "public" }, { href: "/ko/capital-gains-necessary-expenses-check/", title: "양도세 필요경비 점검", who: "public" }],
  labor: [{ href: "/ko/employment-contract-checker/", title: "근로계약서 점검", who: "public" }, { href: "/ko/worker-status-check/", title: "근로자성 점검 (프리랜서·3.3%)", who: "public" }, { href: "/ko/life-event-navigator/#unpaid", title: "임금체불 때 할 일", who: "public" }, { href: "/ko/job-exit-consult-prep/", title: "퇴사·해고·체불 상담 준비서", who: "public" }, { href: "/ko/life-event-navigator/#injury", title: "산재 때 할 일", who: "public" }, { href: "/ko/quit-one-stop-calculator/", title: "퇴사 원스톱 (퇴직금·세금·실업급여)", who: "public" }, { href: "/ko/join-leave-month-insurance-calculator/", title: "입사·퇴사 달 4대보험료", who: "pro" }, { href: "/ko/payroll-ledger-builder/", title: "급여대장 만들기", who: "pro" }, { href: "/ko/annual-leave-ledger/", title: "연차 관리대장", who: "pro" }, { href: "/ko/free-expert-representation-check/", title: "노동위원회 무료 대리 요건", who: "public" }],
  admin: [{ href: "/ko/job-desk/", title: "직업별 세금·노무 안내", who: "public" }, { href: "/ko/before-expert-visit/", title: "전문가 상담 전 준비", who: "public" }, { href: "/ko/consult-memo-builder/", title: "상담 메모 만들기", who: "public" }, { href: "/ko/life-event-navigator/#refund", title: "온라인 구매 환불 거절", who: "public" }, { href: "/ko/life-event-navigator/", title: "인생 사건 내비", who: "public" }],
  insurance: [{ href: "/ko/insurance-claim-denied-consult-prep/", title: "보험금 거절 상담 준비서", who: "public" }, { href: "/ko/life-event-navigator/#accident", title: "교통사고 때 할 일", who: "public" }],
  realty: [{ href: "/ko/property-contract-writer/", title: "부동산 계약서 작성 도우미", who: "public" }, { href: "/ko/life-event-navigator/#homebuy", title: "집 살 때 할 일·기한", who: "public" }, { href: "/ko/job-desk/#landlord", title: "집주인 창구", who: "public" }, { href: "/ko/life-event-navigator/#move", title: "이사·전월세 때 할 일", who: "public" }, { href: "/ko/deposit-return-consult-prep/", title: "보증금 반환 상담 준비서", who: "public" }, { href: "/ko/housing-lease-report-checker/", title: "전월세 신고·과태료", who: "public" }, { href: "/ko/capital-gains-necessary-expenses-check/", title: "양도세 필요경비 점검", who: "public" }, { href: "/ko/appraisal-fee-calculator/", title: "감정평가 수수료", who: "public" }, { href: "/ko/life-event-navigator/#shoplease", title: "상가 임대차·권리금", who: "public" }],
  legal: [{ href: "/ko/legal-aid-eligibility-check/", title: "법률구조공단 소송지원 대상", who: "public" }, { href: "/ko/demand-letter-builder/", title: "내용증명 작성 도우미", who: "public" }, { href: "/ko/unpaid-loan-consult-prep/", title: "빌려준 돈 상담 준비서", who: "public" }, { href: "/ko/life-event-navigator/#lend", title: "빌려준 돈 못 받을 때", who: "public" }, { href: "/ko/life-event-navigator/#divorce", title: "이혼할 때 할 일·기한", who: "public" }, { href: "/ko/inheritance-consult-prep/", title: "상속 상담 준비서", who: "public" }, { href: "/ko/debt-crisis-consult-prep/", title: "빚·생활위기 상담 준비서", who: "public" }, { href: "/ko/life-event-navigator/#fraud", title: "보이스피싱·사기 피해", who: "public" }],
  biz: [{ href: "/ko/life-event-navigator/#startbiz", title: "사업 시작할 때 할 일", who: "public" }, { href: "/ko/life-event-navigator/#closebiz", title: "폐업할 때 할 일", who: "public" }, { href: "/ko/job-desk/#cafe", title: "가게 사장 창구", who: "public" }, { href: "/ko/business-must-do-checklist/", title: "사업자 필수 할 일", who: "public" }],
  welfare: [{ href: "/ko/debt-crisis-consult-prep/", title: "빚·생활위기 상담 준비서", who: "public" }, { href: "/ko/health-insurance-dependent-checker/", title: "건강보험 피부양자 자격", who: "public" }],
};
const krTitle = (slug: string) => TOOL_NAMES[slug] ?? lawGuides.find((g) => g.slug === slug)?.title ?? slug;
function krRoom(id: Exclude<RoomId, "plan">): Room {
  const list = COMPETENCIES.filter((c) => KR_JOBS[id].includes(c.job));
  const seen = new Map<string, OfficeTool>();
  for (const c of list) for (const s of c.tools) {
    const who = c.audience.includes("public") ? "public" : "pro";
    const prev = seen.get(s);
    if (!prev) seen.set(s, { href: `/ko/${s}/`, title: krTitle(s), who });
    else if (who === "public") prev.who = "public";
  }
  const skills = [...new Set(list.flatMap((c) => c.skills))].filter((s) => SKILLS[s]).map((s) => ({ id: s, zip: SKILLS[s].zip }));
  const own = KR_OFFICE_TOOLS[id] ?? [];
  const tools = [...own, ...[...seen.values()].filter((t) => !own.some((o) => o.href === t.href))];
  return { id, tools, skills, help: KR_HELP[id], gaps: list.filter(isGap).length };
}

// ── 해외 층: 분야(area) → 방 ──
const AREA_ROOM: Record<Area, Exclude<BaseRoomId, "plan" | "trade">> = { tax: "tax", labor: "labor", tenancy: "admin", consumer: "admin", claims: "legal" };
const COUNTRY_TAX_SKILL: Partial<Record<FloorId, string[]>> = {
  JP: ["oiyo-jp-tax-guide"], US: ["oiyo-us-tax-guide"], FR: ["oiyo-fr-tax-guide"], ES: ["oiyo-es-tax-guide"], CN: ["oiyo-cn-tax-guide"], UK: ["oiyo-uk-tax-guide"], TW: ["oiyo-tw-tax-guide"], DE: ["oiyo-de-guide"], SG: ["oiyo-sg-guide"], CA: ["oiyo-ca-guide"], AU: ["oiyo-au-guide"],
};
// Which countries each world skill really covers (from each SKILL.md description, 2026-11-23). A skill shows only on floors it covers.
const WORLD_ROOM_SKILLS: Record<Exclude<BaseRoomId, "plan" | "trade">, [string, FloorId[]][]> = {
  tax: [["oiyo-world-tax-season-guide", ["US", "JP", "CA", "AU"]], ["oiyo-world-local-rules-guide", ["DE", "CN", "TW", "FR", "ES", "UK", "US", "CA", "AU", "SG"]], ["oiyo-world-take-home-guide", ["JP", "UK", "US", "FR", "ES"]], ["oiyo-world-withholding-guide", ["JP", "US", "FR", "ES", "TW", "DE"]], ["oiyo-world-corporate-tax-guide", ["JP", "UK", "US", "FR", "ES", "DE"]], ["oiyo-small-business-vat-guide", ["DE", "SG"]], ["oiyo-world-einvoice-guide", ["FR", "JP", "ES"]], ["oiyo-world-tax-residency-guide", ["US", "UK", "ES", "TW", "JP", "FR"]], ["oiyo-world-abroad-money-guide", ["AU", "CA", "US", "JP", "UK"]], ["oiyo-world-company-calendar", ["JP", "UK", "US", "FR"]]],
  labor: [["oiyo-world-labor-guide", ["JP", "UK", "US", "FR", "ES", "CN", "TW"]], ["oiyo-labor-practice-guide", ["JP", "UK"]], ["oiyo-world-employer-cost-guide", ["JP", "UK", "US", "ES"]], ["oiyo-world-parental-pay-guide", ["UK", "JP", "DE"]]],
  admin: [["oiyo-world-tenancy-guide", ["JP", "UK", "US", "FR", "ES", "CN", "TW"]], ["oiyo-world-consumer-guide", ["JP", "UK", "FR", "ES", "CN", "TW", "US"]], ["oiyo-world-home-purchase-guide", ["UK", "JP", "FR", "ES", "CN"]], ["oiyo-world-immigration-points-guide", ["CA", "AU", "JP", "UK"]]],
  legal: [["oiyo-world-claims-guide", ["JP", "UK", "US", "FR", "TW", "CN"]], ["oiyo-world-inheritance-guide", ["JP", "UK", "US", "FR", "TW"]], ["oiyo-world-late-payment-guide", ["DE", "FR", "ES", "UK"]], ["oiyo-court-fee-guide", ["JP", "DE"]], ["oiyo-fresh-start-guide", ["TW", "ES"]], ["oiyo-de-everyday-law-guide", ["DE"]]],
};
const EXTRA: Record<"CA" | "AU", OfficeTool[]> = {
  CA: [
    { href: "/en/canada-ei-regular-benefits-calculator/", title: "EI regular benefits: weekly amount (2026, 2027)", who: "public", mcp: "calculate_ca_ei_regular_benefit" },
    { href: "/en/ontario-child-support-calculator/", title: "Ontario child support: 2025 table amount", who: "public", mcp: "calculate_world_child_support" },
    { href: "/en/ontario-electricity-price-plan-calculator/", title: "Ontario electricity: Time-of-Use vs Ultra-Low vs Tiered (Nov 2026)", who: "public", mcp: "calculate_world_energy_bill" },
    { href: "/en/ontario-rent-deposit-interest-increase-calculator/", title: "Ontario rent deposit and rent increase", who: "public", mcp: "check_ca_rent_deposit_increase" },
    { href: "/en/canada-student-loan-repayment-calculator/", title: "Canada Student Loan repayment and RAP", who: "public", mcp: "calculate_world_student_loan_repayment" },
    { href: "/en/canada-corporation-t2-annual-return-deadlines/", title: "Corporation deadlines: T2, balance owing, annual return", who: "pro", mcp: "check_world_company_calendar" },
    { href: "/en/ontario-small-claims-limitation-deadline/", title: "Ontario small claims: $50,000 and the 2-year limit", who: "public", mcp: "check_world_limitation_small_claims" },
    { href: "/en/ontario-land-transfer-tax-calculator/", title: "Ontario land transfer tax", who: "public", mcp: "calculate_world_home_purchase_or_sale_tax" },
    { href: "/en/canada-take-home-pay-calculator-2026/", title: "Take-home pay 2026 (federal, Ontario, BC, Alberta)", who: "public", mcp: "calculate_ca_take_home" },
    { href: "/en/canada-mortgage-stress-test-calculator/", title: "Mortgage stress test", who: "public" },
    { href: "/en/canada-federal-vacation-calculator/", title: "Federal vacation pay", who: "public" },
    { href: "/en/canada-federal-holiday-pay-calculator/", title: "Federal holiday pay", who: "public" },
    { href: "/en/canada-vacation-planner-2027/", title: "Where to put vacation days in 2027", who: "public" },
    { href: "/en/canada-child-benefit-calculator-2026-27/", title: "Canada child benefit, July 2026 to June 2027", who: "public" },
    { href: "/en/canada-rrsp-tfsa-fhsa-contribution-room-calculator/", title: "RRSP, TFSA and FHSA contribution room", who: "public", mcp: "calculate_ca_registered_plan_room" },
    { href: "/en/canada-cpp-ei-contributions-calculator-2026/", title: "CPP, CPP2 and EI contributions 2026", who: "public", mcp: "calculate_ca_cpp_ei" },
    { href: "/en/canada-self-employed-tax-cpp-calculator-2026/", title: "Self-employed: CPP and income tax to set aside", who: "public", mcp: "calculate_ca_self_employed_tax" },
    { href: "/en/canada-gst-hst-registration-threshold-check/", title: "GST/HST registration: $30,000 small supplier check", who: "public", mcp: "check_ca_gst_hst_registration" },
    { href: "/en/canada-federal-termination-notice-severance-calculator/", title: "Federal termination notice and severance pay", who: "public", mcp: "calculate_ca_federal_termination" },
    { href: "/en/canada-tax-residency-status-check/", title: "Tax residency status: ties, 183 days and treaty", who: "public", mcp: "check_ca_tax_residency" },
    { href: "/en/canada-oas-pension-outside-canada-calculator/", title: "Old Age Security outside Canada: 20-year rule and tax", who: "public", mcp: "calculate_ca_oas_abroad" },
    { href: "/en/canada-express-entry-crs-calculator/", title: "Express Entry CRS score (new points from 3 Nov 2026)", who: "public", mcp: "calculate_ca_crs_score" },
    { href: "/en/canada-federal-minimum-wage-check/", title: "Federal minimum wage check", who: "public", mcp: "check_ca_minimum_wage" },
    { href: "/en/canada-ei-maternity-parental-calculator/", title: "EI maternity and parental benefits", who: "public", mcp: "calculate_ca_ei_parental" },
    { href: "/en/canada-corporate-tax-small-business-calculator/", title: "Federal corporate tax (small business deduction)", who: "pro", mcp: "calculate_ca_corporate_tax" },
    { href: "/en/canada-cca-depreciation-calculator/", title: "CCA by class (half-year rule)", who: "pro", mcp: "calculate_ca_cca" },
    { href: "/en/canada-tax-deadlines-2027/", title: "CRA deadlines 2027", who: "public", mcp: "get_ca_tax_calendar" },
    { href: "/en/ontario-contract-cooling-off-calculator/", title: "Ontario contract cooling-off", who: "public", mcp: "check_ca_cooling_off" },
    { href: "/en/canada-employer-payroll-cost-calculator/", title: "Employer payroll cost (CPP, EI)", who: "public", mcp: "calculate_ca_employer_cost" },
    { href: "/en/canada-part-xiii-non-resident-tax-calculator/", title: "Canada Part XIII withholding", who: "public", mcp: "check_ca_withholding" },
    { href: "/en/canada-final-return-deadline-after-death/", title: "Canada final return after a death", who: "public", mcp: "get_ca_estate_return_deadlines" },
    { href: "/en/canada-consumer-proposal-eligibility-check/", title: "Canada consumer proposal", who: "public", mcp: "check_ca_debt_relief_options" },
  ],
  AU: [
    { href: "/en/australia-medicare-levy-surcharge-calculator/", title: "Medicare levy surcharge (2025-26, 2026-27)", who: "public", mcp: "calculate_au_medicare_levy_surcharge" },
    { href: "/en/australia-child-support-calculator/", title: "Child support: basic formula (2026)", who: "public", mcp: "calculate_world_child_support" },
    { href: "/en/australia-default-market-offer-check/", title: "Electricity: your plan vs the 2026-27 reference price", who: "public", mcp: "calculate_world_energy_bill" },
    { href: "/en/australia-baby-vaccination-schedule-dates/", title: "Baby and child vaccination dates (NIP schedule)", who: "public", mcp: "get_world_vaccination_schedule" },
    { href: "/en/australia-medicare-safety-net-2026-calculator/", title: "Medicare Safety Net 2026: distance to threshold", who: "public", mcp: "calculate_world_medical_cost_cap" },
    { href: "/en/australia-sole-trader-tax-offset-calculator/", title: "Sole trader tax and small business offset", who: "public", mcp: "calculate_world_self_employed_tax" },
    { href: "/en/australia-asic-annual-review-deadlines/", title: "ASIC annual review: 28 days and fee date", who: "pro", mcp: "check_world_company_calendar" },
    { href: "/en/nsw-debt-claim-time-limit-small-claims/", title: "NSW debt claim: 6 years and small claims", who: "public", mcp: "check_world_limitation_small_claims" },
    { href: "/en/australia-mortgage-serviceability-buffer-calculator/", title: "Home loan repayment and the 3-point buffer", who: "public", mcp: "calculate_world_mortgage_rules" },
    { href: "/en/australia-take-home-pay-calculator-2026-27/", title: "Take-home pay 2026-27 (tax, Medicare, super)", who: "public", mcp: "calculate_au_take_home" },
    { href: "/en/australia-job-offer-comparison/", title: "Job offer comparison", who: "public" },
    { href: "/en/australia-annual-leave-accrual-calculator/", title: "Annual leave accrual", who: "public" },
    { href: "/en/australia-annual-leave-planner-2027/", title: "Where to put annual leave in 2027", who: "public" },
    { href: "/en/australia-family-tax-benefit-a-calculator-2026-27/", title: "Family Tax Benefit Part A from 1 July 2026", who: "public" },
    { href: "/en/australia-help-debt-repayment-calculator-2026-27/", title: "HELP debt repayment 2026–27", who: "public", mcp: "calculate_au_help_repayment" },
    { href: "/en/australia-stamp-duty-calculator-nsw-qld/", title: "Stamp duty: NSW and Queensland", who: "public", mcp: "calculate_au_transfer_duty" },
    { href: "/en/australia-redundancy-pay-calculator/", title: "Redundancy pay and notice", who: "public", mcp: "calculate_au_redundancy_pay" },
    { href: "/en/australia-gst-registration-threshold-check/", title: "GST registration: $75,000 threshold check", who: "public", mcp: "check_au_gst_registration" },
    { href: "/en/australia-rental-bond-maximum-check/", title: "Rental bond maximum: Queensland and Victoria", who: "public", mcp: "check_au_rental_bond" },
    { href: "/en/australia-tax-residency-tests-check/", title: "Tax residency: resides, domicile and 183-day tests", who: "public", mcp: "check_au_tax_residency" },
    { href: "/en/australia-skilled-visa-points-calculator/", title: "Skilled visa points (subclass 189 table)", who: "public", mcp: "calculate_au_skilled_points" },
    { href: "/en/australia-national-minimum-wage-check/", title: "National Minimum Wage check", who: "public", mcp: "check_au_minimum_wage" },
    { href: "/en/australia-parental-leave-pay-calculator/", title: "Parental Leave Pay", who: "public", mcp: "calculate_au_parental_leave_pay" },
    { href: "/en/australia-company-tax-rate-calculator/", title: "Company tax: 25% or 30%", who: "pro", mcp: "calculate_au_company_tax" },
    { href: "/en/australia-instant-asset-write-off-calculator/", title: "Instant asset write-off and pool", who: "pro", mcp: "calculate_au_small_business_depreciation" },
    { href: "/en/australia-tax-due-dates-2026-27/", title: "ATO due dates 2026-27", who: "public", mcp: "get_au_tax_calendar" },
    { href: "/en/australia-unsolicited-sale-cooling-off/", title: "Door-to-door and phone sale cooling-off", who: "public", mcp: "check_au_cooling_off" },
    { href: "/en/australia-employer-super-cost-calculator/", title: "Employer cost with super", who: "public", mcp: "calculate_au_employer_cost" },
    { href: "/en/australia-non-resident-withholding-tax-calculator/", title: "Australia non-resident withholding", who: "public", mcp: "check_au_withholding" },
    { href: "/en/australia-inherited-house-cgt-exemption-check/", title: "Australia inherited house CGT", who: "public", mcp: "check_au_inherited_house_cgt" },
    { href: "/en/australia-debt-agreement-eligibility-check/", title: "Australia debt agreement", who: "public", mcp: "check_au_debt_relief_options" },
  ],
};
const EXTRA_ROOM: Record<string, Exclude<BaseRoomId, "plan" | "trade">> = { "canada-ei-regular-benefits-calculator": "labor", "australia-medicare-levy-surcharge-calculator": "tax", "australia-default-market-offer-check": "admin", "australia-child-support-calculator": "legal", "ontario-electricity-price-plan-calculator": "admin", "ontario-child-support-calculator": "legal", "australia-baby-vaccination-schedule-dates": "admin", "australia-medicare-safety-net-2026-calculator": "admin", "ontario-rent-deposit-interest-increase-calculator": "legal", "canada-student-loan-repayment-calculator": "admin", "australia-sole-trader-tax-offset-calculator": "tax", "ontario-small-claims-limitation-deadline": "legal", "nsw-debt-claim-time-limit-small-claims": "legal", "australia-debt-agreement-eligibility-check": "legal", "canada-consumer-proposal-eligibility-check": "legal", "australia-employer-super-cost-calculator": "labor", "canada-employer-payroll-cost-calculator": "labor", "australia-unsolicited-sale-cooling-off": "legal", "ontario-contract-cooling-off-calculator": "legal", "australia-parental-leave-pay-calculator": "labor", "canada-ei-maternity-parental-calculator": "labor", "australia-national-minimum-wage-check": "labor", "canada-federal-minimum-wage-check": "labor", "canada-oas-pension-outside-canada-calculator": "admin", "canada-tax-residency-status-check": "tax", "australia-tax-residency-tests-check": "tax", "canada-express-entry-crs-calculator": "admin", "australia-skilled-visa-points-calculator": "admin", "australia-redundancy-pay-calculator": "labor", "australia-stamp-duty-calculator-nsw-qld": "admin", "australia-rental-bond-maximum-check": "legal", "canada-cpp-ei-contributions-calculator-2026": "labor", "canada-federal-termination-notice-severance-calculator": "labor", "canada-mortgage-stress-test-calculator": "admin", "canada-federal-vacation-calculator": "labor", "canada-federal-holiday-pay-calculator": "labor", "australia-job-offer-comparison": "labor", "australia-annual-leave-accrual-calculator": "labor", "canada-vacation-planner-2027": "labor", "australia-annual-leave-planner-2027": "labor", "canada-child-benefit-calculator-2026-27": "admin", "australia-family-tax-benefit-a-calculator-2026-27": "admin", "australia-mortgage-serviceability-buffer-calculator": "admin" };
const rel = (url: string) => url.replace("https://tools.oiyo.net", "");
// 나라별 페이지 중 WORLD_TOOLS 목록에 빠져 어느 방에도 안 보이던 것(2026-11-23 점검, 21개). 새 계산 없음, 연결만 해요.
const WORLD_EXTRA: Partial<Record<FloorId, Partial<Record<Exclude<BaseRoomId, "plan" | "trade">, OfficeTool[]>>>> = {
  CN: { admin: [{ href: "/zh/china-national-student-loan-repayment-calculator/", title: "国家助学贷款还款", who: "public", mcp: "calculate_world_student_loan_repayment" }, { href: "/zh/china-childcare-subsidy-3600-calculator/", title: "育儿补贴：每孩每年3600元", who: "public", mcp: "calculate_world_child_benefit" }], legal: [{ href: "/zh/china-private-loan-interest-cap-calculator/", title: "民间借贷利率上限", who: "public", mcp: "check_cn_private_loan_interest_cap" }, { href: "/zh/china-statutory-inheritance-share-calculator/", title: "法定继承份额", who: "public", mcp: "calculate_cn_inheritance_shares" }], tax: [{ href: "/zh/china-tax-resident-183-days-check/", title: "居民个人判定：住所或183天", who: "public", mcp: "check_world_tax_residency" }, { href: "/zh/china-annual-report-cit-deadline-calendar/", title: "企业年报与汇算清缴期限", who: "pro", mcp: "check_world_company_calendar" }, { href: "/zh/china-non-resident-enterprise-withholding-tax/", title: "非居民企业源泉扣缴", who: "public", mcp: "check_cn_withholding" }, { href: "/zh/china-tax-agent-scope/", title: "谁可以代办涉税业务？涉税专业服务与免费办税渠道", who: "public" }, { href: "/zh/china-year-end-bonus-tax-comparison/", title: "年终奖个税：单独计税和并入综合所得比较", who: "public", mcp: "compare_cn_year_end_bonus_tax" }, { href: "/zh/china-annual-tax-settlement-refund-estimator/", title: "个税汇算清缴退税补税估算", who: "public", mcp: "estimate_cn_annual_tax_settlement" }], labor: [{ href: "/zh/china-minimum-wage-check/", title: "最低工资核对", who: "public", mcp: "check_cn_minimum_wage" }, { href: "/zh/china-employer-social-insurance-housing-fund-cost/", title: "五险一金单位成本计算", who: "pro", mcp: "calculate_cn_employer_social_insurance_cost" }] },
  DE: { legal: [{ href: "/de/prozesskostenhilfe-rechner-raten-2026/", title: "Prozesskostenhilfe: Raten nach § 115 ZPO", who: "public", mcp: "check_world_legal_aid_eligibility" }], admin: [{ href: "/de/kfz-steuer-rechner-2026/", title: "Kfz-Steuer: Hubraum, CO2-Staffel, Elektroauto", who: "public", mcp: "calculate_world_vehicle_tax" }, { href: "/de/baufinanzierung-rechner-kuendigung-489-bgb/", title: "Baufinanzierung und Kündigung nach § 489 BGB", who: "public", mcp: "calculate_world_mortgage_rules" }, { href: "/de/bafoeg-rueckzahlung-rechner/", title: "BAföG-Rückzahlung", who: "public", mcp: "calculate_world_student_loan_repayment" }, { href: "/de/zuzahlung-belastungsgrenze-rechner-2026/", title: "Belastungsgrenze für Zuzahlungen", who: "public", mcp: "calculate_world_medical_cost_cap" }], tax: [{ href: "/de/pendlerpauschale-homeoffice-rechner-2026/", title: "Pendlerpauschale & Homeoffice-Pauschale 2026", who: "public", mcp: "calculate_de_commute_home_office_deduction" }, { href: "/de/verspaetungszuschlag-rechner/", title: "Verspätungszuschlag (§ 152 AO)", who: "public", mcp: "calculate_de_late_filing_surcharge" }, { href: "/de/gewerbesteuer-rechner-einzelunternehmer-2026/", title: "Gewerbesteuer-Rechner mit Anrechnung", who: "pro", mcp: "calculate_world_self_employed_tax" }, { href: "/de/unbeschraenkte-steuerpflicht-wohnsitz-6-monate/", title: "Unbeschränkte Steuerpflicht: Wohnsitz oder 6 Monate", who: "public", mcp: "check_world_tax_residency" }, { href: "/de/steuererklaerung-unterlagen-anfordern/", title: "Steuererklärung: Unterlagen beim Mandanten anfordern", who: "pro" }, { href: "/de/steuerkalender-2026/", title: "Steuerkalender 2026", who: "pro", mcp: "get_de_tax_calendar" }, { href: "/de/kleinunternehmer-grenze-rechner/", title: "Kleinunternehmer-Grenze prüfen (§ 19 UStG)", who: "pro" }, { href: "/de/afa-rechner-2026/", title: "AfA-Rechner 2026", who: "pro", mcp: "calculate_de_afa" }, { href: "/de/grunderwerbsteuer-rechner-bundeslaender/", title: "Grunderwerbsteuer-Rechner", who: "public", mcp: "calculate_de_grunderwerbsteuer" }, { href: "/de/arbeitgeberkosten-rechner-2026/", title: "Arbeitgeberkosten-Rechner 2026", who: "pro", mcp: "calculate_de_employer_cost" }, { href: "/de/minijob-rechner-2026/", title: "Minijob-Rechner 2026", who: "public", mcp: "calculate_de_minijob" }, { href: "/de/erstgespraech-mandant-checkliste/", title: "Erstgespräch mit Mandanten: Checkliste", who: "pro" }, { href: "/de/kindergeld-rechner-2026/", title: "Kindergeld-Rechner 2026", who: "public" }], labor: [
    { href: "/de/germany-annual-leave-minimum/", title: "Gesetzlicher Mindesturlaub bei fester Arbeitswoche", who: "public" },
    { href: "/de/germany-gross-offer-comparison/", title: "Bestätigte Brutto-Gehaltsangebote vergleichen", who: "public" },
    { href: "/de/germany-work-rest-guide/", title: "Arbeitszeit und Ruhezeiten: Unterlagen prüfen", who: "public" },
  ] },
  ES: { admin: [{ href: "/es/copago-farmaceutico-2026-tope-mensual/", title: "Copago farmacéutico 2026: tope mensual", who: "public", mcp: "calculate_world_medical_cost_cap" }, { href: "/es/complemento-ayuda-infancia-capi-2026/", title: "Complemento de ayuda para la infancia 2026", who: "public", mcp: "calculate_world_child_benefit" }, { href: "/es/hipoteca-cuota-comision-amortizacion-anticipada/", title: "Hipoteca: cuota y comisión por amortizar", who: "public", mcp: "calculate_world_mortgage_rules" }], tax: [{ href: "/es/plusvalia-municipal-calculo/", title: "Plusvalía municipal: cálculo", who: "public", mcp: "calculate_es_plusvalia_municipal" }, { href: "/es/renta-devolucion-estimacion/", title: "Renta: ¿a devolver o a pagar?", who: "public", mcp: "estimate_es_renta_result" }, { href: "/es/renta-documentacion-pedir-cliente/", title: "Renta: documentación que pedir al cliente", who: "pro" }, { href: "/es/primera-consulta-cliente-cuestionario/", title: "Primera consulta con el cliente: cuestionario", who: "pro" }], labor: [{ href: "/es/permiso-nacimiento-20-semanas-calcular/", title: "Permiso por nacimiento: semanas y prestación", who: "public", mcp: "calculate_es_birth_leave" }, { href: "/es/salario-minimo-2026-2027-comprobar/", title: "Salario mínimo 2026 y 2027", who: "public", mcp: "check_es_minimum_wage" }, 
    { href: "/es/calculo-paro-prestacion-desempleo/", title: "Cálculo del paro", who: "public", mcp: "calculate_es_unemployment_benefit" },
    { href: "/es/spain-final-pay-checklist/", title: "Revisar el finiquito: documentos y conceptos", who: "public" },
    { href: "/es/spain-salary-payments-comparison/", title: "Comparar salario en 12 o 14 pagas: bruto anual", who: "public" },
  ] },
  FR: { tax: [{ href: "/fr/simulateur-pret-immobilier-taux-endettement-35/", title: "Prêt immobilier : taux d'effort de 35 %", who: "public", mcp: "calculate_world_mortgage_rules" }, { href: "/fr/frais-de-notaire-calcul-2026/", title: "Frais de notaire : droits, émoluments et TVA", who: "public", mcp: "calculate_fr_notary_fees" }, { href: "/fr/declaration-revenus-pieces-a-demander-client/", title: "Déclaration de revenus : pièces à demander au client", who: "pro" }, { href: "/fr/premier-rendez-vous-client-questionnaire/", title: "Premier rendez-vous client : questionnaire", who: "pro" }], labor: [{ href: "/fr/conge-maternite-indemnites-2026/", title: "Congé maternité : durée et indemnités", who: "public", mcp: "calculate_fr_maternity_pay" }, { href: "/fr/smic-2026-verifier-salaire-minimum/", title: "SMIC 2026 : vérifier son salaire", who: "public", mcp: "check_fr_minimum_wage" }, { href: "/fr/allocation-chomage-are-calcul/", title: "Allocation chômage (ARE) : montant", who: "public", mcp: "calculate_fr_unemployment_benefit" }, { href: "/fr/cout-employeur-cotisations-patronales-2026/", title: "Coût employeur 2026", who: "pro", mcp: "calculate_fr_employer_cost" }, { href: "/fr/france-resignation-notice-guide/", title: "Trouver son préavis de démission", who: "public" }, { href: "/fr/offres-emploi-public-par-departement/", title: "Offres d'emploi public par département", who: "public" }], legal: [{ href: "/fr/saisie-sur-salaire-bareme-2026/", title: "Saisie sur salaire", who: "public", mcp: "calculate_fr_garnishment" }, { href: "/fr/aide-juridictionnelle-plafonds-2026/", title: "Aide juridictionnelle : plafonds 2026", who: "public" }], admin: [{ href: "/fr/calendrier-vaccinal-bebe-dates/", title: "Calendrier vaccinal : date de chaque vaccin", who: "public", mcp: "get_world_vaccination_schedule" }, { href: "/fr/franchise-medicale-participation-forfaitaire-plafond-2026/", title: "Franchises médicales : plafond de 70 € par an", who: "public", mcp: "calculate_world_medical_cost_cap" }, { href: "/fr/pret-etudiant-garanti-etat-calcul/", title: "Prêt étudiant garanti par l'État", who: "public", mcp: "calculate_world_student_loan_repayment" }, { href: "/fr/allocations-familiales-calcul-2026/", title: "Allocations familiales 2026 : montant", who: "public" }] },
  JP: { admin: [{ href: "/ja/jidoshazei-keisan-2026/", title: "自動車税（種別割）の年税額", who: "public", mcp: "calculate_world_vehicle_tax" }, { href: "/ja/jasso-shotoku-rendo-henkan-keisan/", title: "JASSO所得連動返還の月額", who: "public", mcp: "calculate_world_student_loan_repayment" }, { href: "/ja/kogaku-ryoyohi-keisan-2026-08/", title: "高額療養費の上限（令和8年8月〜）", who: "public", mcp: "calculate_world_medical_cost_cap" }, { href: "/en/japan-highly-skilled-professional-points-calculator/", title: "Highly Skilled Professional visa points (70-point check)", who: "public", mcp: "calculate_jp_hsp_points" }], tax: [{ href: "/ja/kakutei-shinkoku-hitsuyo-hantei/", title: "確定申告が必要かの判定", who: "public", mcp: "check_jp_tax_return_required" }, { href: "/en/leaving-country-tax-checklist/", title: "Leaving the country: tax checklist with dates", who: "public", mcp: "plan_leaving_country_tax" }, { href: "/en/japan-foreign-tax-credit-limit-calculator/", title: "Foreign tax credit limit (外国税額控除)", who: "public", mcp: "calculate_jp_foreign_tax_credit" }, { href: "/ja/tax-return-document-request-letter/", title: "確定申告の書類依頼文メーカー", who: "pro" }, { href: "/ja/first-consultation-intake-sheet/", title: "初回相談ヒアリングシート", who: "pro" }], legal: [{ href: "/ja/kyuryo-sashiosae-calculator/", title: "給料差押え計算", who: "public", mcp: "calculate_jp_garnishment" }, { href: "/ja/houterasu-eligibility-check/", title: "法テラスの収入・資産基準チェック", who: "public" }], labor: [
    { href: "/ja/japan-overtime-calculator/", title: "日本の残業・深夜・法定休日手当を計算", who: "public" },
    { href: "/ja/japan-fixed-overtime-comparison/", title: "固定残業代と実際の時間外手当を比較", who: "public" },
  ] },
  SG: { legal: [{ href: "/en/singapore-small-claims-tribunal-limit-deadline/", title: "Small Claims Tribunals: limit and 2-year deadline", who: "public", mcp: "check_world_limitation_small_claims" }, { href: "/en/singapore-debt-repayment-scheme-eligibility/", title: "Singapore Debt Repayment Scheme", who: "public", mcp: "check_sg_debt_relief_options" }, { href: "/en/singapore-intestate-succession-calculator/", title: "Singapore intestate succession", who: "public", mcp: "calculate_sg_intestate_succession" }, { href: "/en/singapore-direct-sales-cooling-off/", title: "Direct sales cooling-off (5 days)", who: "public", mcp: "check_sg_cooling_off" }], tax: [{ href: "/en/singapore-property-tax-calculator/", title: "Property tax from annual value", who: "public", mcp: "calculate_sg_property_tax" }, { href: "/en/singapore-self-employed-medisave-calculator-2026/", title: "Self-employed MediSave (2026)", who: "public", mcp: "calculate_world_self_employed_tax" }, { href: "/en/singapore-tax-residency-183-days-check/", title: "Tax residency: 183 days and IRAS concessions", who: "public", mcp: "check_world_tax_residency" }, { href: "/en/singapore-acra-annual-return-deadline/", title: "ACRA annual return deadline", who: "pro", mcp: "check_world_company_calendar" }, { href: "/en/singapore-non-resident-withholding-tax-calculator/", title: "Singapore non-resident withholding tax", who: "public", mcp: "check_sg_withholding" }, { href: "/en/singapore-capital-allowance-calculator/", title: "Capital allowances: 1 or 3 years", who: "pro", mcp: "calculate_sg_capital_allowance" }, { href: "/en/singapore-corporate-tax-ya2026-calculator/", title: "Corporate tax YA 2026", who: "pro", mcp: "calculate_sg_corporate_tax" }, 
    { href: "/en/singapore-tax-calendar-2026/", title: "Singapore tax calendar 2026: IRAS due dates", who: "pro", mcp: "get_sg_tax_calendar" },
    { href: "/en/singapore-gst-registration-threshold-check/", title: "GST registration: S$1 million threshold check", who: "public", mcp: "calculate_sg_gst_registration" },
    { href: "/en/singapore-bsd-absd-stamp-duty-calculator/", title: "Stamp duty: BSD and ABSD", who: "public", mcp: "calculate_sg_stamp_duty" },
  ], admin: [{ href: "/en/singapore-electricity-tariff-calculator/", title: "Electricity at the SP tariff (Oct–Dec 2026)", who: "public", mcp: "calculate_world_energy_bill" }, { href: "/en/singapore-road-tax-calculator/", title: "Road tax for cars (petrol and electric)", who: "public", mcp: "calculate_world_vehicle_tax" }, { href: "/en/singapore-baby-vaccination-schedule-dates/", title: "Baby and child vaccination dates (NCIS)", who: "public", mcp: "get_world_vaccination_schedule" }, { href: "/en/singapore-child-support-package-calculator/", title: "SG Child Support Package from April 2027", who: "public", mcp: "calculate_world_child_benefit" }, { href: "/en/singapore-tdsr-msr-calculator/", title: "TDSR and MSR: how much home loan fits", who: "public", mcp: "calculate_sg_tdsr" }], labor: [{ href: "/en/singapore-employer-cpf-cost-calculator/", title: "Employer cost (CPF, SDL)", who: "public", mcp: "calculate_sg_employer_cost" }, { href: "/en/singapore-maternity-leave-pay-calculator/", title: "Maternity leave pay (GPML)", who: "public", mcp: "calculate_sg_maternity_leave_pay" }, 
    { href: "/en/singapore-overtime-calculator/", title: "Singapore monthly-rated overtime pay breakdown", who: "public" }, { href: "/en/singapore-annual-leave-entitlement-calculator/", title: "Annual leave: 7 to 14 days", who: "public", mcp: "calculate_sg_overtime_leave_pay" }, { href: "/en/singapore-moe-tuition-fee-loan-calculator/", title: "MOE Tuition Fee Loan repayment", who: "public", mcp: "calculate_world_student_loan_repayment" },
    { href: "/en/singapore-rest-day-pay-calculator/", title: "Singapore rest-day pay: employer vs employee request", who: "public" },
    { href: "/en/singapore-incomplete-month-calculator/", title: "Singapore incomplete-month salary calculator", who: "public" },
    { href: "/en/singapore-annual-leave-planner-2027/", title: "Where to put annual leave in 2027", who: "public" },
  ] },
  TW: {
    admin: [{ href: "/zh/taiwan-vehicle-license-tax-calculator/", title: "使用牌照稅（自用小客車）", who: "public", mcp: "calculate_world_vehicle_tax" }, { href: "/zh/taiwan-overseas-shopping-2000-duty-calculator/", title: "境外網購關稅：2,000元免稅", who: "public", mcp: "calculate_world_parcel_import_duty" }, { href: "/zh/taiwan-student-loan-repayment-calculator/", title: "就學貸款還款試算", who: "public", mcp: "calculate_world_student_loan_repayment" }, { href: "/zh/taiwan-childcare-allowance-calculator/", title: "育兒津貼：每月5,000至7,000元", who: "public", mcp: "calculate_world_child_benefit" }, { href: "/zh/taiwan-youth-home-loan-calculator/", title: "新青安3.0 可貸額度與月付", who: "public", mcp: "calculate_world_mortgage_rules" }],
    tax: [{ href: "/zh/taiwan-professional-practice-income-expense-rate/", title: "執行業務所得：114年度費用標準", who: "public", mcp: "calculate_world_self_employed_tax" }, { href: "/zh/taiwan-company-act-22-1-filing-deadline/", title: "公司法第22條之1 申報期限", who: "pro", mcp: "check_world_company_calendar" }, { href: "/zh/taiwan-profit-seeking-enterprise-income-tax/", title: "營利事業所得稅試算", who: "pro", mcp: "calculate_tw_corporate_tax" }, { href: "/zh/taiwan-tax-agent-scope/", title: "誰可以代理報稅？記帳士、會計師的業務範圍與免費稅務諮詢", who: "public" }, { href: "/zh/taiwan-nhi-supplementary-premium-calculator/", title: "二代健保補充保費試算", who: "public", mcp: "calculate_tw_nhi_supplementary_premium" }, { href: "/zh/taiwan-house-land-income-tax-2-calculator/", title: "房地合一稅 2.0 試算", who: "public", mcp: "calculate_tw_house_land_tax" }],
    labor: [{ href: "/zh/taiwan-parental-leave-allowance-2026/", title: "育嬰留職停薪津貼試算", who: "public", mcp: "calculate_tw_parental_leave_allowance" }, { href: "/zh/taiwan-minimum-wage-2027/", title: "最低工資核對（116年起30,900元）", who: "public", mcp: "check_tw_minimum_wage" }, 
      { href: "/zh/taiwan-employer-labor-health-insurance-cost/", title: "雇主勞健保與勞退成本試算", who: "pro", mcp: "calculate_tw_employer_cost" },
      { href: "/zh/taiwan-annual-leave-calculator/", title: "台灣特休天數與週年制日曆", who: "public" },
      { href: "/zh/taiwan-overtime-pay-calculator/", title: "台灣月薪制加班費：平日、休息日與國定假日", who: "public" },
      { href: "/zh/taiwan-lianjia-2027/", title: "2027年（民國116年）連假與請假攻略", who: "public" },
    ],
  },
  UK: {
    admin: [{ href: "/en/uk-car-tax-calculator-2026/", title: "Car tax (VED) from April 2026", who: "public", mcp: "calculate_world_vehicle_tax" }, { href: "/en/uk-baby-vaccination-schedule-dates/", title: "Baby and child vaccination dates (UKHSA schedule)", who: "public", mcp: "get_world_vaccination_schedule" }, { href: "/en/uk-energy-price-cap-bill-calculator/", title: "Energy price cap: your bill Oct 2026 – Mar 2027", who: "public", mcp: "calculate_world_energy_bill" }, { href: "/en/england-prescription-prepayment-certificate-calculator/", title: "Prescription charges and the PPC (2026/27)", who: "public", mcp: "calculate_world_medical_cost_cap" }, { href: "/en/uk-mortgage-loan-to-income-calculator/", title: "Mortgage payment and the 4.5× LTI line", who: "public", mcp: "calculate_world_mortgage_rules" }, { href: "/en/uk-state-pension-abroad-increase-check/", title: "State Pension abroad: yearly increase by country", who: "public", mcp: "check_uk_state_pension_abroad" }, { href: "/en/uk-skilled-worker-visa-salary-check/", title: "Skilled Worker visa: salary check (£41,700 and going rate)", who: "public", mcp: "check_uk_skilled_worker_salary" }],
    tax: [{ href: "/en/uk-dividend-capital-gains-tax-calculator/", title: "Dividend tax and Capital Gains Tax", who: "public", mcp: "calculate_uk_dividend_capital_gains_tax" }, { href: "/en/uk-non-resident-withholding-tax-calculator/", title: "UK withholding on payments to non-residents", who: "public", mcp: "check_uk_withholding" }, { href: "/en/leaving-country-tax-checklist/", title: "Leaving the country: tax checklist with dates", who: "public", mcp: "plan_leaving_country_tax" }, { href: "/en/uk-making-tax-digital-income-tax-check/", title: "Making Tax Digital for Income Tax: am I in, and from when?", who: "public", mcp: "check_uk_making_tax_digital" }, { href: "/en/uk-self-assessment-client-records-request/", title: "Self Assessment client records request", who: "pro" }, { href: "/en/uk-client-intake-checklist/", title: "UK client intake checklist for a first consultation", who: "pro" }, { href: "/en/uk-tax-adviser-registration-free-help/", title: "Who can deal with HMRC for you? Tax adviser registration and free tax help", who: "public" }],
    labor: [{ href: "/en/uk-annual-leave-planner-2027/", title: "Booking leave around 2027 bank holidays", who: "public" }],
    legal: [{ href: "/en/uk-child-maintenance-calculator/", title: "Child maintenance: how much a week", who: "public", mcp: "calculate_world_child_support" }, { href: "/en/uk-civil-legal-aid-means-test-calculator/", title: "Civil legal aid means test", who: "public", mcp: "check_world_legal_aid_eligibility" }, { href: "/en/uk-debt-relief-options/", title: "UK debt options: DRO, IVA or bankruptcy (England & Wales)", who: "public" }],
  },
  US: {
    tax: [{ href: "/en/us-earned-income-tax-credit-calculator-2026/", title: "Earned Income Tax Credit 2026", who: "public", mcp: "calculate_us_earned_income_credit" }, { href: "/en/us-tips-overtime-senior-deduction-calculator/", title: "Tips, overtime and senior deductions (Schedule 1-A)", who: "public", mcp: "calculate_us_tips_overtime_senior_deduction" }, { href: "/en/us-foreign-earned-income-exclusion-calculator/", title: "Foreign earned income exclusion (2025 and 2026)", who: "public", mcp: "calculate_us_foreign_earned_income_exclusion" }, { href: "/en/us-sales-tax-economic-nexus-by-state/", title: "Sales tax economic nexus by state", who: "public", mcp: "check_us_sales_tax_nexus" }, { href: "/en/us-tax-return-client-document-request/", title: "Client document request for a 1040", who: "pro" }, { href: "/en/us-client-intake-checklist/", title: "US client intake checklist for a first consultation", who: "pro" }, { href: "/en/us-child-tax-credit-calculator-2026/", title: "Child Tax Credit 2026", who: "public" }],
    labor: [{ href: "/en/us-pto-planner-2027/", title: "Where to put PTO in 2027", who: "public" }, { href: "/en/us-federal-jobs-by-state/", title: "Federal jobs by state (open USAJOBS postings)", who: "public" }],
    legal: [{ href: "/en/us-legal-aid-income-eligibility-2026/", title: "Legal aid income limits 2026 (LSC 125%)", who: "public", mcp: "check_world_legal_aid_eligibility" }, { href: "/en/us-wage-garnishment-limit-calculator/", title: "US wage garnishment limit", who: "public", mcp: "calculate_us_garnishment" }, { href: "/en/us-bankruptcy-income-worksheet/", title: "US bankruptcy income worksheet — six-month average", who: "public" }],
    admin: [{ href: "/en/us-de-minimis-suspended-import-duty-calculator/", title: "Import duty after de minimis ended", who: "public", mcp: "calculate_world_parcel_import_duty" }, { href: "/en/us-home-sale-capital-gains-exclusion/", title: "Home sale gain exclusion ($250,000 / $500,000)", who: "public", mcp: "calculate_world_home_purchase_or_sale_tax" }, { href: "/en/us-student-loan-rap-calculator-2026/", title: "Student loan payment under RAP", who: "public", mcp: "calculate_world_student_loan_repayment" }, { href: "/en/us-aca-out-of-pocket-maximum-2026-2027/", title: "ACA out-of-pocket maximum 2026 and 2027", who: "public", mcp: "calculate_world_medical_cost_cap" }],
  },
};
export const WORLD_EXTRA_TOOLS = WORLD_EXTRA;
function worldRoom(fl: FloorId, id: Exclude<BaseRoomId, "plan" | "trade">): Room {
  let tools: OfficeTool[];
  let help: string[] = [];
  if (fl === "CA" || fl === "AU") {
    tools = EXTRA[fl].filter((t) => (EXTRA_ROOM[t.href.split("/")[2]] ?? "tax") === id);
  } else {
    const c = fl as Country;
    const seen = new Set<string>();
    tools = WORLD_TOOLS.filter((t) => t.country === c && AREA_ROOM[t.area] === id && !seen.has(t.page) && seen.add(t.page))
      .map((t) => ({ href: rel(t.page), title: t.title, who: t.audience === "pro" ? "pro" : "public", mcp: t.mcp }));
    help = [...new Set((Object.keys(AREA_ROOM) as Area[]).filter((a) => AREA_ROOM[a] === id).map((a) => HELP[c][a]).filter(Boolean))];
  }
  const extra = (WORLD_EXTRA[fl]?.[id] ?? []).filter((x) => !tools.some((t) => t.href === x.href));
  tools = [...tools, ...extra];
  const skills = [...(id === "tax" ? COUNTRY_TAX_SKILL[fl] ?? [] : []), ...WORLD_ROOM_SKILLS[id].filter(([, c]) => c.includes(fl)).map(([s]) => s), ...(id === "tax" && fl !== "CA" && fl !== "AU" ? ["oiyo-world-law-intake"] : [])].map((s) => ({ id: s, zip: zip(s) }));
  return { id, tools, skills, help, gaps: 0 };
}

// ── 통관·무역실 (2026-11-23, 세운 요청: 다른 직업·사무소) ──
// 한국 본관은 관세(customs) 직업 도구를 이 방으로 옮겼어요. 해외 층은 소액 수입(직구·소포) 면세·과세 기준을
// 공식 원문으로 확인한 나라만 열어요(일본·영국·캐나다, 2026-12-25 독일·프랑스·스페인(EU 3 € 정액)·호주·싱가포르).
// 2026-12-25 중국 跨境电商零售进口(5,000/26,000元, 관세 0%·증치세 70%) 추가. 미국(2025-08 de minimis 정지 뒤 규칙이 계속 바뀜)·대만은 비워 둬요.
// 관세 분류·통관 대리·세율 계산은 하지 않아요.
const TRADE_TOOLS: Partial<Record<FloorId, OfficeTool[]>> = {
  JP: [{ href: "/ja/japan-import-10000-yen-duty-free/", title: "個人輸入1万円以下の免税チェック", who: "public" }],
  UK: [{ href: "/en/uk-parcel-import-vat-duty-135/", title: "Parcel from abroad: VAT and duty check", who: "public" }],
  CA: [{ href: "/en/canada-mail-import-20-exemption/", title: "Mail import: $20 exemption check", who: "public" }],
  DE: [{ href: "/de/zoll-pakete-150-euro-rechner/", title: "Zoll auf Pakete bis 150 €: 3 € je Warenart", who: "public" }],
  FR: [{ href: "/fr/droits-de-douane-colis-150-euros/", title: "Colis jusqu’à 150 € : droit forfaitaire de 3 €", who: "public" }],
  ES: [{ href: "/es/aduana-paquetes-150-euros-calculo/", title: "Paquetes de hasta 150 €: arancel fijo de 3 €", who: "public" }],
  AU: [{ href: "/en/australia-overseas-purchase-gst-1000/", title: "Overseas purchase: GST at checkout or border", who: "public" }],
  SG: [{ href: "/en/singapore-low-value-goods-gst-400/", title: "Low-value goods: the S$400 GST rule", who: "public" }],
  CN: [{ href: "/zh/china-cross-border-ecommerce-import-tax/", title: "跨境电商零售进口税：5000元·26000元限值", who: "public" }],
};
const TRADE_HELP: Partial<Record<FloorId, string[]>> = {
  JP: ["税関 カスタムスアンサー"],
  UK: ["GOV.UK Trade Tariff"],
};
export const TRADE_FLOOR_TOOLS = TRADE_TOOLS;
function tradeRoom(fl: FloorId): Room {
  return { id: "trade", tools: TRADE_TOOLS[fl] ?? [], skills: [], help: TRADE_HELP[fl] ?? [], gaps: 0 };
}

// ── 재무설계실 (2026-11-23, 세운 요청: 재무설계 전문가도 나라별로) ──
// 새 계산은 없어요. 나라마다 이미 있는 저축·연금·절세계좌·대출 도구를 그 나라 제도 이름 그대로 모아요.
// 해외 무료 상담처는 2026-11-23에 공식 사이트에서 이름·번호를 확인한 것만 적었어요(확인 못 한 나라는 비워 둠).
// 투자 권유·상품 추천은 하지 않아요. 방 이름은 분야(재무설계)로만 부르고 자격 이름을 쓰지 않아요.
const PLAN_TOOLS: Partial<Record<FloorId, OfficeTool[]>> = {
  KR: [
    { href: "/ko/household-money-checkup/", title: "가계 재무 건강검진", who: "public" },
    { href: "/ko/money-planner/", title: "월급 나누기·저축 플래너", who: "public" },
    { href: "/ko/tax-savings-roadmap/", title: "절세 로드맵", who: "public" },
    { href: "/ko/isa-calculator/", title: "ISA 계산기", who: "public" },
    { href: "/ko/isa-vs-pension-calculator/", title: "ISA vs 연금저축", who: "public" },
    { href: "/ko/pension-tax-calculator/", title: "연금저축·IRP 세액공제", who: "public" },
    { href: "/ko/private-pension-separate-tax-calculator/", title: "사적연금 분리과세 vs 종합과세", who: "pro" },
    { href: "/ko/retirement-pension-db-dc-calculator/", title: "퇴직연금 DB vs DC", who: "public" },
    { href: "/ko/youth-future-savings-calculator/", title: "청년미래적금", who: "public" },
    { href: "/ko/savings-comparison-calculator/", title: "예적금 비교", who: "public" },
    { href: "/ko/national-pension-estimate-calculator/", title: "국민연금 예상 수령액", who: "public" },
    { href: "/ko/national-pension-early-deferred-calculator/", title: "국민연금 조기·연기 수령 비교", who: "public" },
  ],
  JP: [
    { href: "/ja/money-planner/", title: "給料の分け方・貯蓄プランナー", who: "public" },
    { href: "/ja/nisa-limit-planner/", title: "新NISA 枠プランナー", who: "public" },
    { href: "/ja/furusato-nozei-limit-calculator/", title: "ふるさと納税 控除上限", who: "public" },
    { href: "/ja/pension-tax-calculator/", title: "iDeCo 受取時の税金", who: "public" },
    { href: "/ja/housing-loan-deduction-calculator/", title: "住宅ローン控除", who: "public" },
  ],
  CN: [
    { href: "/zh/money-planner/", title: "工资分配与储蓄规划器", who: "public" },
    { href: "/zh/personal-pension-tax-calculator/", title: "个人养老金 缴费抵税", who: "public" },
    { href: "/zh/pension-tax-calculator/", title: "个人养老金 领取个税", who: "public" },
    { href: "/zh/housing-provident-fund-combo-loan-calculator/", title: "公积金组合贷款", who: "public" },
  ],
  FR: [
    { href: "/fr/money-planner/", title: "Planificateur de budget et d’épargne", who: "public" },
    { href: "/fr/pension-tax-calculator/", title: "Fiscalité de sortie du PER", who: "public" },
    { href: "/fr/france-surendettement-budget/", title: "Budget et surendettement", who: "public" },
  ],
  ES: [
    { href: "/es/money-planner/", title: "Planificador de nómina y ahorro", who: "public" },
    { href: "/es/pension-tax-calculator/", title: "Rescate del plan de pensiones", who: "public" },
  ],
  US: [
    { href: "/en/us-401k-ira-limits-calculator/", title: "401(k) and IRA limits", who: "public" },
    { href: "/en/social-security-claiming-age-calculator/", title: "Social Security claiming age", who: "public" },
  ],
  UK: [
    { href: "/en/uk-pension-tax-relief-calculator/", title: "Pension tax relief", who: "public" },
    { href: "/en/uk-marriage-allowance-calculator/", title: "Marriage Allowance", who: "public" },
    { href: "/en/lifetime-isa-bonus-calculator/", title: "Lifetime ISA bonus", who: "public" },
    { href: "/en/uk-student-loan-plan-2-plan-5-calculator/", title: "Student loan Plan 2 / Plan 5", who: "public" },
  ],
  SG: [
    { href: "/en/singapore-cpf-contribution-calculator-2026/", title: "CPF contributions 2026", who: "public" },
    { href: "/en/cpf-housing-refund-calculator/", title: "CPF housing refund", who: "public" },
  ],
  CA: [{ href: "/en/canada-mortgage-stress-test-calculator/", title: "Mortgage stress test", who: "public" }],
  TW: [{ href: "/zh/taiwan-labor-pension-voluntary-contribution/", title: "勞退自提6%試算", who: "public" }],
  DE: [{ href: "/de/riester-ruerup-rechner/", title: "Riester- und Rürup-Rechner", who: "public" }],
  AU: [{ href: "/en/australia-super-contribution-caps-calculator/", title: "Super contribution caps and Division 293", who: "public" }],
};
const PLAN_HELP: Partial<Record<FloorId, string[]>> = {
  KR: ["금융감독원 1332 · 통합연금포털"],
  JP: ["金融庁 金融サービス利用者相談室 0570-016811", "日本年金機構 ねんきんダイヤル"],
  US: ["Social Security Administration (ssa.gov)"],
  UK: ["Check your State Pension forecast (GOV.UK)", "MoneyHelper pension calculator"],
  FR: ["Banque de France 34 14", "Info Retraite (simulateurs)"],
  ES: ["Banco de España · Portal del Cliente Bancario", "Seguridad Social 901 166 565"],
  CN: ["人社 12333"],
  TW: ["勞動部勞工保險局 (02)2396-1266"],
  DE: ["Deutsche Rentenversicherung 0800 1000 4800"],
  SG: ["CPF Board (cpf.gov.sg)"],
  AU: ["ATO 13 10 20 · Moneysmart (ASIC)"],
};
export const PLAN_FLOOR_TOOLS = PLAN_TOOLS;
// 재무설계 길잡이 스킬(oiyo-financial-planning-guide)이 계산하는 나라와, 같은 계산의 MCP 도구(api.oiyo.net /v1/planning).
const PLAN_SKILL_FLOORS: FloorId[] = ["KR", "US", "UK", "JP", "CN", "FR", "ES", "SG", "CA", "TW", "DE", "AU"];
const PLAN_MCP: Record<string, string> = {
  "/en/us-401k-ira-limits-calculator/": "calculate_us_retirement_limits",
  "/en/social-security-claiming-age-calculator/": "calculate_us_social_security_claiming",
  "/en/uk-pension-tax-relief-calculator/": "calculate_uk_pension_tax_relief",
  "/en/lifetime-isa-bonus-calculator/": "plan_uk_lifetime_isa",
  "/en/uk-student-loan-plan-2-plan-5-calculator/": "calculate_uk_student_loan_repayment",
  "/ja/nisa-limit-planner/": "plan_jp_nisa_limits",
  "/ja/housing-loan-deduction-calculator/": "calculate_jp_housing_loan_credit",
  "/zh/personal-pension-tax-calculator/": "calculate_cn_personal_pension_tax",
  "/zh/housing-provident-fund-combo-loan-calculator/": "calculate_cn_provident_fund_combo_loan",
  "/en/cpf-housing-refund-calculator/": "calculate_sg_cpf_housing_refund",
  "/en/canada-mortgage-stress-test-calculator/": "calculate_ca_mortgage_stress_test",
  "/ko/national-pension-early-deferred-calculator/": "compare_kr_national_pension_early_deferred",
  "/ko/national-pension-estimate-calculator/": "estimate_kr_national_pension",
  "/ja/furusato-nozei-limit-calculator/": "calculate_jp_furusato_limit",
  "/en/uk-marriage-allowance-calculator/": "check_uk_marriage_allowance",
  "/zh/taiwan-labor-pension-voluntary-contribution/": "calculate_tw_labor_pension_voluntary",
  "/de/riester-ruerup-rechner/": "calculate_de_riester_ruerup",
  "/en/australia-super-contribution-caps-calculator/": "calculate_au_super_contribution_caps",
};
function planRoom(fl: FloorId): Room {
  const tools = (PLAN_TOOLS[fl] ?? []).map((t) => (PLAN_MCP[t.href] && !t.mcp ? { ...t, mcp: PLAN_MCP[t.href] } : t));
  const skills = PLAN_SKILL_FLOORS.includes(fl) ? [{ id: "oiyo-financial-planning-guide", zip: zip("oiyo-financial-planning-guide") }] : [];
  return { id: "plan", tools, skills, help: PLAN_HELP[fl] ?? [], gaps: 0 };
}

export const FLAGS: Record<FloorId, string> = { KR: "🇰🇷", JP: "🇯🇵", US: "🇺🇸", UK: "🇬🇧", FR: "🇫🇷", ES: "🇪🇸", CN: "🇨🇳", TW: "🇹🇼", DE: "🇩🇪", SG: "🇸🇬", CA: "🇨🇦", AU: "🇦🇺" };
const MCP = "https://api.oiyo.net/mcp";
export function floor(id: FloorId): Floor {
  return { id, flag: FLAGS[id], mcp: id === "KR" ? MCP : `${MCP}/world`, rooms: id === "KR" ? KR_ROOMS.map((r) => (r === "plan" ? planRoom(id) : krRoom(r))) : ROOMS.map((r) => (r === "plan" ? planRoom(id) : r === "trade" ? tradeRoom(id) : worldRoom(id, r))) };
}
export const FLOOR_ORDER: Record<OfficeLocale, FloorId[]> = {
  ko: ["KR", "JP", "US", "CN", "TW", "UK", "DE", "FR", "ES", "SG", "CA", "AU"],
  en: ["US", "UK", "CA", "AU", "SG", "JP", "DE", "FR", "ES", "CN", "TW"],
  ja: ["JP", "US", "UK", "CN", "TW", "DE", "FR", "ES", "SG", "CA", "AU"],
  fr: ["FR", "ES", "DE", "UK", "US", "CA", "JP", "CN", "TW", "SG", "AU"],
  es: ["ES", "FR", "US", "UK", "DE", "JP", "CN", "TW", "SG", "CA", "AU"],
  zh: ["CN", "TW", "SG", "JP", "US", "UK", "DE", "FR", "ES", "CA", "AU"],
};
export const officeFloors = (loc: OfficeLocale) => FLOOR_ORDER[loc].map(floor);
export const OFFICE_SLUGS: Record<OfficeLocale, string> = { ko: "pro-office", en: "professional-office-tools", ja: "senmonka-jimusho-tools", fr: "cabinet-conseil-outils", es: "despacho-profesional-herramientas", zh: "zhuanye-shiwusuo-gongju" };
