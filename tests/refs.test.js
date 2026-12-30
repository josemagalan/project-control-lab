'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../js/refs.js');
const H = require('../js/home.js');

test('cada módulo del menú tiene sus referencias, sin repetir y por orden alfabético', () => {
  assert.deepEqual(Object.keys(R.MODULES).sort(), H.ITEMS.map((m) => m.v).sort());
  const used = new Set();
  for (const [v, m] of Object.entries(R.MODULES)) {
    assert.ok(m.refs.length && H.ITEMS.some((x) => x.ch === m.ch), v);
    m.refs.forEach((k) => { assert.ok(R.WORKS[k], `${v}: ${k}`); used.add(k); });
    assert.equal(new Set(m.refs).size, m.refs.length, v);
  }
  assert.deepEqual([...used].sort(), Object.keys(R.WORKS).sort());
});

test('toda obra citada con año en un módulo está en las referencias que se ven en él', () => {
  const cites = (s) => [...s.matchAll(/([A-ZÁÉÍÓÚ][\p{L}-]+)(?:(?:,| y| and| et al\.,?| e)? ?[A-ZÁÉÍÓÚ]?[\p{L}-]*){0,3}?,? \(?((?:19|20)\d{2})\)?/gu)].map((x) => [x[1], x[2]]);
  global.window = global;
  require('../js/modules/lab-text.js'); require('../js/modules/advanced-text.js'); require('../js/modules/risk-text.js'); require('../js/modules/edm-text.js');
  const texts = (o) => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(texts) : []);
  const pick = (name, file) => global[name] || require(file)[name] || require(file);
  const lab = pick('PCLabText', '../js/modules/lab-text.js').TEXT; const adv = pick('PCAdvancedText', '../js/modules/advanced-text.js');
  let n = 0;
  for (const l of ['es', 'en']) {
    const by = {
      forecast: lab[l].forecast, risk: pick('PCRiskText', '../js/modules/risk-text.js').TEXT[l], edm: pick('PCEdmText', '../js/modules/edm-text.js').TEXT[l],
      path: [lab[l].path, adv.TEXT[l].s3a, adv.TEXT[l].s4list],
    };
    for (const [v, o] of Object.entries(by)) {
      const shown = R.MODULES[v].refs.map((k) => R.WORKS[k].text).concat(v === 'path' ? adv.REFS.map((r) => r.text) : []);
      for (const [who, year] of texts(o).flatMap(cites)) { n += 1; assert.ok(shown.some((s) => s.includes(who) && s.includes(`(${year})`)), `${v} ${l}: ${who} ${year}`); }
    }
  }
  assert.ok(n >= 20, String(n));
});
