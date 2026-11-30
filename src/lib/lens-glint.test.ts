import { test } from "node:test";
import assert from "node:assert/strict";
import { findGlints, stableGlints, luminance } from "./lens-glint.ts";

function img(w: number, h: number, bg: number) {
  const a = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < a.length; i += 4) { a[i] = a[i + 1] = a[i + 2] = bg; a[i + 3] = 255; }
  return a;
}
function dot(a: Uint8ClampedArray, w: number, cx: number, cy: number, r: number, v = 255) {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { const i = (y * w + x) * 4; a[i] = a[i + 1] = a[i + 2] = v; }
}

test("밝기 계산", () => {
  const l = luminance(new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]), 2, 1);
  assert.ok(Math.abs(l[0] - 255) < 0.01 && l[1] === 0);
});

test("어두운 벽의 작은 반짝임을 찾아요", () => {
  const w = 200, h = 150, a = img(w, h, 60);
  dot(a, w, 50, 40, 1);
  const g = findGlints(a, w, h);
  assert.equal(g.length, 1);
  assert.ok(Math.abs(g[0].x - 50) < 1 && Math.abs(g[0].y - 40) < 1);
});

test("창문·전등 같은 큰 빛은 빼요", () => {
  const w = 200, h = 150, a = img(w, h, 60);
  dot(a, w, 100, 75, 20); // 41x41 큰 덩어리
  dot(a, w, 20, 20, 1);
  const g = findGlints(a, w, h);
  assert.equal(g.length, 1);
  assert.ok(Math.abs(g[0].x - 20) < 1);
});

test("밝은 흰 벽 전체는 반짝임이 아니에요", () => {
  const w = 120, h = 90, a = img(w, h, 250);
  assert.equal(findGlints(a, w, h).length, 0);
});

test("여러 장 연속으로 보이는 점만 남겨요", () => {
  const p = { x: 50, y: 40, size: 9, peak: 255 }, q = { x: 150, y: 100, size: 4, peak: 255 };
  const hist = [[p], [{ ...p, x: 52 }], [{ ...p, x: 53 }, q]];
  const s = stableGlints(hist, 3, 12);
  assert.equal(s.length, 1);
  assert.equal(s[0].x, 53);
});
