// A record is one line of text, so any Meko client can read it without this project.
//   [OCM kind=decision topic=price.sourdough state=active by=claude at=2027-01-04 id=1f3a9c20 replaces=77aa01bc] The text.
import { createHash } from 'node:crypto';

export const KINDS = ['rule', 'decision', 'progress'];
const HEAD = /^\[OCM ([^\]]+)\]\s*([\s\S]*)$/;
const WORD = /^[a-z0-9][a-z0-9._-]*$/;

export function makeRecord({ kind, topic, text, by, at, state = 'active', replaces = [] }) {
  if (!KINDS.includes(kind)) throw new Error(`kind must be one of: ${KINDS.join(', ')}`);
  if (!WORD.test(topic ?? '')) throw new Error('topic must look like price.sourdough (lower case, no spaces)');
  if (!WORD.test(by ?? '')) throw new Error('by must be a short lower-case name, such as claude');
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) throw new Error('text is empty');
  const id = createHash('sha256').update([kind, topic, by, at, state, clean].join('|')).digest('hex').slice(0, 8);
  return { id, kind, topic, state, by, at, replaces, text: clean };
}

export function toLine(r) {
  const tail = r.replaces.length ? ` replaces=${r.replaces.join(',')}` : '';
  return `[OCM kind=${r.kind} topic=${r.topic} state=${r.state} by=${r.by} at=${r.at} id=${r.id}${tail}] ${r.text}`;
}

export function fromLine(line) {
  const m = HEAD.exec(String(line ?? '').trim());
  if (!m) return null;
  const f = Object.fromEntries(m[1].split(' ').map((p) => [p.slice(0, p.indexOf('=')), p.slice(p.indexOf('=') + 1)]));
  if (!f.id || !f.topic || !KINDS.includes(f.kind)) return null;
  return { id: f.id, kind: f.kind, topic: f.topic, state: f.state, by: f.by, at: f.at, replaces: f.replaces ? f.replaces.split(',') : [], text: m[2] };
}

// Sorts the records of any number of topics into what holds now, what waits for the owner, and what is history.
export function settle(records) {
  const replaced = new Set(records.flatMap((r) => r.replaces));
  const live = records.filter((r) => !replaced.has(r.id));
  return {
    current: live.filter((r) => r.state === 'active'),
    waiting: live.filter((r) => r.state === 'conflict'),
    history: records.filter((r) => replaced.has(r.id)),
  };
}

// An estimate (4 characters per token), used the same way on both sides of every comparison.
export const tokens = (s) => Math.ceil(String(s).length / 4);
