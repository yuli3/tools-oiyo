import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { LIFE_THEMES, aiThemesJson, keywordsForSlug, matchLifeThemes } from "./life-themes.ts";

const KO_PAGES_DIR = path.resolve(process.cwd(), "src/pages/ko");

test("LIFE_THEMES defines retirement, youth-benefits, and year-end-tax with valid ko pages", () => {
  const ids = LIFE_THEMES.map((t) => t.id);
  assert.deepEqual(ids, ["retirement", "youth-benefits", "year-end-tax"]);

  for (const theme of LIFE_THEMES) {
    assert.ok(theme.title.length > 0, `${theme.id}: title required`);
    assert.ok(theme.intent.length >= 20, `${theme.id}: intent required`);
    assert.ok(theme.keywords.length >= 8, `${theme.id}: multi-keywords required`);
    assert.ok(theme.userQuestions.length >= 3, `${theme.id}: userQuestions required`);
    assert.ok(theme.aiPrompt.includes("/data/ai-themes.json"), `${theme.id}: aiPrompt must reference ai-themes.json`);
    assert.ok(theme.tools.length >= 6, `${theme.id}: at least 6 tools required`);

    for (const tool of theme.tools) {
      const pagePath = path.join(KO_PAGES_DIR, `${tool.slug}.astro`);
      assert.ok(fs.existsSync(pagePath), `Missing Astro page for theme tool slug: ${tool.slug}`);
      assert.equal(tool.href, `/ko/${tool.slug}/`);
      assert.ok(tool.keywords.length >= 3, `${tool.slug}: tool keywords required`);
    }
  }
});

test("matchLifeThemes resolves vague Korean life queries regardless of spacing", () => {
  assert.equal(matchLifeThemes("노후대비")[0]?.id, "retirement");
  assert.equal(matchLifeThemes("노후 대비")[0]?.id, "retirement");
  assert.equal(matchLifeThemes("은퇴 준비")[0]?.id, "retirement");
  assert.equal(matchLifeThemes("청년 지원금")[0]?.id, "youth-benefits");
  assert.equal(matchLifeThemes("청년혜택")[0]?.id, "youth-benefits");
  assert.equal(matchLifeThemes("연말정산")[0]?.id, "year-end-tax");
  assert.equal(matchLifeThemes("13월의 월급")[0]?.id, "year-end-tax");
});

test("keywordsForSlug inherits theme and tool multi-keywords", () => {
  const pensionKw = keywordsForSlug("basic-pension-calculator");
  assert.ok(pensionKw.includes("노후대비"));
  assert.ok(pensionKw.includes("기초연금"));

  const youthKw = keywordsForSlug("youth-monthly-rent-support-checker");
  assert.ok(youthKw.includes("청년지원금"));
  assert.ok(youthKw.includes("청년월세"));

  const taxKw = keywordsForSlug("card-income-deduction-calculator");
  assert.ok(taxKw.includes("연말정산"));
  assert.ok(taxKw.includes("황금비율"));
});

test("aiThemesJson produces machine-readable AI assistant discovery payload", () => {
  const payload = aiThemesJson();
  assert.equal(payload.schema, "oiyo.tools.ai-themes/v1");
  assert.equal(payload.mcpEndpoint, "https://api.oiyo.net/mcp");
  assert.equal(payload.themes.length, 3);
  for (const theme of payload.themes) {
    assert.ok(theme.tools.every((tool, idx) => tool.order === idx + 1 && tool.url.startsWith("https://tools.oiyo.net/ko/")));
  }
});
