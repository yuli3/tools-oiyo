// WHY queue #16: keep the viewport evidence and fresh-session journey repeatable outside the restricted runner sandbox.
// Run through heavy-slot.sh with an Astro server already running:
// node --experimental-strip-types scripts/capture-year-end-ui.mjs http://127.0.0.1:4327 after
// For the original checkout, use `before` as the second argument. No production URL is needed.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { yearEndResult, estimateWithheld } from '../src/lib/kr-tax-scenarios.ts';
import { YEAR_END_UI, YEAR_END_KEYS } from '../src/data/year-end-preview-ui.ts';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = process.argv[2] ?? 'http://127.0.0.1:4327';
assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname), '로컬 검증 서버 주소만 써요.');
const phase = process.argv[3] ?? 'after';
assert.ok(['before', 'after'].includes(phase));
const out = resolve(process.argv[4] ?? 'artifacts/year-end-settlement-ui');
mkdirSync(out, { recursive: true });
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
assert.ok(!executablePath?.includes('/Applications/Google Chrome.app/'), '실제 Chrome 앱은 사용하지 않아요.');
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const results = [];
const cases = JSON.parse(readFileSync(new URL('../src/lib/fixtures/year-end-ui-before.json', import.meta.url), 'utf8'));
const example = { salary: 50_000_000, persons: 1, children: 0, withheld: estimateWithheld(50_000_000, 1), credit: 10_000_000, debit: 5_000_000, pension: 0, medical: 0, rent: 0 };
try {
  for (const width of [375, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'ko-KR', reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', (route) => /googlesyndication|doubleclick|google-analytics|googletagmanager|fundingchoices/.test(route.request().url()) ? route.abort() : route.continue());
    const fit = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${width}px 가로 넘침`);
    if (phase === 'before') {
      for (const slug of ['year-end-settlement-preview-2026', 'year-end-settlement-calculator']) {
        await page.goto(`${base}/ko/${slug}/`);
        await page.locator('[data-tool-shell]').waitFor();
        await page.screenshot({ path: `${out}/before-${width}-${slug}.png`, fullPage: true });
        await fit();
      }
    } else {
      await page.goto(`${base}/ko/year-end-settlement-preview-2026/`);
      const root = page.locator('[data-year-end-preview]');
      await root.getByRole('button', { name: '이 값으로 다음', exact: true }).waitFor();
      // A fresh context has no saved answers. The initial example must be clearly marked.
      await root.getByText(YEAR_END_UI.ko.example, { exact: true }).waitFor();
      assert.equal(await root.locator('input[type=number]').count(), 1);
      await root.screenshot({ path: `${out}/after-${width}-01-first.png` });
      await fit();
      for (let step = 0; step < 4; step++) await root.getByRole('button', { name: '이 값으로 다음', exact: true }).click();
      await root.screenshot({ path: `${out}/after-${width}-02-middle.png` });
      await fit();
      for (let step = 4; step < 8; step++) await root.getByRole('button', { name: '이 값으로 다음', exact: true }).click();
      await root.getByRole('button', { name: '결과 보기', exact: true }).first().click();
      await root.locator('[data-year-end-result] summary').click();
      assert.equal(Number(await root.locator('[data-refund]').getAttribute('data-refund')), yearEndResult(example).refund.total);
      await root.screenshot({ path: `${out}/after-${width}-03-result.png` });
      await fit();
      await root.getByRole('button', { name: '전문가', exact: true }).click();
      const sample = [...cases.filter((_, n) => n % 13 === 0), ...cases.slice(-8)];
      for (const { input, result } of sample) {
        for (const key of YEAR_END_KEYS) await root.locator(`#ye-preview-${key}`).fill(String(input[key]));
        assert.equal(Number(await root.locator('[data-refund]').getAttribute('data-refund')), result.refund.total, JSON.stringify(input));
      }
      await root.locator('#ye-preview-salary').fill('');
      assert.equal(await root.locator('[data-refund]').count(), 0, '빈 입력에서 이전 결과는 숨겨요');
      for (const key of YEAR_END_KEYS) await root.locator(`#ye-preview-${key}`).fill(String(example[key]));
      const expected = await root.locator('[data-refund]').getAttribute('data-refund');
      for (const lang of ['en', 'ja', 'zh', 'fr', 'es', 'ko']) {
        await root.getByRole('combobox', { name: 'Language', exact: true }).selectOption(lang);
        await root.getByRole('heading', { name: YEAR_END_UI[lang].title, exact: true }).waitFor();
        assert.equal(await root.locator('[data-refund]').getAttribute('data-refund'), expected);
        await fit();
      }
      await root.getByRole('button', { name: '쉬운 설명', exact: true }).click();
      await root.getByRole('button', { name: '처음 값으로', exact: true }).click();
      await root.getByRole('button', { name: '잘 모르겠어요', exact: true }).click();
      await root.getByText('질문 2 / 9', { exact: true }).waitFor();
      await root.getByRole('button', { name: '이전', exact: true }).click();
      await root.getByText('질문 1 / 9', { exact: true }).waitFor();
      // Reducing the family count must still allow reaching the next question to fix the child count.
      await root.getByRole('button', { name: '전문가', exact: true }).click();
      await root.locator('#ye-preview-persons').fill('3');
      await root.locator('#ye-preview-children').fill('2');
      await root.getByRole('button', { name: '쉬운 설명', exact: true }).click();
      for (let step = 0; step < 2; step++) await root.getByRole('button', { name: '이 값으로 다음', exact: true }).click();
      await root.locator('#ye-preview-persons').fill('1');
      assert.equal(await root.locator('[data-refund]').count(), 0);
      await root.getByRole('button', { name: '이 값으로 다음', exact: true }).click();
      await root.locator('#ye-preview-children').fill('0');
      await root.locator('[data-refund]').waitFor();
      // Check the existing calculator address as well; it shares the same UI.
      await page.goto(`${base}/ko/year-end-settlement-calculator/`);
      await page.locator('[data-year-end-preview] [data-refund]').waitFor();
      await fit();
      results.push({ width, cases: sample.length, languages: 6, freshJourney: true, errors });
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
  writeFileSync(`${out}/${phase}.json`, JSON.stringify(results, null, 2) + '\n');
} finally {
  await browser.close();
}
