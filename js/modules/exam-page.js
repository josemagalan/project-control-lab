/*
 * Página «Examen imprimible»: opciones, vista previa e impresión de enunciados y soluciones por separado.
 * URL: s (semilla), lv (nivel), bl (bloques), q (preguntas de test), rp (informe), n (modelos), fx (formulario).
 */
(function (root) {
  'use strict';

  const TEXT = {
    es: {
      title: 'Examen imprimible',
      lead: 'Un problema de cálculo, preguntas de interpretación y un informe breve, con su solución y su rúbrica. Todos los modelos tienen la misma estructura y distintos datos.',
      level: 'Dificultad', levels: { easy: 'Fácil', medium: 'Media', hard: 'Difícil' },
      blocks: 'Qué se calcula', block: { evm: 'Valor ganado', es: 'Programación ganada', edm: 'Duración ganada' },
      test: 'Preguntas de interpretación', testNote: 'Las preguntas de interpretación tratan de los métodos marcados. No las hay de duración ganada.',
      report: 'Pedir un informe breve', formulas: 'Incluir las fórmulas en el enunciado',
      models: 'Modelos', seed: 'Número del examen', another: 'Otro examen',
      printS: 'Imprimir enunciados', printA: 'Imprimir soluciones',
      warn: 'La dirección de esta página reproduce el examen y también las soluciones. No la compartas con el alumnado.',
      preview: 'Vista previa', exam: 'Control de proyectos', model: 'Modelo {m}', sol: 'Solución y rúbrica · Modelo {m}',
      name: 'Nombre', group: 'Grupo', date: 'Fecha', points: '{p} puntos', point: '1 punto',
      problem: 'Problema', fill: 'Completa la tabla. Escribe también las operaciones.', c: 'C es el último periodo con PV(C) ≤ EV.',
      ind: 'Indicador', ops: 'Operaciones', res: 'Resultado', use: 'Usa {f}.',
      testT: 'Interpretación', testI: 'Una sola respuesta correcta por pregunta. Las respuestas erróneas no restan.',
      rep: 'Informe', repI: 'Escribe para el cliente, en cinco líneas como máximo: cómo va el proyecto, qué previsión darías y qué supone esa previsión.',
      rubric: 'Rúbrica', each: 'Cada casilla vale {p} puntos. Se acepta un margen del 1 %.',
      carried: 'Error arrastrado: si una casilla está mal solo porque usa un resultado anterior equivocado y la operación es correcta, puntúa entera.',
      eachTest: 'Cada pregunta vale {p}.', answer: 'Respuesta: {x}.', steps: 'Paso a paso', repair: 'Este mismo problema, con corrección casilla a casilla:', openP: 'abrir en la Práctica',
      repR: ['Dice cómo va de plazo y de coste, sin confundir una cosa con la otra (1 punto).', 'Da una previsión con su cifra (0,5 puntos).', 'Dice qué supone esa previsión (0,5 puntos).'],
      repA: 'Una respuesta posible: «{time} y {cost}. Si el trabajo que falta mantiene la eficiencia de coste actual, costará {eac}, frente a {bac} presupuestados. Si mantiene el ritmo actual, durará {ieac} {u}, frente a {pd} previstos.»',
      late: 'El proyecto lleva {x} {u} de retraso', early: 'El proyecto va {x} {u} adelantado', on: 'El proyecto va al día',
      over: 'lo hecho ha costado {x} más de lo presupuestado', under: 'lo hecho ha costado {x} menos de lo presupuestado', even: 'lo hecho ha costado lo presupuestado',
      fTitle: 'Fórmulas',
    },
    en: {
      title: 'Printable exam',
      lead: 'A calculation problem, interpretation questions and a short report, with their solution and marking scheme. All versions share the same structure and use different data.',
      level: 'Difficulty', levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
      blocks: 'What is computed', block: { evm: 'Earned value', es: 'Earned schedule', edm: 'Earned duration' },
      test: 'Interpretation questions', testNote: 'Interpretation questions cover the methods you tick. There are none on earned duration.',
      report: 'Ask for a short report', formulas: 'Include the formulas in the paper',
      models: 'Versions', seed: 'Exam number', another: 'Another exam',
      printS: 'Print papers', printA: 'Print solutions',
      warn: 'The address of this page reproduces the exam and its solutions too. Do not share it with students.',
      preview: 'Preview', exam: 'Project control', model: 'Version {m}', sol: 'Solution and marking scheme · Version {m}',
      name: 'Name', group: 'Group', date: 'Date', points: '{p} marks', point: '1 mark',
      problem: 'Problem', fill: 'Complete the table. Show your working.', c: 'C is the last period with PV(C) ≤ EV.',
      ind: 'Indicator', ops: 'Working', res: 'Result', use: 'Use {f}.',
      testT: 'Interpretation', testI: 'One correct answer per question. Wrong answers do not lose marks.',
      rep: 'Report', repI: 'Write to the client, in five lines at most: how the project is doing, what forecast you would give and what that forecast assumes.',
      rubric: 'Marking scheme', each: 'Each box is worth {p} marks. A 1% margin is accepted.',
      carried: 'Error carried forward: if a box is wrong only because it uses an earlier wrong result and the working is right, it gets full marks.',
      eachTest: 'Each question is worth {p}.', answer: 'Answer: {x}.', steps: 'Step by step', repair: 'This same problem, marked box by box:', openP: 'open in Practice',
      repR: ['States how schedule and cost are doing without mixing them up (1 mark).', 'Gives a forecast with its figure (0.5 marks).', 'States what that forecast assumes (0.5 marks).'],
      repA: 'A possible answer: “{time} and {cost}. If the remaining work keeps the current cost efficiency, it will cost {eac}, against a budget of {bac}. If it keeps the current pace, it will last {ieac} {u}, against {pd} planned.”',
      late: 'The project is {x} {u} late', early: 'The project is {x} {u} early', on: 'The project is on time',
      over: 'the work done has cost {x} more than budgeted', under: 'the work done has cost {x} less than budgeted', even: 'the work done has cost what was budgeted',
      fTitle: 'Formulas',
    },
  };

  const FORMULAS = {
    evm: ['SV = EV − PV', 'CV = EV − AC', 'CPI = EV/AC', 'SPI = EV/PV', 'EAC = BAC/CPI', 'ETC = EAC − AC', 'VAC = BAC − EAC', 'TCPI = (BAC − EV)/(BAC − AC)'],
    es: ['ES = C + (EV − PV(C))/(PV(C+1) − PV(C))', 'SV(t) = ES − AT', 'SPI(t) = ES/AT', 'IEAC(t) = PD/SPI(t)'],
    edm: ['ED(t) = C + (TED − TPD(C))/(TPD(C+1) − TPD(C))', 'EDI = TED/TPD', 'DPI = ED(t)/AT', 'EDAC(t) = PD/DPI'],
  };
  // Sin formulario hay que decir qué previsión se pide, porque hay varias.
  const CHOICE = { evm: 'EAC = BAC/CPI', es: 'IEAC(t) = PD/SPI(t)', edm: 'EDAC(t) = PD/DPI' };

  const isNode = typeof module !== 'undefined' && module.exports;
  const F = isNode ? require('../format.js') : root.PCFormat;
  const X = isNode ? require('../core/exam.js') : root.PCExam;
  const M = isNode ? require('../moodle.js') : root.PCMoodle;

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const pts = (lang, p) => (p === 1 ? TEXT[lang].point : fill(TEXT[lang].points, { p: F.num(lang, p, Number.isInteger(p) ? 0 : 2) }));

  function reportAnswer(ex, md) {
    const { lang } = ex; const T = TEXT[lang]; const { m } = md; const u = M.texts[lang].units[md.project.unit];
    const n = (v) => F.num(lang, v, 1);
    const time = Math.abs(m.SVt) < 0.05 ? T.on : fill(m.SVt < 0 ? T.late : T.early, { x: n(Math.abs(m.SVt)), u });
    const cost = Math.abs(m.CV) < 0.5 ? T.even : fill(m.CV < 0 ? T.over : T.under, { x: F.money(lang, Math.abs(m.CV)) });
    return fill(T.repA, { time, cost, eac: F.money(lang, m.costEAC.cpi), bac: F.money(lang, m.BAC), ieac: n(m.durationEAC.es.spi), u, pd: m.PD });
  }

  const options = (q, mark) => `<ol class="ex-options">${q.options.map((o) => `<li${mark && o.correct ? ' class="ex-ok"' : ''}>${o.text}</li>`).join('')}</ol>`;

  function paperHtml(ex, md, formulas) {
    const T = TEXT[ex.lang];
    const rows = md.items.map((it) => `<tr><th scope="row">${esc(it.label)}</th><td></td><td></td></tr>`).join('');
    return `<article class="ex-sheet ex-paper"><header><div><strong>${esc(T.exam)}</strong><span>${esc(fill(T.model, { m: md.id }))}</span></div><p class="ex-id"><span>${esc(T.name)}</span><span>${esc(T.group)}</span><span>${esc(T.date)}</span></p></header>
      <section><h3>1. ${esc(T.problem)} <small>(${esc(pts(ex.lang, ex.pts.calc))})</small></h3>${md.statement}
        <p>${esc(T.fill)} ${ex.blocks.includes('es') ? esc(T.c) : ''} ${formulas ? '' : esc(fill(T.use, { f: ex.blocks.map((b) => CHOICE[b]).join('; ') }))}</p>
        ${formulas ? `<p class="ex-formulas"><strong>${esc(T.fTitle)}.</strong> ${ex.blocks.flatMap((b) => FORMULAS[b]).map((f) => `<span>${esc(f)}</span>`).join(' · ')}</p>` : ''}
        <table class="ex-answers"><thead><tr><th>${esc(T.ind)}</th><th>${esc(T.ops)}</th><th>${esc(T.res)}</th></tr></thead><tbody>${rows}</tbody></table></section>
      ${md.test.length ? `<section><h3>2. ${esc(T.testT)} <small>(${esc(pts(ex.lang, ex.pts.test))})</small></h3><p>${esc(T.testI)}</p>${md.test.map((q, i) => `<div class="ex-q"><p class="ex-n">2.${i + 1}</p>${q.text}${options(q)}</div>`).join('')}</section>` : ''}
      ${ex.report ? `<section class="ex-report"><h3>${md.test.length ? 3 : 2}. ${esc(T.rep)} <small>(${esc(pts(ex.lang, ex.pts.report))})</small></h3><p>${esc(T.repI)}</p><div class="ex-lines" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></section>` : ''}</article>`;
  }

  function solutionHtml(ex, md) {
    const T = TEXT[ex.lang]; const L = M.texts[ex.lang]; const p2 = (v) => F.num(ex.lang, v, 2);
    const unit = (k) => (k === 'time' ? ` ${L.units[md.project.unit]}` : '');
    return `<article class="ex-sheet ex-solution"><header><div><strong>${esc(T.exam)}</strong><span>${esc(fill(T.sol, { m: md.id }))}</span></div></header>
      <section><h3>1. ${esc(T.problem)}</h3><ul class="ex-values">${md.items.map((it) => `<li><strong>${esc(it.label)}</strong> ${esc(M.fmtTruth(ex.lang, it.kind, it.value) + unit(it.kind))}</li>`).join('')}</ul>
        <h4>${esc(T.steps)}</h4>${md.steps.map((s) => `<p><strong>${esc(T.block[s.block])}</strong></p><ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
        <h4>${esc(T.rubric)}</h4><p>${esc(fill(T.each, { p: p2(ex.perItem) }))} ${esc(T.carried)}</p>
        <p class="ex-link">${esc(T.repair)} <a href="${esc(md.practice)}" target="_blank" rel="noopener">${esc(T.openP)}</a></p></section>
      ${md.test.length ? `<section><h3>2. ${esc(T.testT)}</h3><p>${esc(fill(T.eachTest, { p: pts(ex.lang, ex.perTest) }))}</p>${md.test.map((q, i) => `<div class="ex-q"><p><strong>2.${i + 1} ${esc(fill(T.answer, { x: 'abcd'[q.options.findIndex((o) => o.correct)] }))}</strong> ${q.options.find((o) => o.correct).text}</p>${q.general}</div>`).join('')}</section>` : ''}
      ${ex.report ? `<section><h3>${md.test.length ? 3 : 2}. ${esc(T.rep)}</h3><ul>${T.repR.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p>${esc(reportAnswer(ex, md))}</p></section>` : ''}</article>`;
  }

  if (isNode) { module.exports = { TEXT, FORMULAS, paperHtml, solutionHtml }; return; }

  const K = root.PCKit; const Q = root.PCLab; const PR = root.PCPractice;
  const newSeed = () => 1 + Math.floor(Math.random() * PR.SEED_MAX);
  const S = { s: newSeed(), lv: 'medium', bl: ['evm', 'es'], q: 3, rp: 1, n: 2, fx: 0 };

  function setFromHash(h) {
    const s = PR.normalizeSeed(h.get('s')); if (s) S.s = s;
    if (M.LEVELS.includes(h.get('lv'))) S.lv = h.get('lv');
    const bl = X.BLOCKS.filter((b) => (h.get('bl') || '').split('.').includes(b)); if (bl.length) S.bl = bl;
    const int = (k, lo, hi) => { const v = parseInt(h.get(k), 10); if (v >= lo && v <= hi) S[k] = v; };
    int('q', 0, X.MAX_TEST); int('n', 1, X.MAX_MODELS); int('rp', 0, 1); int('fx', 0, 1);
  }
  const params = () => ({ s: S.s, lv: S.lv, bl: S.bl.join('.'), q: S.q, rp: S.rp, n: S.n, fx: S.fx });

  function create(container, { lang, onChange }) {
    let focus = null;
    const change = (c, id) => { Object.assign(S, c); focus = id; onChange(); draw(); };
    const check = (id, label, on, set) => { const l = K.el('label', 'mq-check'); const i = K.el('input'); Object.assign(i, { type: 'checkbox', id, checked: on }); i.addEventListener('change', () => set(i.checked)); l.append(i, K.el('span', null, label)); return l; };
    const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => [String(lo + i), String(lo + i)]);
    function print(what) {
      document.body.dataset.print = what;
      const done = () => { delete document.body.dataset.print; };
      window.addEventListener('afterprint', done, { once: true });
      window.print();
    }

    function draw() {
      const T = TEXT[lang()];
      const ex = X.build({ lang: lang(), seed: S.s, level: S.lv, blocks: S.bl, test: S.q, report: S.rp, models: S.n });
      const form = K.el('section', 'card ex-form');
      const blocks = K.el('fieldset', 'mq-group'); blocks.append(K.el('legend', null, T.blocks));
      const items = K.el('div', 'mq-items ex-row');
      for (const b of X.BLOCKS) items.append(check(`ex-b-${b}`, T.block[b], S.bl.includes(b), (on) => { const bl = X.BLOCKS.filter((x) => (x === b ? on : S.bl.includes(x))); change({ bl: bl.length ? bl : S.bl }, `ex-b-${b}`); }));
      blocks.append(items);
      const seed = K.el('div', 'field'); const sl = K.el('label', null, T.seed); sl.htmlFor = 'ex-s';
      const si = K.el('input', 'ex-seed'); Object.assign(si, { id: 'ex-s', type: 'text', inputMode: 'numeric', value: String(S.s), size: 7 });
      si.addEventListener('change', () => { const v = PR.normalizeSeed(si.value); if (v) change({ s: v }, 'ex-s'); else si.value = String(S.s); });
      seed.append(sl, si);
      const btn = (id, label, cls, fn) => { const b = K.el('button', cls, label); b.type = 'button'; b.id = id; b.addEventListener('click', fn); return b; };
      form.append(
        Q.controls(Q.select('ex-lv', T.level, S.lv, M.LEVELS.map((l) => [l, T.levels[l]]), (v) => change({ lv: v }, 'ex-lv')), Q.select('ex-n', T.models, String(S.n), range(1, X.MAX_MODELS), (v) => change({ n: Number(v) }, 'ex-n')), Q.select('ex-q', T.test, String(S.q), range(0, X.MAX_TEST), (v) => change({ q: Number(v) }, 'ex-q')), seed),
        blocks, K.el('p', 'hint', T.testNote),
        check('ex-rp', T.report, Boolean(S.rp), (on) => change({ rp: on ? 1 : 0 }, 'ex-rp')), check('ex-fx', T.formulas, Boolean(S.fx), (on) => change({ fx: on ? 1 : 0 }, 'ex-fx')),
      );
      const acts = K.el('div', 'ex-actions');
      acts.append(btn('ex-ps', T.printS, 'btn primary', () => print('paper')), btn('ex-pa', T.printA, 'btn', () => print('solution')), btn('ex-new', T.another, 'btn', () => change({ s: newSeed() }, 'ex-new')));
      form.append(acts, K.el('p', 'hint', T.warn));
      const pv = K.el('div', 'ex-preview');
      pv.innerHTML = `<h2>${esc(T.preview)}</h2>${ex.models.map((md) => paperHtml(ex, md, S.fx)).join('')}${ex.models.map((md) => solutionHtml(ex, md)).join('')}`;
      const head = K.el('section', 'hero'); head.append(K.el('h1', null, T.title), K.el('p', 'lead', T.lead));
      container.replaceChildren(head, form, pv);
      if (focus) { const n = document.getElementById(focus); if (n) n.focus({ preventScroll: true }); focus = null; }
    }
    return { render: draw };
  }

  root.PCModuleExam = { create, params, setFromHash, TEXT };
})(typeof window !== 'undefined' ? window : globalThis);
