'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../js/i18n.js');
const N = require('../js/narration.js');
const F = require('../js/format.js');
const E = require('../js/core/engine.js');
const X = require('../js/core/examples.js');

test('i18n: las mismas claves en español e inglés, sin textos vacíos', () => {
  const es = Object.keys(I.dict.es).sort();
  const en = Object.keys(I.dict.en).sort();
  assert.deepEqual(en, es);
  for (const lang of I.languages) for (const k of es) assert.ok(I.dict[lang][k].length > 0, `${lang}.${k}`);
});

test('narración: las mismas claves en los dos idiomas', () => {
  assert.deepEqual(Object.keys(N.TEXT.en).sort(), Object.keys(N.TEXT.es).sort());
});

test('narración: todas las semanas de todos los ejemplos, sin NaN ni undefined, y con los números del motor', () => {
  for (const p of X.examples) {
    for (let AT = 1; AT <= E.reportedPeriods(p); AT++) {
      for (const lang of I.languages) {
        for (const pf of ['index', 'pf1']) {
          const r = N.build(p, AT, lang, F, pf);
          const all = Object.values(r.groups).flat();
          for (const s of all) {
            assert.ok(!/NaN|undefined|Infinity/.test(s.text + s.formula), `${p.id} AT ${AT} ${lang}: ${s.formula}`);
          }
          const m = E.metricsAt(p, AT);
          const esText = r.groups.es.map((s) => s.formula).join(' ');
          assert.ok(esText.includes(F.num(lang, m.ES, 2)), `${p.id} AT ${AT}: ES`);
          const edmText = r.groups.edm.map((s) => s.formula).join(' ');
          assert.ok(edmText.includes(`DPI = ED(t)/AT = ${F.num(lang, m.EDt, 2)}/${AT} = ${F.num(lang, m.DPI, 3)}`), `${p.id} AT ${AT}: DPI`);
          const evmText = r.groups.evm.map((s) => s.formula).join(' ');
          assert.ok(evmText.includes(`= ${F.money(lang, m.EV)}`), `${p.id} AT ${AT}: EV`);
        }
      }
    }
  }
});

test('formato: coma decimal en español y punto en inglés', () => {
  assert.equal(F.num('es', 0.7361, 2), '0,74');
  assert.equal(F.num('en', 0.7361, 2), '0.74');
  assert.equal(F.num('es', -0.0001, 2), '0,00');
  assert.equal(F.money('es', 4000), '4.000\u00a0€'); // espacio duro antes de €
  assert.equal(F.money('en', 30000), '€30,000');
  assert.equal(F.num('es', null), '—');
});

test('textos de los módulos: mismas claves en español e inglés', () => {
  for (const file of ['../js/modules/start-text.js', '../js/modules/evm-text.js', '../js/modules/es-text.js', '../js/modules/edm-text.js', '../js/modules/practice-text.js']) {
    const { TEXT } = require(file);
    assert.deepEqual(Object.keys(TEXT.en).sort(), Object.keys(TEXT.es).sort(), file);
    for (const lang of ['es', 'en']) for (const [k, v] of Object.entries(TEXT[lang])) assert.ok(v.length > 0, `${file} ${lang}.${k}`);
  }
});

test('siglas: equivalencias castellanas solo en español', () => {
  assert.equal(I.acr('es', 'PV'), 'PV (CPTP)');
  assert.equal(I.acr('es', 'EAC'), 'EAC (CFP)');
  assert.equal(I.acr('en', 'PV'), 'PV');
  assert.equal(I.acr('es', 'TCPI'), 'TCPI');
});

for (const file of ['lab-text', 'data-text', 'risk-text']) test(`${file}: misma estructura en los dos idiomas y ningún texto vacío`, () => {
  const { TEXT } = require(`../js/modules/${file}.js`);
  const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? flat(v, `${p}${k}.`) : [[p + k, v]]));
  const es = flat(TEXT.es); const en = flat(TEXT.en);
  assert.deepEqual(en.map((x) => x[0]), es.map((x) => x[0]));
  const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  es.forEach(([k, v], i) => { assert.ok(v && en[i][1], k); assert.equal(holes(en[i][1]), holes(v), k); });
  if (TEXT.es.forecast) for (const e of X.examples) assert.ok(TEXT.es.forecast.lessons[e.id], e.id);
});

test('menú y portada: todos los módulos una vez, con textos, dibujo y capítulo en los dos idiomas', () => {
  const H = require('../js/home.js');
  const vs = H.ITEMS.map((m) => m.v);
  assert.equal(new Set(vs).size, 13);
  const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? flat(v, `${p}${k}.`) : [[p + k, v]]));
  assert.deepEqual(flat(H.TEXT.en).map((x) => x[0]), flat(H.TEXT.es).map((x) => x[0]));
  for (const lang of I.languages) {
    for (const [k, v] of flat(H.TEXT[lang])) assert.ok(v, `${lang}.${k}`);
    for (const m of H.ITEMS) { assert.ok(H.TEXT[lang].q[m.v] && H.ART[m.v], m.v); for (const k of [m.nav, m.title, m.sub]) assert.ok(I.dict[lang][k], k); assert.ok(m.page.startsWith(String(m.ch).padStart(2, '0')), m.v); }
  }
});

test('narración sin desenlace: no dice la duración real ni si el proyecto terminó', () => {
  for (const p of X.examples) for (const lang of I.languages) for (let AT = 1; AT <= E.reportedPeriods(p); AT++) {
    const full = N.build(p, AT, lang, F, 'index').groups.fc;
    const blind = N.build(p, AT, lang, F, 'index', { hideOutcome: true }).groups.fc;
    assert.equal(blind.length, full.length - 1);
    assert.deepEqual(blind, full.slice(0, -1));
  }
});

test('unidades: Electrona se cuenta en días, nunca en semanas', () => {
  const p = X.byId('electrona');
  for (let AT = 1; AT <= E.reportedPeriods(p); AT++) for (const pf of ['index', 'pf1']) {
    const txt = (lang) => Object.values(N.build(p, AT, lang, F, pf).groups).flat().map((s) => s.text + s.formula).join(' ');
    assert.ok(!/semana/i.test(txt('es')) && /días/.test(txt('es')), `es ${AT}`);
    assert.ok(!/week/i.test(txt('en')) && /days/.test(txt('en')), `en ${AT}`);
  }
  // Las claves comunes a todos los proyectos no nombran una unidad concreta.
  for (const lang of I.languages) for (const [k, v] of Object.entries(I.dict[lang])) {
    if (!/^unit(One)?_/.test(k)) assert.ok(!/semana|week/i.test(v), `${lang}.${k}: ${v}`);
  }
});

test('avance en las operaciones: fracción cuando el porcentaje no es exacto', () => {
  assert.equal(F.share('es', 1 / 9), '1/9');
  assert.equal(F.share('es', 2 / 3), '2/3');
  assert.equal(F.share('es', 0.125), '12,5\u00a0%');
  assert.equal(F.share('en', 0.6), '60%');
  // Cada producto que se enseña da el valor ganado que se enseña.
  const val = (s) => (s.includes('/') ? s.split('/')[0] / s.split('/')[1] : parseFloat(s.replace(',', '.')) / 100);
  for (const p of X.examples) for (let AT = 1; AT <= E.reportedPeriods(p); AT++) for (const a of p.activities) {
    const pc = E.pcAt(a, AT);
    assert.ok(Math.abs(a.budget * val(F.share('es', pc)) - a.budget * pc) < 0.5, `${p.id} ${a.id} ${AT}`);
  }
});
