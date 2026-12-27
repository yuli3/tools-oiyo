// Records what each question returns on Meko, before and after the owner settles the open question. Prints our own record lines only.
import { MekoStore } from '../src/meko.js';
import { LocalStore } from '../src/local.js';
import { play } from '../src/sample.js';
import { fromLine, tokens } from '../src/record.js';
import { QUESTIONS } from '../sample/company.js';
const store = process.env.MEKO_API_KEY ? new MekoStore({ apiKey: process.env.MEKO_API_KEY, datapackId: process.env.MEKO_DATAPACK_ID }) : new LocalStore();
if (store.freshDatapack) await store.freshDatapack(`ocm-sample-${Date.now().toString(36)}`);
const { memory, clash, setDate } = await play(store);
const ask = async (q) => { const p = await store.search(q, 5); const b = await memory.brief({ role: 'eval', task: q }); return { plain: p.map(fromLine).filter(Boolean).map((r) => ({ id: r.id, at: r.at, by: r.by, topic: r.topic, state: r.state, text: r.text })), plainTokens: tokens(p.join('\n')), brief: b.text, briefTokens: b.tokens }; };
const out = { source: store.name, at: new Date().toISOString().slice(0, 10), before: [], after: {} };
setDate('2026-12-15');
for (const { q, old } of QUESTIONS) out.before.push({ q, changed: Boolean(old), old, ...(await ask(q)) });
const s = await memory.settleTopic({ topic: 'delivery.fee', pick: clash[0].record.id });
out.impact = s.impact.filter((i) => i.role !== 'eval');
for (const q of [QUESTIONS[1].q, QUESTIONS[3].q]) out.after[q] = await ask(q);
out.replaced = [...new Set((await memory.records()).flatMap((r) => r.replaces))];
console.log('DATA', Buffer.from(JSON.stringify(out)).toString('base64'));
