// Client for the Meko MCP server (streamable HTTP). Auth: https://docs.mekodata.ai/use-meko/api-keys/
export const MEKO_URL = 'https://mcp.mekodata.ai/mcp';

export class MekoStore {
  constructor({ apiKey, datapackId, url = MEKO_URL, agentId = 'open-company-memory' }) {
    if (!apiKey) throw new Error('MEKO_API_KEY is not set');
    Object.assign(this, { apiKey, datapackId, url, agentId, n: 0, session: null, tools: null });
    this.name = 'Meko';
  }

  async #post(body) {
    const res = await fetch(this.url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        authorization: `Bearer ${this.apiKey}`,
        'user-agent': 'open-company-memory/0.1',
        ...(this.session ? { 'mcp-session-id': this.session, 'mcp-protocol-version': this.version } : {}),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
    this.session = res.headers.get('mcp-session-id') ?? this.session;
    const raw = await res.text();
    if (!res.ok) throw new Error(`Meko answered ${res.status}: ${raw.slice(0, 200)}`);
    if (body.id === undefined) return null;
    const messages = (res.headers.get('content-type') ?? '').includes('event-stream')
      ? raw.split(/\r?\n\r?\n/).map((e) => e.split(/\r?\n/).filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trimStart()).join('\n')).filter(Boolean).map((d) => JSON.parse(d))
      : [JSON.parse(raw)];
    const reply = messages.find((m) => m.id === body.id);
    if (!reply) throw new Error('Meko sent no answer to this call');
    if (reply.error) throw new Error(`Meko: ${reply.error.message}`);
    return reply.result;
  }

  async connect() {
    if (this.tools) return;
    const hello = await this.#post({ jsonrpc: '2.0', id: ++this.n, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'open-company-memory', version: '0.1.0' } } });
    this.version = hello.protocolVersion;
    await this.#post({ jsonrpc: '2.0', method: 'notifications/initialized' });
    const tools = new Map();
    let cursor;
    do {
      const page = await this.#post({ jsonrpc: '2.0', id: ++this.n, method: 'tools/list', params: cursor ? { cursor } : {} });
      for (const t of page.tools) tools.set(t.name, Object.keys(t.inputSchema?.properties ?? {}));
      cursor = page.nextCursor;
    } while (cursor);
    this.tools = tools;
  }

  // Sends only the arguments that the server's own schema lists, so a renamed optional field does not break the call.
  async call(name, args) {
    await this.connect();
    const known = this.tools.get(name);
    if (!known) throw new Error(`Meko has no tool named ${name}`);
    const all = { datapack_id: this.datapackId, agent_id: this.agentId, ...args };
    const send = Object.fromEntries(Object.entries(all).filter(([k, v]) => v !== undefined && known.includes(k)));
    const result = await this.#post({ jsonrpc: '2.0', id: ++this.n, method: 'tools/call', params: { name, arguments: send } });
    const text = (result.content ?? []).filter((c) => c.type === 'text').map((c) => c.text).join('\n');
    if (result.isError) throw new Error(`${name}: ${text.slice(0, 300)}`);
    let data = result.structuredContent;
    if (!data) { try { data = JSON.parse(text); } catch { data = { text }; } }
    // Meko reports some failures inside a normal answer. An empty list and a failed search are not the same thing.
    if (data?.error) throw new Error(`${name}: ${typeof data.error === 'string' ? data.error : JSON.stringify(data.error)}`);
    return data;
  }

  async openLog() {
    if (!this.log) {
      const c = await this.call('conversation_create', { session_id: 'open-company-memory-log', title: 'Who read and wrote what' });
      this.log = c.conversation_id ?? c.id ?? c.conversation?.id;
      if (!this.log) throw new Error('conversation_create returned no id');
    }
    return this.log;
  }

  async add(line, metadata) {
    const conversation_id = await this.openLog();
    await this.call('memory_add', { text: line, metadata: JSON.stringify(metadata), conversation_id });
  }

  async search(query, limit = 25) {
    const data = await this.call('memory_search', { query, limit, conversation_id: await this.openLog() });
    return listOf(data).map(lineOf).filter(Boolean);
  }

  // Promotion moves a memory out of the regular list, and out of memory_search. Without the promoted list,
  // the decision the owner just settled would be the one that is missing.
  async all() { return [...(await this.#list(false)), ...(await this.#list(true))]; }

  async #list(promoted) {
    const out = [];
    for (let page = 1; ; page++) {
      const data = await this.call('memory_get_all', { page, page_size: 100, promoted, conversation_id: await this.openLog() });
      const items = listOf(data);
      out.push(...items.map((m) => ({ line: lineOf(m), memoryId: m.id })));
      if (!items.length || page >= (data.total_pages ?? 1)) return out;
    }
  }

  // Makes an empty datapack for the sample, so a second run does not read what the first one settled.
  async freshDatapack(name) {
    const d = await this.call('datapack_create', { datapack_id: undefined, name, description: 'Made-up bakery for the Open Company Memory sample.', conversation_id: await this.openLog() });
    const id = d.datapack_id ?? d.id ?? d.datapack?.id;
    if (!id) throw new Error('datapack_create returned no id');
    this.datapackId = id;
    this.log = null;
    return id;
  }

  // Meko promotion is one way and needs an owner or maintainer, so it is used only for what the owner settled.
  async promote(recordId) {
    const hit = (await this.all()).find((m) => m.line?.includes(` id=${recordId}`));
    if (!hit?.memoryId) throw new Error(`record ${recordId} was not found in Meko`);
    return this.call('memory_promote', { memory_ids: [hit.memoryId], conversation_id: await this.openLog() });
  }

  async logEvent({ input, output, plan, reasoning, metadata, tokensIn, tokensOut }) {
    const conversation_id = await this.openLog();
    await this.call('conversation_add_message', { conversation_id, input, output, plan, reasoning, metadata: JSON.stringify(metadata) });
    await this.call('track_token_usage', { conversation_id, name: metadata.event, input_tokens: tokensIn, output_tokens: tokensOut, total_tokens: tokensIn + tokensOut });
  }

  async events() {
    const conversation_id = await this.openLog();
    const out = [];
    for (let offset = 0; ; offset += 100) {
      const data = await this.call('conversation_get', { conversation_id, include_messages: true, limit: 100, offset });
      const batch = data.messages ?? data.conversation?.messages ?? [];
      out.push(...batch.map((m) => m.output ?? m.content ?? ''));
      if (batch.length < 100) return out;
    }
  }
}

const listOf = (d) => (Array.isArray(d) ? d : d.results ?? d.memories ?? d.promoted_memories ?? []);
const lineOf = (m) => (typeof m === 'string' ? m : m.memory ?? m.data ?? null);
