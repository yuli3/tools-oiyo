// 해마다 바뀌는 기준값 목록 (2026-11-21, 지속 작업 B "2027 요율 전환 + 기준값 만료 경보").
// WHY: 계산 파일 80여 개가 2026 값을 쓰고, 1월 1일·7월 1일에 최저임금·4대보험·세법·고시 금액이 한꺼번에 바뀌어요.
// 값마다 어느 파일에 있는지, 다음 해 값이 어떤 상태인지(확정·발표·정부안·미확인)를 한곳에 적어 두고,
// scripts/annual-values-check.mjs가 10월부터 빈칸을 알려 줘요(Hermes 주간 잡, 모델 호출 없음).
// 값 자체는 각 lib가 정본이에요. 여기는 "언제 무엇을 확인할지" 목록이에요. 다음 해 값을 넣으면 status와 note를 고쳐요.

export type NextStatus =
  | "enacted" // 고시·법령으로 확정
  | "announced" // 위원회·부처 발표, 시행령·고시 전
  | "proposal" // 정부안·개정안(국회 통과 전)
  | "unknown" // 아직 확인 안 함
  | "no-change"; // 바뀌지 않는다고 확인

export type AnnualValue = {
  id: string;
  label: string;
  /** 값이 있는 파일(저장소 기준 경로). */
  file: string;
  /** 바뀌는 때. */
  cycle: "jan" | "jul" | "quarter" | "irregular" | "sunset";
  /** 지금 계산에 쓰는 값의 적용 연도. */
  year: number;
  /** 다음 해 값 상태와 메모(확인한 날짜·근거). */
  next: { year: number; status: NextStatus; note: string };
  /** 보통 발표되는 달(알림 시작 기준). */
  expectMonth?: number;
  /** cycle이 sunset일 때 끝나는 날. */
  until?: string;
};

export const ANNUAL_VALUES_AS_OF = "2026-12-29";

