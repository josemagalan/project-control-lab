'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../js/core/stochastic.js');
const E = require('../js/core/engine.js');
const P = require('../js/core/project.js');

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test('sin variación, todas las ejecuciones son el plan', () => {
  for (const id of S.EXAMPLES) {
    const s = S.simulate(id, { lo: 0, hi: 0, lk: 0 }, 5); const p = P.fromExample(id);
    near(s.PD, E.plannedDuration(p), 1e-9);
    for (const r of s.runs) { near(r.T, s.PD, 1e-9); near(r.C, s.BAC, 1e-6); }
    // Llegar a la fracción x del trabajo cuesta el tiempo que dice la programación ganada.
    for (const x of [0.2, 0.5, 0.9]) near(S.reach(s, s.runs[0], x).t, E.timeProjection((t) => E.pv(p, t), x * s.BAC, s.PD).time, 1e-3);
  }
});

test('triangular: límites, moda y media', () => {
  assert.equal(S.triangular(0, 0.85, 1.4), 0.85); near(S.triangular(1, 0.85, 1.4), 1.4, 1e-9);
  let m = 0; for (let i = 0; i < 20000; i++) m += S.triangular((i + 0.5) / 20000, 0.85, 1.4) / 20000;
  near(m, (0.85 + 1 + 1.4) / 3, 1e-4);
});

test('misma semilla, mismo resultado; la suerte compartida ensancha la duración', () => {
  assert.deepEqual(S.simulate('nave', {}, 50).T, S.simulate('nave', {}, 50).T);
  const w = (rho) => { const s = S.simulate('nave', { rho }); return S.quantile(s.T, 0.9) - S.quantile(s.T, 0.1); };
  assert.ok(w(100) > 1.3 * w(0));
});

test('nave: cifras que cita el libro', () => {
  const s = S.simulate('nave');
  near(S.below(s.T, 9), 0.11, 0.02); near(S.quantile(s.T, 0.8), 10.3, 0.05); near(S.quantile(s.C, 0.8), 32100, 150);
  const d = Object.fromEntries(S.drivers(s).map((x) => [x.id, x]));
  assert.ok(d.B.time > 0.7 && Math.abs(d.C.time) < 0.05 && d.C.cost > 0.85);
});

test('un estado con tiempo y coste corrientes por separado puede ser anómalo', () => {
  const s = S.simulate('nave');
  const odd = S.compare(s, { x: 0.5, t: 3.5, c: 15650 }); const ok = S.compare(s, { x: 0.5, t: 3.95, c: 15650 });
  for (const q of [odd, ok]) { assert.ok(15650 > q.c.lo && 15650 < q.c.hi); }
  assert.ok(3.5 > odd.t.lo && odd.rarity < 0.05 && ok.rarity > 0.2);
  assert.equal(S.chances(s, odd.near, 10, 30000), null);
  const c = S.chances(s, ok.near, 10, 30000); assert.ok(c.both <= Math.min(c.time, c.cost));
});

test('SCoI y CCoI: el colchón crece hasta el total y se suma a la variación', () => {
  for (const id of S.EXAMPLES) {
    const p = P.fromExample(id); const s = S.simulate(id, {}, 800); const r = S.controlIndices(s, p, E.reportedPeriods(p));
    near(r.rows[r.rows.length - 1].ASBf, r.SPBf, 1e-9); near(r.rows[r.rows.length - 1].ACBf, r.CPBf, 1e-6);
    r.rows.forEach((x, i) => { near(x.SCoI, x.ASBf + x.SVt, 1e-9); if (i) assert.ok(x.ASBf >= r.rows[i - 1].ASBf - 0.02); });
  }
});
