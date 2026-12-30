'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/core/engine.js');
const X = require('../js/core/examples.js');
const N = require('../js/core/network.js');
const M = require('../js/core/measure.js');
const P = require('../js/core/project.js');
const S = require('../js/core/start.js');

test('el plan de los ejemplos con precedencias coincide con las fechas tempranas y la ejecución las respeta', () => {
  for (const p of X.examples.filter((q) => q.activities.every((a) => a.pred))) {
    const s = N.schedule(p.activities);
    const def = X.definitions.find((d) => d.id === p.id);
    for (const a of p.activities) assert.equal(a.start, s.byId[a.id].es, `${p.id}.${a.id}`);
    for (const a of def.activities) for (const q of a.pred) {
      const b = def.activities.find((x) => x.id === q);
      assert.ok(a.actual.start >= b.actual.start + b.actual.duration, `${p.id}: ${q} → ${a.id}`);
    }
  }
});

test('Electrona: 17 días, camino crítico A-D-H-I-J-K y holguras del libro de redes', () => {
  const p = X.byId('electrona');
  const s = N.schedule(p.activities);
  assert.equal(s.PD, 17);
  assert.equal(E.bac(p), 56000);
  assert.equal(E.actualDuration(p), 19);
  assert.deepEqual(p.activities.map((a) => s.byId[a.id].tf), [0, 2, 3, 0, 3, 3, 3, 0, 0, 0, 0]);
});

test('nave: en la semana 4 es la obra 3 del módulo inicial', () => {
  const m = E.metricsAt(X.byId('nave'), 4);
  const s = S.site(3);
  assert.deepEqual([m.PV, m.EV, m.AC].map(Math.round), [s.planned, s.done, s.spent]);
  assert.equal(E.actualDuration(X.byId('nave')), 11);
});

test('tabla de precedencias: ciclos, actividades que no existen y lectura del texto', () => {
  const a = (id, pred) => ({ id, pred, duration: 1, budget: 1 });
  assert.equal(N.check([a('A', []), a('B', ['A'])]), null);
  assert.equal(N.check([a('A', ['B']), a('B', ['A'])]).key, 'cycle');
  assert.equal(N.check([a('A', ['Z'])]).key, 'missing');
  assert.equal(N.check([a('A', ['A'])]).key, 'self');
  assert.deepEqual(N.parsePred(' a, C;a '), ['A', 'C']);
});

test('curvas temprana y tardía: mismo total y la tardía nunca por encima', () => {
  for (const id of ['nave', 'electrona', 'late']) {
    const p = X.byId(id);
    const e = N.curve(N.toActivities(p.activities)); const l = N.curve(N.toActivities(p.activities, 'late'));
    assert.equal(e.length, l.length);
    assert.ok(Math.abs(e.at(-1) - l.at(-1)) < 1e-6);
    e.forEach((v, i) => assert.ok(v >= l[i] - 1e-6));
  }
});

test('estado de la red: al terminar coincide con la duración real y el margen nunca es negativo', () => {
  for (const id of ['nave', 'electrona', 'late']) {
    const p = P.fromExample(id);
    const RD = E.actualDuration(p);
    assert.equal(N.status(p, RD).end, RD);
    for (let t = 1; t <= RD; t++) for (const pace of ['plan', 'own']) {
      const s = N.status(p, t, pace);
      assert.ok(s.end >= t && s.rows.every((r) => r.margin >= -1e-9), `${id} ${t}`);
    }
  }
  const s = N.status(P.fromExample('nave'), 4);
  assert.equal(s.end, 10);
  assert.equal(s.rows.find((r) => r.id === 'C').finish, 6);
});

test('reglas de medición: el orden es el esperado y el porcentaje deja las métricas igual', () => {
  const p = P.fromExample('late');
  const ref = E.metricsAt(p, 5);
  assert.ok(Math.abs(M.metrics(p, 5, 'pct').EV - ref.EV) < 1e-6);
  const ev = Object.fromEntries(M.RULE_KEYS.map((k) => [k, Math.round(M.metrics(p, 5, k).EV)]));
  assert.deepEqual([ev.pct, ev.r0, ev.r50], [9450, 6000, 13500]);
  assert.ok(M.metrics(p, 5, 'pct', 0.2).CPI > ref.CPI);
  const l = M.withLOE(ref, 0.3);
  assert.ok(l.SPI > ref.SPI && l.SPI < 1);
  // Pasado el plazo previsto, el esfuerzo continuo sigue costando y ya no gana valor.
  const out = { AT: 12, PD: 10, BAC: 1000, PV: 1000, EV: 900, AC: 900 }; const lo = M.withLOE(out, 0.1);
  assert.equal(lo.EV, 1000); assert.ok(Math.abs(lo.AC - 1020) < 1e-9);
});

test('cambio de alcance: aprobarlo no toca el pasado; la línea base de goma pone los índices a 1', () => {
  for (const [id, pd, end] of [['nave', 10, 11], ['electrona', 19, 21]]) {
    const p = P.fromExample(id);
    const a = M.change(p, id, 'approved');
    assert.ok(Math.abs(a.PV - a.before.PV) < 1e-6 && Math.abs(a.CPI - a.before.CPI) < 1e-9, id);
    assert.equal(a.PD, pd); assert.equal(a.BAC, a.before.BAC + 3000);
    assert.equal(a.end, end, id);
    const s = M.change(p, id, 'silent');
    assert.equal(s.BAC, s.before.BAC); assert.equal(s.eac, a.eac);
    const r = M.change(p, id, 'rubber');
    assert.deepEqual([r.CPI, r.SPI, r.SPIt], [1, 1, 1]); assert.equal(r.end, a.end);
  }
});

test('cada factor de previsión acaba en la duración real cuando el proyecto termina (ES)', () => {
  for (const p of X.examples) {
    const m = E.metricsAt(p, E.actualDuration(p));
    assert.ok(Math.abs(m.durationEAC.es.pf1 - E.actualDuration(p)) < 1e-6);
  }
});
