// A stand-in for Meko so that tests and the sample run without an account.
// It keeps the same calls as MekoStore. Its search is plain word matching, which is weaker than Meko's.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const STOP = new Set('a an and are as at be by do does for from how i in is it its me my of on or our the this that to we what when which who why will with you your can should'.split(' '));
const words = (s) => String(s).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w)).map((w) => (w.length > 4 ? w.replace(/(ing|ies|es|ed|s)$/, '') : w));

export class LocalStore {
  constructor({ file } = {}) {
    this.name = 'local stand-in';
    this.file = file;
    const saved = file && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { lines: [], log: [], promoted: [] };
    Object.assign(this, saved);
  }
  #save() { if (this.file) writeFileSync(this.file, JSON.stringify({ lines: this.lines, log: this.log, promoted: this.promoted })); }

  async add(line) { this.lines.push(line); this.#save(); }
  async all() { return this.lines.map((line) => ({ line, memoryId: line })); }
  async promote(id) { this.promoted.push(id); this.#save(); }
  async logEvent(e) { this.log.push(e); this.#save(); }
  async events() { return this.log.map((e) => e.output); }

  async search(query, limit = 25) {
    const docs = this.lines.map((line) => words(line.replace(/\b(kind|topic|state|by|at|id|replaces)=/g, ' ')));
    const q = [...new Set(words(query))];
    const idf = (w) => Math.log(1 + docs.length / (1 + docs.filter((d) => d.includes(w)).length));
    const weight = new Map(q.map((w) => [w, idf(w)]));
    return this.lines
      .map((line, i) => ({ line, score: q.reduce((s, w) => s + (docs[i].includes(w) ? weight.get(w) : 0), 0) / Math.sqrt(docs[i].length + 8) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.line);
  }
}
