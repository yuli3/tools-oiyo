// 「꼭 챙기세요」 2027 청년호 기준서 데이터 (2026-12-25, CHOSEUN "교과서·기준서로 두고 웹·숏폼·롱폼 전부 활용").
// 원본: company-brain projects/social/plans/kkok-2027-youth-benefits-2026-12-25.json — 값은 거기서 먼저 고치고 여기로 옮겨요.
// 1월 사업 공고가 나오면 금액·신청일을 공고 원문으로 다시 맞춰요.
export interface KkokItem { id: string; title: string; value: string; status: "confirmed" | "planned"; when: string; situations: string[]; who: string; desks: string[]; sources: string[] }
export const KKOK_YOUTH = {
 "issue": "kkok-2027-youth",
 "title": "꼭 챙기세요 · 2027 청년호",
 "asof": "2026-12-25",
 "recheck": "2027년 1월 사업 공고가 나오면 금액·신청일을 공고 원문으로 다시 맞춘다",
 "status_labels": {
  "confirmed": "확정(국회 통과 2027 예산)",
  "planned": "예정(정부 계획)"
 },
 "situations": {
  "work": "회사 다님",
  "job": "일 구하는 중",
  "study": "대학생",
  "alone": "혼자 사는 저소득",
  "woman": "여성",
  "baby": "아이 계획"
 },
 "items": [
  {
   "id": "future-savings",
   "title": "청년미래적금, 소득 상관없이",
   "value": "월 50만 원까지 · 3년",
   "status": "planned",
   "when": "1~3월",
   "situations": [
    "work",
    "job",
    "alone"
   ],
   "who": "만 19~34세 누구나. 정부가 최소 6%, 중소기업 15%, 지방 중소기업 25%를 더해 줌",
   "desks": [
    "kinfa"
   ],
   "sources": [
    "fsc",
    "sbs"
   ]
  },
  {
   "id": "job-seeking-allowance",
   "title": "구직촉진수당 인상",
   "value": "월 65만 원",
   "status": "confirmed",
   "when": "연중",
   "situations": [
    "job"
   ],
   "who": "청년 첫 취업지원제도 참여자 16만 명. 2026년 60만 원에서 오름",
   "desks": [
    "work24"
   ],
   "sources": [
    "moel"
   ]
  },
  {
   "id": "job-leap-incentive",
   "title": "청년일자리도약장려금",
   "value": "16만 명",
   "status": "confirmed",
   "when": "연중",
   "situations": [
    "work",
    "job"
   ],
   "who": "장려금 기업에 새로 채용되는 청년. 10만 5천 명에서 늘어남. 1인 지원액은 1월 공고 확인",
   "desks": [
    "work24"
   ],
   "sources": [
    "moel"
   ]
  },
  {
   "id": "career-intern",
   "title": "경력형성형 인턴 신설",
   "value": "3천 명",
   "status": "confirmed",
   "when": "공고 후",
   "situations": [
    "job",
    "study"
   ],
   "who": "일 경험이 필요한 청년",
   "desks": [
    "work24"
   ],
   "sources": [
    "budget"
   ]
  },
  {
   "id": "tomorrow-savings",
   "title": "청년내일저축계좌 확대",
   "value": "3만 5천 명",
   "status": "confirmed",
   "when": "공고 후",
   "situations": [
    "work",
    "alone"
   ],
   "who": "일하는 저소득 청년. 본인 저축에 정부가 더해 줌. 매칭액은 공고 확인",
   "desks": [
    "bokjiro"
   ],
   "sources": [
    "budget"
   ]
  },
  {
   "id": "rent-age",
   "title": "청년월세 지원 나이 연장",
   "value": "군 복무 기간만큼",
   "status": "confirmed",
   "when": "연중",
   "situations": [
    "alone",
    "study",
    "job"
   ],
   "who": "군 복무로 나이 기준을 넘긴 청년",
   "desks": [
    "bokjiro"
   ],
   "sources": [
    "budget"
   ]
  },
  {
   "id": "livelihood-split",
   "title": "따로 사는 20대 생계급여",
   "value": "본인 몫 별도 지급",
   "status": "confirmed",
   "when": "신설",
   "situations": [
    "alone"
   ],
   "who": "부모와 떨어져 사는 20대 저소득 청년 약 4,335명",
   "desks": [
    "center",
    "bokjiro"
   ],
   "sources": [
    "budget",
    "etoday"
   ]
  },
  {
   "id": "hpv",
   "title": "HPV 예방접종 무료",
   "value": "12~26세 모든 여성",
   "status": "confirmed",
   "when": "연중",
   "situations": [
    "woman",
    "study"
   ],
   "who": "지정 의료기관에서",
   "desks": [
    "nip"
   ],
   "sources": [
    "budget"
   ]
  },
  {
   "id": "regional-scholarship",
   "title": "지역인재장학금·기숙사",
   "value": "장학 3만 명 · 기숙사 3천 명",
   "status": "confirmed",
   "when": "학기 전",
   "situations": [
    "study"
   ],
   "who": "장학 신규 1만에서 3만 명, 대학생 기숙사 약 3천 명 새로",
   "desks": [
    "kosaf"
   ],
   "sources": [
    "budget"
   ]
  },
  {
   "id": "baby-welcome",
   "title": "아이맞이지원금",
   "value": "최대 2,000만 원",
   "status": "confirmed",
   "when": "7월~",
   "situations": [
    "baby",
    "work"
   ],
   "who": "2027년 1월 이후 출생아. 첫째 1,000만, 둘째 1,200만, 셋째 이상 1,500만 원, 우대지역 500만 원 추가. 분기마다 4번 나눠 지급",
   "desks": [
    "bokjiro",
    "center"
   ],
   "sources": [
    "budget",
    "etoday"
   ]
  }
 ],
 "desks": {
  "kinfa": {
   "name": "서민금융진흥원",
   "phone": "1397",
   "url": "https://www.kinfa.or.kr"
  },
  "work24": {
   "name": "고용24",
   "phone": "1350",
   "url": "https://www.work24.go.kr"
  },
  "bokjiro": {
   "name": "복지로",
   "phone": "129",
   "url": "https://www.bokjiro.go.kr"
  },
  "center": {
   "name": "주민센터(행정복지센터)",
   "phone": "110",
   "url": "https://www.gov.kr"
  },
  "nip": {
   "name": "예방접종도우미",
   "phone": "1339",
   "url": "https://nip.kdca.go.kr"
  },
  "kosaf": {
   "name": "한국장학재단",
   "phone": "1599-2000",
   "url": "https://www.kosaf.go.kr"
  }
 },
 "sources": {
  "budget": {
   "title": "정책브리핑, 2027년 예산 825조 원 확정",
   "date": "2026-12-03",
   "url": "https://www.korea.kr/news/policyNewsView.do?newsId=148977090",
   "kind": "official"
  },
  "moel": {
   "title": "정책브리핑, 2027 고용노동부 예산 39조 1,401억 원",
   "date": "2026-12-07",
   "url": "https://www.korea.kr/multi/visualNewsView.do?newsId=148977335",
   "kind": "official"
  },
  "mohw": {
   "title": "보건복지부, 2027년 핵심 청년 예산 발표",
   "date": "2026-08-28",
   "url": "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156775938",
   "kind": "official"
  },
  "fsc": {
   "title": "금융위원회, 청년미래적금 2차 가입 신청",
   "date": "2026-09-16",
   "url": "https://fsc.go.kr/no010101/87726",
   "kind": "official"
  },
  "sbs": {
   "title": "SBS Biz, 2027 경제정책방향 청년미래적금 개편",
   "date": "2026-12-22",
   "url": "https://biz.sbs.co.kr/amp/article/20000354290",
   "kind": "press"
  },
  "etoday": {
   "title": "이투데이, 복지부 2027 예산 153조 확정",
   "date": "2026-12-03",
   "url": "https://www.etoday.co.kr/news/view/2656357",
   "kind": "press"
  }
 }
} as const;
export const KKOK_ITEMS = KKOK_YOUTH.items as unknown as KkokItem[];
