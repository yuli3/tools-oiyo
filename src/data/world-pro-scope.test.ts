import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { CELLS, COUNTRIES, COUNTRY_LINKS, STATUS_LABEL, TASKS, filledCount, statusOf, totalCells } from "./world-pro-scope.ts";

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
