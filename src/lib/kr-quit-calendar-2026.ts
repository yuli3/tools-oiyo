// 퇴사·이직 날짜 달력 (2026-12-25, 「잘 되는 도구 엮기」 3번째 흐름. CHOSEUN "도구가 잘 되면 이제 다양하게 엮을 준비").
// 새 요율은 없어요. 입사일·마지막 근무일을 한 번 넣으면 기존 엔진(krQuitPlan 퇴직금·구직급여, kr-annual-leave 연차)에
// 그대로 넘기고, 지금까지 글로만 적던 기한을 실제 날짜로 바꿔요. 조문은 2026-12-25 law.go.kr 원문으로 확인했어요.
// - 퇴직일 = 마지막 근무일 다음 날(4대보험 자격 상실일과 같아요).
// - 금품 청산·퇴직금: 지급 사유가 생긴 날(퇴직일)부터 14일 이내(근로기준법 제36조, 근로자퇴직급여 보장법 제9조 제1항).
//   근로기준법 제37조 제1항 제1호가 "지급 사유가 발생한 날부터 14일이 되는 날"이라고 적어 퇴직일을 1일째로 세요 → 마지막 근무일 + 14일.
// - 55세 전 퇴직이면 퇴직금은 IRP 계좌로 받아요(근퇴법 제9조 제2항, 시행령 제3조의2 예외).
// - 퇴직금 받을 권리는 3년 시효(근퇴법 제10조).
// - 구직급여 수급기간: 이직일 다음 날부터 12개월(고용보험법 제48조 제1항). 실업 신고일부터 7일은 대기기간(제49조 제1항).
//   소정급여일수는 피보험기간·나이로 정해요(제50조, 별표1). 이전 직장 기간은 상실 후 3년 안에 다시 들어갔고 그 기간으로
//   구직급여를 받지 않았을 때만 합쳐요(제50조 제4항 제1호).
// - 건강보험료는 자격을 잃은 날의 전날이 속하는 달까지(국민건강보험법 제69조 제2항) → 마지막 근무일이 속한 달까지 회사에서 내요.
//   자격이 바뀐 달은 바뀌기 전 자격으로 걷어요(같은 조 제3항, 1일 변동은 예외).
// - 임의계속가입: 퇴직 전 18개월 중 직장가입 통산 1년 이상(시행규칙 제62조)이면, 지역가입자가 된 뒤 처음 고지받은 지역
//   보험료 납부기한에서 2개월이 지나기 전까지 신청(법 제110조 제1항). 지역 보험료 납부기한은 다음 달 10일(법 제78조)이라
//   첫 고지 달을 어림해 날짜를 보여 줘요. 실제 고지서 날짜가 기준이에요.
// - 연차는 1년(1개월) 근로를 마친 다음 날 근로관계가 있어야 생겨요(대법원 2021다227100) → 하루 차이 경고.
// - 중도퇴사 연말정산: 퇴사 달 급여 때 회사가 정산(소득세법 제137조), 못 넣은 공제는 다음 해 5월 확정신고(제70조).
import { arisingDate, annualLeaveStatus, unusedLeavePay } from "./kr-annual-leave.ts";
import { krQuitPlan } from "./new-calc-5-2026.ts";
import { krTaxDeadlineUTC } from "./kr-business-day.ts";
import { employeeInsurance2026 } from "./kr-rates-2026.mjs";

export const QUIT_CALENDAR_AS_OF = "2026-12-25";

export interface QuitCalendarInput {
  /** 입사일 YYYY-MM-DD */
  start: string;
  /** 마지막 근무일 YYYY-MM-DD */
  last: string;
  /** 월급(세전, 3개월 평균 어림) */
  monthlyWage: number;
  /** 권고사직·계약 만료 등 비자발적 이직 */
  involuntary: boolean;
  /** 이직일 현재 만 50세 이상 또는 장애인 */
  age50OrDisabled?: boolean;
  /** 이직일 현재 만 55세 이상(퇴직금 IRP 이전 예외) */
  age55?: boolean;
  /** 이전 직장까지 합친 고용보험 피보험기간(년). 비우면 이 회사 근무 기간만 써요. */
  insuredYears?: number;
  /** 남은 연차 일수 */
  unusedLeaveDays?: number;
  /** 하루 소정근로시간 (기본 8) */
  hoursPerDay?: number;
}

