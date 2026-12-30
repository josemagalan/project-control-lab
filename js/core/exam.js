/*
 * Examen imprimible: un problema con el generador del modo Práctica, preguntas de interpretación del
 * banco de Moodle y un informe breve, con solución y rúbrica. Todo sale de la semilla: los modelos A, B…
 * tienen la misma estructura y la misma dificultad, con datos distintos.
 */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined' && module.exports;
  const E = isNode ? require('./engine.js') : root.PCEngine;
  const PR = isNode ? require('./practice.js') : root.PCPractice;
  const M = isNode ? require('../moodle.js') : root.PCMoodle;

  const BLOCKS = PR.BLOCKS;
  const MAX_MODELS = 4;
  const MAX_TEST = 5;
  // Preguntas de interpretación que corresponden a cada bloque.
  const TEST_KINDS = { evm: ['status', 'tcpi', 'dec-cost'], es: ['spi-end', 'dec-time'], edm: [] };

  const testKinds = (blocks) => blocks.flatMap((b) => TEST_KINDS[b]);

  /** Reparto de los 10 puntos según las partes que lleva el examen. */
  function marks(test, report) {
    if (test && report) return { calc: 5, test: 3, report: 2 };
    if (test) return { calc: 7, test: 3, report: 0 };
    return report ? { calc: 8, test: 0, report: 2 } : { calc: 10, test: 0, report: 0 };
  }

  function shuffle(list, r) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /** opts: { lang, seed, level, blocks, test (número de preguntas), report, models } */
  function build(opts) {
    const lang = opts.lang === 'en' ? 'en' : 'es';
    const L = M.texts[lang];
    const level = M.LEVELS.includes(opts.level) ? opts.level : 'medium';
    const blocks = BLOCKS.filter((b) => (opts.blocks || []).includes(b));
    if (!blocks.length) blocks.push('evm');
    const seed = PR.normalizeSeed(opts.seed) || 1;
    const kinds = testKinds(blocks);
    const nTest = kinds.length ? Math.max(0, Math.min(MAX_TEST, Math.round(opts.test) || 0)) : 0;
    const report = Boolean(opts.report);
    const pts = marks(nTest > 0, report);
    // Las preguntas de tipo test dan ya las cantidades: en difícil repetirían un enunciado completo cada una.
    const testLevel = level === 'hard' ? 'medium' : level;
    const models = [];
    for (let k = 0; k < Math.max(1, Math.min(MAX_MODELS, Math.round(opts.models) || 1)); k++) {
      const s = ((seed - 1 + k * 12347) % PR.SEED_MAX) + 1;
      const ex = PR.generate(s, level);
      const m = E.metricsAt(ex.project, ex.AT);
      const ctx = { p: ex.project, AT: ex.AT, m };
      const items = PR.ITEMS.filter((it) => blocks.includes(it.block)).map((it) => ({ key: it.key, block: it.block, kind: it.kind, value: it.truth(m, ctx), label: M.label(lang, it.key) }));
      const r = M.mulberry32(s * 17 + 5);
      // El orden de los tipos es el mismo en todos los modelos; cambian los datos y el orden de las opciones.
      const test = Array.from({ length: nTest }, (_, i) => {
        const kind = kinds[i % kinds.length];
        const q = M.generate({ lang, kinds: [kind], levels: [testLevel], count: 1, seed: s + i * 101 }).questions[0];
        return { kind, text: q.text, options: shuffle(q.options, r), general: q.general };
      });
      models.push({
        id: String.fromCharCode(65 + k), seed: s, level, project: ex.project, AT: ex.AT, m, items, test,
        statement: M.statement(ex.project, ex.AT, L) + M.dataTable(ex.project, ex.AT, L, lang) + M.ganttHtml(ex.project, ex.AT, L),
        steps: blocks.map((b) => ({ block: b, list: M.blockSteps(ex.project, ex.AT, b, lang) })),
        practice: M.practiceLink(s, level, blocks.join('.'), lang),
      });
    }
    return { lang, seed, level, blocks, pts, perItem: pts.calc / models[0].items.length, perTest: nTest ? pts.test / nTest : 0, report, models };
  }

  const api = { build, marks, testKinds, BLOCKS, MAX_MODELS, MAX_TEST };
  if (isNode) module.exports = api;
  else root.PCExam = api;
})(this);
