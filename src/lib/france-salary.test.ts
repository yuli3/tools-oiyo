import test from "node:test";
import assert from "node:assert/strict";
import * as F from "./france-salary.ts";

test("Salaire France : mêmes cotisations que l'ancien écran, quotient familial", () => {
  const r = F.frSalary({ gross: 40_000, parts: 1, year: 2026 });
  assert.equal(r.retraiteBase, Math.round(40_000 * 0.069 + 40_000 * 0.004));
  assert.equal(r.retraiteCompl2, 0);
  assert.equal(r.annualNet, r.netBeforeIR - r.ir);
  assert.ok(F.frSalary({ gross: 40_000, parts: 2, year: 2026 }).ir < r.ir);
  assert.ok(F.frSalary({ gross: 80_000, parts: 1, year: 2026 }).retraiteCompl2 > 0);
});

test("PASS 2027 = 48 900 € (arrêté du 18 novembre 2026): la retraite de base plafonnée suit l'année", () => {
  assert.equal(F.passFor(2026), 48_060); assert.equal(F.passFor(2027), 48_900);
  const a = F.frSalary({ gross: 60_000, parts: 1, year: 2026 }), b = F.frSalary({ gross: 60_000, parts: 1, year: 2027 });
  assert.equal(a.retraiteBase, Math.round(48_060 * 0.069 + 60_000 * 0.004));
  assert.equal(b.retraiteBase, Math.round(48_900 * 0.069 + 60_000 * 0.004));
  assert.ok(b.retraiteCompl2 < a.retraiteCompl2);
});
