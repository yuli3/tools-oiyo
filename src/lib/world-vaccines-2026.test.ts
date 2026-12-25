import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ukVaccinationSchedule, auVaccinationSchedule, sgVaccinationSchedule, frVaccinationSchedule } from './world-vaccines-2026.ts';

test('UK routine schedule dates from birth', () => {
  const a = ukVaccinationSchedule({ birthDate: '2026-01-31', today: '2026-12-25' });
  assert.equal(a.rows.length, 8);
  assert.equal(a.rows[0].dueFrom, '2026-03-28');
  assert.equal(a.rows[3].dueFrom, '2027-01-31');
  assert.equal(a.rows[4].dueFrom, '2027-07-31');
  assert.equal(a.rows[5].dueFrom, '2029-05-31');
  assert.equal(a.next?.id, '1y');
  const b = ukVaccinationSchedule({ birthDate: '2024-03-31', today: '2026-12-25' });
  assert.equal(b.rows.some((r) => r.id === '18m'), false);
  assert.equal(b.rows.find((r) => r.id === '3y4m')?.dueFrom, '2027-07-31');
});

test('Australia NIP schedule dates from birth', () => {
  const a = auVaccinationSchedule({ birthDate: '2026-01-31', today: '2026-12-25' });
  assert.equal(a.rows.length, 9);
  assert.equal(a.rows[0].dueFrom, '2026-01-31');
  assert.equal(a.rows[1].dueFrom, '2026-03-14');
  assert.equal(a.rows[2].dueFrom, '2026-05-31');
  assert.equal(a.rows[4].dueFrom, '2027-01-31');
  assert.equal(a.rows[6].dueFrom, '2030-01-31');
  assert.equal(a.next?.id, '12m');
  assert.deepEqual(a.rows[5].vaccines, ['Hib', 'MMRV', 'DTPa']);
});

test('Singapore NCIS dates from birth', () => {
  const s = sgVaccinationSchedule({ birthDate: '2026-02-28', today: '2026-12-25' });
  assert.equal(s.rows.length, 10);
  assert.equal(s.rows[1].dueFrom, '2026-04-28');
  assert.equal(s.rows[5].dueFrom, '2027-05-28');
  assert.equal(s.rows[7].dueFrom, '2036-02-28');
  assert.equal(s.next?.id, '12m');
  assert.equal(s.rows[4].vaccines.includes('Pneumococcal (PCV13) booster'), true);
});

test('France calendrier vaccinal dates', () => {
  const f = frVaccinationSchedule({ birthDate: '2026-03-31', today: '2026-12-25' });
  assert.equal(f.rows.length, 9);
  assert.equal(f.rows[1].dueFrom, '2026-06-30');
  assert.equal(f.rows[5].dueFrom, '2027-02-28');
  assert.equal(f.rows[8].dueFrom, '2032-03-31');
  assert.equal(f.next?.id, '11m');
});
