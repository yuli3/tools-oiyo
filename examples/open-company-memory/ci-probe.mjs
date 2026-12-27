import { MekoStore } from './src/meko.js';
const s = new MekoStore({ apiKey: process.env.MEKO_API_KEY, datapackId: process.env.MEKO_DATAPACK_ID });
const t = async (n, a) => { const at = Date.now(); try { const r = await s.call(n, a); console.log(`\n## ${n} ${Date.now() - at}ms\n${JSON.stringify(r).slice(0, 1800)}`); return r; } catch (e) { console.log(`\n## ${n} FAILED ${Date.now() - at}ms\n${e.message}`); return {}; } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await t('datapack_list', {});
await t('memory_get_all', { page: 1, page_size: 5, conversation_id: 'x' });
const d = await t('datapack_create', { datapack_id: undefined, name: `open-company-memory-sample-${Date.now().toString(36)}`, description: 'Made-up bakery used by the Open Company Memory sample.' });
const id = d.datapack_id ?? d.id ?? d.datapack?.id;
if (id) s.datapackId = id;
for (let i = 0; i < 20 && id; i++) { const x = await t('datapack_describe', { include_status: true }); if (/ready|active|"status":"(?:provisioned|running)/i.test(JSON.stringify(x))) break; await wait(6000); }
const c = await t('conversation_create', { session_id: 'probe', title: 'probe' });
const conversation_id = c.conversation_id ?? c.id;
const lines = ['[OCM kind=decision topic=price.sourdough state=active by=claude at=2026-11-03 id=1f3a9c20] A sourdough loaf costs $7.50.', '[OCM kind=decision topic=price.sourdough state=active by=claude at=2026-12-01 id=2f3a9c21 replaces=1f3a9c20] A sourdough loaf costs $7.95.'];
for (const text of lines) await t('memory_add', { text, conversation_id, metadata: JSON.stringify({ kind: 'decision' }) });
for (const w of [0, 5000, 15000]) { await wait(w); await t('memory_get_all', { page: 1, page_size: 100, conversation_id }); }
await t('memory_search', { query: 'What does sourdough cost?', conversation_id, limit: 5 });
const all = await t('memory_get_all', { page: 1, page_size: 100, conversation_id });
const first = (all.results ?? all.memories ?? [])[0];
if (first) await t('memory_promote', { memory_ids: [first.id], conversation_id });
await wait(3000);
await t('memory_get_all', { page: 1, page_size: 100, conversation_id });
await t('memory_get_all', { page: 1, page_size: 100, conversation_id, promoted: true });
await t('context_search', { query: 'sourdough price', conversation_id });
await t('conversation_add_message', { conversation_id, input: 'in', output: '[brief] codex | 2026-12-01 | in\nx\nused: 1f3a9c20', reasoning: 'r', plan: ['a'], metadata: JSON.stringify({ event: 'brief' }) });
await t('track_token_usage', { conversation_id, name: 'brief', input_tokens: 3, output_tokens: 4, total_tokens: 7 });
await wait(8000);
await t('conversation_get', { conversation_id, include_messages: true, limit: 100, offset: 0 });
