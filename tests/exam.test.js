'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const X = require('../js/core/exam.js');
const PG = require('../js/modules/exam-page.js');
const C = require('../js/modules/classroom.js');
const PR = require('../js/core/practice.js');
const E = require('../js/core/engine.js');

const combos = [];
for (const lang of ['es', 'en']) for (const level of ['easy', 'medium', 'hard']) for (const blocks of [['evm'], ['es'], ['edm'], ['evm', 'es'], ['evm', 'es', 'edm']]) for (const test of [0, 5]) combos.push({ lang, level, blocks, test });

test('examen: respuestas del motor, una opción correcta, 10 puntos y sin huecos en el texto', () => {
  combos.forEach((c, i) => {
    const ex = X.build({ ...c, seed: 1 + i * 811, report: i % 2 === 0, models: 3 });
    const total = ex.perItem * ex.models[0].items.length + ex.perTest * ex.models[0].test.length + ex.pts.report;
    assert.ok(Math.abs(total - 10) < 1e-9, `${total}`);
    assert.deepEqual(ex.models.map((m) => m.id), ['A', 'B', 'C']);
    for (const md of ex.models) {
      const sol = PR.solution({ project: md.project, AT: md.AT });
      for (const it of md.items) { assert.ok(Number.isFinite(it.value)); assert.equal(it.value, sol[it.key]); }
      for (const q of md.test) assert.equal(q.options.filter((o) => o.correct).length, 1);
      const html = PG.paperHtml(ex, md, i % 2) + PG.solutionHtml(ex, md);
      assert.doesNotMatch(html, /undefined|NaN|null|\{[a-z]\w*\}/);
      assert.equal(E.metricsAt(md.project, md.AT).EV, md.m.EV);
    }
  });
});

test('examen: la misma semilla da el mismo examen y el enunciado no lleva respuestas', () => {
  const o = { lang: 'es', seed: 4321, level: 'medium', blocks: ['evm', 'es'], test: 4, report: true, models: 2 };
  assert.deepEqual(X.build(o), X.build(o));
  const ex = X.build(o); const html = PG.paperHtml(ex, ex.models[0], 0);
  assert.doesNotMatch(html, /ex-ok|#v=practice|class="ex-values"/);
  assert.notDeepEqual(ex.models[0].items, ex.models[1].items);
  assert.deepEqual(ex.models[0].test.map((q) => q.kind), ex.models[1].test.map((q) => q.kind));
});

test('examen: las preguntas de interpretación son de los bloques elegidos', () => {
  const kinds = (blocks) => new Set(X.build({ lang: 'es', seed: 9, blocks, test: 5, models: 1 }).models[0].test.map((q) => q.kind));
  assert.deepEqual([...kinds(['es'])].sort(), ['dec-time', 'spi-end']);
  assert.equal(kinds(['edm']).size, 0);
});

test('textos del examen y del profesorado: la misma estructura en los dos idiomas', () => {
  const shape = (v) => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])])) : typeof v);
  for (const T of [PG.TEXT, C.TEXT]) assert.deepEqual(shape(T.en), shape(T.es));
  const links = (T) => [...T.things.map((x) => x[3]), ...T.classes.flatMap((c) => c[2].map((x) => x[3])), ...T.errors.map((x) => x[2])];
  assert.deepEqual(links(C.TEXT.en), links(C.TEXT.es));
});
