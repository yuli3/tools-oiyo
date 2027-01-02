import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { LIFE_THEMES, aiThemesJson, keywordsForSlug, matchLifeThemes, slugFromKoHref } from "./life-themes.ts";

const KO_PAGES_DIR = path.resolve(process.cwd(), "src/pages/ko");

test("LIFE_THEMES defines all 7 Korean life suites with valid ko pages", () => {
  const ids = LIFE_THEMES.map((t) => t.id);
  assert.deepEqual(ids, [
    "retirement",
    "youth-benefits",
    "year-end-tax",
    "housing-moving",
    "career-exit",
    "family-parenting",
    "public-jobs",
  ]);

  for (const theme of LIFE_THEMES) {
    assert.ok(theme.title.length > 0, `${theme.id}: title required`);
    assert.ok(theme.intent.length >= 20, `${theme.id}: intent required`);
    assert.ok(theme.keywords.length >= 10, `${theme.id}: multi-keywords required`);
    assert.ok(theme.userQuestions.length >= 3, `${theme.id}: userQuestions required`);
    assert.ok(theme.aiPrompt.includes("/data/ai-themes.json") || theme.aiPrompt.includes("/data/public-jobs/"), `${theme.id}: aiPrompt must reference machine JSON`);
    assert.ok(theme.tools.length >= 7, `${theme.id}: at least 7 tools required`);

    for (const tool of theme.tools) {
      const pagePath = path.join(KO_PAGES_DIR, `${tool.slug}.astro`);
      assert.ok(fs.existsSync(pagePath), `Missing Astro page for theme tool slug: ${tool.slug}`);
      assert.equal(tool.href, `/ko/${tool.slug}/`);
      assert.ok(tool.keywords.length >= 3, `${tool.slug}: tool keywords required`);
    }
  }
});

test("matchLifeThemes resolves vague Korean life queries across all 6 themes", () => {
  assert.equal(matchLifeThemes("노후대비")[0]?.id, "retirement");
  assert.equal(matchLifeThemes("은퇴 준비")[0]?.id, "retirement");
  assert.equal(matchLifeThemes("청년 지원금")[0]?.id, "youth-benefits");
  assert.equal(matchLifeThemes("13월의 월급")[0]?.id, "year-end-tax");
  assert.equal(matchLifeThemes("전세사기")[0]?.id, "housing-moving");
  assert.equal(matchLifeThemes("갈아타기")[0]?.id, "housing-moving");
  assert.equal(matchLifeThemes("자진퇴사")[0]?.id, "career-exit");
  assert.equal(matchLifeThemes("권고사직")[0]?.id, "career-exit");
  assert.equal(matchLifeThemes("6+6")[0]?.id, "family-parenting");
  assert.equal(matchLifeThemes("출산휴가")[0]?.id, "family-parenting");
  assert.equal(matchLifeThemes("공공일자리")[0]?.id, "public-jobs");
  assert.equal(matchLifeThemes("잡알리오")[0]?.id, "public-jobs");
});

test("keywordsForSlug and slugFromKoHref connect theme and tool multi-keywords", () => {
  assert.equal(slugFromKoHref("/ko/unemployment-benefits-calculator/"), "unemployment-benefits-calculator");

  const pensionKw = keywordsForSlug("basic-pension-calculator");
  assert.ok(pensionKw.includes("노후대비"));
  assert.ok(pensionKw.includes("기초연금"));

  const housingKw = keywordsForSlug("jeonse-guarantee-calculator");
  assert.ok(housingKw.includes("부동산"));
  assert.ok(housingKw.includes("126%룰"));

  const careerKw = keywordsForSlug("unemployment-benefits-calculator");
  assert.ok(careerKw.includes("퇴사"));
  assert.ok(careerKw.includes("실업급여"));

  const familyKw = keywordsForSlug("parental-leave-calculator");
  assert.ok(familyKw.includes("출산"));
  assert.ok(familyKw.includes("6+6"));
});

test("aiThemesJson produces machine-readable AI assistant discovery payload with skills and MCP", () => {
  const payload = aiThemesJson();
  assert.equal(payload.schema, "oiyo.tools.ai-themes/v1");
  assert.equal(payload.mcpEndpoint, "https://api.oiyo.net/mcp");
  assert.equal(payload.skillsRepo, "https://github.com/oiyo-net/oiyo-skills");
  assert.equal(payload.themes.length, 7);
  assert.equal(payload.publicJobsFeeds.indexUrl, "https://tools.oiyo.net/data/public-jobs/index.json");
  assert.equal(payload.publicJobsFeeds.regions.length, 17);
  for (const theme of payload.themes) {
    assert.ok(theme.tools.every((tool, idx) => tool.order === idx + 1 && tool.url.startsWith("https://tools.oiyo.net/ko/")));
    assert.ok(theme.tools.some((tool) => Boolean(tool.skillId)), `${theme.id}: expected at least one skillId mapping`);
  }
});
