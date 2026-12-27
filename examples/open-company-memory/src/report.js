import { settle } from './record.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function page({ records, events, measured: m, source }) {
  const { current, waiting } = settle(records);
  const byId = new Map(records.map((r) => [r.id, r]));
  const readBy = new Map();
  for (const e of events) {
    const head = /^\[brief\] (\S+) \| (\S+) \| (.*)$/m.exec(e);
    const used = /\nused: ([0-9a-f, ]*)$/.exec(e);
    if (!head || !used || head[1] === 'eval') continue;
    for (const id of used[1].split(', ').filter(Boolean)) readBy.set(id, [...(readBy.get(id) ?? []), { role: head[1], at: head[2], task: head[3] }]);
  }
  const chain = (r) => r.replaces.map((id) => byId.get(id)).filter(Boolean).flatMap((o) => [o, ...chain(o)]);
  const row = (r) => {
    const old = r.kind === 'progress' ? [] : chain(r);
    const open = waiting.filter((w) => w.topic === r.topic);
    const recheck = old.flatMap((o) => (readBy.get(o.id) ?? []).map((x) => ({ ...x, o })));
    return `<tr id="${r.id}"><th scope="row">${esc(r.topic)}</th><td><p>${esc(r.text)}</p>
${old.map((o) => `<p class="old"><s>${esc(o.text)}</s> until ${r.at}</p>`).join('')}
${open.map((w) => `<p class="open"><b>Waits for the owner.</b> ${esc(w.by)} proposes: ${esc(w.text)}</p>`).join('')}
${recheck.map((x) => `<p class="re"><b>Check again.</b> On ${x.at} ${esc(x.role)} worked from the old one: ${esc(x.task)}</p>`).join('')}</td><td>${esc(r.by)} <br>${r.at}</td></tr>`;
  };
  const kinds = [['rule', 'Rules'], ['decision', 'Decisions'], ['progress', 'Progress']];
  const max = m.documents;
  const bar = (label, v, cls) => `<div class="bar"><span>${label}</span><i class="${cls}" style="width:${Math.max(1, (v / max) * 100)}%"></i><b>${v.toLocaleString('en-US')}</b></div>`;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Harbor Bakery: what holds now</title>
<style>
:root{--ink:#1c2321;--mute:#5d6966;--line:#d9dfdc;--bg:#fbfcfb;--acc:#0b6b57;--warn:#9a4a00}
@media(prefers-color-scheme:dark){:root{--ink:#e9efec;--mute:#9fb0aa;--line:#2c3835;--bg:#111816;--acc:#5cc9ac;--warn:#f0a45c}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,sans-serif}
main{max-width:880px;margin:0 auto;padding:40px 20px 80px}h1{font-size:34px;line-height:1.15;margin:0 0 8px}h2{font-size:21px;margin:44px 0 6px}
p{margin:0}.lead{color:var(--mute);max-width:62ch}.nums{margin:28px 0 0}.bar{display:grid;grid-template-columns:200px 1fr 60px;gap:12px;align-items:center;margin:8px 0}
.bar i{height:18px;background:var(--mute);display:block}.bar i.me{background:var(--acc)}.bar b{font-variant-numeric:tabular-nums;text-align:right}
table{width:100%;border-collapse:collapse}tr{border-top:1px solid var(--line);vertical-align:top}th,td{padding:12px 12px 12px 0;text-align:left}th{width:170px;font-weight:600}
td:last-child{width:104px;color:var(--mute);font-size:14px;padding-right:0}td p+p{margin-top:6px}.old{color:var(--mute);font-size:15px}.open b,.re b{color:var(--warn)}.open,.re{font-size:15px}
@media(max-width:620px){.bar{grid-template-columns:110px 1fr 48px;font-size:14px}th{width:auto;display:block;padding-bottom:0}td{display:block;padding:4px 0}td:last-child{padding-bottom:12px;width:auto}td br{display:none}}
</style><main><h1>What holds now at Harbor Bakery</h1><p class="lead">Three AI agents and one owner share these records. An agent reads only the lines that fit its task. The company is made up. Data from: ${esc(source)}.</p>
<section class="nums"><h2>Tokens read for one question</h2>${bar('Brief from this tool', m.brief, 'me')}${bar('Plain search, top 5', m.search.tokens, '')}${bar('One line per record', m.list, '')}${bar('The full documents', m.documents, '')}
<p class="lead">The brief held the right answer for ${m.found} of ${m.questions} questions, and an outdated answer for ${m.outdated} of the ${m.changed} whose answer had changed. Plain search returned an outdated answer for ${m.search.outdated} of ${m.changed}. Tokens are estimated at 4 characters each.</p></section>
${kinds.map(([k, title]) => `<h2>${title}</h2><table>${current.filter((r) => r.kind === k).sort((a, b) => a.topic.localeCompare(b.topic)).map(row).join('')}</table>`).join('')}
</main></html>`;
}
