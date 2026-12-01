import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SPRINGS, sampleSpring, springToLinear } from "./spring-motion.ts";

test("spring samples start at 0, end at 1 and settle within 1s", () => {
  for (const s of Object.values(SPRINGS)) {
    const { values, ms } = sampleSpring(s);
    assert.equal(values[0], 0);
    assert.equal(values.at(-1), 1);
    assert.ok(ms > 100 && ms < 1000, String(ms));
  }
  // 임계감쇠(c = 2√k)면 넘치지 않아요.
  assert.ok(Math.max(...sampleSpring({ k: 400, c: 40 }).values) <= 1.0001);
});

test("global.css motion tokens match springToLinear output", () => {
  const css = readFileSync(new URL("../styles/global.css", import.meta.url), "utf8");
  for (const [name, s] of Object.entries(SPRINGS)) {
    const r = springToLinear(s);
    assert.ok(css.includes(`--ease-${name}: ${r.easing};`), name);
    assert.ok(css.includes(`--dur-${name}: ${r.ms}ms;`), name);
  }
  assert.match(css, /prefers-reduced-motion: reduce\)\s*\{\s*\*, \*::before/);
});
