#!/usr/bin/env node
// OIYO 제2의 뇌 세팅 꾸러미. https://tools.oiyo.net/ko/second-brain-setup/ 와 같은 코드예요
// (second-brain-kit.mjs, bookkeeping-bridge-2026.mjs, kr-business-day.mjs는 생성 파일이라 여기서 고치지 않아요).
// 쓰는 법:
//   node scripts/kit.mjs plan  '{"who":"person|solo|abroad","app":"obsidian|notion|sheets","ai":"files|connected|chat","assistant":"any|pickle|openworker|..."}' [YYYY-MM-DD]
//   assistant를 주고 ai를 비우면 그 비서에 맞는 방식이 들어가요.
//   node scripts/kit.mjs write '<같은 JSON>' <만들 폴더> [YYYY-MM-DD]
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { AI_MODES, APPS, ASSISTANTS, WHO, assistantMode, buildKit } from "./second-brain-kit.mjs";

const [cmd, json, a2, a3] = process.argv.slice(2);
const print = (x) => console.log(JSON.stringify(x, null, 2));
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const input = (today) => {
  const given = JSON.parse(json ?? "{}");
  const base = { who: "person", app: "obsidian", assistant: "any", ...given };
  return { ...base, ai: given.ai ?? (base.assistant in ASSISTANTS ? assistantMode(base.assistant, base.app) : "chat"), today: today ?? localToday() };
};

if (cmd === "plan") {
  const kit = buildKit(input(a2));
  print({ asOf: kit.asOf, root: kit.root, files: kit.files.map((f) => ({ path: f.path, content: f.content })), tables: kit.tables.map((t) => ({ name: t.name, purpose: t.purpose, columns: t.columns })), steps: kit.steps, instructions: kit.instructions });
} else if (cmd === "write") {
  if (!a2) throw new Error("만들 폴더를 적어 주세요.");
  const kit = buildKit(input(a3));
  const base = resolve(a2);
  const written = [];
  const skipped = [];
  for (const f of kit.files) {
    const p = resolve(base, f.path);
    // 폴더 밖으로 나가는 경로는 쓰지 않아요.
    if (p !== base && !p.startsWith(base + sep)) throw new Error(`폴더 밖 경로: ${f.path}`);
    // WHY: 사용자의 기존 보관함에 만들 수 있어요. 이미 있는 파일은 절대 덮어쓰지 않아요.
    if (existsSync(p)) {
      skipped.push(f.path);
      continue;
    }
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, (f.path.endsWith(".csv") ? "﻿" : "") + f.content);
    written.push(f.path);
  }
  print({ asOf: kit.asOf, folder: base, written, skipped, steps: kit.steps });
} else {
  console.log(`commands: plan '<json>' [today] · write '<json>' <folder> [today]\nwho: ${Object.keys(WHO).join("|")} · app: ${Object.keys(APPS).join("|")} · ai: ${Object.keys(AI_MODES).join("|")} · assistant: ${Object.keys(ASSISTANTS).join("|")}`);
}
