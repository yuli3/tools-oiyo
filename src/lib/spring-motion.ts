// 스프링 움직임을 CSS linear() 곡선으로 바꾸는 작은 도구 (2026-12-01, 우리 코드).
// 강성 k·감쇠 c(질량 1)인 스프링이 0에서 1로 가는 모양을 표본으로 떠서 transition-timing-function에 넣어요.
// JS 애니메이션 라이브러리 없이 CSS 전환에 스프링 느낌을 줘요. 숫자는 global.css의 --ease-* 토큰에 미리 계산해 넣었어요.
export type Spring = { k: number; c: number };

export const SPRINGS = {
  settle: { k: 280, c: 22 }, // 놓았을 때 한 번 살짝 넘치고 멈춤
  soft: { k: 260, c: 24 }, // 패널·단계처럼 큰 이동
  pop: { k: 520, c: 16 }, // 선택·복사 성공 때 살짝 튀기
  fade: { k: 420, c: 32 }, // 투명도·작은 이동
} as const satisfies Record<string, Spring>;

/** 스프링이 정착할 때까지의 위치 표본과 걸린 시간(ms). */
export function sampleSpring({ k, c }: Spring, points = 24, eps = 0.002): { values: number[]; ms: number } {
  const dt = 1 / 600;
  let x = 0, v = 0, t = 0;
  const trace: number[] = [0];
  for (let i = 0; i < 6000; i++) {
    const a = -k * (x - 1) - c * v;
    v += a * dt; x += v * dt; t += dt;
    trace.push(x);
    if (t > 0.05 && Math.abs(x - 1) < eps && Math.abs(v) < eps * 10) break;
  }
  const values: number[] = [];
  for (let i = 0; i <= points; i++) values.push(trace[Math.round((i / points) * (trace.length - 1))]);
  values[values.length - 1] = 1;
  return { values, ms: Math.round(t * 1000) };
}

/** CSS linear(...) 문자열. */
export function springToLinear(s: Spring, points = 24): { easing: string; ms: number } {
  const { values, ms } = sampleSpring(s, points);
  return { easing: `linear(${values.map((n) => String(Math.round(n * 1000) / 1000)).join(", ")})`, ms };
}
