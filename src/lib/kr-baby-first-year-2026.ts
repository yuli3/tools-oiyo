// 아이 첫해 한 장 (2026-12-26, 「잘 되는 도구 엮기」 5번째 흐름).
// 출생일 하나와 부모 월급을 넣으면 이미 검증된 엔진에 그대로 넘겨 첫 12달 돈 흐름과 날짜를 한 장으로 보여 줘요.
//  1) 출산전후휴가 급여(근로기준법 제74조, 고용보험법 제75조·제76조): maternityLeavePay
//  2) 배우자 출산전후휴가 20일(남녀고용평등법 제18조의2): spouseLeavePay
//  3) 육아휴직 급여·6+6 부모 함께(고용보험법 제70조, 시행령 제95조·제95조의3): parentalLeaveSchedule2026
//  4) 부모급여·아동수당(아동수당법 제4조, 시행령 제2조), 첫만남이용권(아동수당법 제10조의2, 시행령 제10조의3)
//  5) 연말정산: 아이 기본공제 150만 원 + 출산·입양 세액공제(소득세법 제59조의2③). settleYearEnd로 세금 한도 안에서만 셈.
//     WHY: 소득세법 법률 제22151호(2027-01-01 시행)가 제59조의2③을 지웠고, 부칙 제21조로 2026년까지 낳은 아이만 종전 공제를 받아요.
// 원문 확인(law.go.kr, 2026-12-26): 아동수당법 [시행 2026-09-10], 시행령 [시행 2026-12-03], 남녀고용평등법 [시행 2026-11-27],
// 고용보험법 [시행 2026-11-27], 근로기준법 [시행 2026-12-10], 가족관계등록법 제44조①, 소득세법 법률 제22151호.
// 0세 어린이집 보육료 58만 4천 원(부모급여 차액 41만 6천 원)은 복지로 「2026년 부모급여 지원 안내」(2026-01-13).
// 2027년생: 아이맞이지원금·아동기본수당 개편은 예산만 확정(2026-12-02 국회)이고 아동수당법 개정이 남아 '예정'으로만 보여 주고 더하지 않아요.
import { maternityLeavePay, spouseLeavePay, MATERNITY, type BirthKind } from "./kr-welfare-2026.ts";
import { parentalLeaveSchedule2026, employeeInsurance2026 } from "./kr-rates-2026.mjs";
import { settleYearEnd } from "./kr-year-end-2026.ts";
import { isCivilHoliday } from "./kr-legal-2026.ts";

export const BABY_FLOW_AS_OF = "2026-12-26";

export const BABY_2026 = {
  parentPay: { age0: 1_000_000, age1: 500_000 }, // 아동수당법 시행령 제2조①
  daycareFee0: 584_000, // 0세 보육료(복지로 2026 부모급여 안내), 어린이집 다니면 부모급여에서 빼고 차액만 현금
  childAllowance: 100_000, // 아동수당법 제4조①
  regionExtra: { capital: 0, nonCapital: 5_000, depopulation: 10_000, depopulationSpecial: 20_000 }, // 시행령 제2조②
  firstMeeting: { first: 2_000_000, later: 3_000_000 }, // 시행령 제10조의3①
  uninsuredBirth: 1_500_000, // 고용보험 미적용자 출산급여(고용24 안내)
  babyWelcome2027: { first: 10_000_000, second: 12_000_000, third: 15_000_000, preferredExtra: 5_000_000 }, // 예정(보건복지부 2026-12)
} as const;

export type Region = keyof typeof BABY_2026.regionExtra;

export interface ParentInput {
  /** 고용보험에 든 근로자(피보험 단위기간 180일 이상) */
  insured: boolean;
  /** 월 통상임금 */
  monthlyWage: number;
  /** 우선지원대상기업(중소기업 등) */
  priorityFirm: boolean;
  /** 육아휴직 개월 수(0이면 안 씀) */
  leaveMonths: number;
  /** 아빠만: 아이가 몇 달째일 때 육아휴직을 시작하나(0 = 태어난 달) */
  leaveStartMonth?: number;
}

