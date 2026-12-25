import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ukVaccinationSchedule } from './world-vaccines-2026.ts';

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
