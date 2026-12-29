// WHY queue #16: render the real component without a browser to catch missing providers, untranslated questions and stale result bindings.
import { registerHooks } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

registerHooks({
  resolve(specifier, context, next) {
    try { return next(specifier, context); } catch (error) {
      if (specifier.startsWith('.')) {
        for (const ext of ['.ts', '.tsx']) {
          const url = new URL(specifier + ext, context.parentURL);
          if (existsSync(url)) return next(url.href, context);
        }
      }
      throw error;
    }
  },
  load(url, context, next) {
    if (!url.endsWith('.tsx')) return next(url, context);
    return { format: 'module', shortCircuit: true, source: ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText };
  },
});
const { default: Calculator } = await import('../src/components/tools/KrYearEndScenario.tsx');
const { YEAR_END_UI, YEAR_END_KEYS } = await import('../src/data/year-end-preview-ui.ts');
const { yearEndResult, estimateWithheld } = await import('../src/lib/kr-tax-scenarios.ts');
const { money } = await import('../src/components/tools/viz/i18n.tsx');
const example = { salary: 50_000_000, persons: 1, children: 0, withheld: estimateWithheld(50_000_000, 1), credit: 10_000_000, debit: 5_000_000, pension: 0, medical: 0, rent: 0 };
const expected = yearEndResult(example).refund.total;

for (const locale of ['ko', 'en', 'ja', 'zh', 'fr', 'es']) {
  test(`연말정산 첫 화면: ${locale} 질문 하나·같은 결과·도표 하나·공식 링크`, () => {
    const html = renderToStaticMarkup(React.createElement(Calculator, { locale }));
    assert.ok(html.includes(`lang="${locale}"`));
    assert.ok(html.includes(YEAR_END_UI[locale].fields.salary));
    assert.match(html, /aria-describedby="ye-preview-salary-hint"/);
    assert.equal((html.match(/inputmode="decimal"/gi) ?? []).length, 1);
    assert.equal((html.match(/type="number"/g) ?? []).length, 0);
    const moneyInputs = (html.match(/<input\b[^>]*>/g) ?? []).filter((input) => /\binputmode="decimal"/i.test(input));
    assert.equal(moneyInputs.length, 1);
    assert.match(moneyInputs[0], /\bid="ye-preview-salary"/);
    assert.match(moneyInputs[0], /\btype="text"/);
    assert.match(moneyInputs[0], /\bvalue="50,000,000"/);
    assert.equal((html.match(/<figure/g) ?? []).length, 1);
    assert.ok(html.includes(`data-refund="${expected}"`));
    const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    // WHY #26: Korean results now spell out 원 instead of the currency symbol; the calculated refund must stay the same.
    const expectedDisplay = locale === 'ko' ? `${Math.round(Math.abs(expected)).toLocaleString('ko-KR')}원` : money(Math.abs(expected), locale, 'KRW');
    assert.ok(html.includes(escape(expectedDisplay)));
    assert.ok(html.includes('aria-live="polite"'));
    assert.ok(html.includes('https://www.hometax.go.kr/'));
    assert.ok(html.includes('https://www.nts.go.kr/'));
    assert.ok(html.includes(escape(YEAR_END_UI[locale].basis)));
    assert.ok(html.includes(escape(YEAR_END_UI[locale].example)));
    assert.ok(!html.includes('id="ye-salary"'), '전체 계산기는 열기 전에는 별도 예시 결과를 그리지 않아요');
    for (const key of YEAR_END_KEYS) {
      assert.ok(YEAR_END_UI[locale].fields[key].length > 0);
      assert.ok(YEAR_END_UI[locale].hints[key].length > 0);
    }
  });
}
