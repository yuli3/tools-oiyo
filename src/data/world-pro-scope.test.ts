import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { CELLS, COUNTRIES, COUNTRY_LINKS, REGISTERS, STATUS_LABEL, TASKS, filledCount, registersFor, SELF_HELP, selfHelpFor, statusOf, totalCells } from "./world-pro-scope.ts";

test("업무 범위 지도: 나라 12곳, 일 17가지, 칸 키가 모두 목록에 있어요", () => {
  assert.equal(COUNTRIES.length, 12);
  assert.equal(TASKS.length, 17);
  assert.equal(totalCells, 204);
  const tasks = new Set(TASKS.map((t) => t.id as string));
  assert.equal(tasks.size, TASKS.length);
  for (const c of COUNTRIES) for (const k of Object.keys(CELLS[c.id])) assert.ok(tasks.has(k), `${c.id}: 모르는 일 ${k}`);
});

test("업무 범위 지도: 채운 칸은 요약·근거가 있고, 범위만 확인한 칸은 남은 부분을 적어요", () => {
  for (const c of COUNTRIES) {
    for (const [k, x] of Object.entries(CELLS[c.id])) {
      assert.ok(STATUS_LABEL[x.s], `${c.id}.${k} 상태`);
      assert.ok(x.ko.length >= 10 && x.ko.endsWith("요."), `${c.id}.${k} 요약(해요체)`);
      assert.ok(x.cite.length >= 5, `${c.id}.${k} 근거`);
      if (x.s === "half") assert.ok(x.gap, `${c.id}.${k}: 범위만 확인한 칸은 gap 필요`);
      if (x.s === "licensed") assert.ok(x.who.length > 0, `${c.id}.${k}: 자격 이름`);
    }
  }
});

test("업무 범위 지도: 읽지 못한 칸은 미확인이고 전체 수가 맞아요", () => {
  assert.equal(statusOf("jp", "audit"), "licensed");
  assert.equal(statusOf("jp", "visa"), "none");
  assert.equal(statusOf("de", "audit"), "licensed");
  assert.equal(statusOf("uk", "audit"), "licensed");
  assert.equal(filledCount("kr"), 17);
  assert.equal(filledCount(), COUNTRIES.reduce((n, c) => n + filledCount(c.id), 0));
  assert.ok(filledCount() < totalCells);
});

test("업무 범위 지도: 나라별 연결 쪽이 실제로 있어요", () => {
  for (const c of COUNTRIES) {
    for (const l of COUNTRY_LINKS[c.id]) {
      const m = l.href.match(/^\/([a-z]{2})\/([a-z0-9-]+)\/$/);
      assert.ok(m, l.href);
      assert.ok(existsSync(`src/pages/${m[1]}/${m[2]}.astro`) || existsSync(`src/pages/[locale]/${m[2]}.astro`), `쪽 없음 ${l.href}`);
    }
  }
  assert.ok(existsSync("src/pages/ko/world-pro-scope-map.astro"));
  assert.ok(existsSync("src/pages/ko/pro-scope-[country].astro"));
});

test("하고 싶은 일 길잡이: 칸에서만 답하고, 없는 칸과 직접 하기는 지어내지 않아요", async () => {
  const { guideAnswer, josa, statusCounts, allCells } = await import("../lib/scope-guide.ts");
  assert.equal(josa("세금 신고 대리", "은", "는"), "세금 신고 대리는");
  assert.equal(josa("법정 감사", "은", "는"), "법정 감사는");
  assert.equal(josa("등기", "을", "를"), "등기를");
  assert.equal(josa("통관", "을", "를"), "통관을");
  const jp = guideAnswer("hire", "jp", "registry");
  assert.equal(jp.status, "licensed");
  assert.ok(jp.who.includes("司法書士"));
  assert.ok(jp.caution);
  assert.match(guideAnswer("earn", "uk", "patent").title, /자격 없이도/);
  const none = guideAnswer("hire", "jp", "visa");
  assert.equal(none.status, "none");
  assert.equal(none.who.length, 0);
  assert.match(none.title, /읽지 못했어요/);
  const self = guideAnswer("self", "kr", "audit");
  assert.match(self.title, /아직 정리하지 않았어요/);
  assert.equal(self.who.length, 0);
  const n = statusCounts(allCells());
  assert.equal(n.licensed + n.partial + n.open + n.half, filledCount());
  assert.equal(n.none, totalCells - filledCount());
});

