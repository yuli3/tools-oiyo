#!/usr/bin/env node
// WHY 2026-12-20: OIYO 결 절대 규칙 #1("카드 안에 카드 금지")을 문장 대신 CI 래칫으로 막는다.
// src/ 아래 .astro/.tsx/.jsx 파일에서 border+rounded 상자 안에 또 border+rounded 상자가 중첩된
// 줄을 세어 기준선(NESTED_CARDS_BASELINE)을 넘으면 실패한다. 줄일 때만 기준선을 낮춘다.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const SRC_DIR = join(ROOT, "src");
const BASELINE_FILE = join(ROOT, "scripts", "nested-cards-baseline.json");
const UPDATE = process.argv.includes("--update");
const EXT_RE = /\.(astro|tsx|jsx)$/;
const BOX_TAG_RE = /<(div|section|article|aside|main|li|fieldset|form|nav)\b([^>]*)>/g;
const CLOSE_TAG_RE = /<\/(div|section|article|aside|main|li|fieldset|form|nav)>/g;

function isCardLike(attrs) {
  const clsMatch = attrs.match(/class(?:Name)?=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/);
  const cls = clsMatch ? (clsMatch[1] ?? clsMatch[2] ?? clsMatch[3] ?? "") : "";
  if (!cls) return false;
  const hasBorder = /\bborder(?:-[0-9a-z]+)?\b/.test(cls) && !/\bborder-0\b|\bborder-none\b|\bborder-[tbxy]\b/.test(cls);
  const hasRounded = /\brounded(?:-[a-z0-9]+)?\b/.test(cls) && !/\brounded-none\b|\brounded-full\b/.test(cls);
  return hasBorder && hasRounded;
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (EXT_RE.test(name)) out.push(full);
  }
  return out;
}

function scanFile(content) {
  let count = 0;
  const stack = [];
  const tokenRe = /<\/?(div|section|article|aside|main|li|fieldset|form|nav)\b[^>]*>/g;
  let match;
  while ((match = tokenRe.exec(content))) {
    const raw = match[0];
    const tag = match[1];
    if (raw.startsWith("</")) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i] === tag || stack[i] === `!${tag}`) {
          stack.length = i;
          break;
        }
      }
      continue;
    }
    if (raw.endsWith("/>")) {
      if (stack.some((entry) => entry.startsWith("!")) && isCardLike(raw)) count += 1;
      continue;
    }
    const card = isCardLike(raw);
    if (card && stack.some((entry) => entry.startsWith("!"))) {
      count += 1;
    }
    stack.push(card ? `!${tag}` : tag);
  }
  return count;
}

const files = walk(SRC_DIR).sort();
let total = 0;
const top = [];
for (const file of files) {
  const n = scanFile(readFileSync(file, "utf8"));
  if (n > 0) {
    total += n;
    top.push([relative(ROOT, file), n]);
  }
}
top.sort((a, b) => b[1] - a[1]);

if (UPDATE) {
  const fs = await import("node:fs");
  fs.writeFileSync(BASELINE_FILE, JSON.stringify({ baseline: total, updated: "2026-12-20", filesWithNested: top.length }, null, 2) + "\n");
  console.log(`Updated ${BASELINE_FILE}: baseline=${total} across ${top.length} files`);
  process.exit(0);
}

let baseline;
try {
  baseline = JSON.parse(readFileSync(BASELINE_FILE, "utf8")).baseline;
} catch {
  console.error(`Missing ${BASELINE_FILE}. Run with --update to initialize.`);
  process.exit(1);
}

console.log(`audit:nested-cards — found ${total} nested card candidates across ${top.length} files (baseline: ${baseline})`);
if (top.length) {
  console.log("Top offenders:", top.slice(0, 5).map(([f, n]) => `${f} (${n})`).join(", "));
}
if (total > baseline) {
  console.error(`FAIL: nested cards increased (${total} > ${baseline}). Use OIYO 결 tint bands / 1px dividers instead of card-in-card.`);
  process.exit(1);
}
console.log("PASS: nested cards within baseline.");
