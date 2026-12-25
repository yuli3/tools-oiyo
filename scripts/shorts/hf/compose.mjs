// 1분 도구 쇼츠를 HyperFrames(Apache-2.0)로 합성한다 (2026-12-22, 세운 님 A/B에서 고른 방식).
// render-one-minute-tool.mjs 가 찍은 장면 사진을 받아 HTML 구성 → MP4.
//   - 장면 사이: 오른쪽으로 닦이는 전환 0.9초(레지스트리 directional-wipe 응용) + 느린 확대
//   - 자막: 아래쪽 알약. 내레이션이 있으면 낱말이 말 속도로 진해지고(caption-pill-karaoke 응용), 없으면 줄째로 나타남
//   - 소리: 합성 배경음 + (있으면) 내레이션, 말할 때 배경음 0.32배로 덕킹, 마지막에 -14 LUFS로 맞춤
//     bgm(곡 파일)·장면 sfx 를 주면 합성음 대신 그것을 쓴다(2026-12-25, company-brain projects/social/sound-design.md:
//     음악은 Flow·유튜브 오디오 보관함, 효과음은 녹음 소리). 음원 파일은 공개 저장소에 두지 않으므로 경로만 받는다.
// 질문 카드(hook)·끝 카드(outro) 장면에는 아래 자막을 띄우지 않는다(카드 글을 가리던 문제, 12-22 시험).
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const WIPE = 0.9; // 전환 길이(초). 앞 장면 끝과 이만큼 겹친다.
const DUCK = 0.32;

