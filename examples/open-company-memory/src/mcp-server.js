// A small MCP server over stdio, so Claude Code, Cursor and Codex all use the same four actions.
import { createInterface } from 'node:readline';

const str = (description) => ({ type: 'string', description });
export const TOOLS = [
  { name: 'get_brief', description: 'Call this before you start a task. Returns what the company has decided about it, with nothing outdated.', inputSchema: { type: 'object', properties: { role: str('Your short name, such as claude or codex'), task: str('The task, in one sentence'), budget: { type: 'number', description: 'Most tokens to return. Default 500' } }, required: ['role', 'task'] } },
  { name: 'record', description: 'Save a rule, a decision or progress. If it disagrees with the current record, it waits for the owner and you must not act on it.', inputSchema: { type: 'object', properties: { kind: { type: 'string', enum: ['rule', 'decision', 'progress'] }, topic: str('Such as price.sourdough'), text: str('One or two sentences'), by: str('Your short name'), replaces: { type: 'array', items: { type: 'string' }, description: 'Ids of your own earlier records that this one replaces' } }, required: ['kind', 'topic', 'text', 'by'] } },
  { name: 'list_open_questions', description: 'List what waits for the owner.', inputSchema: { type: 'object', properties: {} } },
  { name: 'find_affected_work', description: 'List the earlier tasks that were given a record.', inputSchema: { type: 'object', properties: { ids: { type: 'array', items: { type: 'string' } } }, required: ['ids'] } },
];

export async function handle(memory, name, a) {
  if (name === 'get_brief') return (await memory.brief(a)).text;
  if (name === 'record') { const r = await memory.record(a); return JSON.stringify({ id: r.record.id, state: r.record.state, note: r.note, recheck: r.impact ?? [] }); }
  if (name === 'list_open_questions') {
    const { settle } = await import('./record.js');
    const { current, waiting } = settle(await memory.records());
    return JSON.stringify(waiting.map((w) => ({ topic: w.topic, proposed: w.text, by: w.by, id: w.id, holdsNow: current.filter((c) => c.topic === w.topic && c.kind !== 'progress').map((c) => ({ id: c.id, text: c.text })) })));
  }
  if (name === 'find_affected_work') return JSON.stringify(await memory.impact(a.ids));
  throw new Error(`no tool named ${name}`);
}

export function serve(memory, { input = process.stdin, output = process.stdout } = {}) {
  const send = (m) => output.write(`${JSON.stringify({ jsonrpc: '2.0', ...m })}\n`);
  // One at a time: two writes on one topic must see each other.
  let queue = Promise.resolve();
  createInterface({ input }).on('line', (line) => { if (line.trim()) queue = queue.then(() => one(line)); });
  async function one(line) {
    let m;
    try { m = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: 'Not JSON' } }); }
    if (m.id === undefined) return;
    if (m.method === 'initialize') return send({ id: m.id, result: { protocolVersion: m.params?.protocolVersion ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'open-company-memory', version: '0.1.0' } } });
    if (m.method === 'ping') return send({ id: m.id, result: {} });
    if (m.method === 'tools/list') return send({ id: m.id, result: { tools: TOOLS } });
    if (m.method !== 'tools/call') return send({ id: m.id, error: { code: -32601, message: 'Unknown method' } });
    try {
      send({ id: m.id, result: { content: [{ type: 'text', text: await handle(memory, m.params.name, m.params.arguments ?? {}) }] } });
    } catch (e) {
      send({ id: m.id, result: { isError: true, content: [{ type: 'text', text: e.message }] } });
    }
  }
}
