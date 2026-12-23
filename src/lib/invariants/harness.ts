// 계산기 불변식 검사 도구(2026-12-23, Rattle식 "먼저 규칙을 적고 기계로 확인").
// 예시 몇 개 대신 "입력이 이러면 결과는 반드시 이래야 한다"를 적고, 무작위·경계값 수천 개로 깨지는 곳을 찾는다.
// 시드가 고정이라 CI에서 매번 같은 입력을 돌린다. 깨지면 가장 작은 반례를 메시지에 남긴다.

/** 시드 고정 난수(mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** lo~hi 사이 금액. 작은 금액과 큰 금액이 고루 나오도록 로그 균등으로 뽑고 원 단위로 자른다. */
export function money(r: () => number, lo: number, hi: number): number {
  if (lo <= 0) {
    if (r() < 0.05) return 0;
    lo = 1;
  }
  return Math.floor(Math.exp(Math.log(lo) + r() * (Math.log(hi) - Math.log(lo))));
}

/** 경계값 주변(−1, 0, +1원)을 모은다. 공식이 끊기는 곳은 대개 구간 경계에 있다. */
export function around(edges: number[]): number[] {
  return [...new Set(edges.flatMap((e) => [e - 1, e, e + 1]).filter((v) => v >= 0))].sort((a, b) => a - b);
}

/** 무작위 표본 + 경계값. */
export function samples(seed: number, n: number, lo: number, hi: number, edges: number[] = []): number[] {
  const r = rng(seed);
  const out = around(edges);
  for (let i = 0; i < n; i++) out.push(money(r, lo, hi));
  return out.sort((a, b) => a - b);
}

const won = (n: number) => `${Math.round(n).toLocaleString("en-US")}원`;

/**
 * f가 x에 대해 줄어들지 않는지(dir=1) 또는 늘지 않는지(dir=-1) 본다. tol은 반올림 허용 오차(원).
 * 깨진 쌍을 찾으면 그 사이를 이분해 1원 차이로 깨지는 가장 좁은 반례를 돌려준다.
 */
export function monotoneBreak(f: (x: number) => number, xs: number[], dir: 1 | -1 = 1, tol = 0): string | null {
  const sorted = [...new Set(xs)].sort((a, b) => a - b);
  for (let i = 1; i < sorted.length; i++) {
    let a = sorted[i - 1];
    let b = sorted[i];
    if ((f(b) - f(a)) * dir >= -tol) continue;
    // 좁히기: 반례 구간 안에서 깨지는 1원 쌍을 찾는다(대개 경계값 하나가 원인).
    for (let k = 0; k < 64 && b - a > 1; k++) {
      const m = Math.floor((a + b) / 2);
      if ((f(m) - f(a)) * dir < -tol) b = m;
      else a = m;
    }
    return `x=${won(a)} → ${won(f(a))}, x=${won(b)} → ${won(f(b))}`;
  }
  return null;
}

/** 모든 표본에서 성질이 성립하는지 보고, 처음 깨진 입력을 돌려준다. */
export function firstBreak<T>(inputs: T[], holds: (x: T) => boolean): T | undefined {
  return inputs.find((x) => !holds(x));
}