export interface BabyFlowInput {
  /** 출생일 또는 출산 예정일 YYYY-MM-DD */
  birthDate: string;
  /** 몇째(3 = 셋째 이상) */
  birthOrder: 1 | 2 | 3;
  kind?: BirthKind;
  mom: ParentInput;
  dad: ParentInput & { spouseLeave: boolean };
  /** 0세 어린이집을 다니기 시작하는 달(1~11, 비우면 집에서 돌봄) */
  daycareFromMonth?: number;
  region?: Region;
  /** 2027년생 아이맞이지원금 우대지역(예정) */
  preferredRegion?: boolean;
  /** 아이를 연말정산에 올릴 부모의 연봉(비우면 세금 칸 생략) */
  taxSalary?: number;
  /** 그 부모의 지금 기본공제 인원(본인 포함) */
  taxPersons?: number;
}

const DAY = 86_400_000;
const pos = (n: number | undefined) => (Number.isFinite(n) && (n as number) > 0 ? (n as number) : 0);
const utc = (s: string) => Date.parse(s + "T00:00:00Z");
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const addDays = (t: number, d: number) => t + d * DAY;
/** 같은 날짜 n개월 뒤(그달에 그 날이 없으면 말일). 민법 제160조식 '○개월 이내' 마지막 날 */
export function addMonths(t: number, n: number) {
  const d = new Date(t);
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + n, day = d.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Date.UTC(y, m, Math.min(day, last));
}
const monthKey = (t: number) => iso(t).slice(0, 7);
/** 신고·신청 마감이 토·일·공휴일이면 다음 날(민법 제161조) */
const roll = (t: number) => { let d = t; for (let i = 0; i < 10 && isCivilHoliday(d).holiday; i++) d += DAY; return d; };

export type BabyState = "ok" | "plan" | "no";

export interface MonthRow {
  /** 아이 나이 달(0 = 태어난 달) */
  index: number;
  ym: string;
  parentPay: number;
  childAllowance: number;
  maternity: number;
  spouseLeave: number;
  momLeave: number;
  dadLeave: number;
  total: number;
}

export interface BabyEvent { date: string; id: string; label: string; law: string; deadline: boolean; shifted?: boolean }

