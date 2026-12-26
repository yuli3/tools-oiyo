// 가족 장부 (2026-12-26, 세운 카드 「1주차부터 바로 만들기」). 가족이 공모전·경품 설문에 「냈어요」를 누르면
// D1 oiyo-family 의 entries 표에 한 줄이 생긴다. 사람 정보는 받지 않는다: 별명, 무엇을 냈는지, 날짜, 결과만.
// 이 파일은 순수 함수만 둔다. 요청 처리는 functions/f/[token]/api/entries.js 가 한다.

export const KINDS = ["contest", "survey", "app", "other"];
export const RESULTS = ["waiting", "won", "lost"];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const clean = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");
const int = (v, lo, hi) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= lo && n <= hi ? n : undefined;
};

/** 「냈어요」 한 줄을 검사해 저장할 값으로 바꾼다. 틀리면 { error } 를 돌려준다. */
export function validateEntry(body) {
  const member = clean(body?.member, 20);
  if (!member) return { error: "별명을 적어 주세요." };
  const title = clean(body?.title, 200);
  if (!title) return { error: "무엇을 냈는지 적어 주세요." };
  const kind = KINDS.includes(body?.kind) ? body.kind : "other";
  const url = clean(body?.url, 500);
  if (url && !/^https?:\/\//.test(url)) return { error: "주소는 http 로 시작해야 해요." };
  const deadline = clean(body?.deadline, 10);
  if (deadline && !DATE.test(deadline)) return { error: "마감일 형식이 달라요." };
  const announce = clean(body?.announce, 10);
  if (announce && !DATE.test(announce)) return { error: "발표일 형식이 달라요." };
  const minutes = int(body?.minutes, 0, 6000);
  if (minutes === undefined) return { error: "걸린 시간은 분으로 적어 주세요." };
  return { value: { member, kind, title, url: url || null, deadline: deadline || null, announce: announce || null, minutes, note: clean(body?.note, 300) || null } };
}

/** 결과 바꾸기(대기·당첨·낙선, 받은 금액). */
export function validateResult(body) {
  const id = int(body?.id, 1, Number.MAX_SAFE_INTEGER);
  if (!id) return { error: "기록 번호가 없어요." };
  if (!RESULTS.includes(body?.result)) return { error: "결과는 대기·당첨·낙선 중 하나예요." };
  const prize = body.result === "won" ? int(body?.prize_won, 0, 100_000_000) : null;
  if (prize === undefined) return { error: "받은 금액은 원 단위 숫자로 적어 주세요." };
  return { value: { id, result: body.result, prize_won: prize } };
}

/** 월말 결산: 별명마다 응모 수·당첨 수·받은 금액·쓴 시간. month 는 "YYYY-MM"(없으면 전체). */
export function summarize(rows, month) {
  const by = new Map();
  for (const r of rows) {
    if (month && !(r.created_at ?? "").startsWith(month)) continue;
    const s = by.get(r.member) ?? { member: r.member, entries: 0, won: 0, prize: 0, minutes: 0 };
    s.entries += 1;
    if (r.result === "won") { s.won += 1; s.prize += r.prize_won ?? 0; }
    s.minutes += r.minutes ?? 0;
    by.set(r.member, s);
  }
  return [...by.values()].sort((a, b) => b.entries - a.entries || a.member.localeCompare(b.member));
}

/** 같은 사람이 같은 주소에 두 번 적지 않게. 여러 사람이 같은 공모전에 내는 건 괜찮다(작품은 서로 달라야 함). */
export function findDuplicate(rows, entry) {
  if (!entry.url) return null;
  return rows.find((r) => r.member === entry.member && r.url === entry.url) ?? null;
}
