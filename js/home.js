/*
 * Menú por grupos, enlaces anterior y siguiente y portada. El orden de GROUPS es el del recorrido:
 * de él salen el menú, el número de cada módulo y la portada. «ch» es el capítulo del libro.
 */
(function (root) {
  'use strict';

  const BOOK = 'https://josemagalan.github.io/project-control-lab-book/';
  const GROUPS = [
    { id: 'plan', tone: 'var(--c-evm)', items: [
      { v: 'start', nav: 'navStart', title: 'modStartTitle', sub: 'modStartSub', ch: 1, page: '01-como-va.html' },
      { v: 'plan', nav: 'navPlan', title: 'modPlanTitle', sub: 'modPlanSub', ch: 2, page: '02-un-solo-plan.html' },
      { v: 'measure', nav: 'navMeasure', title: 'modMeasureTitle', sub: 'modMeasureSub', ch: 3, page: '03-medir.html' }] },
    { id: 'methods', tone: 'var(--c-edm)', items: [
      { v: 'evm', nav: 'navEvm', title: 'modEvmTitle', sub: 'modEvmSub', ch: 4, page: '04-valor-ganado.html' },
      { v: 'es', nav: 'navEs', title: 'modEsTitle', sub: 'modEsSub', ch: 5, page: '05-tiempo.html#sec-tiempo-es' },
      { v: 'edm', nav: 'navEdm', title: 'modEdmTitle', sub: 'modEdmSub', ch: 5, page: '05-tiempo.html#sec-tiempo-edm' },
      { v: 'compare', nav: 'navCompare', title: 'modCompareTitle', sub: 'modCompareSub', ch: 10, page: '10-situaciones.html' }] },
    { id: 'act', tone: 'var(--c-es)', items: [
      { v: 'forecast', nav: 'navForecast', title: 'modForecastTitle', sub: 'modForecastSub', ch: 6, page: '06-proyectar.html' },
      { v: 'path', nav: 'navPath', title: 'modPathTitle', sub: 'modPathSub', ch: 7, page: '07-localizar.html' },
      { v: 'decide', nav: 'navDecide', title: 'modDecideTitle', sub: 'modDecideSub', ch: 8, page: '08-decidir.html' }] },
    { id: 'train', tone: 'var(--c-ac)', items: [
      { v: 'data', nav: 'navData', title: 'modDataTitle', sub: 'modDataSub', ch: 4, page: '04-valor-ganado.html#sec-valor-datos' },
      { v: 'practice', nav: 'navPractice', title: 'modPracticeTitle', sub: 'modPracticeSub', ch: 13, page: '13-ejercicios.html' }] },
    { id: 'more', tone: 'var(--c-jacob)', items: [
      { v: 'risk', nav: 'navRisk', title: 'modRiskTitle', sub: 'modRiskSub', ch: 11, page: '11-incertidumbre.html' }] },
  ];
  const ITEMS = GROUPS.flatMap((g) => g.items.map((m) => ({ ...m, group: g.id, tone: g.tone })));
  // El último queda fuera del recorrido y se numera como contaba Ángel Nieto sus títulos.
  ITEMS.forEach((m, i) => { m.n = i === 12 ? '12+1' : String(i + 1).padStart(2, '0'); });

  const TEXT = {
    es: {
      plan: 'Plan y avance', methods: 'Métodos', act: 'Prever y decidir', train: 'Practicar', more: 'Avanzado',
      navModules: 'Módulos', navBook: 'Libro', navAbout: 'Sobre el proyecto', groups: 'Bloques', inGroup: 'Módulos de este bloque', pager: 'Recorrido',
      prev: 'Anterior', next: 'Siguiente', book: 'En el libro: cap. {n}',
      kicker: 'Mide · Interpreta · Decide', t1: 'Laboratorio de', t2: 'control de proyectos.',
      lead: 'Cómo va un proyecto en marcha, cuánto costará, cuándo acabará y qué se puede hacer. Aprende a responder con valor ganado, programación ganada y duración ganada sobre los mismos datos.',
      begin: 'Resolver el primer caso', readBook: 'Leer el libro', choose: 'Elige un módulo', calc: 'Calcular desde los datos',
      caseQ: 'En la obra de una nave se han gastado {d} menos de lo previsto y el cliente quiere destinarlos a mejores acabados. ¿Le dirías que sí?', caseN: 'Es el primer caso. No hace falta saber nada antes.',
      figTitle: 'Reforma de una oficina', figWhen: 'semana {n}', figAlt: 'Curvas del plan, el valor ganado y el coste real de la reforma de una oficina en la semana {n}',
      figCap: 'Lleva {t} semanas de retraso y {c} de sobrecoste.', plannedL: 'Plan (PV)', earnedL: 'Ganado (EV)', costL: 'Coste (AC)',
      modTitle: '12+1 módulos. Del plan a la decisión.', modNote: 'Abiertos · Interactivos · ES / EN', open: 'Abrir',
      gPlan: 'El plan y el trabajo hecho', gMethods: 'Tres métodos y su comparación', gAct: 'Del índice a la decisión', gTrain: 'Calcula tú', gMore: 'El 12+1 · avanzado, fuera del recorrido básico', nieto: 'Doce módulos forman el recorrido y uno queda fuera. Los contamos como contaba Ángel Nieto sus títulos mundiales: 12+1.',
      q: { start: '¿Qué dato falta?', plan: '¿Con qué se compara?', measure: '¿Cuánto está hecho?', evm: '¿Cuánto nos desviamos?', es: '¿Cuántas semanas son?', edm: '¿Y sin pasar por el dinero?', compare: '¿Cuál avisa antes?', forecast: '¿Cómo acabará?', path: '¿Dónde está el problema?', decide: '¿Qué hacemos?', data: '¿De dónde salen los números?', practice: '¿Sabes hacerlo solo?', risk: '¿Es normal esta desviación?' },
      fitTitle: 'Así encajan', fitNote: 'El ciclo se repite en cada fecha de control', before: 'Antes de empezar · una vez', cycle: 'En cada fecha de control',
      f0: ['Línea base', 'Alcance, plazo y coste'], f: [['Medir', 'Qué está hecho'], ['Calcular', 'PV, EV, AC e índices'], ['Proyectar', 'Coste y fecha finales'], ['Localizar', 'Qué actividad lo causa'], ['Decidir', 'Qué se hace']],
      fitEnd: 'Decidir lleva a la siguiente medición. Si cambia lo acordado, también a rehacer la línea base.',
      doKick: 'En clase o por tu cuenta', doTitle: 'Aprende haciendo.', doLead: 'Los módulos se pueden usar en orden o por separado.',
      does: [['Cambia el proyecto', 'En los tres métodos, edita el plan en el Gantt y fija el avance en la fecha de control.'], ['Predice el resultado', 'Las preguntas «Para pensar» y la práctica te piden responder antes de ver la solución.'], ['Comparte el enlace', 'La dirección de cada página guarda lo que has elegido, para volver a ello o repartirlo.'], ['Llévalo a Moodle', 'Genera bancos de preguntas con solución para tu asignatura.']],
      moodle: 'Para el profesorado', navTeach: 'Profesorado',
      bookKick: 'El libro · borrador en revisión', bookTitle: 'Control integrado de proyectos a la vista', bookSub: 'Valor ganado, programación ganada y duración ganada en un laboratorio interactivo',
      bookText: 'Explica cada método con ejemplos que abren estos módulos, ejercicios resueltos y situaciones para interpretar. La edición en inglés está en preparación.',
      sisKick: 'Herramientas docentes abiertas', sisTitle: 'La serie.', sisLead: 'Este laboratorio es hermano de otros dos, con su propio libro cada uno.', net: 'Laboratorio de redes de proyectos', ga: 'Laboratorio de algoritmos genéticos',
    },
    en: {
      plan: 'Plan and progress', methods: 'Methods', act: 'Forecast and decide', train: 'Practise', more: 'Advanced',
      navModules: 'Modules', navBook: 'Book', navAbout: 'About', groups: 'Blocks', inGroup: 'Modules in this block', pager: 'Path',
      prev: 'Previous', next: 'Next', book: 'In the book (in Spanish): ch. {n}',
      kicker: 'Measure · Interpret · Decide', t1: 'Project control', t2: 'laboratory.',
      lead: 'How a project under way is doing, what it will cost, when it will end and what can be done. Learn to answer with earned value, earned schedule and earned duration on the same data.',
      begin: 'Solve the first case', readBook: 'Read the book (in Spanish)', choose: 'Choose a module', calc: 'Work from the raw data',
      caseQ: 'A small building project has spent {d} less than planned and the client wants to put that money into better finishes. Would you say yes?', caseN: 'This is the first case. You do not need to know anything beforehand.',
      figTitle: 'Office refurbishment', figWhen: 'week {n}', figAlt: 'Curves of the plan, earned value and actual cost of the office refurbishment at week {n}',
      figCap: 'It is {t} weeks late and {c} over cost.', plannedL: 'Plan (PV)', earnedL: 'Earned (EV)', costL: 'Cost (AC)',
      modTitle: '12+1 modules. From the plan to the decision.', modNote: 'Open · Interactive · ES / EN', open: 'Open',
      gPlan: 'The plan and the work done', gMethods: 'Three methods and their comparison', gAct: 'From the index to the decision', gTrain: 'Work it out yourself', gMore: 'The 12+1 · advanced, outside the basic track', nieto: 'Twelve modules make up the track and one stands outside it. We count them as the Spanish motorcycle racer Ángel Nieto, who would not say “thirteen”, counted his world titles: 12+1.',
      q: { start: 'Which figure is missing?', plan: 'What do we compare with?', measure: 'How much is done?', evm: 'How far off are we?', es: 'How many weeks is that?', edm: 'And without using money?', compare: 'Which one warns first?', forecast: 'How will it end?', path: 'Where is the problem?', decide: 'What do we do?', data: 'Where do the numbers come from?', practice: 'Can you do it alone?', risk: 'Is this deviation normal?' },
      fitTitle: 'How they fit together', fitNote: 'The cycle repeats at every status date', before: 'Before starting · once', cycle: 'At every status date',
      f0: ['Baseline', 'Scope, time and cost'], f: [['Measure', 'What is done'], ['Calculate', 'PV, EV, AC and indices'], ['Forecast', 'Final cost and date'], ['Locate', 'Which activity causes it'], ['Decide', 'What to do']],
      fitEnd: 'Deciding leads to the next measurement. If what was agreed changes, it also leads to a new baseline.',
      doKick: 'In class or on your own', doTitle: 'Learn by doing.', doLead: 'The modules can be used in order or separately.',
      does: [['Change the project', 'In the three methods, edit the plan in the Gantt chart and set progress at the status date.'], ['Predict the result', 'The “Think about it” questions and the practice ask you to answer before seeing the solution.'], ['Share the link', 'The address of each page keeps what you have chosen, so you can return to it or hand it out.'], ['Take it to Moodle', 'Generate question banks with solutions for your course.']],
      moodle: 'For teachers', navTeach: 'Teachers',
      bookKick: 'The book · draft under review', bookTitle: 'Control integrado de proyectos a la vista', bookSub: 'Earned value, earned schedule and earned duration in an interactive lab',
      bookText: 'It explains each method with examples that open these modules, solved exercises and situations to interpret. The book is in Spanish; an English edition is in preparation.',
      sisKick: 'Open teaching tools', sisTitle: 'The series.', sisLead: 'This lab has two siblings, each with its own book.', net: 'Project Network Lab', ga: 'Genetic Algorithms Lab',
    },
  };

  // Dibujos de las tarjetas (200 × 60). Son esquemas, sin datos.
  const A = (d, c = 'ink', extra = '') => `<path d="${d}" class="il il-${c}" ${extra}></path>`;
  const B = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" class="fl fl-${c}"></rect>`;
  const C = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" class="fl fl-${c}"></circle>`;
  const AX = A('M30 4 V54 H176', 'grid');
  const ART = {
    start: [30, 85, 140].map((x, i) => B(x, 6, 34, 10, 'ac') + B(x, 24, 34, 10, 'grid') + B(x, 24, [34, 22, 12][i], 10, 'evm') + A(`M${x} 48 H${x + 34}`, 'grid')).join(''),
    plan: B(22, 8, 34, 9, 'plan') + B(56, 24, 28, 9, 'plan') + B(76, 40, 24, 9, 'plan') + A('M106 30 H120 M116 26 L121 30 L116 34') + A('M130 52 C150 50 152 12 182 8', 'plan'),
    measure: [0, 1, 2, 3, 4].map((i) => B(40, 4 + i * 11, 120, 7, 'grid') + B(40, 4 + i * 11, [0, 60, 76, 96, 110][i], 7, 'evm')).join(''),
    evm: AX + A('M32 52 C80 50 100 14 170 8', 'plan') + A('M32 52 C70 50 90 36 118 30', 'evm') + A('M32 52 C70 46 90 26 118 18', 'ac') + A('M118 6 V54', 'ink', 'stroke-dasharray="3 3"'),
    es: AX + A('M32 52 C80 50 100 14 170 8', 'plan') + A('M88 33 H128', 'es') + A('M94 29 L88 33 L94 37', 'es') + C(128, 33, 4, 'evm') + A('M88 33 V54 M128 33 V54', 'es', 'stroke-dasharray="3 3"'),
    edm: B(30, 8, 60, 10, 'grid') + B(30, 8, 44, 10, 'edm') + B(66, 25, 74, 10, 'grid') + B(66, 25, 40, 10, 'edm') + B(112, 42, 58, 10, 'grid') + B(112, 42, 14, 10, 'edm'),
    compare: AX + A('M30 14 H176', 'grid') + A('M34 34 C70 44 110 34 172 14', 'evm') + A('M34 32 C70 40 110 36 172 34', 'es') + A('M34 26 C70 34 110 32 172 38', 'edm'),
    forecast: AX + A('M32 52 C60 50 76 38 96 30', 'evm') + A('M96 30 L170 6', 'es', 'stroke-dasharray="4 3"') + A('M96 30 L170 16', 'ink', 'stroke-dasharray="4 3"') + A('M96 30 L170 26', 'edm', 'stroke-dasharray="4 3"') + C(96, 30, 4, 'evm'),
    path: A('M42 30 L76 14 M42 30 L76 46 M100 14 L148 28 M100 46 L148 32', 'grid') + A('M42 30 L76 46 M100 46 L148 32', 'ac') + C(34, 30, 10, 'ac') + C(88, 14, 10, 'plan') + C(88, 46, 10, 'ac') + C(158, 30, 10, 'ac'),
    decide: C(40, 30, 7, 'ink') + A('M50 26 L104 10 H150 M50 30 H150 M50 34 L104 50 H150', 'grid') + A('M50 34 L104 50 H150 M144 45 L151 50 L144 55', 'es') + C(160, 10, 5, 'plan') + C(160, 30, 5, 'plan') + C(164, 50, 6, 'es'),
    data: [0, 1, 2, 3].map((i) => A(`M28 ${10 + i * 13} H${[74, 66, 78, 58][i]}`, 'grid')).join('') + A('M88 30 H106 M101 25 L107 30 L101 35') + B(120, 6, 50, 13, 'plan') + B(120, 24, 34, 13, 'evm') + B(120, 42, 42, 13, 'ac'),
    practice: [0, 1, 2].map((i) => `<rect x="60" y="${4 + i * 19}" width="80" height="14" rx="3" class="il il-grid"></rect>`).join('') + A('M146 11 L151 16 L160 5 M146 30 L151 35 L160 24', 'edm') + A('M148 45 L158 55 M158 45 L148 55', 'ac'),
    risk: [6, 14, 26, 38, 46, 42, 32, 22, 13, 7].map((h, i) => B(42 + i * 12, 54 - h, 10, h, i < 3 ? 'evm' : 'plan')).join('') + A('M78 4 V56', 'ac', 'stroke-dasharray="3 3"'),
  };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const groupOf = (v) => GROUPS.find((g) => g.items.some((m) => m.v === v)) || null;
  const bookLink = (m, T, cls) => `<a class="${cls}" href="${BOOK}${m.page}" target="_blank" rel="noopener" hreflang="es">${esc(fill(T.book, { n: m.ch }))} <span aria-hidden="true">↗</span></a>`;

  /** Gráfica de la portada: el ejemplo «late», calculado con el motor. */
  function heroChart(lang, T) {
    const E = root.PCEngine; const F = root.PCFormat; const p = root.PCProject.fromExample('late'); const AT = 7;
    const m = E.metricsAt(p, AT); const pd = E.plannedDuration(p);
    const X = (t) => 34 + (t / pd) * 440; const Y = (v) => 214 - (v / m.BAC) * 190;
    const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(f(i)).toFixed(1)}`).join(' ');
    const at = (i, k) => (i ? E.metricsAt(p, i)[k] : 0);
    return `<figure class="hero-card"><div class="hero-card-head"><span>${esc(T.figTitle)}</span><span>${esc(fill(T.figWhen, { n: AT }))}</span></div>
      <svg viewBox="0 0 500 236" role="img" aria-label="${esc(fill(T.figAlt, { n: AT }))}">
      ${[0, 0.25, 0.5, 0.75, 1].map((k) => A(`M34 ${Y(k * m.BAC)} H474`, 'grid')).join('')}
      ${A(line(pd, (i) => at(i, 'PV')), 'plan')}${A(line(AT, (i) => at(i, 'AC')), 'ac')}${A(line(AT, (i) => at(i, 'EV')), 'evm')}
      ${A(`M${X(AT)} 14 V214`, 'at', 'stroke-dasharray="4 4"')}${A(`M${X(m.ES) + 2} ${Y(m.EV)} H${X(AT) - 6}`, 'es')}${A(`M${X(m.ES) + 9} ${Y(m.EV) - 5} L${X(m.ES) + 2} ${Y(m.EV)} L${X(m.ES) + 9} ${Y(m.EV) + 5}`, 'es')}
      ${C(X(AT), Y(m.EV), 5, 'evm')}${C(X(AT), Y(m.AC), 5, 'ac')}
      <text x="${X(AT) + 10}" y="${Y(m.EV) + 16}" class="fg-evm">EV</text><text x="${X(AT) + 10}" y="${Y(m.AC) + 2}" class="fg-ac">AC</text><text x="${X(pd) - 26}" y="${Y(m.BAC) + 26}">PV</text>
      <text x="${X(AT) + 10}" y="${Y(m.EV) + 38}" class="fg-es">SV(t) = ${F.num(lang, m.SVt, 1)}</text></svg>
      <figcaption>${esc(fill(T.figCap, { t: F.num(lang, -m.SVt, 1), c: F.money(lang, -m.CV) }))}</figcaption></figure>`;
  }

  function card(m, lang, t, T) {
    return `<article class="module-card" style="--k:${m.tone}"><div class="card-top"><span class="card-num">${m.n}</span><span class="card-q">${esc(T.q[m.v])}</span></div>
      <div class="card-art" aria-hidden="true"><svg width="200" height="60" viewBox="0 0 200 60">${ART[m.v]}</svg></div>
      <h4>${esc(t(m.title))}</h4><p>${esc(t(m.sub))}</p>
      <div class="card-foot"><a class="button" data-v="${m.v}" href="#v=${m.v}" aria-label="${esc(`${T.open}: ${t(m.title)}`)}">${esc(T.open)} <span aria-hidden="true">→</span></a>${bookLink(m, T, 'book-ref')}</div></article>`;
  }

  function renderHome(container, { lang, t }) {
    const site = root.PCStart.site(1); const d = root.PCFormat.money(lang, site.planned - site.spent);
    const T = TEXT[lang]; const box = ([a, b]) => `<li><strong>${esc(a)}</strong><span>${esc(b)}</span></li>`;
    const heads = { plan: T.gPlan, methods: T.gMethods, act: T.gAct, train: T.gTrain, more: T.gMore };
    container.innerHTML = `
      <section class="home-hero"><div class="hero-copy"><p class="eyebrow">${esc(T.kicker)}</p>
        <h1>${esc(T.t1)}<br><span class="accent">${esc(T.t2)}</span></h1><p class="lead">${esc(T.lead)}</p>
        <div class="hero-case"><p class="hero-q">${esc(fill(T.caseQ, { d }))}</p><p>${esc(T.caseN)}</p></div>
        <div class="hero-buttons"><a class="button" data-v="start" href="#v=start">${esc(T.begin)} <span aria-hidden="true">→</span></a><a class="button secondary" href="${BOOK}" target="_blank" rel="noopener" hreflang="es">${esc(T.readBook)} <span aria-hidden="true">↗</span></a></div>
        <div class="hero-links"><button type="button" class="linkish" data-scroll="modules">${esc(T.choose)} <span aria-hidden="true">↓</span></button><a data-v="data" href="#v=data">${esc(T.calc)} <span aria-hidden="true">→</span></a></div></div>${heroChart(lang, T)}</section>
      <section id="modules" tabindex="-1"><div class="section-head"><h2>${esc(T.modTitle)}</h2><p>${esc(T.modNote)}</p></div>
        ${GROUPS.map((g) => `<h3 class="group-title">${esc(heads[g.id])}</h3><div class="card-grid n${g.items.length}">${ITEMS.filter((m) => m.group === g.id).map((m) => card(m, lang, t, T)).join('')}</div>${g.id === 'more' ? `<p class="nieto">${esc(T.nieto)}</p>` : ''}`).join('')}</section>
      <section><div class="section-head"><h2>${esc(T.fitTitle)}</h2><p>${esc(T.fitNote)}</p></div>
        <div class="fit"><p class="group-title">${esc(T.before)}</p><ol>${box(T.f0)}</ol></div>
        <div class="fit band"><p class="group-title">${esc(T.cycle)}</p><ol>${T.f.map(box).join('')}</ol><p class="fit-end">↺ ${esc(T.fitEnd)}</p></div></section>
      <section class="split"><div><p class="eyebrow">${esc(T.doKick)}</p><h2 class="big">${esc(T.doTitle)}</h2><p>${esc(T.doLead)}</p></div>
        <ul class="does">${T.does.map(([a, b], i) => `<li><strong>${esc(a)}</strong><span>${esc(b)}</span>${i === 3 ? `<a href="#v=teach&amp;lang=${lang}">${esc(T.moodle)} →</a>` : ''}</li>`).join('')}</ul></section>
      <section class="book-card"><div><p class="eyebrow">${esc(T.bookKick)}</p><h2 class="big" lang="es">${esc(T.bookTitle)}</h2><p class="book-sub">${esc(T.bookSub)}</p><p>${esc(T.bookText)}</p>
        <div class="hero-buttons"><a class="button" href="${BOOK}" target="_blank" rel="noopener" hreflang="es">${esc(T.readBook)} <span aria-hidden="true">↗</span></a><a class="book-ref" href="https://github.com/josemagalan/project-control-lab-book" target="_blank" rel="noopener">GitHub ↗</a></div></div></section>
      <section class="split"><div><p class="eyebrow">${esc(T.sisKick)}</p><h2 class="big">${esc(T.sisTitle)}</h2><p>${esc(T.sisLead)}</p></div>
        <ul class="does"><li><a href="https://josemagalan.github.io/project-network-lab/?lang=${lang}" target="_blank" rel="noopener">${esc(T.net)} ↗</a></li><li><a href="https://josemagalan.github.io/genetic-algorithms-lab/?lang=${lang}" target="_blank" rel="noopener">${esc(T.ga)} ↗</a></li></ul></section>`;
  }

  /** Menú: en la portada, enlaces generales; dentro, los bloques y los módulos del bloque abierto. */
  function renderNav({ nav, sub, pager }, { lang, view, t, hashFor, carryNote = () => '' }) {
    const T = TEXT[lang]; const g = groupOf(view); const cur = (on) => (on ? ' aria-current="page"' : '');
    if (view === 'home') {
      nav.setAttribute('aria-label', t('navModules'));
      nav.innerHTML = `<button type="button" class="linkish" data-scroll="modules">${esc(T.navModules)}</button><a href="${BOOK}" target="_blank" rel="noopener" hreflang="es">${esc(T.navBook)} <span aria-hidden="true">↗</span></a><a href="#v=teach&amp;lang=${lang}">${esc(T.navTeach)}</a><a href="#v=about&amp;lang=${lang}">${esc(T.navAbout)}</a>`;
    } else {
      nav.setAttribute('aria-label', T.groups);
      nav.innerHTML = GROUPS.map((x) => `<a class="tab" href="${esc(hashFor(x.items[0].v))}"${x === g ? ' aria-current="true"' : ''}>${esc(T[x.id])}</a>`).join('');
    }
    nav.classList.toggle('is-home', view === 'home');
    sub.hidden = !g; pager.hidden = !g;
    if (!g) return;
    const i = ITEMS.findIndex((m) => m.v === view); const m = ITEMS[i];
    sub.setAttribute('aria-label', T.inGroup); pager.setAttribute('aria-label', T.pager);
    sub.innerHTML = `<div class="subnav-list">${ITEMS.filter((x) => x.group === g.id).map((x) => `<a data-v="${x.v}" href="${esc(hashFor(x.v))}"${cur(x.v === view)}><span class="sn-n" aria-hidden="true">${x.n}</span> ${esc(t(x.nav))}</a>`).join('')}</div>${bookLink(m, T, 'book-ref')}`;
    if (root.PCClassroom) sub.append(root.PCClassroom.tools(lang));
    const step = (x, label, cls) => (x ? `<a class="${cls}" href="${esc(hashFor(x.v))}"><span>${esc(label)}</span><strong>${cls === 'prev' ? '← ' : ''}${esc(t(x.title))}${cls === 'next' ? ' →' : ''}</strong>${carryNote(x.v) ? `<span class="carry">${esc(carryNote(x.v))}</span>` : ''}</a>` : '<span></span>');
    pager.innerHTML = step(ITEMS[i - 1], T.prev, 'prev') + step(ITEMS[i + 1], T.next, 'next');
  }

  const api = { GROUPS, ITEMS, TEXT, ART, BOOK, groupOf, renderHome, renderNav };
  root.PCHome = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
