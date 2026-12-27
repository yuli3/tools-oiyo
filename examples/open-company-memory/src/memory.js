import { makeRecord, toLine, fromLine, settle, tokens } from './record.js';

const today = () => new Date().toISOString().slice(0, 10);
const MARK = /\nused: ([0-9a-f, ]*)$/;

export class CompanyMemory {
  constructor(store, { clock = today } = {}) { Object.assign(this, { store, clock }); }

  async records() {
    const seen = new Map();
    for (const { line } of await this.store.all()) { const r = fromLine(line); if (r) seen.set(r.id, r); }
    return [...seen.values()];
  }

  // Writes one record. A decision that disagrees with the current one is kept, but only as a question for the owner.
  async record({ kind, topic, text, by, replaces = [] }) {
    const onTopic = (await this.records()).filter((r) => r.topic === topic);
    const now = settle(onTopic);
    for (const id of replaces) if (!onTopic.some((r) => r.id === id)) throw new Error(`${id} is not a record of ${topic}`);
    const draft = makeRecord({ kind, topic, text, by, at: this.clock(), replaces });
    const same = now.current.find((r) => r.kind === kind && r.text.toLowerCase() === draft.text.toLowerCase());
    if (same) return { saved: false, record: same, note: 'This is already the current record.' };

    let state = 'active';
    let against = [];
    if (kind === 'progress') {
      // Progress has one current line per topic. The newest line takes over.
      draft.replaces = now.current.filter((r) => r.kind === 'progress').map((r) => r.id);
    } else {
      against = now.current.filter((r) => r.kind !== 'progress' && !replaces.includes(r.id));
      // An agent can replace its own decision. Replacing someone else's, or any rule, is the owner's call.
      const notTheirs = now.current.filter((r) => replaces.includes(r.id) && (r.by !== by || r.kind === 'rule'));
      against.push(...notTheirs);
      if (against.length) state = 'conflict';
    }
    const r = makeRecord({ ...draft, state, replaces: state === 'conflict' ? [] : draft.replaces });
    await this.store.add(toLine(r), { kind, topic, state, by });
    const impact = r.replaces.length && kind !== 'progress' ? await this.impact(r.replaces) : [];
    await this.#log('record', by, `Record ${kind} for ${topic}`, toLine(r), [r.id]);
    return {
      saved: true, record: r, against, impact,
      note: state === 'conflict' ? `This disagrees with ${against.map((a) => a.id).join(', ')}. The current record still holds until the owner settles it.` : 'Saved.',
    };
  }

  // The owner picks one of the waiting records, or writes a new text. Everything else on the topic becomes history.
  async settleTopic({ topic, pick, text, by = 'owner' }) {
    const onTopic = (await this.records()).filter((r) => r.topic === topic && r.kind !== 'progress');
    const { current, waiting } = settle(onTopic);
    if (!waiting.length) throw new Error(`nothing is waiting on ${topic}`);
    const chosen = [...current, ...waiting].find((r) => r.id === pick);
    if (!chosen && !text) throw new Error('pick one of the records, or give a text');
    const old = [...current, ...waiting];
    const r = makeRecord({ kind: (chosen ?? old[0]).kind, topic, text: text ?? chosen.text, by, at: this.clock(), replaces: old.map((o) => o.id) });
    await this.store.add(toLine(r), { kind: r.kind, topic, state: r.state, by });
    await this.store.promote(r.id);
    const changed = current.filter((c) => c.text !== r.text).map((c) => c.id);
    const impact = changed.length ? await this.impact(changed) : [];
    await this.#log('settle', by, `Settle ${topic}`, toLine(r), [r.id]);
    return { record: r, impact };
  }

  // What one agent needs for one task: what holds now, what is still open, and nothing that was replaced.
  async brief({ role, task, budget = 500 }) {
    const hits = (await this.store.search(task, 12)).map(fromLine).filter(Boolean);
    const topics = [...new Set(hits.map((r) => r.topic))];
    // A search can return an old record without the one that replaced it, so every topic is read again in full.
    // A settled record is no longer in the search at all, but the proposals it settled still are, so its topic is found.
    const everything = await this.records();
    const lines = [];
    const used = [];
    let size = 0;
    const put = (line, id) => {
      const cost = tokens(line) + 1;
      if (size + cost > budget) return false;
      size += cost; lines.push(line); if (id) used.push(id); return true;
    };
    const { current, waiting } = settle(everything);
    const always = current.filter((r) => r.kind === 'rule' && r.topic.startsWith('all.'));
    for (const r of always) put(`- Rule: ${r.text} [${r.id}]`, r.id);
    let left = 0;
    for (const topic of topics) {
      for (const r of current.filter((c) => c.topic === topic && !used.includes(c.id))) {
        const label = { rule: 'Rule', decision: 'Decided', progress: `Progress (${r.by}, ${r.at})` }[r.kind];
        if (!put(`- ${label}: ${r.text} [${r.id}]`, r.id)) left++;
      }
      for (const r of waiting.filter((c) => c.topic === topic)) {
        if (!put(`- Not settled, do not act on it: ${r.by} proposes "${r.text}" [${r.id}]`)) left++;
      }
    }
    if (left) lines.push(`(${left} more did not fit in ${budget} tokens. Ask a narrower question.)`);
    const text = lines.length ? lines.join('\n') : 'Nothing is recorded about this. Ask the owner, or record what you decide.';
    await this.#log('brief', role, task, text, used);
    return { text, used, tokens: tokens(text) };
  }

  // Which earlier briefs handed out these records. Work done from them may need another look.
  async impact(ids) {
    const out = [];
    for (const raw of await this.store.events()) {
      const m = MARK.exec(raw);
      const head = /^\[(\w+)\] (\S+) \| (\S+) \| (.*)$/m.exec(raw);
      if (!m || !head || head[1] !== 'brief') continue;
      const used = m[1].split(', ').filter((id) => ids.includes(id));
      if (used.length) out.push({ role: head[2], at: head[3], task: head[4], used });
    }
    return out;
  }

  async #log(event, role, input, output, used) {
    const one = input.replace(/\s+/g, ' ').trim();
    await this.store.logEvent({
      input: one, plan: [`${event} by ${role}`], reasoning: `records: ${used.join(', ') || 'none'}`,
      output: `[${event}] ${role} | ${this.clock()} | ${one}\n${output}\nused: ${used.join(', ')}`,
      metadata: { event, role }, tokensIn: tokens(one), tokensOut: tokens(output),
    });
  }
}
