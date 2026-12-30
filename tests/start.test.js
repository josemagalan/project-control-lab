'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../js/core/start.js');
const E = require('../js/core/engine.js');
const A = require('../js/core/advanced.js');

test('las tres obras comparten plan y gasto, y difieren en el trabajo hecho', () => {
  const s = [1, 2, 3].map(S.site);
  assert.deepEqual(s.map((x) => x.planned), [16500, 16500, 16500]);
  assert.deepEqual(s.map((x) => x.spent), [15000, 15000, 15000]);
  assert.deepEqual(s.map((x) => x.done), [16500, 15000, 12000]);
});

test('la respuesta de cada obra coincide con su diagnóstico', () => {
  const expected = { saving: ['under', 'on'], late: ['on', 'behind'], lateOver: ['over', 'behind'] };
  for (const n of [1, 2, 3]) {
    const s = S.site(n);
    const d = S.diagnose(s.planned, s.done, s.spent);
    assert.deepEqual([d.cost, d.time], expected[s.answer]);
  }
});

test('el plan es el del escenario del camino crítico y da los mismos valores que el motor', () => {
  const sc = A.criticalScenario(0, 0).project;
  for (const a of S.PLAN) {
    const b = sc.activities.find((x) => x.id === a.id);
    assert.deepEqual([a.start, a.duration, a.budget], [b.start, b.duration, b.budget]);
  }
  for (const n of [1, 2, 3]) {
    const s = S.site(n);
    const project = { activities: s.rows.map((r) => ({ ...r, pc: [0, 0, 0, r.pc], ac: [0, 0, 0, r.spent] })) };
    const m = E.metricsAt(project, S.WEEK);
    assert.deepEqual([m.PV, m.EV, m.AC], [s.planned, s.done, s.spent]);
    const d = S.decompose(s.planned, s.done, s.spent);
    assert.equal(d.cost + m.CV, 0);
    assert.equal(d.work, m.SV);
  }
});

test('gasto − plan = coste + trabajo, en las obras y en la práctica', () => {
  for (let n = 1; n <= 500; n++) {
    const c = S.practiceCase(n);
    const d = S.decompose(c.planned, c.done, c.spent);
    assert.equal(d.diff, d.cost + d.work);
    assert.ok(c.done > 0 && c.spent > 0);
    assert.deepEqual(S.practiceCase(n), c);
  }
});

test('la práctica cubre los nueve diagnósticos', () => {
  const seen = new Set();
  for (let n = 1; n <= 500; n++) { const c = S.practiceCase(n); seen.add(`${c.cost}/${c.time}`); }
  assert.equal(seen.size, 9);
});

test('los controles se ajustan al rango y al paso', () => {
  assert.equal(S.clampStep('12340', 0), 12500);
  assert.equal(S.clampStep('-5', 0), 0);
  assert.equal(S.clampStep('999999', 0), S.BUDGET);
  assert.equal(S.clampStep('x', 15000), 15000);
  assert.equal(S.clampStep(null, 15000), 15000);
});

test('El informe de calendario es el mismo en las obras 2 y 3, aunque el trabajo hecho sea distinto', () => {
  assert.equal(S.PLANNED_END, 9);
  assert.deepEqual([1, 2, 3].map((n) => S.delivery(n)), [9, 10, 10]);
  assert.equal(S.site(2).spent, S.site(3).spent);
  assert.notEqual(S.site(2).done, S.site(3).done);
});
