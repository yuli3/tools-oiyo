#!/usr/bin/env node
import { writeFileSync, existsSync } from 'node:fs';
import { MekoStore } from './meko.js';
import { LocalStore } from './local.js';
import { CompanyMemory } from './memory.js';
import { settle } from './record.js';
import { play, measure } from './sample.js';
import { page } from './report.js';

if (existsSync('.env')) process.loadEnvFile('.env');
const [cmd = 'help', ...rest] = process.argv.slice(2);
const local = rest.includes('--local') || !process.env.MEKO_API_KEY;
const args = rest.filter((a) => !a.startsWith('--'));
const flag = (n) => { const i = rest.indexOf(`--${n}`); return i < 0 ? undefined : rest[i + 1]; };
const store = (file) => (local ? new LocalStore({ file }) : new MekoStore({ apiKey: process.env.MEKO_API_KEY, datapackId: process.env.MEKO_DATAPACK_ID }));
const say = (...x) => console.log(...x);
// The sample always starts empty. On Meko it gets a datapack of its own, so it never mixes with your records.
const sampleStore = async () => { const s = store(); if (!local) say(`Sample datapack: ${await s.freshDatapack(`ocm-sample-${Date.now().toString(36)}`)}`); return s; };
// The MCP server speaks on stdout, so this note goes to stderr.
const which = () => console.error(local ? 'Using the local stand-in (no MEKO_API_KEY, or --local).' : 'Using Meko.');

const commands = {
  async demo() {
    which();
    const { memory, clash, setDate } = await play(await sampleStore());
    say('\n1. An agent asks before it works');
    setDate('2026-12-15');
    const b = await memory.brief({ role: 'codex', task: 'Update the delivery page with the area and the fee' });
    say(b.text, `\n   ${b.tokens} tokens`);
    say('\n2. Another agent disagreed with a decision');
    say(`   ${clash[0].note}`);
    say('\n3. The owner settles it');
    const s = await memory.settleTopic({ topic: 'delivery.fee', pick: clash[0].record.id });
    say(`   Now: ${s.record.text}`);
    say('\n4. Earlier work that used the old decision');
    for (const i of s.impact) say(`   ${i.at} ${i.role}: ${i.task}`);
  },
  async eval() {
    which();
    const { memory } = await play(await sampleStore());
    const m = await measure(memory);
    for (const r of m.rows) say(`${r.found ? 'found  ' : 'MISSING'} ${r.outdated ? 'OUTDATED' : '        '} ${String(r.tokens).padStart(4)} tokens  ${r.q}`);
    say(`\nRight answer in the brief: ${m.found} of ${m.questions}`);
    say(`Outdated answer in the brief: ${m.outdated} of ${m.changed} questions whose answer had changed`);
    say(`Tokens read per question: ${m.brief} with a brief, ${m.list} with a one-line list of everything, ${m.documents} with the full documents`);
    say(`Plain search, top 5: right answer ${m.search.found} of ${m.questions}, outdated answer ${m.search.outdated} of ${m.changed}, ${m.search.tokens} tokens`);
    if (rest.includes('--json')) writeFileSync('eval.json', JSON.stringify(m, null, 2));
  },
  async report() {
    which();
    const { memory } = await play(await sampleStore());
    const m = await measure(memory);
    const file = args[0] ?? 'report.html';
    writeFileSync(file, page({ records: await memory.records(), events: await memory.store.events(), measured: m, source: memory.store.name }));
    say(`Wrote ${file}`);
  },
  async serve() { which(); const { serve } = await import('./mcp-server.js'); serve(new CompanyMemory(store('.local-store.json'))); },
  async brief() { which(); const b = await new CompanyMemory(store('.local-store.json')).brief({ role: flag('role') ?? 'owner', task: args[0] ?? '' }); say(b.text); },
  async open() {
    which();
    const { current, waiting } = settle(await new CompanyMemory(store('.local-store.json')).records());
    if (!waiting.length) say('Nothing waits for you.');
    for (const w of waiting) { for (const c of current.filter((x) => x.topic === w.topic && x.kind !== 'progress')) say(`${w.topic}\n  holds now ${c.id}  ${c.text}`); say(`  proposed  ${w.id}  ${w.text} (${w.by})`); }
  },
  async settle() {
    which();
    const s = await new CompanyMemory(store('.local-store.json')).settleTopic({ topic: args[0], pick: args[1], text: flag('text') });
    say(`Settled: ${s.record.text}`);
    for (const i of s.impact) say(`Check again: ${i.at} ${i.role}: ${i.task}`);
  },
  async check() {
    const s = store(); which();
    if (local) return say('Set MEKO_API_KEY and MEKO_DATAPACK_ID to check the connection.');
    await s.connect();
    const need = ['conversation_create', 'conversation_add_message', 'conversation_get', 'memory_add', 'memory_search', 'memory_get_all', 'memory_promote', 'track_token_usage'];
    for (const n of need) say(`${s.tools.has(n) ? 'ok     ' : 'MISSING'} ${n}(${(s.tools.get(n) ?? []).join(', ')})`);
  },
  async help() {
    say(`open-company-memory <command>
  demo                     play the sample company: ask, disagree, settle, find affected work
  eval                     measure the sample: right answers, outdated answers, tokens
  report [file]            write the sample as one HTML page
  check                    test the Meko connection
  serve                    MCP server for Claude Code, Cursor and Codex
  brief "<task>"           what an agent would be told
  open                     what waits for the owner
  settle <topic> <id>      the owner's decision (only here, agents cannot do this)
Add --local to run without Meko.`);
  },
};
try { await (commands[cmd] ?? commands.help)(); } catch (e) { console.error(e.message); process.exitCode = 1; }
