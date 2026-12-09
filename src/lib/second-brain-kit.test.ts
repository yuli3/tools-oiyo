import { test } from "node:test";
import assert from "node:assert/strict";
import { AI_MODES, APPS, WHO, aiInstructions, buildKit, tableCsv, type AiMode, type App, type Who } from "./second-brain-kit.ts";

const today = "2026-12-09";
const all = () => (Object.keys(WHO) as Who[]).flatMap((who) => (Object.keys(APPS) as App[]).flatMap((app) => (Object.keys(AI_MODES) as AiMode[]).map((ai) => ({ who, app, ai, today }))));

test("꾸러미: 27가지 조합 모두 만들어지고 경로가 겹치지 않아요", () => {
  for (const input of all()) {
    const kit = buildKit(input);
    const paths = kit.files.map((f) => f.path);
    assert.equal(new Set(paths).size, paths.length, JSON.stringify(input));
    assert.ok(paths.includes("처음 읽기.md") && paths.includes("AI 지침.md"));
    for (const f of kit.files) {
      assert.ok(f.content.trim().length > 0, f.path);
      assert.ok(!/^\/|\.\.|\\/.test(f.path), f.path);
    }
    assert.ok(kit.steps.length >= 4);
  }
});

test("꾸러미: 옵시디언은 글 파일, 노션·시트는 CSV", () => {
  const ob = buildKit({ who: "person", app: "obsidian", ai: "chat", today });
  assert.ok(ob.files.some((f) => f.path === "00 받은 것/받은 것.md"));
  assert.ok(ob.files.some((f) => f.path === "템플릿/하루 메모.md"));
  assert.ok(!ob.files.some((f) => f.path.endsWith(".csv")));
  const no = buildKit({ who: "person", app: "notion", ai: "chat", today });
  assert.deepEqual(no.files.filter((f) => f.path.endsWith(".csv")).map((f) => f.path), ["받은 것.csv", "할 일.csv", "기록.csv", "고정지출.csv", "서류 만료일.csv"]);
  assert.ok(no.files.find((f) => f.path === "할 일.csv")!.content.startsWith("할 일,마감,상태,묶음,메모\n"));
});

test("꾸러미: 폴더를 읽는 AI에만 AGENTS.md·CLAUDE.md를 넣어요", () => {
  const f = buildKit({ who: "solo", app: "obsidian", ai: "files", today });
  assert.ok(f.files.some((x) => x.path === "AGENTS.md") && f.files.some((x) => x.path === "CLAUDE.md"));
  assert.ok(f.instructions.includes("파일을 직접 읽고 고칠 수 있어"));
  const c = buildKit({ who: "solo", app: "notion", ai: "connected", today });
  assert.ok(!c.files.some((x) => x.path === "AGENTS.md"));
  assert.ok(c.steps.some((s) => s.includes("연결")));
  assert.ok(aiInstructions({ who: "solo", app: "sheets", ai: "chat", today }).includes("직접 볼 수 없어"));
});

test("꾸러미: 1인 사업자는 신고 일정을 검증된 계산에서 가져와요", () => {
  const kit = buildKit({ who: "solo", app: "sheets", ai: "chat", today });
  const filing = kit.tables.find((t) => t.id === "filing")!;
  // 2027-01-25는 월요일이라 부가세 마감이 그대로예요.
  assert.ok(filing.rows.some((r) => r[0].startsWith("부가가치세 신고") && r[1] === "2027-01-25"));
  assert.ok(filing.rows.every((r) => /^\d{4}-\d{2}-\d{2}$/.test(r[1])));
  assert.ok(kit.tables.some((t) => t.id === "clients") && kit.tables.some((t) => t.id === "money"));
  assert.ok(kit.instructions.includes("월마감"));
});

