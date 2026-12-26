#!/usr/bin/env node
// 화면에 나가는 글에 우리끼리만 아는 지어낸 말이 들어가지 않게 막아요 (2026-12-26 세운 "값 장부 이게 도대체 무슨 뜻인데?").
// 기준: company-brain projects/company-brain/plain-language.md. 주석(//, *)은 검사하지 않아요.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const BANNED = [
  [/값 장부|기준값 (원본 )?장부|원본 장부/, "법정 요율·금액표"],
  [/(혜택|이사|첫해|기한) 한 장(?=[ —:"'”]|$)/, "… 한눈에"],
  [/작업대/, "정리 도구 / 하는 일을 그대로"],
  [/무료 창구|전자 창구/, "무료 상담처 / 온라인 민원 사이트"],
  [/갈림길 (수익률|집값|그래프)/, "손익분기 … / 유불리 그래프"],
  [/결정론적/, "같은 값을 넣으면 같은 답이 나오는"],
  [/도구 엮기|엮기 [0-9]/, "함께 쓰는 도구"],
  [/결 규격|OIYO 결/, "(내부 디자인 이름, 화면에 쓰지 않음)"],
];
const ROOTS = process.argv.slice(2).length ? process.argv.slice(2) : ["src/pages", "src/components", "src/data", "src/lib"];
const EXT = new Set([".astro", ".ts", ".tsx", ".mjs", ".json", ".md"]);
const hits = [];
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { if (n !== "node_modules") walk(p); continue; }
    if (!EXT.has(extname(n)) || /\.test\./.test(n)) continue;
    readFileSync(p, "utf8").split("\n").forEach((line, i) => {
      const t = line.trim();
      if (/^(\/\/|\*|\/\*|<!--|\{\/\*)/.test(t)) return;
      const code = line.replace(/\s\/\/ .*$/, "");
      for (const [re, fix] of BANNED) if (re.test(code)) hits.push(`${p}:${i + 1}: "${code.match(re)[0]}" → ${fix}`);
    });
  }
};
for (const r of ROOTS) walk(r);
if (hits.length) {
  console.error(`쉬운 말 검사: 지어낸 말 ${hits.length}곳\n` + hits.join("\n"));
  process.exit(1);
}
console.log("쉬운 말 검사 통과");