export const ANNUAL_VALUES: AnnualValue[] = [
  { id: "holidays", label: "공휴일 표(기한 계산)", file: "src/lib/kr-business-day.ts", cycle: "jan", year: 2027, next: { year: 2028, status: "unknown", note: "2027까지 있음. 2028 월력요항은 2027년 6월쯤 발표" }, expectMonth: 6 },
  { id: "min-wage", label: "최저임금", file: "src/lib/kr-rates-2026.mjs", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "10,700원(kr-rates-2027.mjs). 최저임금 비교는 kr-min-wage.ts가 1월 1일에 날짜로 전환. 실업급여 하한·산재 최저보상은 고시 확인 전이라 2026 값" }, expectMonth: 8 },
  { id: "pension-rate", label: "국민연금 보험료율", file: "src/lib/kr-rates-2026.mjs", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "9.5% → 10%. 국민연금법 법률 제20903호 부칙 제4조(2026-12-27 원문 확인)" } },
  { id: "pension-bounds", label: "국민연금 기준소득월액 상·하한", file: "src/lib/kr-rates-2026.mjs", cycle: "jul", year: 2026, next: { year: 2027, status: "unknown", note: "2027-07 구간은 2027년 초 고시" }, expectMonth: 2 },
  { id: "health-rate", label: "건강보험료율", file: "src/lib/kr-rates-2026.mjs", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "7.19% 동결. 시행령 제44조① 1만분의 719(2026-12-29 원문 확인, 12월 개정 없음)" }, expectMonth: 12 },
  { id: "ltc-rate", label: "장기요양보험료율", file: "src/lib/kr-rates-2026.mjs", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "소득 대비 0.9994%. 시행령 제4조 100만분의 9,994(대통령령 제37003호, 2026-12-29 공포)" }, expectMonth: 12 },
  { id: "health-caps", label: "건강보험료 월 상·하한", file: "src/lib/kr-rates-2026.mjs", cycle: "jan", year: 2026, next: { year: 2027, status: "unknown", note: "복지부 고시(보통 12월)" }, expectMonth: 12 },
  { id: "employment-rate", label: "고용보험 실업급여 요율", file: "src/lib/kr-rates-2026.mjs", cycle: "jan", year: 2026, next: { year: 2027, status: "announced", note: "1.8% → 2.0%(2026-09-01 고용보험위원회 확정, 2027년 시행 예정). 2026-12-29 기준 시행령 제12조는 1천분의 18 그대로, 개정령 공포 안 됨" }, expectMonth: 12 },
  { id: "unemployment-daily", label: "실업급여 1일 상·하한", file: "src/lib/kr-rates-2026.mjs", cycle: "jan", year: 2026, next: { year: 2027, status: "unknown", note: "2026-09-01 개편 방안: 주 6일분 지급, 상한을 하한의 103%로 연동. 법·시행령 개정 전이고 시행일 미정. 1일 금액은 기사에 없음" } },
  { id: "parental-leave", label: "육아휴직·출산전후휴가 급여 한도", file: "src/lib/kr-welfare-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "unknown", note: "고용노동부 고시" }, expectMonth: 12 },
  { id: "injury-wage-cap", label: "산재 최고·최저 보상기준 금액", file: "src/lib/kr-injury-disability-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "unknown", note: "2026: 268,299 / 82,560원. 최저는 최저임금 × 8시간이라 2027은 85,600원 예상, 최고는 고시" }, expectMonth: 12 },
  { id: "income-tax", label: "소득세 세율·공제(연말정산)", file: "src/lib/kr-payroll-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "proposal", note: "소득세법 개정안 2026-12-02 국회 본회의 통과(세계일보 12-02). 세율·과세표준 변경은 기사에 없음. 공포된 조문은 아직 못 읽음" }, expectMonth: 12 },
  { id: "dependent-income", label: "부양가족 소득 요건", file: "src/lib/kr-household-tax-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "proposal", note: "세제개편안 상향안. 12-02 통과 기사에서 이 항목은 확인 못 함(공포 조문 확인 필요)" }, expectMonth: 12 },
  { id: "corp-tax", label: "법인세율", file: "src/lib/kr-incorporation-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "unknown", note: "2026 사업연도부터 10·20·22·25%. 2027 변경안 확인 필요" }, expectMonth: 12 },
  { id: "vat-card-credit", label: "신용카드 매출세액공제", file: "src/lib/kr-vat-credits-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "proposal", note: "정부안(1.2%·연 500만 원)은 폐기. 공제율 1.3%·한도 1,000만 원을 1년 더 유지(2026-12-02 본회의, 국세신문 12-03·파이낸셜뉴스 11-30). 공포 조문은 못 읽음" }, expectMonth: 12 },
  { id: "vat-deemed-input", label: "의제매입세액공제 특례", file: "src/lib/kr-vat-credits-2026.ts", cycle: "sunset", year: 2026, next: { year: 2027, status: "proposal", note: "음식점 9/109 등 2028년까지 연장 정부안. 12-02 통과 기사에서 이 항목은 확인 못 함(공포 조문 확인 필요)" }, until: "2026-12-31", expectMonth: 12 },
  { id: "simple-expense-rate", label: "단순경비율·기준경비율", file: "src/lib/kr-income-tax-2026.ts", cycle: "jan", year: 2025, next: { year: 2027, status: "unknown", note: "2026 귀속분은 국세청 경비율 고시(2027년 3월쯤)" }, expectMonth: 3 },
  { id: "student-loan-threshold", label: "학자금 상환기준소득", file: "src/lib/kr-nts-pack-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "unknown", note: "2,056만 원(교육부고시 제2026-12호, 2026학년도 2학기). 학기마다 새 고시" }, expectMonth: 1 },
  { id: "estimate-multiple", label: "추계 비교소득 배율(3.4·2.8)", file: "src/lib/kr-nts-pack-2026.ts", cycle: "sunset", year: 2026, next: { year: 2028, status: "unknown", note: "소득세법 시행규칙 제67조, 2027 귀속까지" }, until: "2027-12-31" },
  { id: "copay-cap", label: "본인부담상한액", file: "src/lib/kr-medical-cost-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "unknown", note: "전년 물가로 조정, 보통 1월 발표" }, expectMonth: 1 },
  { id: "basic-pension", label: "기초연금 기준연금액", file: "src/lib/kr-benefits-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "unknown", note: "물가 반영, 보통 1월 고시" }, expectMonth: 1 },
  { id: "earned-income-credit", label: "근로·자녀장려금 기준", file: "src/lib/kr-welfare-2026.ts", cycle: "irregular", year: 2026, next: { year: 2027, status: "unknown", note: "조특법 개정 여부(세제개편안) 확인" }, expectMonth: 12 },
  { id: "acquisition-relief", label: "취득세 감면(지특법 제57조의2 ④)", file: "src/lib/kr-advisory-2026.ts", cycle: "sunset", year: 2026, next: { year: 2028, status: "unknown", note: "2027-12-31 취득분까지" }, until: "2027-12-31" },
  { id: "small-tenant", label: "소액임차인 최우선변제 표", file: "src/lib/kr-auction-distribution-2026.ts", cycle: "irregular", year: 2023, next: { year: 2027, status: "no-change", note: "2023-02-21 개정이 마지막(2026-11-20 확인)" } },
  { id: "deposit-rate", label: "공탁금 이자율", file: "src/lib/kr-court-deposit-2026.ts", cycle: "irregular", year: 2022, next: { year: 2027, status: "no-change", note: "연 0.35%(2022-10-01 시행), 일수 계산 방식은 미확인" } },
  { id: "registration-fee", label: "등기신청수수료", file: "src/lib/kr-self-registration-2026.ts", cycle: "irregular", year: 2025, next: { year: 2027, status: "no-change", note: "2025-08-01 시행 금액" } },
  { id: "housing-bond", label: "국민주택채권 매입률", file: "src/lib/kr-self-registration-2026.ts", cycle: "irregular", year: 2026, next: { year: 2027, status: "unknown", note: "주택도시기금법 시행령 별표" } },
  { id: "f27-points", label: "거주(F-2-7) 점수표", file: "src/lib/kr-f27-points-2026.ts", cycle: "irregular", year: 2025, next: { year: 2027, status: "no-change", note: "법무부 고시 제2025-408호" } },
  { id: "electricity", label: "주택용 전기요금·연료비조정", file: "src/lib/kr-electricity-2026.ts", cycle: "quarter", year: 2026, next: { year: 2027, status: "unknown", note: "분기마다 연료비조정단가 발표" } },
  // 해외 도구(2026-12-03 추가). 1월에 바뀌는 미국·캐나다 값은 lib/world-year.ts가 날짜로 기본 연도를 골라요.
  { id: "world-us-income-tax", label: "미국 연방 소득세 구간·표준공제·QBI", file: "src/lib/us-tax-pack-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "IR-2026-133, Rev. Proc. 2026-35(2026-12-03 확인). US_YEAR에 2027 값, 1월 1일 기본값 전환(world-year.ts)" }, expectMonth: 11 },
  { id: "world-us-wage-base", label: "미국 사회보장세 과세 상한", file: "src/lib/world-employer-cost-pack-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "192,300달러(ssa.gov 2026-12-03 확인). 실수령·사업주 부담·자영업세가 함께 써요" }, expectMonth: 10 },
  { id: "world-us-retirement", label: "미국 401(k)·IRA 한도", file: "src/lib/country-pension-4.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "IR-2026-136: 25,500 / 8,500 / 11,750달러, IRA 7,500달러 유지" }, expectMonth: 11 },
  { id: "world-us-estate-gift", label: "미국 유산세 기본공제·연간 증여 공제", file: "src/lib/world-inheritance-pack-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "15,480,000달러 / 20,000달러(Rev. Proc. 2026-35 §3.44·§3.46). 사망일·증여 연도를 따라가요" }, expectMonth: 11 },
  { id: "world-us-feie", label: "미국 해외근로소득 제외 한도", file: "src/lib/world-abroad-money-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "137,300달러(Rev. Proc. 2026-35 §3.41). 주거비 한도 41,190달러는 30% 산식으로 계산한 값" }, expectMonth: 11 },
  { id: "world-us-penalty-interest", label: "미국 이자율·최소 무신고 가산세", file: "src/lib/us-tax-pack-2026.ts", cycle: "quarter", year: 2026, next: { year: 2027, status: "announced", note: "2027년 1분기 이자율 8%(IR-2026-144, Rev. Rul. 2026-25, 2026-12-29 반영). 2분기부터는 발표 전이라 8%를 이어 써요. 2028년 신고분 최소 가산세는 미확인" }, expectMonth: 12 },
  { id: "world-ca-cpp-ei", label: "캐나다 CPP·CPP2·EI", file: "src/lib/ca-gap-pack-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "CPP 5.75%·76,700달러(CRA 2026-11-09), EI 1.64%·70,800달러(ESDC 2026-09-17). 1월 1일 기본값 전환" }, expectMonth: 11 },
  { id: "world-ca-plan-room", label: "캐나다 TFSA·RRSP 한도", file: "src/lib/ca-gap-pack-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "TFSA 7,500달러(CRA 색인표 2026-11-26), RRSP 35,390달러" }, expectMonth: 11 },
  { id: "world-ca-take-home", label: "캐나다 실수령(연방·주 소득세)", file: "src/lib/world-tax-season-2027.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "announced", note: "연방은 CRA 색인표로 확인(2.6%: 60,044 / 120,088 / 186,157 / 265,203달러, 기본공제 16,879~15,214, 고용공제 1,540). 온타리오·BC·앨버타 2027 값을 읽지 못해 계산은 2026 그대로예요" }, expectMonth: 12 },
  { id: "world-ca-oas", label: "캐나다 OAS 월 최대액", file: "src/lib/world-abroad-money-2026.ts", cycle: "quarter", year: 2026, next: { year: 2027, status: "unknown", note: "분기마다 바뀌어요. 2027년 1~3월은 canada.ca에 +0.4%만 있고 금액이 없어 보류(2026-12-29). 환수 기준 97,801달러는 CRA 색인표에서 확인, 도구에 쓰지 않음)" }, expectMonth: 12 },
  { id: "world-de-tariff", label: "독일 소득세 기본공제·세율표", file: "src/lib/world-de-sg-pack-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "proposal", note: "Einkommensteuerreformgesetz 2027은 연말까지 연방의회를 통과하지 못해 2026 값 유지(2026-12-29 확인, 초안 값은 쓰지 않음). 최저임금 14.60유로·미니잡 633유로는 이미 날짜로 전환" }, expectMonth: 12 },
  { id: "world-uk-rates", label: "영국 소득세·국민보험·학자금 기준", file: "src/lib/world-take-home-2026.ts", cycle: "irregular", year: 2026, next: { year: 2027, status: "unknown", note: "4월 6일에 바뀌어요. 2027-28 rates and thresholds(gov.uk) 미확인" }, expectMonth: 3 },
  { id: "world-au-rates", label: "호주 세율·메디케어·연금 기여 한도", file: "src/lib/world-tax-season-2027.ts", cycle: "jul", year: 2026, next: { year: 2027, status: "unknown", note: "7월 1일에 바뀌어요. 2027-28 값 미확인" }, expectMonth: 6 },
  { id: "world-jp-employer", label: "일본 사회보험·고용보험 요율", file: "src/lib/world-employer-cost-pack-2026.ts", cycle: "irregular", year: 2026, next: { year: 2027, status: "unknown", note: "3~4월에 바뀌어요. 令和9年度 요율 미확인. 令和9年度 税制改正大綱도 12월 중순 발표 전" }, expectMonth: 3 },
  { id: "world-fr-rates", label: "프랑스 PASS·SMIC·세율표", file: "src/lib/france-salary.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "announced", note: "PASS 2027 48,900유로(arrêté du 18 novembre 2026) 반영, 1월 1일에 날짜로 전환. SMIC 12.51유로(2026-12-01)는 이미 반영. LF 2027 세율표는 12-18 의결됐지만 공포 전이라 보류" }, expectMonth: 12 },
  { id: "world-es-rates", label: "스페인 사회보험 기준·세율", file: "src/lib/es-tax-pack-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "unknown", note: "2027 bases de cotización 미확인" }, expectMonth: 1 },
  { id: "world-sg-cpf", label: "싱가포르 CPF 요율·임금 상한", file: "src/lib/world-de-sg-pack-2026.ts", cycle: "jan", year: 2026, next: { year: 2027, status: "enacted", note: "2027-01-01 고령 근로자 요율(55~60세 16.5+19, 60~65세 13+13, cpf.gov.sg) 반영, 날짜로 전환. 월 상한 8,000달러는 2026에 정한 값 유지" }, expectMonth: 12 },
  { id: "eitc-table", label: "근로장려금 최대액·총소득 기준", file: "src/lib/kr-welfare-2026.ts", cycle: "irregular", year: 2026, next: { year: 2027, status: "enacted", note: "최대 단독 165→180만·홑벌이 285→310만·맞벌이 330→360만, 총소득 기준 2,200/3,200/4,400만 → 2,600/3,700/5,200만(조특법 제100조의3·제100조의5, 법률 제22152호, 원문 2026-12-25 확인). 부칙 제61조: 2027년 소득부터(2027-09 반기·2028-05 신청). 계산기는 소득 연도 선택(EITC_TABLE_2027), 기본값 2026년 소득" }, expectMonth: 12 },
  { id: "monthly-rent-credit-cap", label: "월세 세액공제 한도", file: "src/lib/kr-welfare-2026.ts", cycle: "irregular", year: 2026, next: { year: 2027, status: "enacted", note: "1,000만 → 1,400만 원, 청년 근로자 2027~2029년 지급분 17%(조특법 제95조의2, 법률 제22152호, 원문 2026-12-25 확인). 부칙 제55조: 2027-01-01 이후 지급분부터라 2026년 귀속 연말정산은 1,000만. 계산기는 지급 연도 선택(rentLimitFor·RENT_CREDIT_2027), 기본값 2026" }, expectMonth: 12 },
  { id: "cret-one-home-deduction", label: "종부세 1세대 1주택 기본공제", file: "src/lib/kr-home-tax-2026.ts", cycle: "irregular", year: 2026, next: { year: 2027, status: "announced", note: "실거주 1주택 12억 → 14억 원, 비거주는 12억 유지(2026-12-02 국회 통과, 세계일보). 공포 조문은 못 읽음. 읽기 전에는 계산에 넣지 않음" }, expectMonth: 12 },
  { id: "multi-home-surtax", label: "다주택 양도세 중과·장기보유특별공제", file: "src/lib/kr-real-estate-tax.ts", cycle: "irregular", year: 2026, next: { year: 2027, status: "announced", note: "조정대상지역 중과 2027 양도분 2주택 +5%p·3주택 이상 +10%p, 2028 양도분 +10%p·+15%p. 장특공제는 2028부터 거주 중심(2026-12-02 국회 통과, 세계일보). 공포 조문은 못 읽음" }, expectMonth: 12 },
  { id: "freelancer-withholding", label: "인적용역 사업소득 원천징수세율(3.3%)", file: "src/lib/freelance-contract-check-2026.ts", cycle: "irregular", year: 2026, next: { year: 2027, status: "enacted", note: "3% → 2%(지방소득세 포함 3.3% → 2.2%), 의료보건 용역·보험모집·방문판매·음료품 배달은 3% 유지(소득세법 제129조①3호, 법률 제22151호, 원문 2026-12-25 확인). 부칙 제16조: 2027-01-01 이후 지급분. 계약서 점검·인플루언서 계약·법령 길잡이는 지급일(기본 오늘)로 전환, kr-rates-2027.mjs freelancerWithholding" }, expectMonth: 12 },
];

/** 알림 목록: 다음 해 값이 확정되지 않았고 알릴 때가 된 항목, 6개월 안에 끝나는 한시 규정, 공휴일 표가 모자란 경우. */
export function annualAlerts(today: string, holidayYears: number[]) {
  const [y, m] = today.split("-").map(Number);
  const out: { id: string; level: "warn" | "info"; text: string }[] = [];
  for (const v of ANNUAL_VALUES) {
    if (v.cycle === "sunset" && v.until) {
      const months = (Number(v.until.slice(0, 4)) - y) * 12 + Number(v.until.slice(5, 7)) - m;
      if (months <= 6 && v.next.status !== "enacted") out.push({ id: v.id, level: "warn", text: `${v.label}: ${v.until}에 끝나요. 연장 여부 확인(${v.next.note})` });
      continue;
    }
    if (v.next.status === "enacted" || v.next.status === "no-change") continue;
    const dueYear = v.next.year;
    const late = y > dueYear - 1 || (y === dueYear - 1 && m >= 10);
    if (late) out.push({ id: v.id, level: y >= dueYear ? "warn" : "info", text: `${v.label}(${v.file}): ${dueYear}년 값 ${v.next.status}. ${v.next.note}` });
  }
  const maxHoliday = Math.max(...holidayYears);
  if (m >= 10 ? maxHoliday < y + 1 : maxHoliday < y) out.push({ id: "holidays", level: "warn", text: `공휴일 표가 ${maxHoliday}년까지예요. ${y + 1}년을 넣어요(src/lib/kr-business-day.ts).` });
  return out;
}
