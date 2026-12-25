#!/usr/bin/env node
// 「오이요 1분 도구」 세로 쇼츠(1080x1920, 20~30초). 실제 도구 화면을 그대로 찍는다 — 가짜 화면을 만들지 않는다 (2026-12-07, 마케팅팀).
//
// 릴스 기준선(11/11~12/2: 조회 ~100, 평균 시청 2~3초)에서 배운 것:
//   1) 0초부터 실제 도구 화면 위에 질문을 크게 띄운다(어두운 글자 카드로 시작하지 않는다).
//   2) 화면이 1초 안팎마다 바뀐다(입력이 쳐지는 모습 → 결과로 스크롤).
//   3) 위쪽 자막 띠로 "지금 뭘 하는지"를 한 줄씩 보여 준다. 소리 없이 봐도 이해된다.
//   4) 직접 합성한 배경음(music-bed.py)을 깐다. 저작권 걱정 없음.
// 숫자는 도구가 계산한 결과를 화면에서 읽은 그대로다. 대본에 금액을 미리 적지 않는다.
//
//   npm run dev                      # 다른 창에서 (기본 http://localhost:4321)
//   node scripts/shorts/render-one-minute-tool.mjs card [rent jobless] [--base http://localhost:4321] [--out dir]
//        [--engine hf|ffmpeg] [--voice-dir dir]
//
// 결과: <out>/<id>.mp4 (기본 .tmp/shorts/one-minute-tool/). 게시는 하지 않는다.
//
// --engine hf (기본, 2026-12-22 세운 님 A/B 선택): 장면 사진을 HyperFrames로 합성(hf/compose.mjs).
//   닦이는 전환·느린 확대·아래쪽 알약 자막·배경음 덕킹. 처음 한 번 scripts/shorts/hf 에 npm ci(약 130MB).
// --engine ffmpeg: 옛 방식(위쪽 자막 띠, 컷 연결). 빠르고 파일이 작다.
// --voice-dir: 데모에 narration(장면마다 한 줄: hook, fills…, shows…, outro)이 있으면
//   <dir>/<id>/<장면번호>.wav 를 내레이션으로 깐다(맥에서 Qwen3-TTS로 만든 것. 클라우드에는 모델이 없다).
//   `--lines` 를 주면 렌더하지 않고 내레이션 줄 목록(JSON)만 출력한다.
// --bgm 곡파일 / --sfx-dir 폴더(hf만): 합성 배경음 대신 Flow·보관함 곡, 녹음 효과음을 깐다(2026-12-25, company-brain
//   projects/social/sound-design.md). 폴더의 whoosh.wav(장면 전환)·click.wav(칸 입력)와 shows[].sfx 이름의 wav를 쓴다.
//   음원은 저장소에 넣지 않는다(맥 ~/coding/_data/media/sfx/<묶음>/ 에 list.md와 함께).
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import { compose } from "./hf/compose.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const font = `data:font/woff2;base64,${readFileSync(join(root, "public/fonts/GowunBatang-ks-400.woff2")).toString("base64")}`;
const ACCENT = "#0f766e"; // tools 사이트 색(teal)

