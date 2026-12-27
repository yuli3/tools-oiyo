import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { LocalStore } from '../src/local.js';
import { MekoStore } from '../src/meko.js';
import { CompanyMemory } from '../src/memory.js';
import { fromLine, toLine, makeRecord } from '../src/record.js';
import { play, measure } from '../src/sample.js';

const fresh = () => new CompanyMemory(new LocalStore(), { clock: () => '2027-01-01' });
const fee = { kind: 'decision', topic: 'delivery.fee', text: 'Delivery costs $4.', by: 'claude' };

test('a record survives the trip through one line of text', () => {
  const r = makeRecord({ ...fee, at: '2027-01-01', replaces: ['aaaa1111', 'bbbb2222'] });
  assert.deepEqual(fromLine(toLine(r)), r);
  assert.equal(fromLine('a memory someone else wrote'), null);
});

test('an agent cannot overrule another agent, and the old decision holds until the owner settles it', async () => {
  const m = fresh();
  const first = await m.record(fee);
  const second = await m.record({ ...fee, text: 'Delivery is free.', by: 'gemini', replaces: [first.record.id] });
  assert.equal(second.record.state, 'conflict');
  const before = await m.brief({ role: 'codex', task: 'delivery fee' });
  assert.match(before.text, /Decided: Delivery costs \$4\./);
  assert.match(before.text, /Not settled, do not act on it: gemini/);
  const s = await m.settleTopic({ topic: 'delivery.fee', pick: second.record.id });
  assert.deepEqual(s.impact.map((i) => i.role), ['codex']);
  const after = await m.brief({ role: 'codex', task: 'delivery fee' });
  assert.match(after.text, /Decided: Delivery is free\./);
  assert.doesNotMatch(after.text, /\$4|Not settled/);
  assert.deepEqual(m.store.promoted, [s.record.id]);
});

test('an agent can replace its own decision but never a rule', async () => {
  const m = fresh();
  const d = await m.record(fee);
  assert.equal((await m.record({ ...fee, text: 'Delivery costs $5.', replaces: [d.record.id] })).record.state, 'active');
  const r = await m.record({ kind: 'rule', topic: 'all.tone', text: 'Plain words.', by: 'claude' });
  assert.equal((await m.record({ kind: 'rule', topic: 'all.tone', text: 'Fancy words.', by: 'claude', replaces: [r.record.id] })).record.state, 'conflict');
});

test('saying the same thing twice saves one record', async () => {
  const m = fresh();
  await m.record(fee);
  assert.equal((await m.record({ ...fee, by: 'gemini' })).saved, false);
  assert.equal((await m.records()).length, 1);
});

test('a brief stays inside its budget and says what it left out', async () => {
  const { memory } = await play(new LocalStore());
  const b = await memory.brief({ role: 'codex', task: 'delivery fee area refund checkout price', budget: 90 });
  assert.ok(b.tokens <= 90 + 25, `${b.tokens}`);
  assert.match(b.text, /did not fit/);
});

test('nothing recorded is said plainly', async () => {
  assert.match((await fresh().brief({ role: 'codex', task: 'parking' })).text, /Nothing is recorded/);
});

test('sample: every answer is there and no outdated one is', async () => {
  const { memory } = await play(new LocalStore());
  const m = await measure(memory);
  assert.equal(m.found, m.questions);
  assert.equal(m.outdated, 0);
  assert.ok(m.brief * 4 < m.list);
});