export type QuitEventKind = "work" | "money" | "deadline" | "limit" | "tax";
export interface QuitEvent {
  id: string;
  date: string;
  /** 마지막 근무일부터 며칠째(마지막 근무일 = 0) */
  day: number;
  kind: QuitEventKind;
  title: string;
  detail: string;
  law: string;
  /** 고지서 날짜 등에 따라 달라지는 어림 날짜 */
  approx?: boolean;
}

export interface QuitTip {
  id: string;
  title: string;
  detail: string;
  law: string;
}

const RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 86_400_000;
const utc = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const addDays = (s: string, n: number) => iso(utc(s) + n * DAY);
const diff = (a: string, b: string) => Math.round((utc(b) - utc(a)) / DAY);
/** 기간의 마지막 날: start부터 months개월(start를 1일째로 셈) */
const periodEnd = (start: string, months: number) => addDays(arisingDate(start, months), -1);
const monthDay = (y: number, m0: number, d: number) => iso(Date.UTC(y, m0, d));

const PERIOD_YEARS = [1, 3, 5, 10];

function insuranceMonthlyEmployee(monthlyWage: number, payMonth: string) {
  const r = employeeInsurance2026(monthlyWage, { payMonth });
  return r.nationalPension + r.healthInsurance + r.longTermCare;
}