// 장면 순서: hook → fills(라벨로 칸을 찾아 사람 속도로 입력) → shows(화면 글자를 찾아 가운데로) → outro.
// 자막은 짧게(한 줄 16자 안팎). shows[].read 를 주면 그 요소 글자를 자막에 넣는다({read}).
export const DEMOS = {
  card: {
    no: 1,
    path: "/ko/card-income-deduction-calculator/",
    name: "카드 소득공제 계산기",
    hook: ["연말정산 카드 공제,", "체크카드로 바꾸면", "<b>얼마나 더 돌려받을까?</b>"],
    fills: [
      { label: "1년 연봉(비과세 빼고)", text: "4000만", caption: "연봉 4천만 원" },
      { label: "신용카드", text: "1200만", caption: "신용카드 1,200만 원" },
      { label: "체크카드·현금영수증", text: "300만", caption: "체크카드 300만 원" },
    ],
    shows: [
      { text: "공제 문턱(총급여 25%)", caption: "연봉의 25%를 넘게 쓴 돈부터 공제", hold: 2.6 },
      { text: "줄어드는 세금(지방세 포함)", caption: "실제로 줄어드는 세금은?", hold: 2.8 },
      { text: "체크카드·현금영수증으로 냈다면", caption: "체크카드였다면 더 줄어요", hold: 3.2 },
    ],
  },
  rent: {
    no: 2,
    path: "/ko/monthly-rent-tax-credit-calculator/",
    name: "월세 세액공제 계산기",
    hook: ["월세 사는 직장인,", "연말정산에서", "<b>월세 돌려받는 거 아세요?</b>"],
    fills: [
      { label: "1년 연봉(비과세 빼고)", text: "3600만", caption: "연봉 3,600만 원" },
      { label: "한 달 월세(관리비 빼고)", text: "50만", caption: "월세 50만 원" },
      { label: "올해 월세를 낸 달", text: "12", caption: "12달 냈어요" },
    ],
    shows: [
      { text: "1년 낸 월세", caption: "1년 낸 월세에", hold: 2.4 },
      { text: "공제율", exact: true, caption: "공제율을 곱하면", hold: 2.4 },
      { text: "줄어드는 세금(지방세 포함)", caption: "이만큼 세금이 줄어요", hold: 3.4 },
    ],
  },
  jobless: {
    no: 3,
    path: "/ko/unemployment-benefits-calculator/",
    name: "실업급여 계산기",
    hook: ["회사를 그만두면", "실업급여는", "<b>총 얼마 받을까?</b>"],
    fills: [
      { label: "세전 월평균(기본급·수당·상여 포함)", text: "280만", caption: "월급 280만 원" },
    ],
    shows: [
      { text: "하루 지급액", caption: "하루에 받는 돈", hold: 2.6 },
      { text: "받는 날수", caption: "나이·가입 기간으로 정해지는 날수", hold: 2.6 },
      { text: "총 받는 돈", caption: "합치면 총 이만큼", hold: 3.4 },
    ],
  },
  medical: {
    no: 4,
    path: "/ko/medical-expense-tax-credit-calculator/",
    name: "의료비 세액공제 계산기",
    hook: ["올해 병원비 많이 썼다면,", "연말정산에서", "<b>얼마나 돌려받을까?</b>"],
    fills: [
      { label: "연봉(비과세 빼고)", text: "4500만", caption: "연봉 4,500만 원" },
    ],
    shows: [
      { text: "공제 문턱(연봉 3%)", caption: "연봉의 3%를 넘는 병원비부터", hold: 2.6 },
      { text: "공제 대상 금액", caption: "넘은 만큼이 공제 대상", hold: 2.6 },
      { text: "줄어드는 세금", exact: true, caption: "이만큼 세금이 줄어요", hold: 3.4 },
    ],
  },
  midyear: {
    no: 5,
    path: "/ko/midyear-leaver-year-end-settlement/",
    name: "중도퇴사 연말정산",
    hook: ["올해 중간에 회사를", "그만뒀다면,", "<b>5월에 더 받을 수 있어요</b>"],
    fills: [
      { label: "1월~퇴사월 총급여(비과세 제외)", text: "24000000", caption: "퇴사 전까지 2,400만 원" },
      { label: "떼인 근로소득세(지방소득세 제외)", text: "600000", caption: "떼인 세금 60만 원" },
      { label: "신용카드 사용액", text: "12000000", caption: "카드 1,200만 원" },
      { label: "의료비(부양가족 일반)", text: "2000000", caption: "병원비 200만 원" },
    ],
    shows: [
      { text: "퇴사할 때 회사 정산", caption: "회사가 퇴사 때 해 준 정산", hold: 2.6 },
      { text: "5월 종합소득세 신고로 다시 하면", caption: "5월에 직접 신고하면", hold: 2.6 },
      { text: "신고하면 더 받는 돈", caption: "이만큼 더 돌려받아요", hold: 3.4 },
    ],
  },
  weekly: {
    no: 6,
    path: "/ko/weekly-holiday-pay-calculator/",
    name: "주휴수당 계산기",
    hook: ["알바 주 15시간 넘으면", "주휴수당,", "<b>한 달에 얼마일까?</b>"],
    fills: [
      { label: "시급", text: "10320", caption: "2026년 최저시급 10,320원" },
    ],
    shows: [
      { text: "주휴수당(주)", caption: "한 주에 붙는 주휴수당", hold: 2.6 },
      { text: "한 달(4.345주)", caption: "한 달이면 이만큼", hold: 3.4 },
    ],
  },
  yearend: {
    no: 7,
    path: "/ko/year-end-settlement-preview-2026/",
    name: "연말정산 한곳에",
    // 화면의 D-day가 게시일 기준이 되도록 시계를 게시일에 맞춘다(자막에 기준일을 적는다).
    clock: "2026-12-16T19:00:00+09:00",
    hook: ["연말정산,", "1월에 뭘 언제", "<b>해야 하나요?</b>"],
    fills: [],
    shows: [
      { text: "2026년 지출·납입이 공제에 잡히는 마지막 날", caption: "12월 31일까지 쓴 돈만 올해 공제", hold: 2.6 },
      { text: "회사가 일괄제공 받을 근로자 명단 등록(홈택스)", caption: "1월 14일, 회사가 명단을 올려요", hold: 2.6 },
      { text: "근로자가 간소화 자료 일괄제공에 동의", caption: "1월 19일까지 나는 홈택스에서 동의", hold: 2.8 },
      { text: "부양가족이 자료 제공에 동의", caption: "부양가족도 같은 날까지 동의", hold: 2.4 },
      { tap: "월세 사는 직장인", text: "지금 챙길 것, 내 상황은?", caption: "내 상황을 누르면", hold: 1.8 },
      { text: "계약서·이체 내역을 챙겨요", caption: "챙길 것만 골라 보여 줘요", hold: 3.0 },
    ],
    outroNote: "D-day는 12월 16일 기준",
  },
  pension: {
    no: 8,
    path: "/ko/pension-optimizer-calculator/",
    name: "연금 최적화 계산기",
    hook: ["올해 환급,", "12월 31일 전에", "<b>더 늘릴 수 있다?</b>"],
    fills: [],
    shows: [
      { text: "올해 세액공제는 약", caption: "예시: IRP 매달 20만 원이면", hold: 3.4 },
      { text: "한도까지", caption: "한도 남은 만큼 넣으면 더 돌려받아요", hold: 3.8 },
      { text: "65세 연금 계좌", caption: "노후 연금 계좌도 같이 커져요", hold: 3.0 },
      { text: "가정을 바꿔 보세요", caption: "넣는 돈을 바꾸면 바로 다시 계산", hold: 2.8 },
    ],
    outroNote: "예시 값 기준 · 12월 31일 납입분까지 올해 공제",
  },
  dependent: {
    no: 9,
    path: "/ko/dependent-deduction-checker/",
    name: "부양가족 공제 판정기",
    hook: ["부모님 올리면", "연말정산 세금", "<b>얼마나 줄까?</b>"],
    fills: [],
    shows: [
      { text: "근로소득만 있으면 500만 원까지 괜찮아요", caption: "가족 월급 500만 원까지는 OK", hold: 2.6 },
      { text: "기본 150만 + 경로우대 100만", caption: "70세 이상 부모님은 100만 더", hold: 2.8 },
      { text: "명을 올리면 세금이 약", caption: "예시 3명이면 세금이 이만큼 줄어요", hold: 3.2 },
      { text: "맞벌이면 한 가족은 한 사람만", caption: "맞벌이는 한 사람만 올려요", hold: 2.4 },
    ],
    outroNote: "예시 값 기준 추정 · 2026년 귀속",
  },
  santa: {
    no: 10,
    path: "/ko/secret-santa-generator/",
    name: "마니또 뽑기",
    hook: ["송년회 마니또,", "방장도 모르게", "<b>뽑을 수 있다?</b>"],
    fills: [
      { label: "모임 이름", text: "우리 팀 송년회", caption: "모임 이름 적고" },
      { label: "참여자 이름", loose: true, text: "민지\n준호\n서연\n도윤", caption: "이름을 한 줄에 한 명" },
    ],
    shows: [
      { tap: "마니또 뽑기", text: "각 사람에게 자기 링크만 보내 주세요", caption: "뽑기 누르면", hold: 2.8 },
      { text: "링크 복사", caption: "사람마다 자기 링크만 보내면 끝", hold: 2.8 },
    ],
    outroNote: "가입 없이 무료 · 이름은 서버에 저장 안 해요",
  },
  // 11~14편 (2026-12-16 마케팅팀 「달력 따라 미리 만들기」): 1월 달력(최저임금 인상·부가세 1/25·피부양자)에 맞춘 편.
  // comment = 우리 말 한 줄. 유튜브 2026-07 정책(틀 반복 영상은 수익 제외)에 맞춰 편마다 직접 쓴 한마디를 끝 화면에 넣는다.
  minwage2027: {
    no: 11,
    path: "/ko/weekly-holiday-pay-calculator/",
    name: "주휴수당 계산기",
    clock: "2027-01-01T09:00:00+09:00",
    hook: ["2027년 최저시급", "10,700원,", "<b>주휴수당 붙이면 한 달 얼마?</b>"],
    fills: [
      { label: "시급", text: "10700", caption: "2027년 최저시급 10,700원" },
    ],
    shows: [
      { text: "2027년 최저시급은 10,700원이에요", caption: "1월 1일부터 오른 시급", hold: 2.4 },
      { text: "주휴수당(주)", caption: "한 주에 붙는 주휴수당", hold: 2.6 },
      { text: "한 달(4.345주)", caption: "한 달이면 이만큼", hold: 3.4 },
    ],
    outroNote: "2027년 최저시급 10,700원 · 주 40시간 예시",
    comment: "1월 첫 월급명세서, 시급부터 맞는지 봐요",
  },
  taxseason: {
    no: 12,
    path: "/ko/tax-season-checklist-2027/",
    name: "세무 시즌 점검표",
    clock: "2027-01-05T19:00:00+09:00",
    hook: ["사장님,", "1~3월 세금 마감", "<b>내 건 언제예요?</b>"],
    fills: [],
    shows: [
      { text: "누구의 할 일을 볼까요?", caption: "내 상황부터 골라요", hold: 1.8 },
      { tap: "과세 개인사업자", text: "가장 가까운 기한", caption: "과세 개인사업자라면", hold: 2.6 },
      { text: "기한까지 남은 날", caption: "부가세 2기 확정, 1월 25일", hold: 3.0 },
      { tap: "법인(12월 결산)", text: "가장 가까운 기한", caption: "법인이면 법인세까지 한 줄로", hold: 2.8 },
    ],
    outroNote: "D-day는 1월 5일 기준 · 휴일이면 다음 영업일",
    comment: "마감 하나 놓치면 가산세, 달력에 먼저 적어요",
  },
  vatchoice: {
    no: 13,
    path: "/ko/general-vs-simplified-vat-calculator/",
    name: "일반과세 vs 간이과세 계산기",
    hook: ["1월 25일 부가세,", "간이과세가 나을까", "<b>일반과세가 나을까?</b>"],
    fills: [
      { label: "1년 예상 매출(부가세 포함)", text: "7000만", caption: "1년 매출 7천만 원" },
      { label: "세금계산서·카드로 산 재료·비용(1년, 부가세 포함)", text: "3000만", caption: "재료·비용 3천만 원" },
    ],
    shows: [
      { text: "1년 부가세 비교", caption: "두 방식을 나란히", hold: 2.8 },
      { text: "1년 매출에 따라 이렇게 바뀌어요", caption: "4,800만·1억 400만 원이 갈림길", hold: 3.0 },
      { text: "간이과세자는 1년에 한 번(1월 25일) 신고", exact: false, caption: "간이는 1년에 한 번, 1월 25일", hold: 2.8 },
    ],
    outroNote: "소매·음식점 예시 · 추정값 · 부가가치세법 기준",
    comment: "인테리어·장비 매입이 크면 일반이 유리할 때가 많아요",
  },
  hidependent: {
    no: 14,
    path: "/ko/health-insurance-dependent-checker/",
    name: "건강보험 피부양자 점검",
    hook: ["부모님 건강보험,", "내 밑으로", "<b>계속 올릴 수 있을까?</b>"],
    fills: [
      { label: "연간 소득 합계(건강보험법 시행령 제41조①의 소득)", text: "18000000", caption: "부모님 연 소득 1,800만 원" },
    ],
    shows: [
      { text: "조건을 확인하면 피부양자가 될 수 있어요", caption: "관계·동거부터 소득·재산까지", hold: 2.6 },
      { text: "2천만원 이하예요", caption: "연 소득 2천만 원이 기준선", hold: 2.6 },
      { text: "5억4천만원 이하이거나", caption: "재산세 과세표준도 같이 봐요", hold: 2.6 },
      { text: "90일 안에 신고하면", caption: "90일 안에 신고하면 그날로", hold: 2.8 },
    ],
    outroNote: "일반 정보 · 자격은 국민건강보험공단이 확인",
    comment: "연금이 오르면 기준선을 넘을 수 있어요, 해마다 확인",
  },
  // #15~#20 배치 (2026-W51, company-brain projects/content-factory/batches/2026-W51/one-minute-tool-15-20.json; #18 tukgong은 공식 출처 숫자 확인 전 보류)
  youthtax: {
    no: 15,
    path: "/ko/sme-youth-income-tax-reduction-calculator/",
    name: "중소기업 청년 소득세 감면 계산기",
    hook: ["중소기업 취업 청년,", "소득세 90%를", "<b>5년 동안 깎아 준다?</b>"],
    fills: [
      { label: "1년 연봉(식대 등 비과세 빼고)", text: "3600만", caption: "연봉 3,600만 원" },
    ],
    shows: [
      { text: "1년에 약", caption: "1년에 이만큼 덜 내요", hold: 3.0 },
      { text: "감면 전 세금", exact: true, caption: "감면 전과 후를 나란히", hold: 2.6 },
      { text: "끝나는 달", exact: true, caption: "취업일부터 5년이 되는 달까지", hold: 2.6 },
      { text: "이렇게 신청해요", exact: true, caption: "회사에 감면 신청서를 내면 끝", hold: 2.8 },
      { text: "대기업·공공기관", caption: "대기업·금융 등은 빠져요", hold: 2.4 },
    ],
    outroNote: "만 29세·연봉 3,600만 원 예시 · 추정 · 조세특례제한법 제30조",
    comment: "신청서를 내야 월급에서 덜 떼요, 입사하면 바로",
  },
  subpoints: {
    no: 16,
    path: "/ko/subscription-points-calculator/",
    name: "청약가점 계산기",
    hook: ["청약 가점,", "84점 만점에", "<b>내 점수는 몇 점?</b>"],
    fills: [],
    shows: [
      { text: "청약통장 가입 기간", exact: true, caption: "예시: 통장 5년이면 7점", hold: 2.4 },
      { text: "무주택 기간", exact: true, caption: "무주택 5년이면 12점", hold: 2.4 },
      { tap: "+", text: "부양가족 수", exact: true, caption: "부양가족 1명마다 5점씩", hold: 1.8 },
      { tap: "+", text: "부양가족 수", exact: true, caption: "2명이면 15점", hold: 1.8 },
      { text: "총 청약가점", caption: "84점 만점에 내 점수는?", hold: 2.8 },
      { text: "항목별 점수", caption: "무주택 32·부양가족 35·통장 17점 만점", hold: 3.0 },
    ],
    outroNote: "통장·무주택 5년, 부양가족 2명 예시 · 주택공급에 관한 규칙 별표1",
    comment: "30세 전 미혼이면 무주택 기간은 30세부터 세요",
  },
  refundday: {
    no: 17,
    path: "/ko/year-end-settlement-calculator/",
    name: "연말정산 계산기",
    hook: ["연말정산 환급,", "언제, 얼마나", "<b>들어올까?</b>"],
    fills: [
      { label: "1년 연봉(식대 같은 비과세는 빼고)", text: "4000만", caption: "연봉 4천만 원" },
    ],
    shows: [
      { text: "연말정산으로 약", caption: "예시: 카드 1,500만 원 쓴 경우", hold: 3.2 },
      { text: "올해 확정된 세금", exact: true, caption: "1년 치 세금이 확정되고", hold: 2.6 },
      { text: "이미 뗀 세금과 비교하면", caption: "매달 미리 뗀 세금과 비교해요", hold: 3.0 },
      { text: "2월 급여에서", caption: "더 냈으면 2월분 월급에서 돌려줘요", hold: 3.4 },
    ],
    outroNote: "예시 값 기준 추정 · 2026년 귀속 · 들어오는 날은 회사 급여일마다 달라요",
    comment: "2월분 월급명세서에서 소득세 칸을 확인해요",
  },
  // #18 LH(lh.or.kr) 3인 이하 도시근로자 월평균소득 100%=7,533,763원 공식 대조 확인 완료 (2026-12-18).
  tukgong: {
    no: 18,
    path: "/ko/special-supply-eligibility-checker/",
    name: "청약 특별공급 자격 점검",
    hook: ["청약 가점이 낮다면,", "특별공급은", "<b>우리 집 소득으로 될까?</b>"],
    fills: [
      { label: "우리 집 한 달 소득(세전, 부부 합산)", text: "700만", caption: "3인 맞벌이, 월 700만 원 예시" },
    ],
    shows: [
      { text: "소득 비율", exact: true, caption: "도시근로자 평균소득의 몇 %?", hold: 2.6 },
      { text: "100% 기준(월)", exact: true, caption: "가구원 수별 100% 기준선", hold: 2.4 },
      { text: "에 넣을 수 있어요", caption: "넣을 수 있는 유형과 단계", hold: 2.8 },
      { text: "생애최초", exact: true, caption: "신혼·신생아·생애최초까지 한 번에", hold: 2.6 },
      { text: "평생 한 번만 당첨될 수 있고", caption: "특별공급은 평생 한 번", hold: 3.0 },
    ],
    outroNote: "3인·맞벌이·민영 예시 · LH 3인 이하 100% 7,533,763원 · 실제 기준은 모집공고문",
    comment: "넣기 전에 모집공고문 소득표부터 확인해요",
  },
  withhold120: {
    no: 19,
    path: "/ko/simplified-withholding-tax-calculator/",
    name: "간이세액표 계산기",
    hook: ["매달 떼는 소득세,", "80%·120%로", "<b>바꿀 수 있다?</b>"],
    fills: [
      { label: "월급여액(비과세·학자금 제외)", text: "3000000", caption: "월급 300만 원(비과세 빼고)" },
    ],
    shows: [
      { text: "이번 달 뗄 소득세", exact: true, caption: "간이세액표 그대로 찾은 소득세", hold: 2.6 },
      { tap: "120%", text: "이번 달 뗄 소득세", exact: true, caption: "120%를 고르면 매달 더 떼고", hold: 2.4 },
      { text: "80%:", caption: "80·100·120% 한눈에 비교", hold: 2.8 },
      { text: "이렇게 나왔어요", exact: true, caption: "표 구간과 계산 순서까지", hold: 2.2 },
      { text: "80%를 고르면 매달 덜 떼고", caption: "80%면 연말정산 때 덜 돌려받아요", hold: 3.0 },
    ],
    outroNote: "1인 가구 예시 · 소득세법 시행령 제194조",
    comment: "1년 세금은 같아요, 미리 떼느냐 나중에 내느냐만 달라요",
  },
  seolleave: {
    no: 20,
    path: "/ko/annual-leave-combo-2027/",
    name: "2027 연차 꿀조합 계산기",
    hook: ["2027 설 연휴,", "연차 딱 하루로", "<b>며칠 쉴 수 있을까?</b>"],
    fills: [],
    shows: [
      { text: "설 당일(2/7)이 일요일이라", caption: "설 2/7이 일요일, 2/9는 대체공휴일", hold: 3.0 },
      { text: "2/5(금) ~ 2/9(화)", caption: "2/5(금) 하루 쓰면 닷새 연휴", hold: 3.0 },
      { text: "연속으로 쉴 수 있어요", caption: "연차 3일이면 추석엔 열흘", hold: 2.6 },
      { text: "2027년 한눈에 보기", caption: "1년 공휴일·주말을 한 장에", hold: 2.4 },
      { text: "연차를 며칠 쓰면 최장 며칠 쉬나요", caption: "연차 일수별 가장 긴 연휴", hold: 2.8 },
    ],
    outroNote: "공휴일: 우주항공청 2027년 월력요항 · 5인 이상 사업장 기준",
    comment: "연차는 회사 승인부터, 설 전에 미리 말해 둬요",
  },
  // #22~27: 2026-12-22 소셜 빈칸 채우기(유튜브 1/24~1/31). 숫자는 화면에서 읽은 그대로, 대본엔 금액을 적지 않는다.
  vatpenalty: {
    no: 22,
    path: "/ko/vat-penalty-calculator/",
    name: "부가세 가산세 계산기",
    hook: ["부가세 1월 25일 마감,", "일주일 늦으면", "<b>가산세 얼마?</b>"],
    fills: [
      { label: "더 내야 하는 세액", text: "3000000", caption: "낼 부가세 300만 원" },
      { label: "법정신고·납부기한", text: "2027-01-25", whole: true, caption: "마감은 1월 25일(월)" },
      { label: "실제 신고·납부일", text: "2027-02-01", whole: true, caption: "2월 1일에 신고·납부" },
    ],
    shows: [
      { text: "예상 가산세 합계", exact: true, caption: "일주일 늦으면 붙는 가산세", hold: 2.8 },
      { text: "무신고가산세 = ", caption: "무신고 20%, 1개월 안 신고면 절반", hold: 3.0 },
      { text: "납부지연가산세 = ", caption: "납부지연은 하루 0.022%, 낸 날은 빼고", hold: 2.6 },
      { text: "본세까지 더하면", caption: "본세까지 이만큼 내요", hold: 2.6 },
    ],
    outroNote: "세액 300만 원·2/1 기한후신고 예시 · 국세기본법 제47조의2·제47조의4(2026.7 개정)·제48조",
    comment: "놓쳤어도 1개월 안에 기한후신고하면 절반 깎여요",
  },
  annualleave: {
    no: 23,
    path: "/ko/annual-leave-calculator/",
    name: "연차 계산기",
    hook: ["작년에 못 쓴 연차,", "남은 7일이면", "<b>수당 얼마?</b>"],
    fills: [
      { label: "기준일(오늘 또는 마지막 근무일 다음 날)", text: "2027-01-04", whole: true, caption: "2027년 1월 기준" },
      { label: "남은 연차", text: "7", caption: "못 쓴 연차 7일" },
    ],
    shows: [
      { text: "미사용 연차수당", exact: true, caption: "남은 연차 × 하루 통상임금", hold: 3.0 },
      { text: "다음: ", caption: "입사일마다 새 연차가 생겨요", hold: 2.4 },
      { text: "회사가 사용촉진", caption: "사용촉진을 했다면 수당이 없을 수도", hold: 2.8 },
    ],
    outroNote: "통상시급 12,000원·하루 8시간·5인 이상 사업장 예시 · 근로기준법 제60조·제61조",
    comment: "1월 월급명세서에 연차수당 줄이 있는지 봐요",
  },
  silson: {
    no: 24,
    path: "/ko/silson-insurance-generation-calculator/",
    name: "실손보험 세대별 보험금 계산기",
    hook: ["같은 병원비,", "실손보험 세대마다", "<b>얼마나 다를까?</b>"],
    fills: [
      { label: "비급여 (아래 3가지 제외)", text: "50000", caption: "비급여 진료비 5만 원" },
    ],
    shows: [
      { text: "예상 보험금", caption: "4세대라면 이만큼", hold: 2.6 },
      { text: "같은 영수증, 세대별 보험금", exact: true, caption: "3·4·5세대를 나란히", hold: 3.2 },
      { text: "어떻게 계산했나요?", exact: true, caption: "공제 계산까지 그대로 공개", hold: 2.6 },
    ],
    outroNote: "의원 통원·급여 2만·비급여 5만 원 예시 · 실손의료보험 표준약관(3·4·5세대)",
    comment: "가입한 달만 알면 내 세대가 나와요",
  },
  isapension: {
    no: 25,
    path: "/ko/isa-vs-pension-calculator/",
    name: "ISA vs 연금저축 비교 계산기",
    hook: ["ISA vs 연금저축,", "해마다 900만 원 넣으면", "<b>세금 더 아끼는 쪽은?</b>"],
    fills: [],
    shows: [
      { text: "연금 계좌가 더 아끼는 세금", exact: true, caption: "10년 넣으면 이만큼 차이", hold: 3.0 },
      { text: "ISA로 아끼는 세금", exact: true, caption: "ISA는 수익에 붙는 세금을 덜고", hold: 2.6 },
      { text: "연금저축·IRP는 넣을 때 해마다", caption: "연금 계좌는 넣을 때 돌려받아요", hold: 3.0 },
      { text: "두 계좌는 경쟁 관계가 아닙니다", exact: true, caption: "둘 다 쓰는 게 기본", hold: 2.6 },
    ],
    outroNote: "연봉 5,000만 원·수익률 6%·10년 가정 · 추정 · 조세특례제한법 제91조의18, 소득세법 제59조의3",
    comment: "연금 계좌는 55세 전에 깨면 세금을 돌려내요",
  },
  jeonse: {
    no: 26,
    path: "/ko/jeonse-vs-rent-calculator/",
    name: "전세 vs 월세 비용 비교 계산기",
    hook: ["전세 3억 vs 월세 100만,", "한 달에", "<b>어느 쪽이 덜 들까?</b>"],
    fills: [],
    shows: [
      { text: "월세가 전세보다 한 달에 더 드는 돈", exact: true, caption: "한 달 비용으로 나란히", hold: 3.0 },
      { text: "전세 한 달 비용", exact: true, caption: "전세는 대출 이자 + 묶인 내 돈의 이자", hold: 2.8 },
      { text: "두 집이 같아지는 월세", exact: true, caption: "이 월세보다 싸면 월세가 나아요", hold: 3.0 },
      { text: "결과를 가장 크게 움직이는 건", caption: "월세가 조금만 바뀌어도 답이 바뀌어요", hold: 2.8 },
    ],
    outroNote: "전세 3억·월세 100만·대출금리 3.8%·예금 3.2% 가정 · 월세 공제 미반영",
    comment: "이사 전에 대출 금리부터 받아 보고 넣어요",
  },
  retiretax: {
    no: 27,
    path: "/ko/retirement-tax-calculator/",
    name: "퇴직소득세 계산기",
    hook: ["퇴직금 8천만 원,", "세금 떼면", "<b>실제로 얼마 받을까?</b>"],
    fills: [],
    shows: [
      { text: "실제 받는 돈", exact: true, caption: "10년 일했다면 실제로 받는 돈", hold: 3.0 },
      { text: "세금 합계", exact: true, caption: "퇴직소득세 + 지방소득세", hold: 2.4 },
      { text: "오래 일할수록 빼 주는 금액", caption: "오래 일할수록 세금이 줄어요", hold: 2.8 },
      { text: "결과를 가장 크게 움직이는 건", caption: "퇴직금 크기에 따라 이만큼 달라져요", hold: 2.6 },
    ],
    outroNote: "근속 10년·퇴직금 8,000만 원 예시 · 추정 · 소득세법 제48조·제55조",
    comment: "IRP로 받으면 세금을 연금 받을 때로 미뤄요",
    narration: [
      "퇴직금 8천만 원, 세금 떼면 실제로 얼마 받을까요?",
      "10년 일했다면, 실제로 받는 돈은 이만큼이에요.",
      "세금은 퇴직소득세에 지방소득세를 더한 금액이에요.",
      "오래 일할수록 빼 주는 금액이 커서, 세금이 줄어요.",
      "퇴직금 크기에 따라 결과가 이만큼 달라져요.",
      "내 숫자로 1분이면 끝. 오이요 퇴직소득세 계산기를 검색해 보세요.",
    ],
  },
  // 기안서 8번(12-25): 깔기(추가 납부) → 착각(망했다) → 반전(뗀 세금 칸이 어림값이었다). 숫자는 화면에서 읽은 그대로.
  thirteenth: {
    no: 28,
    path: "/ko/year-end-settlement-calculator/",
    name: "연말정산 계산기",
    hook: ["13월의 월급인 줄 알았는데", "계산기에 넣었더니", "<b>추가 납부?!</b>"],
    fills: [
      { label: "1년 연봉(식대 같은 비과세는 빼고)", text: "4000만", caption: "연봉 4천만 원" },
    ],
    shows: [
      { text: "연말정산으로 약", caption: "더 내야 한대요… 망했다", hold: 3.0, sfx: "fail", sfxAt: 0.5 },
      { text: "회사가 1년 동안 뗀 소득세(모르면 그대로 두세요)", exact: true, caption: "그런데 이 칸, 연봉으로 어림한 값이었어요", hold: 2.8 },
      { fill: { label: "회사가 1년 동안 뗀 소득세(모르면 그대로 두세요)", text: "1515000" }, text: "연말정산으로 약", caption: "매달 120%로 뗐다면? 진짜 숫자를 넣으면", hold: 1.2 },
      { text: "연말정산으로 약", caption: "돌려받는 쪽으로 뒤집혔어요", hold: 3.2, sfx: "success", sfxAt: 0.2 },
    ],
    outroNote: "연봉 4,000만 원·매달 120%로 뗀 경우 예시 · 추정 · 2026년 귀속",
    comment: "뗀 세금은 원천징수영수증 「기납부세액」에서 확인해요",
    narration: [
      "13월의 월급인 줄 알았는데, 계산기에 넣었더니 추가 납부?",
      "연봉 4천만 원을 넣어 볼게요.",
      "더 내야 한대요. 망했다 싶죠?",
      "그런데 이 칸, 회사가 뗀 세금을 연봉으로 어림한 값이었어요.",
      "매달 120%로 떼 왔다면? 원천징수영수증 숫자를 넣으면,",
      "돌려받는 쪽으로 뒤집혔어요.",
      "내 숫자로 1분이면 끝. 오이요 연말정산 계산기를 검색해 보세요.",
    ],
  },
  aikit: {
    no: 21,
    path: "/ko/tax-office-ai-kit/",
    name: "세무사무소 AI 스킬·MCP 총정리",
    hook: ["세무사무소에서", "꼭 깔아야 하는", "<b>AI 스킬·MCP는?</b>"],
    fills: [],
    shows: [
      { text: "먼저 깔 것 네 가지", exact: true, caption: "깔 것은 딱 네 가지", hold: 2.4 },
      { text: "https://api.oiyo.net/mcp", exact: true, caption: "주소 하나면 계산 MCP 연결", hold: 2.8 },
      { text: "시즌별로 이렇게 써요", exact: true, caption: "1월 부가세부터 5월 종소세까지", hold: 2.8 },
      { text: "MCP로 부를 수 있는 세무 도구", exact: true, caption: "가산세·원천세·연말정산을 AI가 계산", hold: 2.8 },
      { text: "쓰기 전에 꼭 지킬 것", exact: true, caption: "고객 주민번호는 넣지 마세요", hold: 2.6 },
    ],
    outroNote: "무료 · 로그인 없음 · 결과는 검토용 초안",
    comment: "설치는 공식 문서 링크를 같이 보세요",
  },
};