test("꾸러미: 비거주자는 날짜를 지어내지 않고 체류일 표를 줘요", () => {
  const kit = buildKit({ who: "abroad", app: "obsidian", ai: "files", today });
  assert.ok(kit.tables.some((t) => t.id === "stay") && kit.tables.some((t) => t.id === "accounts"));
  const filing = kit.tables.find((t) => t.id === "filing")!;
  assert.deepEqual(filing.rows.map((r) => r[2]), [""]);
  assert.ok(kit.files.some((f) => f.path === "템플릿/나라 이동 메모.md"));
  assert.ok(!buildKit({ who: "person", app: "obsidian", ai: "files", today }).tables.some((t) => t.id === "stay"));
});

test("꾸러미: 지침에 개인정보 경계와 판단 경계가 있어요", () => {
  for (const input of all()) {
    const t = aiInstructions(input);
    assert.ok(t.includes("주민등록번호") && t.includes("비밀번호"));
    assert.ok(t.includes("지어내지 말고"));
    assert.ok(t.includes("지우기 전에는 꼭 먼저 물어"));
    assert.ok(t.includes("결론을 내리지 말고"));
    assert.doesNotMatch(t, /세무사|회계사|노무사|변호사/);
  }
});

test("꾸러미: CSV는 쉼표·따옴표를 감싸요", () => {
  assert.equal(tableCsv({ id: "x", name: "x", purpose: "", columns: ["가", "나"], rows: [["1,000", '그 "것"']] }), '가,나\n"1,000","그 ""것"""\n');
  assert.throws(() => buildKit({ who: "nobody" as Who, app: "notion", ai: "chat", today }));
});

test("AI 비서: 모든 비서 × 앱 × 누구 조합이 기본 방식으로 만들어지고, 비서 세팅 파일은 AI 비서에만 하나", async () => {
  const { ASSISTANTS, assistantMode } = await import("./second-brain-kit.ts");
  for (const assistant of Object.keys(ASSISTANTS) as (keyof typeof ASSISTANTS)[]) {
    for (const who of Object.keys(WHO) as Who[]) {
      for (const app of Object.keys(APPS) as App[]) {
        const kit = buildKit({ who, app, ai: assistantMode(assistant, app), assistant, today });
        const paths = kit.files.map((f) => f.path);
        assert.equal(new Set(paths).size, paths.length);
        const extra = paths.filter((p) => p.endsWith("세팅.md"));
        assert.equal(extra.length, ASSISTANTS[assistant].group === "AI 비서" ? 1 : 0, `${assistant} ${app}`);
        if (ASSISTANTS[assistant].group === "AI 비서") {
          assert.ok(ASSISTANTS[assistant].source, assistant);
          assert.ok(kit.instructions.includes("## 비서로 일할 때"));
          assert.ok(kit.files.find((f) => f.path === extra[0])!.content.includes("확인: 2026-12-09"));
        }
        assert.ok(kit.steps.length >= 4, `${assistant} ${app}`);
      }
    }
  }
});

test("AI 비서: 비서별로 맞는 방식과 안내", () => {
  const ow = buildKit({ who: "solo", app: "obsidian", ai: "files", assistant: "openworker", today });
  assert.ok(ow.files.some((f) => f.path === "AGENTS.md"));
  const owFile = ow.files.find((f) => f.path === "오픈워커 세팅.md")!.content;
  assert.ok(owFile.includes("매주 월요일") && owFile.includes("신고 일정"));
  const pk = buildKit({ who: "person", app: "sheets", ai: "connected", assistant: "pickle", today });
  assert.ok(pk.steps.some((s) => s.includes("구글 계정")));
  assert.ok(pk.instructions.includes("주민등록번호·카드번호는 말하지 마"));
  const od = buildKit({ who: "abroad", app: "notion", ai: "chat", assistant: "opendots", today });
  assert.ok(od.files.find((f) => f.path === "오픈닷츠 세팅.md")!.content.includes("셸 끄기"));
  // 비서를 안 고르면 예전 꾸러미와 같아요.
  const plain = buildKit({ who: "person", app: "notion", ai: "chat", today });
  assert.deepEqual(plain, buildKit({ who: "person", app: "notion", ai: "chat", assistant: "any", today }));
  assert.ok(!plain.instructions.includes("비서로 일할 때"));
  assert.throws(() => buildKit({ who: "person", app: "notion", ai: "chat", assistant: "nope" as never, today }));
});
