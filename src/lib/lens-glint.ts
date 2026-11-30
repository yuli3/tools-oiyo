// 몰래카메라 렌즈 찾기 (2026-12-01). 플래시를 켠 카메라 화면에서 주변보다 훨씬 밝은 '작은 점'을 찾아 표시해요.
// 렌즈는 빛을 되쏘아 작고 날카로운 반짝임이 생기고, 적외선 야간 카메라는 어두운 곳에서 보라·흰 점으로 보여요.
// 세운이 가져온 "Claude Code 활용 29가지" 영상의 '호텔 몰래카메라 탐지' 사례에서. 화면은 기기 안에서만 처리해요.

export interface Glint { x: number; y: number; size: number; peak: number }

/** RGBA 화소에서 밝기(0~255)만 뽑아요. */
export function luminance(rgba: ArrayLike<number>, w: number, h: number): Float32Array {
  const out = new Float32Array(w * h);
  for (let i = 0, j = 0; j < out.length; i += 4, j++) out[j] = 0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2];
  return out;
}

/** 합 영역 표(integral image)로 r 반경 상자 평균을 빠르게 구해요. */
function boxMean(lum: Float32Array, w: number, h: number, r: number): Float32Array {
  const S = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) { row += lum[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + row; }
  }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
    const sum = S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0];
    out[y * w + x] = sum / ((x1 - x0) * (y1 - y0));
  }
  return out;
}

export interface GlintOptions { minLum?: number; contrast?: number; radius?: number; maxAreaRatio?: number; max?: number }

/**
 * 밝기 minLum 이상이면서 주변 평균보다 contrast 이상 밝은 화소를 이어 붙여 덩어리로 묶고,
 * 화면의 maxAreaRatio보다 작은 덩어리만 남겨요(창문·전등처럼 큰 빛은 빼요). 가장 밝은 순서로 max개.
 */
export function findGlints(rgba: ArrayLike<number>, w: number, h: number, o: GlintOptions = {}): Glint[] {
  const { minLum = 225, contrast = 70, radius = Math.max(4, Math.round(Math.min(w, h) / 30)), maxAreaRatio = 0.0015, max = 8 } = o;
  const lum = luminance(rgba, w, h);
  const mean = boxMean(lum, w, h, radius);
  const hot = new Uint8Array(w * h);
  for (let i = 0; i < hot.length; i++) if (lum[i] >= minLum && lum[i] - mean[i] >= contrast) hot[i] = 1;
  const seen = new Uint8Array(w * h), out: Glint[] = [], maxArea = Math.max(1, Math.round(w * h * maxAreaRatio));
  const stack: number[] = [];
  for (let i = 0; i < hot.length; i++) {
    if (!hot[i] || seen[i]) continue;
    let n = 0, sx = 0, sy = 0, peak = 0, big = false;
    stack.push(i); seen[i] = 1;
    while (stack.length) {
      const k = stack.pop()!, x = k % w, y = (k / w) | 0;
      n++; sx += x; sy += y; if (lum[k] > peak) peak = lum[k];
      if (n > maxArea) big = true;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const nk = ny * w + nx;
        if (hot[nk] && !seen[nk]) { seen[nk] = 1; stack.push(nk); }
      }
    }
    if (!big) out.push({ x: sx / n, y: sy / n, size: n, peak });
  }
  return out.sort((a, b) => b.peak - a.peak || a.size - b.size).slice(0, max);
}

/** 여러 장에 걸쳐 같은 자리(dist 화소 안)에 계속 보이는 점만 남겨요. 한 번 번쩍한 반사는 빼요. */
export function stableGlints(history: Glint[][], minHits = 3, dist = 12): Glint[] {
  const last = history[history.length - 1] ?? [];
  return last.filter((g) => history.filter((frame) => frame.some((o) => Math.hypot(o.x - g.x, o.y - g.y) <= dist)).length >= minHits);
}
