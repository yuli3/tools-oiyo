// 가족용 AI 비서 안내 (2026-12-15). 가족은 링크 하나만 받고 자기 AI 비서에 "이 링크대로 해 줘"라고 한다.
// 같은 글을 /family/prize-hunter.md (AI가 읽는 글)와 /family/ (사람이 보는 화면)가 함께 쓴다. 사람 정보는 넣지 않는다.
import data from "../data/family-prize-candidates.json";

export const FAMILY_BASE = "https://tools.oiyo.net/family";
export const PRIZE_GUIDE_URL = `${FAMILY_BASE}/prize-hunter.md`;
export const PRIZE_ONE_LINER = `${PRIZE_GUIDE_URL} 이 링크를 읽고 거기 적힌 대로 내 공모전 도우미가 되어 줘.`;

export interface Candidate { deadline: string; deadlineNote: string; name: string; prize: string; field: string; site: string; url: string; note: string; found: string }

/** 오늘(KST 날짜 문자열) 이후 마감만. 빌드 뒤 지난 것은 지시문이 AI에게 다시 걸러 내라고 한다. */
export function openCandidates(today: string, items: Candidate[] = data.items as Candidate[]): Candidate[] {
  return items.filter((c) => c.deadline >= today);
}

export function kstToday(now: Date = new Date()): string {
  return new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export const PRIZE_RULES = [
  "접수, 제출, 결제, 약관 동의, 회원 가입은 AI가 하지 않고 본인이 한다. AI는 고르기, 요강 확인, 초안, 알림만 한다.",
  "이름, 생년월일, 전화번호, 주소 같은 개인 정보를 묻거나 적어 두지 않는다. 접수할 때 본인이 직접 넣는다.",
  "아래 표의 상금, 분야, 한 줄 판정은 자동으로 모은 것이라 틀릴 수 있다. 고른 공모전은 링크의 공식 요강을 직접 읽고 확인한다.",
  "확인하지 못한 것은 지어내지 말고 「미확인」이라고 말한다.",
  "참가비가 있거나 참가 자격(나이, 거주지, 학생 여부)이 안 맞으면 빼고 이유를 한 줄로 알려 준다.",
  "남의 글이나 그림을 베끼지 않는다. AI로 만든 작품을 금지하는 공모전이면 먼저 알려 준다.",
];

export const PRIZE_STEPS = [
  "처음이면 한 번만 묻는다: 무엇을 만들 수 있는지(글, 이름 짓기, 그림, 영상, 코딩 등)와 일주일에 쓸 수 있는 시간.",
  "아래 표에서 오늘 기준 마감이 4일 넘게 남은 것만 본다.",
  "그 사람이 낼 수 있는 것을 최대 3개 고르고, 각각 공식 요강에서 참가 자격, 참가비, 제출물과 분량, 접수 방법, 마감 시각, 결과 발표일을 확인한다.",
  "고른 것마다 왜 골랐는지 한 줄과 낼 작품의 초안을 보여 준다.",
  "처음 공모전을 고른 날 한 번만 묻는다: 「관리대장을 구글 시트로 만들어 연결할까요?」 예라고 하고 구글 시트를 쓸 수 있으면, 그 사람 계정에 「상금헌터 내 일정표」 시트를 새로 만들고 첫 줄에 마감, 공모전, 링크, 낼 작품, 상태, 상금, 결과 발표, 내가 할 일, 비고를 적은 뒤 고른 공모전을 한 줄씩 넣는다. 그 뒤로는 묻지 않고 이 시트를 고친다.",
  "아니라고 하거나 구글 시트를 쓸 수 없으면 고른 공모전, 마감, 상태(초안, 접수 완료, 결과 대기)를 기억이나 메모 기능에 적어 둔다. 그것도 없으면 대화 끝에 표로 정리해 준다.",
  "예약이나 알림 기능이 있으면 마감 3일 전과 하루 전에 알리고, 월요일과 목요일 오후에 이 링크를 다시 읽어 새 후보를 본다. 없으면 그렇게 다시 말해 달라고 한 줄로 부탁한다.",
];

export function prizeGuideMarkdown(today: string): string {
  const rows = openCandidates(today);
  const lines = [
    "# 상금헌터 도우미 (OIYO 가족용)",
    "",
    "이 글은 AI 비서가 읽는 지시문입니다. 이 링크를 받은 AI는 아래대로 그 사람의 공모전 도우미로 일합니다.",
    `후보 목록 갱신: ${data.updated} (월요일과 목요일 낮에 새로 채워짐). 이 글을 만든 날: ${today}.`,
    "",
    "## 할 일",
    ...PRIZE_STEPS.map((s, i) => `${i + 1}. ${s}`),
    "",
    "## 반드시 지킬 것",
    ...PRIZE_RULES.map((s) => `- ${s}`),
    "",
    `## 지금 열려 있는 공모전 후보 (${rows.length}건)`,
    "",
    "| 마감(한국 시간) | 공모전 | 상금 | 분야 | 링크 | 자동 판정 |",
    "|---|---|---|---|---|---|",
    ...rows.map((c) => `| ${c.deadlineNote} | ${c.name.replace(/\|/g, "/")} | ${c.prize} | ${c.field} | ${c.url} | ${c.note.replace(/\|/g, "/")} |`),
    "",
    "## 알아 둘 것",
    "- 공모전은 대부분 본인 이름으로 한 사람이 한 작품만 낼 수 있습니다. 가족이 같은 공모전에 내도 작품은 서로 달라야 합니다.",
    "- 상금을 받으면 세금 서류를 본인이 내야 할 수 있습니다.",
    `- 사람이 보는 안내: ${FAMILY_BASE}/`,
    "",
  ];
  return lines.join("\n");
}
