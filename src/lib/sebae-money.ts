// 세뱃돈 계산기 (2026-12-17). 받는 사람 묶음별 금액 합계와 은행에서 바꿀 지폐 장수.
// 지폐는 현재 발행 권종(5만·1만·5천·1천 원)만 써요. 금액은 집집마다 정하는 거라 기본값은 예시예요.
export type SebaeGroup = { label: string; count: number; amount: number };
export const NOTES = [50_000, 10_000, 5_000, 1_000] as const;
export type NoteCount = Record<(typeof NOTES)[number], number>;

/** 한 사람 몫을 큰 지폐부터 나눠요. 1천 원 아래는 남겨요. */
export function splitNotes(amount: number): { notes: NoteCount; rest: number } {
  let left = Math.max(0, Math.floor(amount));
  const notes = { 50000: 0, 10000: 0, 5000: 0, 1000: 0 } as NoteCount;
  for (const n of NOTES) {
    notes[n] = Math.floor(left / n);
    left -= notes[n] * n;
  }
  return { notes, rest: left };
}

export function sebaeTotal(groups: SebaeGroup[]) {
  const rows = groups
    .filter((g) => g.count > 0 && g.amount > 0)
    .map((g) => ({ ...g, subtotal: g.count * g.amount, ...splitNotes(g.amount) }));
  const notes = { 50000: 0, 10000: 0, 5000: 0, 1000: 0 } as NoteCount;
  for (const r of rows) for (const n of NOTES) notes[n] += r.notes[n] * r.count;
  return {
    rows,
    total: rows.reduce((a, r) => a + r.subtotal, 0),
    people: rows.reduce((a, r) => a + r.count, 0),
    notes,
    rest: rows.reduce((a, r) => a + r.rest * r.count, 0),
  };
}

/** 예산에 맞추려면 모두에게 같은 비율로 줄일 때 각 묶음 금액(1천 원 단위로 내림). */
export function fitBudget(groups: SebaeGroup[], budget: number): SebaeGroup[] {
  const total = sebaeTotal(groups).total;
  if (total <= budget || total === 0) return groups;
  const k = budget / total;
  return groups.map((g) => ({ ...g, amount: Math.floor((g.amount * k) / 1_000) * 1_000 }));
}

/** 한국은행 본부(서울) 명절 제조화폐(신권) 1인당 1일 교환 한도. 2026-12-17 한국은행 「화폐교환 한도」 쪽에서 읽음. 지역 본부마다 달라요. */
export const BOK_NEW_NOTE_LIMIT_SEOUL: NoteCount = { 50000: 1_000_000, 10000: 1_000_000, 5000: 500_000, 1000: 200_000 };
export const BOK_EXCHANGE_URL = "https://www.bok.or.kr/portal/singl/coxhResve/viewCoxhLmt.do?menuNo=200997";
export const SEBAE_AS_OF = "2026-12-17";

/** 바꿀 지폐 금액이 서울 본부 하루 한도를 넘는 권종. */
export function overBokLimit(notes: NoteCount) {
  return NOTES.filter((n) => notes[n] * n > BOK_NEW_NOTE_LIMIT_SEOUL[n]);
}