export function quitCalendar(x: QuitCalendarInput) {
  const real = (v: string) => RE.test(v) && iso(utc(v)) === v; // 2026-02-30 같은 없는 날짜 막기
  if (!real(x.start) || !real(x.last)) throw new Error("date");
  if (utc(x.last) < utc(x.start)) throw new Error("order");
  if (!(x.monthlyWage > 0) || x.monthlyWage > 1e9) throw new Error("monthlyWage");
  const hours = Math.min(8, Math.max(1, x.hoursPerDay ?? 8));
  const quitDay = addDays(x.last, 1); // 퇴직일 = 자격 상실일
  const tenureDays = diff(x.start, x.last) + 1;
  const oneYearLast = periodEnd(x.start, 12); // 이날까지 일하면 계속근로 1년
  const severanceEligible = utc(x.last) >= utc(oneYearLast);
  const years = severanceEligible ? Math.max(1, tenureDays / 365) : tenureDays / 365;

  // 고용보험 피보험기간: 비우면 이 회사 기간, 넣으면 그 값(마지막 근무일에서 거꾸로)
  const ownInsured = tenureDays / 365;
  const insuredYears = x.insuredYears != null && x.insuredYears >= 0 ? Math.max(x.insuredYears, 0) : ownInsured;
  const insuredStart = x.insuredYears != null && x.insuredYears >= 0 ? addDays(x.last, -Math.round(insuredYears * 365.25) + 1) : x.start;

  const plan = krQuitPlan({
    monthlyWage: x.monthlyWage,
    years: Math.min(60, years),
    insuredYears: Math.min(60, insuredYears),
    age50OrDisabled: !!x.age50OrDisabled,
    involuntary: x.involuntary,
    hoursPerDay: hours,
  });
  const hourly = x.monthlyWage / 209;
  const leavePay = unusedLeavePay(x.unusedLeaveDays ?? 0, hourly, hours);
  const leave = annualLeaveStatus(x.start, x.last);

  // 구직급여 날짜
  const benefitEnd = periodEnd(quitDay, 12);
  const days = plan.unemploymentDays;
  const latestReport = addDays(benefitEnd, -(days + 7) + 1); // 대기 7일 + 소정급여일수를 다 채우는 마지막 신고일(어림)

  // 임의계속가입 신청 마감(어림)
  const [qy, qm, qd] = quitDay.split("-").map(Number);
  const firstRegionMonth0 = qd === 1 ? qm - 1 : qm; // 0-based month index
  const firstDue = monthDay(qy, firstRegionMonth0 + 1, 10); // 그 달 보험료 → 다음 달 10일
  const [fy, fm] = firstDue.split("-").map(Number);
  const continueDeadline = monthDay(fy, fm - 1 + 2, 10);
  // 18개월 중 직장가입 통산 1년: 이 회사 1년 이상, 또는 이전 직장을 합친 기간이 1년 이상(어림, 공백이 18개월 안이어야 해요)
  const continueEligible = tenureDays >= 365 || (x.insuredYears != null && x.insuredYears >= 1);

  const lastYear = Number(x.last.slice(0, 4));
  const mayDeadline = iso(krTaxDeadlineUTC(new Date(Date.UTC(lastYear + 1, 4, 31))).getTime());

  const lastMonth = x.last.slice(0, 7);
  const insMonthly = insuranceMonthlyEmployee(x.monthlyWage, lastMonth);

  const ev = (id: string, date: string, kind: QuitEventKind, title: string, detail: string, law: string, approx = false): QuitEvent => ({ id, date, day: diff(x.last, date), kind, title, detail, law, approx });
  const events: QuitEvent[] = [
    ev("last", x.last, "work", "마지막 근무일", `이 달(${lastMonth.replace("-", "년 ")}월)까지 건강보험·국민연금이 월급에서 나가요.`, "국민건강보험법 제69조 제2항"),
    ev("quit", quitDay, "work", "퇴직일 · 4대보험 자격 상실", "이날부터 지역가입자나 피부양자가 돼요. 고용센터 실업 신고는 이날부터 할 수 있어요.", "고용보험법 제48조 제1항"),
    ev("pay", addDays(x.last, 14), "money", "퇴직금·남은 월급·연차수당 받는 마지막 날", severanceEligible ? (x.age55 ? "55세 이후 퇴직이라 통장으로 받을 수 있어요." : "55세 전 퇴직이면 퇴직금은 IRP 계좌로 들어와요. 계좌를 미리 만들어 회사에 알려 주세요.") : "1년이 안 돼 퇴직금은 없지만 남은 월급·수당은 이날까지 받아요.", "근로기준법 제36조 · 근로자퇴직급여 보장법 제9조"),
  ];
  if (x.involuntary && plan.unemploymentEligible) {
    events.push(ev("report", latestReport, "deadline", `실업 신고 늦어도 이날까지 (구직급여 ${days}일 다 받으려면)`, "신고일부터 7일은 대기기간이라 돈이 나오지 않아요. 고용24에서 구직 등록 후 고용센터에 신청해요. 늦을수록 받을 날이 줄어요.", "고용보험법 제48조 · 제49조", true));
    events.push(ev("benefit-end", benefitEnd, "limit", "구직급여 받을 수 있는 마지막 날", "이 날이 지나면 남은 날이 있어도 받지 못해요(임신·출산·육아·질병 신고로 늘릴 수 있어요).", "고용보험법 제48조 제1항"));
  }
  if (continueEligible) {
    events.push(ev("continue", continueDeadline, "deadline", "건강보험 임의계속가입 신청 마감 (어림)", "첫 지역보험료 고지서 납부기한에서 2개월 안. 지역보험료가 회사 때 내 몫보다 비싸면 신청해요. 피부양자가 되면 필요 없어요.", "국민건강보험법 제110조 제1항 · 시행규칙 제62조", true));
  }
  events.push(ev("may", mayDeadline, "tax", `${lastYear}년 소득 종합소득세 확정신고 마감`, "퇴사할 때 회사가 정산한 뒤 카드·의료비·월세 공제를 못 넣었으면 이때 넣어요. 같은 해 다시 취업하면 새 회사 연말정산에 합쳐요.", "소득세법 제70조 · 제137조"));
  if (severanceEligible) {
    events.push(ev("severance-limit", periodEnd(quitDay, 36), "limit", "퇴직금 청구 시효 끝", "못 받았으면 이 날 전에 고용노동부 진정이나 소송을 해요. 퇴직일을 첫날로 세어 넉넉하게 하루 일찍 잡았어요.", "근로자퇴직급여 보장법 제10조"));
  }
  events.sort((a, b) => a.day - b.day);

  // 날짜 하나로 바뀌는 것들
  const tips: QuitTip[] = [];
  if (!severanceEligible) {
    const more = diff(x.last, oneYearLast);
    tips.push({ id: "severance-1y", title: `${more}일 더 다니면 퇴직금이 생겨요`, detail: `${oneYearLast}까지 일하면 계속근로 1년이 돼 퇴직금 약 ${Math.floor((x.monthlyWage * 3) / 91 * 30).toLocaleString("ko-KR")}원(세전 어림)이 생겨요. 주 15시간 이상 일했을 때예요.`, law: "근로자퇴직급여 보장법 제4조 제1항" });
  }
  if (leave) {
    const gap = diff(x.last, leave.next.date);
    if (gap >= 1 && gap <= 31 && (leave.next.kind === "yearly" || leave.completedYears === 0)) {
      tips.push({ id: "leave-next", title: gap === 1 ? `하루만 더 다니면 연차 ${leave.next.days}일이 생겨요` : `${gap}일 더 다니면 연차 ${leave.next.days}일이 생겨요`, detail: `연차는 1년(1개월)을 다 채운 다음 날 근로관계가 있어야 생겨요. 마지막 근무일을 ${leave.next.date}로 하면 연차 ${leave.next.days}일(못 쓰면 수당 약 ${unusedLeavePay(leave.next.days, hourly, hours).toLocaleString("ko-KR")}원)이 더 생겨요. 5인 이상 사업장 기준이에요.`, law: "근로기준법 제60조 · 대법원 2021다227100" });
    }
  }
  const nextBand = PERIOD_YEARS.find((y) => insuredYears < y);
  if (x.involuntary && nextBand) {
    const bandLast = periodEnd(insuredStart, nextBand * 12);
    const gap = diff(x.last, bandLast);
    const nowDays = plan.unemploymentDays;
    const nextPlan = krQuitPlan({ monthlyWage: x.monthlyWage, years: 1, insuredYears: nextBand, age50OrDisabled: !!x.age50OrDisabled, involuntary: true, hoursPerDay: hours });
    if (gap >= 1 && gap <= 92 && nextPlan.unemploymentDays > nowDays) {
      tips.push({ id: "insured-band", title: `${gap}일 더 다니면 구직급여가 ${nextPlan.unemploymentDays - nowDays}일 늘어요`, detail: `고용보험 기간이 ${nextBand}년을 넘는 ${bandLast}까지 일하면 ${nowDays}일 → ${nextPlan.unemploymentDays}일, 약 ${((nextPlan.unemploymentDays - nowDays) * plan.unemploymentDaily).toLocaleString("ko-KR")}원 더 받아요.`, law: "고용보험법 제50조 · 별표1" });
    }
  }
  const lastD = Number(x.last.slice(8, 10));
  if (lastD <= 3) {
    tips.push({ id: "month-start", title: "월초에 그만두면 그 달 보험료가 통째로 나가요", detail: `마지막 근무일이 ${x.last.slice(5, 7)}월 ${lastD}일이라 이 달 건강보험·국민연금 약 ${insMonthly.toLocaleString("ko-KR")}원(내 몫)을 회사에서 한 달 치 떼요. 지난달 말일까지만 일하면 이 달 몫은 지역가입·피부양자 기준으로 바뀌어요.`, law: "국민건강보험법 제69조 제2항" });
  }

  return {
    asOf: QUIT_CALENDAR_AS_OF,
    quitDay,
    tenureDays,
    years: Math.round(years * 100) / 100,
    insuredYears: Math.round(insuredYears * 100) / 100,
    severanceEligible,
    oneYearLast,
    severance: { gross: plan.severanceGross, tax: plan.severanceTax, net: plan.severanceNet },
    leave: leave ? { current: leave.current, kind: leave.currentKind, next: leave.next } : null,
    leavePay,
    unemployment: { eligible: x.involuntary && plan.unemploymentEligible, daily: plan.unemploymentDaily, days, total: x.involuntary ? plan.unemploymentTotal : 0, end: benefitEnd, latestReport },
    continueInsurance: { eligible: continueEligible, deadline: continueDeadline, firstDue },
    lastMonthInsurance: insMonthly,
    total: plan.severanceNet + leavePay + (x.involuntary ? plan.unemploymentTotal : 0),
    events,
    tips,
    assumptions: [
      "퇴직금은 3개월 월급 ÷ 91일 × 30일 × 근무일수/365로 어림해요(상여·연차수당 빼고).",
      "구직급여는 비자발적 이직이고 이직 전 18개월 중 피보험 단위기간 180일 이상일 때예요. 피보험 단위기간은 어림이에요.",
      "연차수당은 월급 ÷ 209시간을 통상시급으로 본 어림이에요.",
      "임의계속가입 마감은 첫 지역보험료 고지 달을 어림한 날짜예요. 고지서 납부기한 + 2개월이 기준이에요.",
    ],
  };
}

export type QuitCalendarResult = ReturnType<typeof quitCalendar>;
