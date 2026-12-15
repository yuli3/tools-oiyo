// 가족용 AI 비서 안내 (2026-12-15). 가족은 링크 하나만 받고 자기 AI 비서에 "이 링크대로 해 줘"라고 한다.
// 같은 글을 /family/prize-hunter.md (AI가 읽는 글)와 /family/ (사람이 보는 화면)가 함께 쓴다. 사람 정보는 넣지 않는다.
import data from "../data/family-prize-candidates.json";

/** 가족 주소의 비밀 값. Cloudflare Pages 운영 환경변수 FAMILY_TOKEN 에만 있고 저장소에는 없다(2026-12-15 세운: 가족만 공유).
 *  값이 없거나 짧으면 페이지를 만들지 않는다(미리보기·CI 빌드에는 가족 페이지가 없다). */
export function familyToken(): string | null {
  const t = (process.env.FAMILY_TOKEN ?? "").trim();
  return /^[A-Za-z0-9_-]{20,64}$/.test(t) ? t : null;
}
export function familyPaths() {
  const token = familyToken();
  return token ? [{ params: { token } }] : [];
}
export const familyBase = (token: string) => `https://tools.oiyo.net/f/${token}`;
export const prizeGuideUrl = (token: string) => `${familyBase(token)}/prize-hunter.md`;
export const prizeOneLiner = (token: string) => `${prizeGuideUrl(token)} 이 링크를 읽고 거기 적힌 대로 내 공모전 도우미가 되어 줘.`;
export const skillZipPath = (token: string) => `/f/${token}/oiyo-family-helper-skill.zip`;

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

export function prizeGuideMarkdown(today: string, token: string): string {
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
    `- 사람이 보는 안내: ${familyBase(token)}/`,
    "- 이 주소는 가족에게만 준 것이니 다른 곳에 올리거나 남에게 전하지 않습니다.",
    "",
  ];
  return lines.join("\n");
}

/** Claude 스킬 글. 주소가 들어가므로 저장소에 두지 않고 빌드할 때 만든다. */
export function skillMarkdown(token: string): string {
  return `---
name: oiyo-family-helper
description: Use when the person asks about prize contests or 공모전 — "공모전 뭐 있어?", "상금 있는 대회 찾아 줘", "상금헌터", "이번 주 낼 만한 공모전", "공모전 마감 알려 줘", or wants help choosing, drafting for, or tracking a contest entry. Loads the current family guide and candidate list from the OIYO family page and follows it.
---

# OIYO 가족 도우미

이 스킬의 내용은 웹에 있고 계속 새로 고쳐진다. 그래서 스킬을 다시 설치할 필요가 없다.

## 순서

1. 먼저 이 주소를 읽는다: ${prizeGuideUrl(token)}
2. 후보 목록의 기준일은 그 글 맨 위 「후보 목록 갱신」 날짜다. 답할 때 기준일을 함께 말한다.
3. 거기 적힌 「할 일」과 「반드시 지킬 것」을 그대로 따른다. 후보 표도 그 글에 있다.
4. 주소를 읽을 수 없으면 그렇다고 말하고, 그 사람에게 위 주소를 대화에 붙여 넣어 달라고 한 번만 부탁한다. 후보를 지어내지 않는다.

이 주소는 가족에게만 준 것이다. 다른 곳에 올리거나 남에게 전하지 않는다.

## 주소를 읽지 못해도 지키는 것

- 접수, 제출, 결제, 약관 동의, 회원 가입은 하지 않는다. 본인이 한다.
- 이름, 생년월일, 전화번호, 주소를 묻거나 적어 두지 않는다.
- 확인하지 못한 상금, 자격, 마감은 「미확인」이라고 말한다.
`;
}
