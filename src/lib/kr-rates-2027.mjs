// 2026-10-25: official minimum-wage decision table verified; uncollected
// insurance data must never silently inherit 2026 values or claim nonpublication.
export const KR_RATES_2027 = Object.freeze({
  year: 2027,
  jurisdiction: "KR",
  effectiveFrom: "2027-01-01",
  effectiveTo: "2027-12-31",
  checkedAt: "2026-11-01",
  minimumWage: Object.freeze({
    value: 10700, unit: "KRW/hour", legalStatus: "enacted",
    sourceUrl: "https://minimumwage.go.kr/minWage/policy/decisionMain.do",
    absenceState: null,
  }),
  insurance: Object.freeze({ value: null, absenceState: "not_collected", legalStatus: "unverified" }),
  // 2026-10-29: partial source evidence is not a complete payroll model. Keep
  // the legacy insurance aggregate unknown until every required field is checked.
  insuranceEvidence: Object.freeze({
    checkedAt: "2026-12-29", complete: false,
    nationalPension: Object.freeze({
      total: 0.10, employee: 0.05, employer: 0.05, unit: "ratio",
      effectiveFrom: "2027-01-01", status: "enacted",
      // 2026-12-27 원문 확인: 국민연금법 부칙(법률 제20903호, 2025-04-02) 제4조①② (2027년 1만분의 500 / 지역 1천분의 100).
      basis: "국민연금법 법률 제20903호 부칙 제4조", checkedAt: "2026-12-27",
      sourceUrl: "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
      guidanceUrl: "https://ma.nps.or.kr/pnsinfo/ntpsklg/getOHAF0016M0.do?menuId=MN24001108",
    }),
    healthInsurance: Object.freeze({
      total: 0.0719, unit: "ratio", status: "enacted",
      // 2026-12-29 원문 확인: 국민건강보험법 시행령 제44조① "각각 1만분의 719" (대통령령 제35931호, 2025-12-23).
      // 2026년 12월에 제44조를 고친 개정령이 없어 2027년에도 그대로 적용(동결).
      basis: "국민건강보험법 시행령 제44조 제1항", checkedAt: "2026-12-29",
      sourceUrl: "https://www.law.go.kr/법령/국민건강보험법시행령/제44조",
      announcementUrl: "https://www.mohw.go.kr/gallery.es?act=view&bid=0003&list_no=380402&mid=a10606030000",
    }),
    // 2026-12-29 원문 확인: 노인장기요양보험법 시행령 제4조 "100만분의 9,994"
    // (대통령령 제37003호, 2026-12-29 공포, 2027-01-01 시행. 부칙 제2조: 시행일이 속하는 달의 월별 보험료부터).
    // healthPremiumRatio(13.90%)는 시행령 문구가 아니라 2026-10-30 보도자료의 환산 값.
    longTermCare: Object.freeze({
      incomeRatio: 0.009994, healthPremiumRatio: 0.1390, unit: "ratio",
      status: "enacted", basis: "노인장기요양보험법 시행령 제4조 (대통령령 제37003호)", checkedAt: "2026-12-29",
      sourceUrl: "https://www.law.go.kr/법령/노인장기요양보험법시행령/(37003,20261229)",
      announcementUrl: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156787374",
      implementingRuleVerified: true,
    }),
    // WHY 2026-11-02: MOEL reported the 1.8%->2.0% unemployment-account rise to the
    // Employment Insurance Committee for 2027; the decree amendment is still pending.
    // 2026-12-29 확인: 징수법 시행령 최신 공포본은 대통령령 제35935호(2025-12-23)이고 제12조①2호는 "1천분의 18".
    // 2.0% 개정령은 law.go.kr 공포 목록에 없음. 공포 전에는 계산에 넣지 않는다.
    employmentInsurance: Object.freeze({
      unemploymentAccountTotal: 0.020, employee: 0.010, employer: 0.010, unit: "ratio",
      effectiveFrom: "2027-01-01", status: "committee_deliberated", sourceDate: "2026-09-01",
      sourceUrl: "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=19866",
      implementingRuleVerified: false, decreeCheckedAt: "2026-12-29",
      excludes: "employer-only job-stability/vocational-training rates (size-based) are not covered",
    }),
    unresolved: Object.freeze(["employmentInsuranceImplementingRule", "healthBounds", "pensionBoundsFromJuly2027"]),
  }),
  // 소득세법 제129조①3호(법률 제22151호, 2026-12-22 공포, 2027-01-01 시행) 원문 확인 2026-12-25(law.go.kr lsiSeq 292829).
  // 부칙 제16조: 2027-01-01 이후 지급분부터. 소득세 2% + 지방소득세 10% = 2.2%.
  freelancerWithholding: Object.freeze({
    value: 0.022, incomeTax: 0.02, previous: 0.033, unit: "ratio", legalStatus: "enacted", absenceState: null,
    sourceUrl: "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
    basis: "소득세법 제129조 제1항 제3호, 법률 제22151호 부칙 제16조",
    checkedAt: "2026-12-25", effectiveFrom: "2027-01-01", appliesTo: "payments on or after 2027-01-01",
    scope: "business income subject to withholding (인적용역 등); exceptions keep 3%: medical/health services (가목), insurance solicitation, door-to-door sales and beverage contract delivery (나목); foreign professional athletes 20% (다목)",
  }),
});
