'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../js/core/primary.js');
const E = require('../js/core/engine.js');
const { TEXT } = require('../js/modules/data-text.js');

const truth = (c) => Object.fromEntries(D.cells(c).map((q) => [q.key, q.truth]));

test('datos primarios: cada caso es válido y sus casillas se cierran entre sí', () => {
  for (const c of D.CASES) {
    assert.deepEqual(E.validateProject(D.toProject(c)), [], c.id);
    const v = truth(c); const sum = (pre) => Object.entries(v).filter(([k]) => k.startsWith(pre)).reduce((s, [, x]) => s + x, 0);
    for (const [k, pre] of [['PV', 'pv_'], ['EV', 'ev_'], ['AC', 'c_']]) assert.ok(Math.abs(v[k] - sum(pre)) < 1e-6, `${c.id} ${k}`);
    for (const x of c.entries) { assert.ok(c.activities.some((a) => a.id === x.act)); assert.ok(x.count <= x.amount); }
    for (const a of c.activities) if (a.work.kind === 'milestones') assert.equal(a.work.list.reduce((s, m) => s + m.weight, 0), 100);
    assert.ok(TEXT.es.lesson[c.id] && TEXT.en.lesson[c.id]);
    const late = v.SV < 0; const near = Math.abs(v.CV / v.EV) < 0.03;
    assert.equal(c.verdict, late ? (near ? 'lateNear' : 'lateOver') : 'aheadOver');
  }
});

test('datos primarios: valores calculados a mano del cercado', () => {
  const c = D.byId('fence'); const v = truth(c);
  assert.deepEqual([v.PV, v.EV, v.AC, D.paid(c)], [6600, 3900, 4550, 6650]);
  assert.ok(Math.abs(v.ES - 2.325) < 1e-9); assert.ok(Math.abs(v.EAC - 14000) < 1e-6);
});

test('datos primarios: el corrector acepta la solución y reconoce los errores típicos', () => {
  for (const c of D.CASES) {
    assert.ok(Object.values(D.check(c, truth(c))).every((r) => r.status === 'ok'), c.id);
    assert.ok(Object.values(D.check(c, {})).every((r) => r.status === 'empty'));
    for (const q of D.cells(c)) for (const [id] of q.wrong) { assert.ok(TEXT.es.mk[id] && TEXT.en.mk[id], id); }
  }
  const f = D.byId('fence');
  assert.equal(D.check(f, { AC: 6650 }, 3).AC.mistake, 'cash');
  assert.equal(D.check(f, { c_4: 0 }, 3).c_4.mistake, 'noInvoice');
  assert.equal(D.check(f, { c_1: 1600 }, 3).c_1.mistake, 'wholeEntry');
  assert.equal(D.check(f, { CV: 650 }, 4).CV.mistake, 'sign');
});