// A server that answers in the shapes Meko returned on 2026-12-27, over streamable HTTP as an event stream.
async function mockMeko() {
  const memories = []; const promoted = []; const messages = []; const calls = [];
  const props = { conversation_create: 'agent_id session_id datapack_id title', conversation_add_message: 'conversation_id input output agent_id reasoning plan metadata datapack_id', conversation_get: 'conversation_id agent_id include_messages limit offset datapack_id', memory_add: 'text conversation_id agent_id metadata datapack_id', memory_search: 'query conversation_id agent_id limit datapack_id', memory_get_all: 'conversation_id agent_id page page_size promoted datapack_id', memory_promote: 'conversation_id memory_ids agent_id datapack_id', track_token_usage: 'conversation_id name input_tokens output_tokens total_tokens datapack_id' };
  const run = {
    conversation_create: () => ({ id: 'c1' }),
    conversation_add_message: (a) => { JSON.parse(a.metadata); messages.push({ input: a.input, output: a.output }); return { message_id: 'm' }; },
    conversation_get: (a) => ({ messages: messages.slice(a.offset, a.offset + a.limit) }),
    memory_add: (a) => { JSON.parse(a.metadata); memories.push({ id: `mem-${memories.length + promoted.length}`, memory: a.text }); return { results: [] }; },
    memory_search: (a) => (a.query === 'break' ? { error: 'quota' } : { results: memories.filter((m) => a.query.toLowerCase().split(' ').some((w) => m.memory.toLowerCase().includes(w))).slice(0, a.limit) }),
    memory_get_all: (a) => { const from = a.promoted ? promoted : memories; return { [a.promoted ? 'promoted_memories' : 'memories']: from.slice((a.page - 1) * 2, a.page * 2).map((m) => ({ id: m.id, data: m.memory })), total_pages: Math.ceil(from.length / 2) }; },
    // Like the real one: a promoted memory leaves the regular list.
    memory_promote: (a) => { for (const id of a.memory_ids) promoted.push(...memories.splice(memories.findIndex((m) => m.id === id), 1)); return { inserted_ids: a.memory_ids }; }, track_token_usage: () => ({ ok: true }),
  };
  const server = createServer(async (req, res) => {
    let body = ''; for await (const c of req) body += c;
    if (req.headers.authorization !== 'Bearer test' || !req.headers['user-agent']) { res.writeHead(401).end('no'); return; }
    const m = JSON.parse(body);
    if (m.id === undefined) { res.writeHead(202).end(); return; }
    if (m.method !== 'initialize') assert.equal(req.headers['mcp-session-id'], 's1');
    let result;
    if (m.method === 'initialize') result = { protocolVersion: '2025-06-18', capabilities: {}, serverInfo: {} };
    if (m.method === 'tools/list') result = { tools: Object.entries(props).map(([name, p]) => ({ name, inputSchema: { type: 'object', properties: Object.fromEntries(p.split(' ').map((k) => [k, {}])) } })) };
    if (m.method === 'tools/call') { calls.push(m.params); for (const k of Object.keys(m.params.arguments)) assert.ok(props[m.params.name].split(' ').includes(k)); result = { content: [{ type: 'text', text: JSON.stringify(run[m.params.name](m.params.arguments)) }] }; }
    res.writeHead(200, { 'content-type': 'text/event-stream', 'mcp-session-id': 's1' }).end(`event: message\ndata: ${JSON.stringify({ jsonrpc: '2.0', id: m.id, result })}\n\n`);
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  return { server, calls, url: `http://127.0.0.1:${server.address().port}/mcp` };
}

test('the same steps work through the Meko client', async () => {
  const { server, calls, url } = await mockMeko();
  try {
    const store = new MekoStore({ apiKey: 'test', datapackId: 'dp', url });
    const m = new CompanyMemory(store, { clock: () => '2027-01-01' });
    await m.record(fee);
    await m.brief({ role: 'codex', task: 'delivery' });
    const w = await m.record({ ...fee, text: 'Delivery is free.', by: 'gemini' });
    const s = await m.settleTopic({ topic: 'delivery.fee', pick: w.record.id });
    assert.equal(s.impact.length, 1);
    // Meko moves the settled record out of the list that search reads. It must still be the one an agent gets.
    const after = await m.brief({ role: 'codex', task: 'delivery' });
    assert.match(after.text, /Decided: Delivery is free\./);
    assert.doesNotMatch(after.text, /\$4|Not settled/);
    assert.equal(calls.filter((c) => c.name === 'memory_promote').length, 1);
    assert.ok(calls.every((c) => c.arguments.datapack_id === 'dp'));
    await assert.rejects(store.search('break'), /quota/);
    await assert.rejects(new MekoStore({ apiKey: 'wrong', url }).connect(), /401/);
  } finally { server.close(); }
});

test('the MCP server lists its tools and answers over stdio', async () => {
  const p = spawn(process.execPath, [new URL('../src/cli.js', import.meta.url).pathname, 'serve', '--local'], { cwd: (await import('node:fs')).mkdtempSync('/tmp/ocm-'), stdio: ['pipe', 'pipe', 'ignore'] });
  let out = ''; p.stdout.on('data', (d) => { out += d; });
  const ask = (id, method, params) => p.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  ask(1, 'initialize', { protocolVersion: '2025-06-18' }); ask(2, 'tools/list');
  ask(3, 'tools/call', { name: 'record', arguments: fee });
  ask(4, 'tools/call', { name: 'get_brief', arguments: { role: 'codex', task: 'delivery fee' } });
  ask(5, 'tools/call', { name: 'settle', arguments: {} });
  p.stdin.end(); await once(p, 'close');
  const by = Object.fromEntries(out.trim().split('\n').map((l) => JSON.parse(l)).map((m) => [m.id, m.result]));
  assert.equal(by[2].tools.length, 4);
  assert.match(by[4].content[0].text, /Delivery costs \$4/);
  assert.equal(by[5].isError, true);
});
