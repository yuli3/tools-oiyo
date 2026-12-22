#!/usr/bin/env node
// OIYO 우리 가게 AI 도입·AI 회사 설계도. https://tools.oiyo.net/ko/shop-ai-helper/ · /ko/ai-company-blueprint/ 와 같은 코드예요
// (shop-ai-helper.mjs, company-blueprint.mjs는 생성 파일이라 여기서 고치지 않아요).
// 쓰는 법:
//   node scripts/builder.mjs ask       '{"industry":"food","size":"solo","pains":[]}'        → 되물을 질문(없으면 null)
//   node scripts/builder.mjs suggest   '{"industry":"food","size":"solo","pains":["review","money"],"channels":["delivery"],"level":"none","budget":"free"}'
//   node scripts/builder.mjs blueprint '{"industry":"food","size":"small","pains":["stock"],"builds":["db","dashboard","org","move"],"target":"sheets|notion|airtable|sqlite|supabase","from":"엑셀"}'
//   node scripts/builder.mjs write     '<blueprint JSON>' <만들 폴더>
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { BUDGETS, CHANNELS, INDUSTRIES, LEVELS, PAINS, SIZES, buildKit, clarify, promptFor } from "./shop-ai-helper.mjs";
import { BUILDS, METHODS, TARGETS, buildBlueprint } from "./company-blueprint.mjs";

const [cmd, json, folder] = process.argv.slice(2);
const print = (x) => console.log(JSON.stringify(x, null, 2));
const input = () => ({ industry: "other", size: "solo", pains: [], channels: ["store"], level: "some", budget: "free", ...JSON.parse(json ?? "{}") });

if (cmd === "ask") {
  print(clarify(input()));
} else if (cmd === "suggest") {
  const i = input();
  const kit = buildKit(i);
  print({
    form: { pick: kit.pick.form, why: kit.pick.why, also: kit.pick.also },
    ideas: kit.ranked.map(({ useCase: u, why }) => ({ id: u.id, title: u.title, what: u.what, saves: u.saves, difficulty: u.difficulty, steps: u.steps, prompt: promptFor(u, i), example: u.example, caution: u.caution ?? null, links: u.links ?? [], why })),
    plan: { week1: kit.plan.week1.map((u) => u.title), month1: kit.plan.month1.map((u) => u.title), month3: kit.plan.month3.map((u) => u.title) },
    dashboard: kit.tiles,
    instructions: kit.instructions,
  });
} else if (cmd === "blueprint") {
  const bp = buildBlueprint(input());
  print({ builds: bp.builds, target: bp.target, tables: bp.tables, dashboard: bp.dashboard, org: bp.org, flows: bp.flows, methods: METHODS, move: bp.move, prompt: bp.prompt, files: bp.files.map((f) => f.path) });
} else if (cmd === "write") {
  if (!folder) throw new Error("만들 폴더를 적어 주세요.");
  const bp = buildBlueprint(input());
  const base = resolve(folder);
  const written = [];
  const skipped = [];
  for (const f of bp.files) {
    const p = resolve(base, f.path);
    if (p !== base && !p.startsWith(base + sep)) throw new Error(`폴더 밖 경로: ${f.path}`);
    // WHY: 이미 있는 파일은 절대 덮어쓰지 않아요.
    if (existsSync(p)) {
      skipped.push(f.path);
      continue;
    }
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, (f.path.endsWith(".csv") ? "\uFEFF" : "") + f.content);
    written.push(f.path);
  }
  print({ folder: base, written, skipped });
} else {
  console.log(`commands: ask | suggest | blueprint | write '<json>' [folder]
industry: ${Object.keys(INDUSTRIES).join("|")} · size: ${Object.keys(SIZES).join("|")} · pains: ${Object.keys(PAINS).join("|")}
channels: ${Object.keys(CHANNELS).join("|")} · level: ${Object.keys(LEVELS).join("|")} · budget: ${Object.keys(BUDGETS).join("|")}
builds: ${Object.keys(BUILDS).join("|")} · target: ${Object.keys(TARGETS).join("|")}`);
}
