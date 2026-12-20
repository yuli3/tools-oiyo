#!/usr/bin/env node
// OIYO 결 E8: src/pages/ko/*.astro slug가 허브(index.astro) 및 data 카탈로그에서 빠지는 것을 막는 래칫.
// 2026-12-20 기준선(25건): 새 도구는 반드시 index.astro 또는 src/data/*.ts에 등록해야 CI가 통과한다.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const koDir = 'src/pages/ko';
const corpusFiles = [
  'src/pages/index.astro',
  'src/data/utility-catalog.ts',
  'src/data/kr-finance.ts',
  'src/data/biz-tools.ts',
  'src/data/welfare-tools.ts',
  'src/data/law-guides.ts',
  'src/data/kr-health.ts',
  'src/data/life-themes.ts',
  'src/data/simple-calculators.ts',
];

const ALLOW_BASELINE = new Set([
  'before-expert-visit',
  'calendar-subscribe',
  'child-support-calculator',
  'client-document-request',
  'consult-memo-builder',
  'daylight-poster',
  'debt-crisis-consult-prep',
  'demand-letter-builder',
  'deposit-return-consult-prep',
  'energy-voucher-checker',
  'furniture-layout-planner',
  'hidden-camera-finder',
  'household-money-checkup',
  'inheritance-consult-prep',
  'insurance-claim-denied-consult-prep',
  'kr-values-ledger',
  'life-event-navigator',
  'office-widgets',
  'pro-scope-[country]',
  'running-heatmap',
  'sickness-benefit-calculator',
  'soldier-savings-calculator',
  'subscription-audit',
  'transit-refund-calculator',
  'unpaid-loan-consult-prep',
  'worker-status-check',
]);

const corpus = corpusFiles
  .filter((f) => existsSync(f))
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n');

const slugs = readdirSync(koDir)
  .filter((f) => f.endsWith('.astro') && f !== 'index.astro')
  .map((f) => f.slice(0, -6))
  .sort();

const missing = slugs.filter((s) => !corpus.includes(s) && !ALLOW_BASELINE.has(s));
if (missing.length > 0) {
  console.error(`FAIL: ${missing.length} new ko page(s) missing from hub/data catalog:`);
  for (const s of missing) console.error(`  - ${s}`);
  process.exit(1);
}
const remaining = slugs.filter((s) => !corpus.includes(s)).length;
console.log(`PASS: audit-hub-coverage — ${slugs.length} ko pages, 0 new unlinked (${remaining} in baseline allowlist)`);