export function ensureHyperframes() {
  if (existsSync(join(here, "node_modules/hyperframes")) && existsSync(join(here, "node_modules/gsap"))) return;
  execFileSync("npm", ["ci", "--no-audit", "--no-fund", "--silent"], { cwd: here, stdio: "inherit" });
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const r2 = (n) => Math.round(n * 100) / 100;

function wavSeconds(file) {
  const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString();
  return Number.parseFloat(out);
}

// 낱말 시간: 내레이션 길이를 글자 수 비율로 나눈다(받아쓰기 모델 없이). 앞뒤 무음 0.12초씩 뺌.
export function wordTimes(text, start, seconds) {
  const words = text.split(/\s+/).filter(Boolean);
  const lead = 0.12;
  const span = Math.max(0.3, seconds - lead * 2);
  const total = words.reduce((a, w) => a + w.length + 1, 0);
  let t = start + lead;
  return words.map((w) => {
    const d = (span * (w.length + 1)) / total;
    const o = { text: w, start: r2(t), end: r2(t + d) };
    t += d;
    return o;
  });
}

/**
 * scenes: [{ kind: "hook"|"step"|"outro", frames: [[pngPath, seconds], ...], caption: "자막(HTML 없이)", voice?: wavPath, line?: "내레이션 글",
 *            sfx?: [{ file: wavPath, at: 장면 시작 기준 초(음수면 전환 중), volume?: 0~1 }] }]
 * bgm: 배경곡 파일(없으면 bedScript 합성음). 장면 전체 길이에 맞춰 자르고, 짧으면 되풀이한다.
 * 내레이션이 있으면 장면 길이는 max(사진 길이 합, 내레이션 + 0.5초). 늘어난 시간은 장면 마지막 사진이 채운다.
 */
export function compose({ id, no, scenes, workDir, bedScript, fontFile, out, crf = 24, python = "python3", seed = 10, bgm = null }) {
  ensureHyperframes();
  const proj = join(workDir, "hf");
  rmSync(proj, { recursive: true, force: true });
  mkdirSync(join(proj, "assets"), { recursive: true });
  copyFileSync(join(here, "node_modules/gsap/dist/gsap.min.js"), join(proj, "gsap.min.js"));
  copyFileSync(fontFile, join(proj, "assets/font.woff2"));

  // 장면 시간표
  let t = 0;
  const plan = scenes.map((sc, i) => {
    const pics = sc.frames.reduce((a, [, s]) => a + s, 0);
    const vo = sc.voice ? wavSeconds(sc.voice) : 0;
    // 마지막 장면은 말이 끝난 뒤 1.2초를 더 둔다: 배경음 페이드가 말꼬리와 겹치면 끝이 뚝 끊겨 들린다(12-25 #28 tail 6.3dB).
    const len = Math.max(pics, vo ? vo + (i === scenes.length - 1 ? 1.2 : 0.5) : 0);
    const start = t;
    t += len;
    const vStart = start + (i === 0 ? 0.25 : 0.35);
    return { ...sc, i, start, len, vo, vStart, words: sc.voice && sc.line ? wordTimes(sc.line, vStart, vo) : null };
  });
  const total = r2(t);

  const sceneHtml = plan.map((p) => {
    let at = 0;
    const imgs = p.frames.map(([f, s], k) => {
      const name = `s${p.i}-${k}.png`;
      copyFileSync(f, join(proj, "assets", name));
      const tag = `<img id="s${p.i}i${k}" src="assets/${name}" alt="" data-at="${r2(at)}" />`;
      at += s;
      return tag;
    });
    const dur = r2(p.len + (p.i < plan.length - 1 ? WIPE / 2 : 0));
    const startAt = r2(Math.max(0, p.start - (p.i > 0 ? WIPE / 2 : 0)));
    return `<div id="s${p.i}" class="clip scene" data-start="${startAt}" data-duration="${r2(dur + (p.i > 0 ? WIPE / 2 : 0))}" data-track-index="${1 + (p.i % 2)}"><div class="shot">${imgs.join("")}</div><div class="sweep"></div></div>`;
  });

  // 소리
  const bed = join(proj, "assets/bed.wav");
  if (bgm) {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-stream_loop", "-1", "-i", bgm, "-t", String(total), "-ar", "48000", "-ac", "2", bed]);
  } else {
    execFileSync(python, [bedScript, bed, "--seconds", String(total), "--seed", String(seed)], { stdio: "ignore" });
  }
  const voiced = plan.filter((p) => p.voice);
  const audio = voiced.map((p) => {
    const name = `v${p.i}.wav`;
    copyFileSync(p.voice, join(proj, "assets", name));
    return `<audio id="v${p.i}" src="assets/${name}" data-start="${r2(p.vStart)}" data-duration="${r2(p.vo)}" data-track-index="${10 + (p.i % 2)}" data-audio-group="voiceover"></audio>`;
  });
  const pts = [{ t: 0, v: 1 }];
  for (const p of voiced) {
    pts.push({ t: r2(Math.max(0, p.vStart - 0.25)), v: 1 }, { t: r2(p.vStart), v: DUCK }, { t: r2(p.vStart + p.vo), v: DUCK }, { t: r2(p.vStart + p.vo + 0.3), v: 1 });
  }
  const automation = voiced.length ? ` data-automation="${esc(JSON.stringify({ version: 1, lanes: [{ target: "volume", points: pts }] }))}"` : "";
  plan.forEach((p) => (p.sfx || []).forEach((fx, k) => {
    const name = `fx${p.i}-${k}.wav`;
    copyFileSync(fx.file, join(proj, "assets", name));
    const at = r2(Math.max(0, p.start + fx.at));
    audio.push(`<audio id="fx${p.i}-${k}" src="assets/${name}" data-start="${at}" data-duration="${r2(Math.min(wavSeconds(fx.file), total - at))}" data-track-index="${13 + (k % 3)}" data-volume="${fx.volume ?? 0.5}"></audio>`);
  }));
  audio.push(`<audio id="bed" src="assets/bed.wav" data-start="0" data-duration="${total}" data-track-index="12" data-volume="0.8" data-fade-out="0.8" data-audio-group="music"${automation}></audio>`);

  const caps = plan
    .filter((p) => p.kind === "step" && (p.caption || p.line))
    .map((p) => ({ i: p.i, words: p.words, text: p.words ? null : p.caption, start: r2(p.words ? p.words[0].start - 0.1 : p.start + 0.3), end: r2(p.words ? p.words.at(-1).end + 0.35 : p.start + p.len - 0.2) }));
  const steps = plan.filter((p) => p.kind === "step");
  const badge = steps.length ? `<div id="badge" class="clip" data-start="${r2(steps[0].start)}" data-duration="${r2(steps.at(-1).start + steps.at(-1).len - steps[0].start)}" data-track-index="8">오이요 1분 도구 #${no}</div>` : "";

  const html = `<!doctype html>
<html lang="ko" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="gsap.min.js"></script>
<style>
@font-face { font-family: OiyoShort; src: url(assets/font.woff2) format("woff2"); }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: #0b2f2b; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: OiyoShort, serif; }
.scene { position: absolute; inset: 0; overflow: hidden; clip-path: inset(0 var(--clip-r, 0%) 0 0); }
.shot { position: absolute; inset: 0; transform: translateX(var(--x, 0px)) scale(var(--s, 1)); transform-origin: 50% 45%; filter: blur(var(--b, 0px)); }
.shot img { position: absolute; inset: 0; width: 1080px; height: 1920px; display: block; opacity: 0; }
.sweep { position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,.5), transparent); mix-blend-mode: screen; transform: translateX(var(--fx, -110%)); pointer-events: none; }
#badge { position: absolute; top: 120px; left: 50%; transform: translateX(-50%); z-index: 30; font-size: 40px; color: #fff; background: #0f766e; padding: 14px 36px; border-radius: 40px; letter-spacing: 2px; box-shadow: 0 12px 40px #0005; white-space: nowrap; }
.caption-layer { position: absolute; inset: 0; z-index: 40; pointer-events: none; }
.safe-zone { position: absolute; bottom: 300px; left: 50%; transform: translateX(-50%); width: 980px; height: 320px; }
.caption-group { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; opacity: 0; }
.caption-pill { max-width: 980px; padding: 22px 44px 26px; border-radius: 30px; background: #f4f2ee; box-shadow: 0 10px 34px rgba(0,0,0,.3); }
.caption-line { display: flex; justify-content: center; flex-wrap: wrap; gap: 0 22px; font-size: 64px; line-height: 1.3; color: #1c1e1d; word-break: keep-all; text-align: center; }
.caption-word { color: #a6a6a6; }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="1080" data-height="1920" data-fps="30">
${sceneHtml.join("\n")}
${badge}
<div class="caption-layer"><div id="caption-stage" class="safe-zone"></div></div>
${audio.join("\n")}
</div>
<script>
var SCENES = ${JSON.stringify(plan.map((p) => [r2(p.start), r2(p.start + p.len), p.frames.length]))};
var CAPS = ${JSON.stringify(caps)};
var WIPE = ${WIPE};
window.__timelines = window.__timelines || {};
var tl = gsap.timeline({ paused: true });
var stage = document.getElementById("caption-stage");
CAPS.forEach(function (c) {
  var ge = document.createElement("div"); ge.className = "caption-group";
  var pill = document.createElement("div"); pill.className = "caption-pill";
  var line = document.createElement("div"); line.className = "caption-line";
  if (c.words) {
    c.words.forEach(function (w, j) { var s = document.createElement("span"); s.className = "caption-word"; s.id = "cw" + c.i + "-" + j; s.textContent = w.text; line.appendChild(s); });
  } else { line.textContent = c.text; }
  pill.appendChild(line); ge.appendChild(pill); stage.appendChild(ge);
  tl.fromTo(ge, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.18, ease: "power2.out" }, c.start);
  tl.to(ge, { opacity: 0, duration: 0.15 }, c.end);
  tl.set(ge, { visibility: "hidden" }, c.end + 0.16);
  if (c.words) c.words.forEach(function (w, j) { tl.to("#cw" + c.i + "-" + j, { color: "#1c1e1d", duration: 0.1, ease: "none" }, w.start - 0.05); });
});
SCENES.forEach(function (sc, i) {
  var el = "#s" + i, shot = el + " .shot";
  // 장면 안의 사진(타자 치는 모습 등)을 시간 맞춰 바꾼다.
  var imgs = document.querySelectorAll(el + " img");
  imgs.forEach(function (im, k) {
    var at = sc[0] + parseFloat(im.getAttribute("data-at"));
    tl.set(im, { opacity: 1 }, k === 0 ? Math.max(0, sc[0] - WIPE / 2) : at);
    if (k > 0) tl.set(imgs[k - 1], { opacity: 0 }, at);
  });
  tl.fromTo(shot, { "--s": 1.0 }, { "--s": 1.05, duration: sc[1] - sc[0] + WIPE, ease: "none" }, Math.max(0, sc[0] - WIPE / 2));
  if (i > 0) {
    var t = sc[0] - WIPE / 2;
    tl.fromTo(el, { "--clip-r": "100%" }, { "--clip-r": "0%", duration: WIPE, ease: "power3.inOut" }, t);
    tl.fromTo(shot, { "--x": "60px" }, { "--x": "0px", duration: WIPE, ease: "power3.inOut" }, t);
    tl.to("#s" + (i - 1) + " .shot", { "--x": "-70px", "--b": "5px", duration: WIPE, ease: "power3.inOut" }, t);
    tl.fromTo(el + " .sweep", { "--fx": "-110%" }, { "--fx": "110%", duration: 0.58, ease: "power2.inOut" }, t + 0.18);
  }
});
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body>
</html>
`;
  writeFileSync(join(proj, "index.html"), html);

  const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1", DO_NOT_TRACK: "1" };
  const raw = join(workDir, `${id}.raw.mp4`);
  execFileSync(join(here, "node_modules/.bin/hyperframes"), ["render", proj, "-o", raw, "--crf", String(crf), "--quiet"], { stdio: "inherit", env });
  // 쇼츠 권장 크기(-14 LUFS). 화면은 다시 인코딩하지 않는다.
  // 효과음 같은 짧은 소리는 loudnorm 한 번으로는 피크가 -1 dBTP를 넘는다(12-25 #28: -0.9) → 리미터로 -2.5 dBFS에서 막는다.
  // loudnorm(동적)이 배경음 페이드를 도로 키우므로 끝 1.5초 페이드는 맨 마지막에 건다.
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-c:v", "copy", "-af", `loudnorm=I=-14:TP=-2:LRA=11,aresample=48000,alimiter=limit=0.75:level=false,afade=t=out:st=${Math.max(0, total - 1.5).toFixed(2)}:d=1.5`, "-ar", "48000", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out]);
  rmSync(raw, { force: true });
  return { out, total, name: basename(out) };
}
