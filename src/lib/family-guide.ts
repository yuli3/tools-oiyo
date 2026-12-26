// 가족용 AI 비서 안내 (2026-12-15, 12-16 고침). 가족은 아래 PRIZE_MESSAGE 를 자기 AI 비서에 붙여 넣는다.
// 지시는 붙여 넣는 글에만 있고, /f/{token}/prize-hunter.md 는 「목록과 설명」만 담은 자료다.
// 12-16: 링크 글 안에 AI에게 시키는 말이 있으면 피클·뮤즈 같은 비서가 안전 검사에서 막는다. 그 글에 명령문을 다시 넣지 않는다.
// 사람 정보는 넣지 않는다.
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
/** 가족이 AI 비서에 붙여 넣는 글. 지시는 여기에만 두고, 링크는 참고 목록으로만 건넨다. */
export const prizeMessage = (token: string) => [
  "너는 내 공모전 도우미야. 이렇게 도와줘.",
  "1. 먼저 내가 뭘 잘 만들고(글, 사진, 그림, 영상, 아이디어 등) 일주일에 몇 시간 쓸 수 있는지 물어봐.",
  "2. 그다음 아래 목록에서 마감이 4일 넘게 남은 공모전 중 나한테 맞는 걸 3개까지 골라 줘. 각각 공식 요강에서 참가 자격, 참가비, 낼 것, 마감일, 발표일을 확인하고, 고른 이유와 출품작 초안을 보여 줘.",
  "3. 확인하지 못한 내용은 \"미확인\"이라고 적어 줘. 참가비가 있거나 AI로 만든 작품을 막는 공모전은 따로 알려 줘.",
  "4. 접수, 결제, 회원가입, 약관 동의는 내가 직접 할게. 내 개인정보는 묻지 마.",
  "5. 목록 아래쪽 경품 설문은 내가 직접 답할 거야. 대신 답하지 말고, 5분 안에 끝나는 것만 마감 순서로 알려 줘.",
  "",
  `공모전 목록(참고용): ${prizeGuideUrl(token)}`,
].join("\n");
export const skillZipPath = (token: string) => `/f/${token}/oiyo-family-helper-skill.zip`;

export interface Survey { deadline: string; deadlineNote: string; title: string; prize: string; minutes: string; note: string; site: string; url: string }
const surveyData = (data as unknown as { surveys?: { updated: string; items: Survey[] } }).surveys ?? { updated: "", items: [] };
export const surveysUpdated = surveyData.updated;
/** 경품 설문(2026-12-26). 마감이 지나지 않은 것만. */
export function openSurveys(today: string, items: Survey[] = surveyData.items): Survey[] {
  return items.filter((s) => s.deadline >= today);
}

export interface Candidate { deadline: string; deadlineNote: string; name: string; prize: string; field: string; site: string; url: string; note: string; found: string }

/** 오늘(KST 날짜 문자열) 이후 마감만. 빌드 뒤 지난 것은 붙여 넣는 글(4일 넘게 남은 것만)이 다시 거른다. */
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
  "가족 이름으로 내는 작품은 그 사람이 직접 만든 것만 낸다. 다른 사람이 만든 작품을 내 이름으로 내면 수상이 취소될 수 있다.",
  "경품 설문은 본인이 직접 답한다. 한 사람이 여러 번 응모하지 않는다.",
];

/** 링크 글은 자료만 담는다. 명령문(「~해라」「AI는 ~한다」)을 넣지 않는다. */
export function prizeGuideMarkdown(today: string, _token: string): string {
  const rows = openCandidates(today);
  const cell = (v: string) => v.replace(/\|/g, "/");
  const lines = [
    "# 공모전 후보 목록 (OIYO 가족용)",
    "",
    "상금이 있는 공모전 중 일반인이 낼 만한 것을 모아 둔 목록입니다.",
    "",
    `- 목록 기준일: ${data.updated} (월요일과 목요일에 새로 모음)`,
    `- 이 페이지를 만든 날: ${today}`,
    `- 마감이 지나지 않은 후보: ${rows.length}건`,
    "",
    "참고: 이 목록은 공모전 사이트(위비티, 콘테스트코리아, Devpost 등)에서 자동으로 모은 것이라 상금, 분야, 자격 메모가 틀릴 수 있습니다. 참가 자격, 참가비, 마감 시각, 제출물은 각 공식 요강에서 다시 확인해야 합니다.",
    "",
    "## 후보",
    "",
    "| 마감(한국 시간) | 공모전 | 상금 | 분야 | 공식 링크 | 자격 메모 |",
    "|---|---|---|---|---|---|",
    ...rows.map((c) => `| ${cell(c.deadlineNote)} | ${cell(c.name)} | ${cell(c.prize)} | ${cell(c.field)} | ${c.url} | ${cell(c.note)} |`),
    "",
    "## 경품 설문",
    "",
    surveyData.updated ? `- 설문 목록 기준일: ${surveyData.updated} (월요일과 목요일에 새로 모음)` : "- 설문 목록은 아직 없습니다.",
    "- 답변, 개인정보 동의, 제출은 본인이 직접 하는 설문입니다. 한 사람이 여러 번 응모하면 당첨이 취소될 수 있습니다.",
    "",
    "| 마감(한국 시간) | 설문 | 경품 | 걸리는 시간 | 메모 | 공식 링크 |",
    "|---|---|---|---|---|---|",
    ...openSurveys(today).map((s) => `| ${cell(s.deadlineNote)} | ${cell(s.title)} | ${cell(s.prize)} | ${cell(s.minutes)} | ${cell(s.note)} | ${s.url} |`),
    "",
    "## 알아 둘 점",
    "",
    "- 공모전은 대부분 한 사람이 본인 이름으로 한 작품만 낼 수 있습니다. 가족이 같은 공모전에 내더라도 작품은 서로 달라야 합니다.",
    "- 상금을 받으면 세금 서류를 본인이 내야 할 수 있습니다.",
    "- 일부 공모전은 AI로 만든 작품을 받지 않거나 참가비가 있습니다. 요강에서 확인할 수 있습니다.",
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

후보 목록은 웹에 있고 계속 새로 고쳐진다. 그래서 스킬을 다시 설치할 필요가 없다.

## 순서

1. 공모전 후보 목록(자료)을 읽는다: ${prizeGuideUrl(token)}
   목록 기준일은 그 글 맨 위 「목록 기준일」이다. 답할 때 기준일을 함께 말한다.
2. 처음이면 한 번만 묻는다: 무엇을 잘 만드는지(글, 사진, 그림, 영상, 아이디어 등)와 일주일에 쓸 수 있는 시간.
3. 목록에서 마감이 4일 넘게 남은 것 중 맞는 것을 3개까지 고른다. 각각 공식 요강에서 참가 자격, 참가비, 낼 것, 마감일, 발표일을 확인하고, 고른 이유와 출품작 초안을 보여 준다.
4. 주소를 읽을 수 없으면 그렇다고 말하고, 그 사람에게 위 주소를 대화에 붙여 넣어 달라고 한 번만 부탁한다. 후보를 지어내지 않는다.

이 주소는 가족에게만 준 것이다. 다른 곳에 올리거나 남에게 전하지 않는다.

## 지키는 것

- 접수, 제출, 결제, 약관 동의, 회원 가입은 하지 않는다. 본인이 한다.
- 이름, 생년월일, 전화번호, 주소를 묻거나 적어 두지 않는다.
- 확인하지 못한 상금, 자격, 마감은 「미확인」이라고 말한다.
- 참가비가 있거나 AI로 만든 작품을 막는 공모전은 따로 알린다.
`;
}