export function babyFirstYear(x: BabyFlowInput) {
  const b = utc(x.birthDate);
  if (!Number.isFinite(b) || iso(b) !== x.birthDate) throw new Error("birthDate");
  const year = new Date(b).getUTCFullYear();
  if (year < 2025 || year > 2028) throw new Error("birthDate");
  const order = x.birthOrder === 3 ? 3 : x.birthOrder === 2 ? 2 : 1;
  const kind: BirthKind = x.kind ?? "single";
  const region: Region = x.region ?? "capital";
  const born2027 = year >= 2027;

  // 12달 틀
  const rows: MonthRow[] = Array.from({ length: 12 }, (_, i) => ({ index: i, ym: monthKey(addMonths(Date.UTC(new Date(b).getUTCFullYear(), new Date(b).getUTCMonth(), 1), i)), parentPay: 0, childAllowance: 0, maternity: 0, spouseLeave: 0, momLeave: 0, dadLeave: 0, total: 0 }));
  const rowOf = (t: number) => rows.find((r) => r.ym === monthKey(t));

  // 4) 부모급여·아동수당: 출생일 포함 60일 안에 신청하면 태어난 달부터(아동수당법 제10조②)
  const daycare = x.daycareFromMonth && x.daycareFromMonth >= 1 && x.daycareFromMonth <= 11 ? Math.floor(x.daycareFromMonth) : 0;
  const extra = BABY_2026.regionExtra[region];
  for (const r of rows) {
    r.parentPay = daycare && r.index >= daycare ? BABY_2026.parentPay.age0 - BABY_2026.daycareFee0 : BABY_2026.parentPay.age0;
    r.childAllowance = BABY_2026.childAllowance + extra;
  }
  const daycareVoucher = daycare ? (12 - daycare) * BABY_2026.daycareFee0 : 0;
  const firstMeeting = order === 1 ? BABY_2026.firstMeeting.first : BABY_2026.firstMeeting.later;

  // 1) 엄마 출산전후휴가: 출산 후 45일(다태아 60일) 이상(근로기준법 제74조①). 출산일을 포함해 뒤쪽을 최소로 잡아요.
  const spec = MATERNITY[kind];
  const after = kind === "multiple" ? 60 : 45;
  const matStart = addDays(b, -(spec.days - after));
  const matEnd = addDays(matStart, spec.days - 1);
  let maternity = null as null | ReturnType<typeof maternityLeavePay>;
  /** 출산 전 출산휴가 날들의 급여(태어난 달 앞이라 12달 막대 밖) */
  let beforeBirth = 0;
  if (x.mom.insured && pos(x.mom.monthlyWage) > 0) {
    maternity = maternityLeavePay({ monthlyWage: x.mom.monthlyWage, priorityFirm: x.mom.priorityFirm, kind });
    for (let d = 0; d < spec.days; d++) {
      const t = addDays(matStart, d);
      const amt = d < spec.employerDays ? maternity.dailyWage : maternity.insuredDaily;
      const r = rowOf(t);
      if (r) r.maternity += amt;
      else if (t < b) beforeBirth += amt;
    }
  }
  const uninsuredBirth = !x.mom.insured ? BABY_2026.uninsuredBirth : 0;
  if (uninsuredBirth) rows[0].maternity += uninsuredBirth;

  // 2) 배우자 출산전후휴가 20일: 출산 다음 날부터 바로 쓴다고 보고 그달에 넣어요(120일 안, 3번까지 나눠 쓰기 가능)
  let spouse = null as null | ReturnType<typeof spouseLeavePay>;
  if (x.dad.spouseLeave && pos(x.dad.monthlyWage) > 0) {
    spouse = spouseLeavePay(x.dad.monthlyWage, x.dad.priorityFirm);
    rows[0].spouseLeave = spouse.employeeTotal;
  }

  // 3) 육아휴직: 엄마는 출산휴가 다음 날, 아빠는 정한 달 1일부터. 둘 다 생후 18개월 안에 쓰면 6+6.
  const momMonths = x.mom.insured ? Math.min(18, Math.floor(pos(x.mom.leaveMonths))) : 0;
  const dadMonths = x.dad.insured ? Math.min(18, Math.floor(pos(x.dad.leaveMonths))) : 0;
  const momStart = addDays(matEnd, 1);
  const dadStartIdx = Math.min(17, Math.floor(pos(x.dad.leaveStartMonth)));
  const dadStart = dadStartIdx === 0 ? addDays(b, spouse ? 20 : 0) : addMonths(Date.UTC(new Date(b).getUTCFullYear(), new Date(b).getUTCMonth(), 1), dadStartIdx);
  const limit18 = addMonths(b, 18);
  const sixPlusSix = momMonths > 0 && dadMonths > 0 && momStart < limit18 && dadStart < limit18;
  const plan = (wage: number, months: number, other: number) =>
    months > 0 && pos(wage) > 0 ? parentalLeaveSchedule2026({ monthlyWage: wage, leaveMonths: months, mode: sixPlusSix ? "sixPlusSix" : undefined, otherParentMonths: other }) : null;
  const momLeave = plan(x.mom.monthlyWage, momMonths, dadMonths);
  const dadLeave = plan(x.dad.monthlyWage, dadMonths, momMonths);
  const place = (sched: typeof momLeave, start: number, key: "momLeave" | "dadLeave") => {
    if (!sched) return 0;
    let inYear = 0;
    sched.monthlyBreakdown.forEach((m: { grossAmount: number }, i: number) => {
      const r = rowOf(addMonths(start, i));
      if (r) { r[key] += m.grossAmount; inYear += m.grossAmount; }
    });
    return inYear;
  };
  const momLeaveInYear = place(momLeave, momStart, "momLeave");
  const dadLeaveInYear = place(dadLeave, dadStart, "dadLeave");

  for (const r of rows) r.total = r.parentPay + r.childAllowance + r.maternity + r.spouseLeave + r.momLeave + r.dadLeave;

  // 5) 연말정산: 태어난 해 1월~12월 소득에서 아이 몫. 출산 세액공제는 2026년까지 낳은 아이만(소득세법 부칙 제21조).
  let tax = null as null | { year: number; personal: number; birthCredit: number; total: number; birthCreditGone: boolean };
  const taxSalary = pos(x.taxSalary);
  if (taxSalary > 0) {
    const m = employeeInsurance2026(taxSalary / 12, {});
    const persons = Math.max(1, Math.floor(pos(x.taxPersons) || 1));
    const ye = { salary: taxSalary, persons, nationalPension: m.nationalPension * 12, healthEmployment: (m.healthInsurance + m.longTermCare + m.employmentInsurance) * 12 };
    const before = settleYearEnd(ye).totalTax;
    const withBaby = settleYearEnd({ ...ye, persons: persons + 1 }).totalTax;
    const withBoth = born2027 ? withBaby : settleYearEnd({ ...ye, persons: persons + 1, birthOrder: order }).totalTax;
    tax = { year, personal: Math.max(0, before - withBaby), birthCredit: Math.max(0, withBaby - withBoth), total: Math.max(0, before - withBoth), birthCreditGone: born2027 };
  }

  const sum = (k: keyof MonthRow) => rows.reduce((s, r) => s + (r[k] as number), 0);
  const cash = {
    parentPay: sum("parentPay"),
    childAllowance: sum("childAllowance"),
    firstMeeting,
    daycareVoucher,
    maternity: sum("maternity") + beforeBirth,
    spouseLeave: sum("spouseLeave"),
    leave: momLeaveInYear + dadLeaveInYear,
    tax: tax?.total ?? 0,
  };
  const firstYearTotal = cash.parentPay + cash.childAllowance + cash.firstMeeting + cash.maternity + cash.spouseLeave + cash.leave + cash.tax;
  // 회사가 주는 몫(출산휴가 처음 60일 중 보험 밖, 배우자 휴가 중 보험 밖)은 따로 보여 줘요
  const fromEmployer = (maternity?.employerPay ?? 0) + (spouse?.employerPay ?? 0);

  const welcome = born2027
    ? {
        amount: (order === 1 ? BABY_2026.babyWelcome2027.first : order === 2 ? BABY_2026.babyWelcome2027.second : BABY_2026.babyWelcome2027.third) + (x.preferredRegion ? BABY_2026.babyWelcome2027.preferredExtra : 0),
        state: "plan" as BabyState,
        note: "2027년 1월 1일 이후 출생아. 7월 시행 예정이고, 1~6월생은 지금 제도(부모급여·아동수당·첫만남이용권)로 먼저 받은 뒤 7월 이후 차액을 정산해요. 아동수당법 개정이 남아 금액·방식이 바뀔 수 있어요.",
      }
    : null;

  const ev = (t: number, id: string, label: string, law: string, deadline = false): BabyEvent => ({ date: iso(t), id, label, law, deadline });
  // 신고·신청 마감만 휴일이면 미뤄요. 휴가를 쓸 수 있는 마지막 날·이용권 사용 기한은 그대로예요.
  const file = (t: number, id: string, label: string, law: string): BabyEvent => { const r = roll(t); return { date: iso(r), id, label: r !== t ? `${label} · 휴일이라 다음 날로` : label, law, deadline: true, shifted: r !== t }; };
  const events: BabyEvent[] = [
    ev(addDays(b, -40), "postpartum-open", "산모·신생아 건강관리(산후도우미) 신청 시작: 출산 예정일 40일 전", "보건소·복지로 안내"),
    ...(x.dad.spouseLeave ? [ev(addDays(b, -50), "spouse-open", "배우자 출산전후휴가 쓸 수 있는 첫날(출산 예정일 50일 전)", "남녀고용평등법 제18조의2③")] : []),
    ...(x.mom.insured ? [ev(matStart, "maternity-start", `출산전후휴가 시작(${spec.days}일, 출산 뒤 ${after}일 이상)`, "근로기준법 제74조①")] : []),
    ev(b, "birth", "아이가 태어나요", ""),
    file(addMonths(b, 1), "birth-report", "출생신고 마감(출생 후 1개월 안)", "가족관계등록법 제44조①"),
    ev(addDays(b, 59), "apply-60", "부모급여·아동수당·첫만남이용권 신청: 출생일 포함 60일 안에 하면 태어난 달부터 받아요(법에 날수가 정해져 있어 휴일이어도 이날까지 하는 게 안전해요)", "아동수당법 제10조②", true),
    ev(addDays(b, 59), "postpartum-close", "산후도우미 바우처 신청 마감(출산 후 60일)", "보건소·복지로 안내", true),
    ...(x.dad.spouseLeave ? [ev(addDays(b, 119), "spouse-close", "배우자 출산전후휴가 마지막 날(출산일부터 120일 지나면 못 써요)", "남녀고용평등법 제18조의2③", true)] : []),
    ...(x.mom.insured ? [ev(matEnd, "maternity-end", "출산전후휴가 끝", "근로기준법 제74조①"), file(addMonths(matEnd, 12), "maternity-claim", "출산전후휴가 급여 신청 마감(휴가 끝난 날 이후 12개월)", "고용보험법 제75조 제2호")] : []),
    ...(momLeave ? [ev(momStart, "mom-leave", `엄마 육아휴직 시작(${momMonths}개월)`, "남녀고용평등법 제19조"), ev(addDays(addMonths(momStart, momMonths), -1), "mom-leave-end", "엄마 육아휴직 끝", ""), file(addMonths(addDays(addMonths(momStart, momMonths), -1), 12), "mom-leave-claim", "엄마 육아휴직 급여 신청 마감(끝난 날 이후 12개월)", "고용보험법 제70조②")] : []),
    ...(dadLeave ? [ev(dadStart, "dad-leave", `아빠 육아휴직 시작(${dadMonths}개월)`, "남녀고용평등법 제19조"), file(addMonths(addDays(addMonths(dadStart, dadMonths), -1), 12), "dad-leave-claim", "아빠 육아휴직 급여 신청 마감(끝난 날 이후 12개월)", "고용보험법 제70조②")] : []),
    ...(momMonths > 0 || dadMonths > 0 ? [ev(addDays(limit18, -1), "six-plus-six", "6+6 부모 함께 육아휴직: 이날까지 둘 다 시작해야 해요(생후 18개월 안)", "고용보험법 시행령 제95조의3", true)] : []),
    ...(daycare ? [ev(addMonths(Date.UTC(new Date(b).getUTCFullYear(), new Date(b).getUTCMonth(), 1), daycare), "daycare", "어린이집 시작: 부모급여는 보육료 58만 4천 원을 빼고 41만 6천 원만 현금", "아동수당법 제10조④")] : []),
    ev(addMonths(b, 12), "age1", "첫돌: 부모급여 월 50만 원으로 줄어요(어린이집 다니면 현금 0원)", "아동수당법 시행령 제2조①"),
    ev(Date.UTC(year + 1, 0, 15), "year-end", born2027 ? "연말정산: 아이 기본공제 150만 원(출산 세액공제는 2027년생부터 없어요)" : "연말정산: 아이 기본공제 150만 원 + 출산 세액공제", born2027 ? "소득세법 제59조의2③ 삭제(법률 제22151호)" : "소득세법 제59조의2③, 부칙 제21조"),
    ...(welcome ? [ev(Date.UTC(2027, 6, 1), "welcome", "아이맞이지원금 시행 예정: 1~6월생은 이때 차액 정산(예정)", "보건복지부 2027 예산(2026-12-02 국회 의결)")] : []),
    ev(addDays(addMonths(b, 24), -1), "first-meeting-use", "첫만남이용권 사용 마감(출생일부터 2년)", "아동수당법 시행령 제10조의3⑥", true),
  ].sort((a, b2) => a.date.localeCompare(b2.date));

  const tips: { id: string; text: string }[] = [];
  if (momMonths > 0 && dadMonths === 0 && x.dad.insured) {
    const alt = parentalLeaveSchedule2026({ monthlyWage: pos(x.dad.monthlyWage) || 1, leaveMonths: 6, mode: "sixPlusSix", otherParentMonths: momMonths });
    const momAlt = parentalLeaveSchedule2026({ monthlyWage: pos(x.mom.monthlyWage) || 1, leaveMonths: momMonths, mode: "sixPlusSix", otherParentMonths: 6 });
    const gain = alt.totalBenefit + momAlt.totalBenefit - (momLeave?.totalBenefit ?? 0);
    if (gain > 0) tips.push({ id: "six-plus-six", text: `아빠도 생후 18개월 안에 6개월 육아휴직을 쓰면 6+6으로 두 사람 육아휴직 급여 합계가 약 ${Math.round(gain / 10_000).toLocaleString("ko-KR")}만 원 늘어요(아빠 본인 휴직 급여 약 ${Math.round(alt.totalBenefit / 10_000).toLocaleString("ko-KR")}만 원 포함, 그동안 아빠 월급은 안 나와요).` });
  }
  if (sixPlusSix) tips.push({ id: "six-on", text: "두 분 다 생후 18개월 안에 육아휴직을 써서 6+6 상한(첫 6개월 250~450만 원)을 적용했어요." });
  if (daycare) tips.push({ id: "daycare", text: "어린이집에 다니면 부모급여 중 보육료만큼은 현금 대신 어린이집으로 가요. 아이 몫이 줄어드는 건 아니에요." });
  if (tax && !born2027 && tax.birthCredit === 0 && taxSalary > 0) tips.push({ id: "tax-zero", text: "낼 세금이 적어 출산 세액공제가 0원으로 나와요. 세금이 더 많은 쪽 부모가 아이를 올리면 받을 수 있어요." });
  if (born2027) tips.push({ id: "born-2027", text: "2027년생은 출산 세액공제(30만~70만 원)가 없어지고, 아이맞이지원금이 7월부터 생길 예정이에요." });

  return {
    asOf: BABY_FLOW_AS_OF,
    birthDate: x.birthDate,
    born2027,
    rows,
    beforeBirth,
    cash,
    firstYearTotal,
    fromEmployer,
    maternity: maternity ? { ...maternity, start: iso(matStart), end: iso(matEnd) } : null,
    uninsuredBirth,
    spouse,
    leave: {
      sixPlusSix,
      mom: momLeave ? { months: momMonths, start: iso(momStart), total: momLeave.totalBenefit, inYear: momLeaveInYear } : null,
      dad: dadLeave ? { months: dadMonths, start: iso(dadStart), total: dadLeave.totalBenefit, inYear: dadLeaveInYear } : null,
    },
    tax,
    welcome,
    events,
    tips,
    assumptions: [
      "출산전후휴가는 출산 뒤 45일(다태아 60일)만 쓰고 나머지를 출산 전에 쓴다고 보고, 엄마 육아휴직은 출산휴가 다음 날 바로 시작한다고 봤어요.",
      "육아휴직 급여는 한 달치를 그 달 시작한 날이 속한 달에 넣은 어림이에요. 실제로는 다음 달에 들어와요.",
      "부모급여·아동수당은 출생일 포함 60일 안에 신청해 태어난 달부터 받는다고 봤어요.",
      "아동수당 지역 추가분(비수도권 5천, 인구감소지역 1만~2만 원)은 시행령 제2조②이고, 지역사랑상품권으로 받는 인구감소지역 1만 원 추가는 넣지 않았어요.",
      "2026년 상한(출산휴가 월 220만 원 등)과 최저임금으로 셌어요. 2027년 고시가 바뀌면 달라질 수 있어요.",
      "세금은 근로소득만 있고 4대보험만 공제한다고 본 어림이에요.",
    ],
  };
}