const overlayCss = `@font-face{font-family:OiyoShort;src:url(${font}) format("woff2")}
astro-dev-toolbar{display:none!important}
#oiyo-cap{position:fixed;left:12px;right:12px;top:58px;z-index:99999;background:${ACCENT};color:#fff;font-family:OiyoShort,serif;
  font-size:25px;line-height:1.3;padding:12px 16px;border-radius:14px;box-shadow:0 6px 20px #0005;text-align:center;word-break:keep-all}
#oiyo-cap small{display:block;font-size:13px;opacity:.85;margin-bottom:2px;letter-spacing:1px}
#oiyo-full{position:fixed;inset:0;z-index:99998;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:22px;
  padding:0 26px;text-align:center;font-family:OiyoShort,serif;color:#fff;background:#0b2f2bd9;backdrop-filter:blur(3px)}
#oiyo-full h1{font-size:36px;line-height:1.35;font-weight:400;margin:0;word-break:keep-all;text-shadow:0 3px 12px #000a}
#oiyo-full h1 b{font-weight:400;background:#f2c94c;color:#14301f;padding:0 8px;border-radius:8px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
#oiyo-full .tag{font-size:15px;background:#fff2;padding:6px 14px;border-radius:20px;letter-spacing:1px}
#oiyo-full .url{font-size:24px;background:${ACCENT};padding:12px 18px;border-radius:12px;border:2px solid #fff6}
#oiyo-full p{font-size:18px;margin:0;opacity:.92;line-height:1.5}
#oiyo-full .cmt{font-size:17px;background:#f2c94c;color:#14301f;padding:10px 14px;border-radius:12px;opacity:1;word-break:keep-all}`;

