import { CompanyMemory } from './memory.js';
import { tokens } from './record.js';
import { STEPS, CLASH, TASKS, QUESTIONS, docs } from '../sample/company.js';

// Plays the sample company into a store, in date order, the way the agents would have done it.
export async function play(store) {
  let now = '';
  const memory = new CompanyMemory(store, { clock: () => now });
  const ids = [];
  const write = async ([at, by, kind, topic, text, , replaced]) => {
    now = at;
    const r = await memory.record({ kind, topic, text, by, replaces: replaced === undefined ? [] : [ids[replaced]] });
    ids.push(r.record.id);
    return r;
  };
  const tasks = [...TASKS];
  for (const step of STEPS) {
    while (tasks.length && tasks[0][0] < step[0]) { const [at, role, task] = tasks.shift(); now = at; await memory.brief({ role, task }); }
    await write(step);
  }
  for (const [at, role, task] of tasks) { now = at; await memory.brief({ role, task }); }
  const clash = [];
  for (const step of CLASH) clash.push(await write(step));
  return { memory, clash, setDate: (d) => { now = d; } };
}

export async function measure(memory) {
  const everything = docs();
  const oneLiners = STEPS.map((s) => `${s[0]} ${s[3]}: ${s[4]}`).join('\n');
  const rows = [];
  for (const { q, must, old } of QUESTIONS) {
    const b = await memory.brief({ role: 'eval', task: q });
    // The same question put straight to the store's own search, which is what an agent does without this tool.
    const plain = (await memory.store.search(q, 5)).join('\n');
    rows.push({ q, tokens: b.tokens, found: b.text.includes(must), outdated: old ? b.text.includes(old) : false, plain: { tokens: tokens(plain), found: plain.includes(must), outdated: old ? plain.includes(old) : false } });
  }
  const sum = rows.reduce((s, r) => s + r.tokens, 0);
  return {
    rows,
    questions: rows.length,
    found: rows.filter((r) => r.found).length,
    outdated: rows.filter((r) => r.outdated).length,
    changed: QUESTIONS.filter((x) => x.old).length,
    brief: Math.round(sum / rows.length),
    search: { tokens: Math.round(rows.reduce((s, r) => s + r.plain.tokens, 0) / rows.length), found: rows.filter((r) => r.plain.found).length, outdated: rows.filter((r) => r.plain.outdated).length },
    documents: tokens(everything),
    list: tokens(oneLiners),
  };
}
