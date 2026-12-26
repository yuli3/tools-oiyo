// The page: a form on the left, the payslip check on the right. The form, its buttons and
// the assistant all call the methods of App.page, so there is one set of rules.
import { RULES, FIELDS, checkField, checkCase, claimNote } from "./pay.js";
import { trustedHtml } from "../runtime/trusted-types.js";

const EXAMPLE = { hourlyWage: 10320, daysPerWeek: 6, hoursPerDay: 9, fiveOrMoreWorkers: true, paidPerMonth: 2100000, startDate: "2025-03-03", lastDate: "2026-12-24" };
const won = (n) => `₩${n.toLocaleString("en-US")}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

class Page {
  constructor() { this.input = { ...EXAMPLE }; this.isExample = true; this.version = 1; this.note = null; }
  getCase() {
    return { version: this.version, isExample: this.isExample, workDetails: { ...this.input }, result: checkCase(this.input), noteShown: Boolean(this.note) };
  }
  getRules() { return { today: today(), ...RULES }; }
  /** Change some details. Every value is checked before any is changed. */
  setDetails(changes) {
    for (const [k, v] of Object.entries(changes)) { const bad = checkField(k, v); if (bad) return bad; }
    const next = { ...this.input, ...changes };
    const r = checkCase(next);
    if (!r.ok) return r;
    this.input = next; this.isExample = false; this.version += 1; this.note = null;
    this.render(true);
    return { ok: true, ...this.getCase() };
  }
  /** The assistant's way in: a first case needs every field, so sample values never mix in. */
  fillFromChat(changes) {
    const missing = this.isExample ? Object.keys(FIELDS).filter((k) => !(k in changes)) : [];
    if (missing.length) return { ok: false, missing, reason: `Still needed: ${missing.map((k) => FIELDS[k].label).join("; ")}.` };
    return this.setDetails(changes);
  }
  prepareNote() {
    if (this.isExample) return { ok: false, reason: "The form still shows the example job. Enter your own work details first." };
    const n = claimNote(this.input);
    if (n.ok) { this.note = n; this.renderNote(); }
    return n;
  }
  mount() {
    this.form = document.querySelector("#work-form");
    this.form.addEventListener("submit", (e) => { e.preventDefault(); this.fromForm(); });
    this.form.addEventListener("change", () => this.fromForm());
    document.querySelector("#make-note").addEventListener("click", () => { const r = this.prepareNote(); this.say(r.ok ? "" : r.reason); if (r.ok) document.querySelector("#note").focus(); });
    document.querySelector("#print-note").addEventListener("click", () => window.print());
    document.querySelector("#sources").innerHTML = trustedHtml(Object.values(RULES.articles).map((a) => `<li><a href="${esc(encodeURI(a.url))}">${esc(a.title)}</a><span>${esc(a.text)}</span></li>`).join(""));
    document.querySelector("#help-list").innerHTML = trustedHtml(RULES.help.map((h) => `<li><a class="phone" href="tel:${h.phone.replace(/-/g, "")}">${h.phone}</a><span><b>${esc(h.name)}</b><br>${esc(h.note)}</span></li>`).join(""));
    this.render(true);
  }
  fromForm() {
    const f = this.form.elements, changes = {};
    for (const [k, d] of Object.entries(FIELDS)) changes[k] = d.type === "boolean" ? f[k].value === "yes" : d.type === "date" ? f[k].value : f[k].value === "" ? NaN : Number(f[k].value);
    const r = this.setDetails(changes);
    this.say(r.ok ? "" : r.reason, r.field);
  }
  say(text, field) {
    document.querySelector("#form-error").textContent = text;
    for (const k of Object.keys(FIELDS)) { const el = this.form.elements[k]; if (el.setAttribute) el.setAttribute("aria-invalid", String(k === field)); }
  }
  render(fill) {
    if (typeof document === "undefined" || !this.form) return;
    const r = checkCase(this.input), s = r.severance;
    if (fill) for (const [k, v] of Object.entries(this.input)) this.form.elements[k].value = typeof v === "boolean" ? (v ? "yes" : "no") : v;
    this.say("");
    document.querySelector("#example-tag").hidden = !this.isExample;
    const verdict = document.querySelector("#verdict");
    verdict.className = r.looksShort ? "short" : "fine";
    verdict.innerHTML = trustedHtml(r.looksShort ? `Your pay looks short by <strong>${won(r.gapPerMonth)}</strong> a month` : `Your pay covers the legal minimum for these hours`);
    const top = Math.max(r.monthlyDue, r.paidPerMonth, 1);
    document.querySelector("#slip").innerHTML = trustedHtml(`
      ${r.lines.map((l) => `<tr><th scope="row">${esc(l.label)} <span lang="ko">${l.ko}</span></th><td class="q">${+l.hoursPerWeek.toFixed(1)} h/week</td><td>${won(l.amount)}</td></tr>`).join("")}
      <tr class="sum"><th scope="row">Due each month</th><td class="q"></td><td>${won(r.monthlyDue)}</td></tr>
      <tr><th scope="row">What you are paid</th><td class="q"></td><td>${won(r.paidPerMonth)}</td></tr>`);
    document.querySelector("#bars").innerHTML = trustedHtml(`<div><span>Due</span><i class="due" style="width:${(r.monthlyDue / top) * 100}%"></i></div><div><span>Paid</span><i class="paid" style="width:${(r.paidPerMonth / top) * 100}%"></i></div>`);
    document.querySelector("#wage-line").textContent = r.belowMinimumWage ? `Your hourly wage is below the ${r.minimumWageYear} minimum of ${won(r.minimumWage)}. This check uses the legal minimum.` : `The ${r.minimumWageYear} minimum wage is ${won(r.minimumWage)} an hour.`;
    document.querySelector("#severance").innerHTML = trustedHtml(s.eligible ? `<strong>About ${won(s.amount)}</strong><span>if your last day is ${this.input.lastDate}. It must be paid by ${s.payBy}.</span>` : `<strong>Not yet</strong><span>${esc(s.reason)}</span>`);
    document.querySelector("#notes").innerHTML = trustedHtml([...r.notes, r.overWeeklyLimit ? "These hours are over 52 a week, which is over the usual legal limit. Ask 1350." : null].filter(Boolean).map((n) => `<li>${esc(n)}</li>`).join(""));
    this.renderNote();
  }
  renderNote() {
    if (typeof document === "undefined") return;
    const box = document.querySelector("#note");
    box.hidden = !this.note;
    if (!this.note) return;
    document.querySelector("#note-en").textContent = this.note.english;
    document.querySelector("#note-ko").textContent = this.note.korean;
    document.querySelector("#note-bring").innerHTML = trustedHtml(this.note.bring.map((b) => `<li>${esc(b)}</li>`).join(""));
  }
}
export class App { static page = new Page(); }
if (typeof document !== "undefined" && document.querySelector("#work-form")) App.page.mount();