async function setOverlay(page, { caption, full }, hf = false) {
  if (hf) caption = null; // hf는 자막을 합성 단계에서 아래쪽 알약으로 넣는다
  await page.evaluate(({ caption, full, css }) => {
    if (!document.getElementById("oiyo-style")) {
      const s = document.createElement("style");
      s.id = "oiyo-style";
      s.textContent = css;
      document.head.append(s);
    }
    for (const id of ["oiyo-cap", "oiyo-full"]) document.getElementById(id)?.remove();
    if (caption) {
      const d = document.createElement("div");
      d.id = "oiyo-cap";
      d.innerHTML = caption;
      document.body.append(d);
    }
    if (full) {
      const d = document.createElement("div");
      d.id = "oiyo-full";
      d.innerHTML = full;
      document.body.append(d);
    }
  }, { caption, full, css: overlayCss });
  await page.evaluate(() => document.fonts.ready);
}

const center = (loc) => loc.evaluate((el) => {
  const r = el.getBoundingClientRect();
  // 자막 띠(위 ~150px)를 피해 화면 가운데보다 조금 아래에 둔다.
  window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 300), behavior: "instant" });
});

async function render(id, demo, { base, outDir, chromium, engine, voiceDir, bgm, sfxDir }) {
  const hf = engine === "hf";
  const dir = join(outDir, id);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const frames = [];
  const scenes = []; // hf: 장면 단위로 사진을 묶는다(전환·자막 단위)
  const scene = (kind, caption, fx = []) => scenes.push({ kind, caption, frames: [], fx });
  // Allow reusing an already-cached Chromium binary (e.g. Mac ms-playwright cache) without redownloading (2026-12-18).
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : undefined);
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, locale: "ko-KR" });
  const snap = async (sec) => {
    const file = join(dir, `f${String(frames.length).padStart(3, "0")}.png`);
    await page.screenshot({ path: file });
    frames.push([file, sec]);
    scenes.at(-1)?.frames.push([file, sec]);
  };
  const tag = `오이요 1분 도구 #${demo.no}`;
  if (demo.clock) await page.clock.setFixedTime(new Date(demo.clock));

  await page.goto(base + demo.path, { waitUntil: "networkidle", timeout: 120000 });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle", timeout: 120000 });
  // 0초: 실제 도구 화면 위에 질문
  await setOverlay(page, { full: `<div class="tag">${tag}</div><h1>${demo.hook.join("<br>")}</h1>` });
  scene("hook");
  await snap(2.4);

  // 칸 하나를 사람 속도로 채운다(fills와 shows[].fill이 같이 쓴다).
  const type = async (f) => {
    const box = page.getByLabel(f.label, { exact: !f.loose }).first();
    await center(box);
    await setOverlay(page, { caption: `<small>${tag}</small>${f.caption}` }, hf);
    await snap(0.5);
    await box.click();
    await box.fill("");
    if (f.whole) {
      // 날짜 칸처럼 한 글자씩 넣을 수 없는 칸은 한 번에 넣는다.
      await box.fill(f.text);
      await snap(0.6);
    } else {
      for (let i = 1; i <= f.text.length; i++) {
        await box.fill(f.text.slice(0, i));
        await snap(0.14);
      }
    }
    await box.evaluate((el) => el.blur()); // Tab은 다음 칸에 초점 테두리를 남겨 헷갈린다
    await page.waitForTimeout(250);
    await snap(0.7);
  };

  for (const f of demo.fills) {
    scene("step", f.caption, [{ name: "click", at: 0.5 }]); // 칸을 누르는 때(type 의 첫 snap 0.5초 뒤)
    await type(f);
  }

  for (const s of demo.shows) {
    scene("step", s.caption, [...(s.fill ? [{ name: "click", at: 0.5 }] : []), ...(s.sfx ? [{ name: s.sfx, at: s.sfxAt ?? 0.4 }] : [])]);
    // 결과를 한 번 보여 준 뒤 칸을 고쳐 결과가 뒤집히는 이야기(깔기→반전)에 쓴다.
    if (s.fill) await type({ ...s.fill, caption: s.caption });
    if (s.tap) {
      const btn = page.getByRole("button", { name: s.tap, exact: true }).first();
      await center(btn);
      await setOverlay(page, { caption: `<small>${tag}</small>${s.caption}` }, hf);
      await snap(0.8);
      await btn.click();
      await page.waitForTimeout(300);
    }
    // 위에 붙는 결과 띠(aria-hidden)나 접힌 표에 같은 글자가 있으면 화면이 맨 위로 가 버린다
    // → 보이고 aria-hidden 밖에 있는 것만 (2026-12-22, #27 퇴직소득세에서 발견).
    const el = page.getByText(s.text, { exact: !!s.exact })
      .and(page.locator(':not([aria-hidden="true"] *)')).filter({ visible: true }).first();
    await center(el);
    await setOverlay(page, { caption: `<small>${tag}</small>${s.caption}` }, hf);
    await page.waitForTimeout(250);
    await snap(s.hold);
  }

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await setOverlay(page, {
    full: `<div class="tag">${tag}</div><h1>내 숫자로<br><b>1분이면 끝</b></h1><div class="url">tools.oiyo.net</div><p>검색: 오이요 ${demo.name}<br>가입 없이 무료${demo.outroNote ? `<br><small>${demo.outroNote}</small>` : ""}</p>${demo.comment ? `<p class="cmt">오이요 한마디 · ${demo.comment}</p>` : ""}`,
  });
  scene("outro");
  await snap(3.0);
  await browser.close();

  if (hf) {
    const lines = demo.narration || [];
    if (lines.length && lines.length !== scenes.length) throw new Error(`${id}: narration ${lines.length}줄 ≠ 장면 ${scenes.length}개`);
    scenes.forEach((sc, i) => {
      const wav = voiceDir && join(voiceDir, id, `${i}.wav`);
      if (lines[i] && wav && existsSync(wav)) Object.assign(sc, { voice: wav, line: lines[i] });
      // 효과음은 한 장면에 둘까지: 전환 whoosh(닦임 가운데, 장면 시작 0.45초 전) + 장면 소리 하나.
      const fx = sfxDir ? [...(i > 0 ? [{ name: "whoosh", at: -0.45, volume: 0.35 }] : []), ...sc.fx.map((f) => ({ volume: 0.4, ...f }))] : [];
      sc.sfx = fx.map((f) => ({ ...f, file: join(sfxDir, `${f.name}.wav`) })).filter((f) => existsSync(f.file)).slice(0, 2);
    });
    const out = join(outDir, `${id}.mp4`);
    const r = compose({ id, no: demo.no, scenes, workDir: dir, bedScript: join(here, "music-bed.py"),
      fontFile: join(root, "public/fonts/GowunBatang-ks-400.woff2"), out, python: process.env.PYTHON_BIN || "python3", seed: demo.no + 10, bgm });
    console.log(out, `${r.total.toFixed(1)}s`, scenes.some((s) => s.voice) ? "voice" : "no-voice");
    return;
  }

  const list = frames.flatMap(([f, s]) => [`file '${f}'`, `duration ${s}`]);
  list.push(`file '${frames.at(-1)[0]}'`); // concat demuxer는 마지막 장면을 한 번 더 적어야 길이를 지킨다.
  writeFileSync(join(dir, "frames.txt"), list.join("\n"));
  const total = frames.reduce((a, [, s]) => a + s, 0);
  const wav = join(dir, "bed.wav");
  execFileSync(process.env.PYTHON_BIN || "python3", [join(here, "music-bed.py"), wav, "--seconds", total.toFixed(2), "--seed", String(demo.no + 10)], { stdio: "ignore" });
  const out = join(outDir, `${id}.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", join(dir, "frames.txt"), "-i", wav,
    "-vf", "scale=1080:1920:flags=lanczos,fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
    // 쇼츠 권장 크기(-14 LUFS)로 맞춘다. 끝 0.8초는 소리를 줄여 뚝 끊기지 않게.
    "-af", `afade=t=out:st=${Math.max(0, total - 0.8).toFixed(2)}:d=0.8,loudnorm=I=-14:TP=-1.5:LRA=11`, "-ar", "44100",
    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-t", total.toFixed(2), out]);
  console.log(out, `${total.toFixed(1)}s`);
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
  const base = opt("--base", "http://localhost:4321");
  const engine = opt("--engine", "hf");
  const voiceDir = args.includes("--voice-dir") ? resolve(opt("--voice-dir")) : null;
  const bgm = args.includes("--bgm") ? resolve(opt("--bgm")) : null;
  const sfxDir = args.includes("--sfx-dir") ? resolve(opt("--sfx-dir")) : null;
  const outDir = resolve(opt("--out", join(root, ".tmp/shorts/one-minute-tool")));
  const ids = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && args[i - 1] !== "--lines"));
  if (args.includes("--lines")) {
    const pick = ids.length ? ids : Object.keys(DEMOS).filter((k) => DEMOS[k].narration);
    console.log(JSON.stringify(Object.fromEntries(pick.map((k) => [k, DEMOS[k].narration || []])), null, 2));
    return;
  }
  const { chromium } = createRequire(import.meta.url)("playwright");
  mkdirSync(outDir, { recursive: true });
  for (const id of ids.length ? ids : Object.keys(DEMOS)) {
    if (!DEMOS[id]) throw new Error(`모르는 데모: ${id} (${Object.keys(DEMOS).join(", ")})`);
    await render(id, DEMOS[id], { base, outDir, chromium, engine, voiceDir, bgm, sfxDir });
  }
}

await main();
