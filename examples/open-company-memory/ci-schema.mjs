const H = { 'content-type': 'application/json', accept: 'application/json, text/event-stream', authorization: `Bearer ${process.env.MEKO_API_KEY}` };
const post = async (b, s) => { const r = await fetch('https://mcp.mekodata.ai/mcp', { method: 'POST', headers: { ...H, ...(s ? { 'mcp-session-id': s } : {}) }, body: JSON.stringify(b) }); const t = await r.text(); return [r.headers.get('mcp-session-id'), t]; };
const [s] = await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'x', version: '1' } } });
await post({ jsonrpc: '2.0', method: 'notifications/initialized' }, s);
const [, t] = await post({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, s);
const j = JSON.parse(t.includes('data:') ? t.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5)).join('') : t);
for (const x of j.result.tools) console.log(`## ${x.name}\n${(x.description ?? '').slice(0, 900)}\n${JSON.stringify(x.inputSchema).slice(0, 1500)}\n`);