test("확인 명부: 공식 주소만, 채운 칸에만 붙고, 맡기기 답에만 나와요", async () => {
  for (const r of REGISTERS) {
    assert.match(r.url, /^https:\/\//, r.name);
    assert.match(r.checked, /^\d{4}-\d{2}-\d{2}$/);
    for (const t of r.tasks) assert.ok(CELLS[r.c][t], `${r.c}.${t} 칸 없이 명부만 있으면 안 돼요`);
  }
  assert.equal(new Set(REGISTERS.map((r) => `${r.c}|${r.url}`)).size, REGISTERS.length);
  assert.equal(registersFor("de", "insSales")[0].name, "Vermittlerregister");
  const { guideAnswer } = await import("../lib/scope-guide.ts");
  assert.ok(guideAnswer("hire", "kr", "litigation").registers.some((r) => r.by === "대한변호사협회"));
  assert.equal(guideAnswer("earn", "kr", "litigation").registers.length, 0);
  assert.equal(guideAnswer("hire", "fr", "realty").registers.length, 0);
});

test("직접 하기 창구: 공식 주소, 채운 칸에만, 직접 하기 답에만 나와요", async () => {
  for (const r of SELF_HELP) {
    assert.match(r.url, /^https:\/\//, r.name);
    assert.match(r.what, /요\.$/, r.name);
    for (const t of r.tasks) assert.ok(CELLS[r.c][t], `${r.c}.${t}`);
  }
  assert.ok(selfHelpFor("us", "taxFiling").some((r) => r.by === "IRS"));
  const { guideAnswer } = await import("../lib/scope-guide.ts");
  const a = guideAnswer("self", "jp", "taxFiling");
  assert.match(a.title, /직접 할 수 있어요/);
  assert.equal(a.selfHelp[0].by, "国税庁");
  assert.equal(guideAnswer("hire", "jp", "taxFiling").selfHelp.length, 0);
});

test("공식 원문 주소: 정부 법령·안내 사이트만, 채운 칸에만", async () => {
  const { SOURCES } = await import("./world-pro-scope.ts");
  const ok = /^https:\/\/(www\.law\.go\.kr|www\.boe\.es|fgk\.chinatax\.gov\.cn|www\.gov\.cn|law\.moj\.gov\.tw|sso\.agc\.gov\.sg|www\.acra\.gov\.sg|www\.canada\.ca|laws-lois\.justice\.gc\.ca|www\.legislation\.gov\.au|laws\.e-gov\.go\.jp|www\.gesetze-im-internet\.de|www\.legislation\.gov\.uk|www\.ecfr\.gov|www\.govinfo\.gov|www\.gov\.uk)\//;
  let n = 0;
  for (const [c, row] of Object.entries(SOURCES)) for (const [t, list] of Object.entries(row ?? {})) {
    assert.ok(CELLS[c as keyof typeof CELLS][t as keyof (typeof CELLS)["kr"]], `${c}.${t}`);
    for (const s of list ?? []) { assert.match(s.url, ok, s.url); n++; }
  }
  assert.ok(n >= 100);
  for (const c of ["es", "cn", "tw", "sg", "ca", "au"]) assert.ok(Object.keys(SOURCES[c as keyof typeof SOURCES] ?? {}).length > 0, c);
  const { guideAnswer } = await import("../lib/scope-guide.ts");
  assert.ok(guideAnswer("hire", "de", "audit").sources[0].url.endsWith("hgb/__319.html"));
  assert.equal(guideAnswer("hire", "fr", "realty").sources.length, 0);
  for (const r of SELF_HELP) for (const ch of r.channels ?? []) if (ch.url) assert.match(ch.url, /^https:\/\//);
});

test("맡긴 뒤 문제가 생기면: 채운 칸에만, 공식 주소만, 맡기기 답에만", async () => {
  const { AFTER_HIRE, afterHireFor } = await import("./world-pro-scope.ts");
  const ok = /^https:\/\/(www\.law\.go\.kr|www\.koreanbar\.or\.kr|www\.ccn\.go\.kr)\//;
  for (const r of AFTER_HIRE) {
    assert.match(r.url, ok, r.url);
    assert.ok(r.what.length > 10 && r.checked);
  }
  assert.ok(afterHireFor("kr", "litigation").length >= 3);
  assert.ok(afterHireFor("kr", "taxFiling").some((r) => r.by === "공정거래위원회"));
  assert.equal(afterHireFor("fr", "litigation").length, 0);
  const { guideAnswer } = await import("../lib/scope-guide.ts");
  assert.ok(guideAnswer("hire", "kr", "litigation").afterHire.length >= 3);
  assert.equal(guideAnswer("earn", "kr", "litigation").afterHire.length, 0);
});

test("전자여행허가: 공식 누리집·공식 수수료·사칭 주의보", async () => {
  const { SELF_HELP, selfHelpFor, ETA_WARN } = await import("./world-pro-scope.ts");
  const eta = SELF_HELP.filter((r) => r.fee);
  assert.ok(eta.length >= 5);
  for (const r of eta) {
    assert.match(r.url, /^https:\/\/(esta\.cbp\.dhs\.gov|www\.gov\.uk|www\.canada\.ca|immi\.homeaffairs\.gov\.au|www\.k-eta\.go\.kr)\//, r.url);
    assert.equal(r.lookalike?.url, ETA_WARN.url);
  }
  assert.match(ETA_WARN.url, /^https:\/\/www\.kca\.go\.kr\//);
  assert.equal(selfHelpFor("ca", "visa")[0].fee, "CAN$7");
});

test("법원이 그은 선: 판례 원문 주소, 채운 칸에만, 모든 의도에", async () => {
  const { BOUNDARY, boundaryFor } = await import("./world-pro-scope.ts");
  for (const b of BOUNDARY) { assert.match(b.url, /^https:\/\/www\.law\.go\.kr\/판례\//); assert.match(b.date, /^\d{4}-\d{2}-\d{2}$/); }
  assert.equal(boundaryFor("kr", "labor").length, 2);
  assert.equal(boundaryFor("jp", "labor").length, 0);
  const { guideAnswer } = await import("../lib/scope-guide.ts");
  assert.equal(guideAnswer("earn", "kr", "labor").boundary.length, 2);
});
