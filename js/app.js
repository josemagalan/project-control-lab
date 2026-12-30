/*
 * Router de la herramienta: portada, módulos por metodología (con el editor del proyecto) y
 * comparativa en el tiempo. El estado completo vive en la URL (#v=…&lang=…&p=…|c=…&at=…).
 */
(function () {
  'use strict';

  const E = window.PCEngine;
  const P = window.PCProject;
  const I = window.PCI18n;

  const VIEWS = ['home', 'start', 'plan', 'measure', 'data', 'evm', 'es', 'edm', 'forecast', 'path', 'decide', 'compare', 'practice', 'risk', 'adv', 'about', 'moodle', 'exam', 'teach'];
  // Módulos con estado propio en la URL (no usan el editor del proyecto). «adv» ya no está en el
  // menú: su contenido se reparte entre «forecast», «path» y «decide», pero sus enlaces siguen vivos.
  const OWN = {
    start: { mod: () => window.PCModuleStart, body: 'startBody' },
    plan: { mod: () => window.PCModulePlan, body: 'planBody' },
    measure: { mod: () => window.PCModuleMeasure, body: 'measureBody' },
    data: { mod: () => window.PCModuleData, body: 'dataBody' },
    forecast: { mod: () => window.PCModuleForecast, body: 'forecastBody' },
    path: { mod: () => window.PCModulePath, body: 'pathBody' },
    decide: { mod: () => window.PCModuleDecide, body: 'decideBody' },
    risk: { mod: () => window.PCModuleRisk, body: 'riskBody' },
    adv: { mod: () => window.PCModuleAdvanced, body: 'advBody' },
    exam: { mod: () => window.PCModuleExam, body: 'examBody' },
  };
  const MODULES = {
    evm: { title: 'modEvmTitle', lead: 'modEvmLead', render: (c, a) => window.PCModuleEVM.render(c, a) },
    es: { title: 'modEsTitle', lead: 'modEsLead', render: (c, a) => (window.PCModuleES ? window.PCModuleES.render(c, a) : soon(c, a)) },
    edm: { title: 'modEdmTitle', lead: 'modEdmLead', render: (c, a) => (window.PCModuleEDM ? window.PCModuleEDM.render(c, a) : soon(c, a)) },
  };

  const state = { lang: 'es', view: 'home', project: P.fromExample('late'), AT: 6, extra: {}, practice: { seed: 1, level: 'easy', blocks: ['evm'], gen: null } };
  const $ = (id) => document.getElementById(id);
  const t = (key, params) => I.t(state.lang, key, params);

  function soon(c) {
    c.textContent = '';
    const card = document.createElement('section');
    card.className = 'card';
    card.textContent = t('comingSoon');
    c.append(card);
  }

  // ---- URL ---------------------------------------------------------------------

  function readHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (I.languages.includes(h.get('lang'))) state.lang = h.get('lang');
    state.view = VIEWS.includes(h.get('v')) ? h.get('v') : (h.get('p') ? 'compare' : 'home');
    const at = parseInt(h.get('at'), 10);
    let project = null;
    if (h.get('c')) project = P.decode(h.get('c'), Number.isInteger(at) && at > 0 ? at : 1);
    if (!project && h.get('p')) project = P.fromExample(h.get('p'));
    if (project) state.project = project;
    const r = P.atRange(state.project);
    // Las páginas sin proyecto en la URL (Acerca de, Moodle, Práctica) conservan el proyecto y la
    // fecha de control en memoria; la fecha por defecto solo se aplica al cargar o al cambiar de proyecto.
    if (Number.isInteger(at)) state.AT = Math.max(r.min, Math.min(r.max, at));
    else if (project || !state.started) state.AT = Math.min(r.max, Math.max(1, Math.round(E.plannedDuration(state.project) * 0.6)));
    else state.AT = Math.max(r.min, Math.min(r.max, state.AT));
    state.started = true;
    state.extra = { pf: h.get('pf'), tab: h.get('tab') };
    const seed = window.PCPractice.normalizeSeed(h.get('seed'));
    if (seed !== null) state.practice.seed = seed;
    // Un enlace antiguo con número de ejercicio y sin nivel o bloques conserva los valores de entonces.
    if (h.get('v') === 'practice' && seed !== null) {
      if (h.get('lvl') === null) state.practice.level = 'medium';
      if (h.get('b') === null) state.practice.blocks = ['evm', 'es', 'edm'];
    }
    if (['easy', 'medium', 'hard'].includes(h.get('lvl'))) state.practice.level = h.get('lvl');
    // Versión del generador con que se creó el enlace (null si no la lleva).
    state.practice.gen = h.get('v') === 'practice' && h.get('g') !== null ? h.get('g') : null;
    if (h.get('b') !== null) state.practice.blocks = h.get('b').split('.').filter((b) => ['evm', 'es', 'edm'].includes(b));
    if (OWN[state.view]) OWN[state.view].mod().setFromHash(h);
    state.step = h.get('ap'); state.jump = null;
    state.rawHash = h;
    return h;
  }

  /** Ejemplo y fecha abiertos ahora, o null (proyecto propio, módulo sin caso o pronóstico a ciegas). */
  function currentCase() {
    if (MODULES[state.view]) return state.project.historyKnown ? { ex: state.project.exampleId, at: state.AT } : null;
    if (state.view === 'compare') { const c = window.PCCompare.params(); return c.r === undefined ? { ex: c.p, at: c.at } : null; }
    if (['forecast', 'path'].includes(state.view)) { const c = OWN[state.view].mod().params(); return { ex: c.ex, at: c.at }; }
    return null;
  }
  /** Al pasar a Proyectar o a Localizar se conserva el caso, si el módulo lo tiene. */
  function carried(view) {
    if (view === state.view || !['forecast', 'path'].includes(view)) return null;
    const c = currentCase();
    return c && OWN[view].mod().supports(c.ex) ? c : null;
  }
  /** Aviso del enlace «Siguiente»: si sigue el mismo caso o cambia de proyecto. */
  function carryNote(view) {
    if (!['forecast', 'path'].includes(view) || !(MODULES[state.view] || ['forecast', 'path', 'compare'].includes(state.view))) return '';
    const c = carried(view);
    const { ex, at } = c || OWN[view].mod().params();
    const p = P.fromExample(ex);
    return t(c ? 'carryWith' : 'carryNot', { p: p.name[state.lang].split(',')[0], unit: t(`unitOne_${p.unit}`), n: at });
  }

  function hashFor(view, project = state.project, AT = state.AT) {
    const h = new URLSearchParams({ v: view, lang: state.lang });
    if (view === 'about' || view === 'moodle' || view === 'teach') return `#${h}`;
    if (OWN[view]) {
      for (const [k, v] of Object.entries(OWN[view].mod().params())) h.set(k, v);
      const c = carried(view);
      if (c) { h.set('ex', c.ex); h.set('at', c.at); }
      return `#${h}`;
    }
    if (view === 'practice') {
      h.set('seed', state.practice.seed); h.set('lvl', state.practice.level); h.set('b', state.practice.blocks.join('.'));
      h.set('g', state.practice.gen !== null ? state.practice.gen : window.PCPractice.GENERATOR);
      return `#${h}`;
    }
    if (project.source === 'custom') h.set('c', P.encode(project, AT));
    else h.set('p', project.exampleId);
    h.set('at', AT);
    if (view === 'compare') {
      const cp = window.PCCompare.params();
      // Al entrar desde un módulo con un ejemplo, la comparativa abre ese ejemplo en esa fecha.
      const from = state.view === 'compare' ? null : currentCase();
      h.set('p', from ? from.ex : cp.p);
      h.set('at', from ? from.at : cp.at);
      h.set('pf', cp.pf); h.set('tab', cp.tab);
      if (state.view === 'compare' && cp.r !== undefined) h.set('r', cp.r);
      h.delete('c');
    }
    return `#${h}`;
  }

  function writeHash() {
    history.replaceState(null, '', hashFor(state.view));
  }

  // ---- Dibujo ------------------------------------------------------------------

  function applyStaticText() {
    document.documentElement.lang = state.lang;
    document.title = t('docTitle');
    document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll('[data-i18n-aria]').forEach((n) => n.setAttribute('aria-label', t(n.dataset.i18nAria)));
    document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
  }

  let editor = null;
  let practice = null;
  const own = {};

  function renderModule() {
    const mod = MODULES[state.view];
    $('modTitle').textContent = t(mod.title);
    $('modLead').textContent = t(mod.lead);
    editor.render();
    mod.render($('modBody'), {
      project: state.project, AT: state.AT, lang: state.lang, t,
      go: (v) => { location.hash = hashFor(v); },
    });
  }

  /** Los enlaces llevan el proyecto y la fecha actuales. */
  function updateLinks() {
    window.PCHome.renderNav({ nav: $('modnav'), sub: $('subnav'), pager: $('pager') }, { lang: state.lang, view: state.view, t, hashFor, carryNote });
    document.querySelectorAll('#homeView a[data-v]').forEach((a) => { a.href = hashFor(a.dataset.v); });
    document.querySelector('.brand').href = hashFor('home');
    document.querySelectorAll('[data-back]').forEach((a) => { a.href = hashFor('home'); });
  }

  function render() {
    const v = state.view;
    $('homeView').hidden = v !== 'home';
    $('moduleView').hidden = !MODULES[v];
    $('compareView').hidden = v !== 'compare';
    $('practiceView').hidden = v !== 'practice';
    for (const k of Object.keys(OWN)) $(`${k}View`).hidden = v !== k;
    $('aboutView').hidden = v !== 'about';
    $('moodleView').hidden = v !== 'moodle';
    $('teachView').hidden = v !== 'teach';
    window.PCRefs.render($('refs'), v, {
      title: t('refsTitle'), more: t('refsMore'), page: (ch) => window.PCHome.BOOK + window.PCHome.ITEMS.find((m) => m.ch === ch).page.split('#')[0],
    });
    if (v === 'home') window.PCHome.renderHome($('homeView'), { lang: state.lang, t });
    if (v === 'practice') practice.render();
    if (OWN[v]) own[v].render();
    if (v === 'about') window.PCAbout.renderAbout($('aboutBody'), state.lang);
    if (v === 'moodle') window.PCMoodlePage.render($('moodleBody'), state.lang);
    if (v === 'teach') window.PCClassroom.renderTeach($('teachBody'), state.lang);
    window.PCAbout.renderFooter($('siteFoot'), state.lang);
    updateLinks();
    if (v !== 'compare') window.PCCompare.hide();
    if (MODULES[v]) renderModule();
    if (v === 'compare') {
      // Los parámetros de la comparativa salen de la URL leída, no de la reescrita.
      const h = state.rawHash ? new URLSearchParams(state.rawHash) : new URLSearchParams({ v: 'compare', ...window.PCCompare.params() });
      state.rawHash = null;
      if (!h.get('p') || h.get('v') !== 'compare') {
        h.set('p', state.project.exampleId || 'late');
        if (state.project.historyKnown) h.set('at', state.AT); else h.delete('at');
      }
      h.set('lang', state.lang);
      window.PCCompare.show(h);
      updateLinks(); // el caso y la fecha de la comparativa se conocen después de abrirla
    }
  }

  /** ap=N en la dirección: abre el módulo en su apartado N. Solo se usa al llegar. */
  function goToStep() {
    // El ancho puede cambiar al dibujar (barra de desplazamiento) y rehacer la vista: durante un momento se repite el salto.
    if (state.step) { state.jump = { n: state.step, until: performance.now() + 1500 }; state.step = null; }
    const n = state.jump && performance.now() < state.jump.until ? state.jump.n : null;
    if (!n) return false;
    const card = [...document.querySelectorAll('.step-card')].find((c) => c.offsetParent !== null && c.querySelector('.step-title .n').textContent === n);
    if (!card) return false;
    card.tabIndex = -1; card.scrollIntoView(); card.focus({ preventScroll: true });
    return true;
  }

  function set(changes) {
    if (changes.project) state.project = changes.project;
    if (changes.AT !== undefined) state.AT = changes.AT;
    if (!state.project.historyKnown) state.project = P.withAT(state.project, state.AT);
    const r = P.atRange(state.project);
    state.AT = Math.max(r.min, Math.min(r.max, state.AT));
    writeHash();
    updateLinks();
    renderModule();
  }

  function init() {
    readHash();
    editor = window.PCEditor.create($('editor'), {
      t, lang: () => state.lang, get: () => ({ project: state.project, AT: state.AT }), set,
      link: () => location.href,
    });
    practice = window.PCModulePractice.create($('practiceBody'), {
      t, lang: () => state.lang, get: () => state.practice,
      set: (c) => { Object.assign(state.practice, c, c.seed !== undefined || c.level !== undefined ? { gen: null } : {}); writeHash(); updateLinks(); practice.render(); },
      link: () => location.href,
      hashFor: (v, project, AT) => hashFor(v, project, AT),
    });
    for (const [k, o] of Object.entries(OWN)) {
      own[k] = o.mod().create($(o.body), {
        t, lang: () => state.lang, current: () => state.project, onChange: () => { writeHash(); updateLinks(); },
        go: (v) => { location.hash = hashFor(v); },
        openProject: (project, AT = 1) => { location.hash = hashFor('evm', project, AT); },
      });
    }
    window.PCCompare.init({ onChange: () => { if (state.view === 'compare') { writeHash(); updateLinks(); } } });
    // Saltos dentro de la portada: con botones, porque el hash guarda el estado de la herramienta.
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-scroll]'); const to = b && $(b.dataset.scroll);
      if (to) { to.scrollIntoView(); to.focus({ preventScroll: true }); }
    });
    document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => {
      state.lang = b.dataset.lang;
      applyStaticText();
      writeHash();
      render();
    }));
    // Tras navegar, la URL se reescribe completa (proyecto, AT, versión del generador) para que el enlace copiado sea reproducible.
    window.addEventListener('hashchange', () => { readHash(); applyStaticText(); render(); writeHash(); if (!goToStep()) window.scrollTo(0, 0); });
    let timer = null;
    let lastW = document.querySelector('.wrap').clientWidth;
    new ResizeObserver((entries) => {
      const w = Math.round(entries[0].contentRect.width);
      if (w === lastW) return;
      lastW = w;
      clearTimeout(timer);
      timer = setTimeout(() => { render(); goToStep(); }, 120);
    }).observe(document.querySelector('.wrap'));
    applyStaticText();
    render();
    writeHash();
    goToStep();
  }

  init();
})();
