// 가족 장부 API (2026-12-26). 가족 페이지(/f/<토큰>/)의 「냈어요」 버튼이 부른다.
// 주소의 토큰이 Pages 환경변수 FAMILY_TOKEN 과 같을 때만 열린다(다르면 404). 저장은 D1 oiyo-family 의 entries 표.
// 받는 것: 별명·무엇을 냈는지·주소·마감·걸린 시간·결과. 이름·전화·주소 같은 사람 정보는 받지 않는다.
import { validateEntry, validateResult, findDuplicate } from "../../../../src/lib/family-ledger.mjs";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });

const COLS = "id, member, kind, title, url, deadline, announce, minutes, result, prize_won, note, created_at";

function allowed(context) {
  const t = String(context.env.FAMILY_TOKEN ?? "").trim();
  return t.length >= 20 && context.params.token === t && context.env.FAMILY_DB;
}

export async function onRequestGet(context) {
  if (!allowed(context)) return new Response("Not found", { status: 404 });
  const { results } = await context.env.FAMILY_DB.prepare(`SELECT ${COLS} FROM entries ORDER BY id DESC LIMIT 500`).all();
  return json({ entries: results });
}

export async function onRequestPost(context) {
  if (!allowed(context)) return new Response("Not found", { status: 404 });
  const len = Number(context.request.headers.get("content-length") ?? 0);
  if (len > 4000) return json({ error: "보낸 내용이 너무 길어요." }, 413);
  let body;
  try { body = await context.request.json(); } catch { return json({ error: "형식이 달라요." }, 400); }
  const db = context.env.FAMILY_DB;

  if (body?.action === "add") {
    const v = validateEntry(body);
    if (v.error) return json({ error: v.error }, 400);
    const e = v.value;
    if (e.url) {
      const { results } = await db.prepare(`SELECT ${COLS} FROM entries WHERE member = ? AND url = ?`).bind(e.member, e.url).all();
      const dup = findDuplicate(results, e);
      if (dup) return json({ error: "이미 적어 둔 거예요.", entry: dup }, 409);
    }
    const row = await db
      .prepare(`INSERT INTO entries (member, kind, title, url, deadline, announce, minutes, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING ${COLS}`)
      .bind(e.member, e.kind, e.title, e.url, e.deadline, e.announce, e.minutes, e.note)
      .first();
    return json({ entry: row }, 201);
  }
  if (body?.action === "result") {
    const v = validateResult(body);
    if (v.error) return json({ error: v.error }, 400);
    const row = await db
      .prepare(`UPDATE entries SET result = ?, prize_won = ?, updated_at = datetime('now') WHERE id = ? RETURNING ${COLS}`)
      .bind(v.value.result, v.value.prize_won, v.value.id)
      .first();
    return row ? json({ entry: row }) : json({ error: "그 기록이 없어요." }, 404);
  }
  if (body?.action === "remove") {
    const id = Number(body?.id);
    if (!Number.isInteger(id) || id < 1) return json({ error: "기록 번호가 없어요." }, 400);
    await db.prepare("DELETE FROM entries WHERE id = ?").bind(id).run();
    return json({ removed: id });
  }
  return json({ error: "할 일을 알 수 없어요." }, 400);
}
