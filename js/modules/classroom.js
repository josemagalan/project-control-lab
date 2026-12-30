/*
 * Recursos para clase: página «Para el profesorado», modo proyector y descarga de los gráficos de un módulo.
 */
(function (root) {
  'use strict';

  const BOOK = 'https://josemagalan.github.io/project-control-lab-book/';
  const isNode = typeof module !== 'undefined' && module.exports;

  // Cada enlace es la parte de la dirección que sigue a «#», sin el idioma.
  const TEXT = {
    es: {
      title: 'Para el profesorado: 10 cosas que puedes hacer',
      lead: 'Cada una lleva un enlace que la abre.', book: 'El libro lo explica en su segunda parte, «El portal en clase»',
      things: [
        ['Proyectar cualquier módulo', '«Proyectar», arriba a la derecha en cada módulo, lo amplía a pantalla completa. Esc sale.', 'Abrir un módulo', 'v=evm&p=late&at=7'],
        ['Preguntar antes de enseñar', 'Tres obras han gastado lo mismo y van de forma distinta. La clase vota y después se ve el dato que faltaba.', 'Abrir las tres obras', 'v=start'],
        ['Un examen en papel', 'Problema, preguntas de interpretación e informe breve, con solución, rúbrica y hasta cuatro modelos.', 'Preparar un examen', 'v=exam'],
        ['Bancos de preguntas para Moodle', 'Preguntas de cálculo y de interpretación en Moodle XML, en tres niveles y con la solución enlazada.', 'Generar un banco', 'v=moodle'],
        ['Ejercicios nuevos con corrección', 'Cada número da un ejercicio distinto. La corrección reconoce los errores típicos y los arrastrados.', 'Abrir la práctica', 'v=practice'],
        ['Empezar por los partes y las facturas', 'El alumnado saca PV, EV y AC de los datos en bruto. Añade «sol=1» a la dirección para proyectar la solución.', 'Abrir el cercado', 'v=data&ex=fence'],
        ['Tu propio proyecto', 'Escribe tus actividades o mueve las barras del Gantt. El enlace guarda el proyecto entero.', 'Abrir el editor', 'v=evm&p=late&at=6'],
        ['Una reunión en cada hito', 'La misma reforma en las semanas 3, 6, 9 y 12. Cada grupo escribe su previsión antes de ver la siguiente.', 'Abrir la semana 3', 'v=evm&p=late&at=3'],
        ['Los gráficos, en tus apuntes', '«Descargar gráficos», en los módulos que los tienen, los guarda en SVG o en PNG con su leyenda y con fondo blanco.', 'Ver las curvas', 'v=compare&p=late&at=7'],
        ['Todo cabe en un enlace', 'La dirección guarda el proyecto, la fecha, las opciones y el idioma. Compartir lo que ves es copiarla. Todo se calcula en el navegador.', '', ''],
      ],
      planT: 'Dos clases de 50 minutos', planL: 'Una propuesta que todavía no hemos probado en el aula. Cada tramo abre lo que se proyecta.', ask: 'Parar y preguntar:', open: 'Abrir',
      classes: [
        ['Clase 1', 'Del gasto a los índices', [
          ['0–10', 'Las tres obras. Se vota antes de calcular.', 'Se ha gastado menos de lo previsto. ¿Va bien la obra?', 'v=start'],
          ['10–20', 'Medir el avance con cinco reglas.', '¿Cuánto está hecho de una actividad a medias? ¿Quién gana con cada regla?', 'v=measure'],
          ['20–40', 'La reforma en la semana 7: PV, EV y AC, y los índices.', '¿Con qué se compara el coste real, con PV o con EV? ¿Por qué?', 'v=evm&p=late&at=7'],
          ['40–50', 'Para casa: sacar los índices de los partes y las facturas.', '¿Cuenta como coste un material comprado y sin colocar?', 'v=data&ex=fence'],
        ]],
        ['Clase 2', 'Del dinero al tiempo, y a la decisión', [
          ['0–10', 'La reforma en la semana 12, con el plazo ya vencido.', 'Desde la semana 7, el SPI ha subido de 0,78 a 0,87. ¿Está recuperando plazo?', 'v=evm&p=late&at=12'],
          ['10–25', 'La programación ganada en la semana 7, a mano.', '¿En qué semana preveía el plan tener hecho lo que hoy está hecho?', 'v=es&p=late&at=7'],
          ['25–38', 'Proyectar: tres supuestos, tres finales.', '¿Qué tendría que ser cierto para que se cumpla cada previsión?', 'v=forecast'],
          ['38–47', 'Localizar el problema en la red.', '¿Qué actividad en curso mueve la entrega?', 'v=path'],
          ['47–50', 'Para casa: un ejercicio con corrección.', '', 'v=practice&lvl=easy&b=evm.es'],
        ]],
      ],
      errT: 'Errores frecuentes', errL: 'Los que reconoce la corrección o trata algún módulo, y dónde se ven.',
      errors: [
        ['Controlar el tiempo y el coste por separado', 'Es lo más habitual antes de dar el tema. Tres obras con el mismo gasto y el mismo plan van de forma muy distinta: hace falta saber también el trabajo hecho.', 'v=start'],
        ['Restar PV − AC y llamarlo sobrecoste', 'El coste se compara con el trabajo hecho: CV = EV − AC. Es el punto de partida del primer módulo.', 'v=start'],
        ['Invertir la división', 'CPI = EV/AC y SPI = EV/PV: el valor ganado va arriba. La práctica avisa si sale el inverso.', 'v=practice'],
        ['Sumar pagos en vez de costes', 'Un anticipo no es coste del trabajo hecho, y un trabajo sin factura sí lo es.', 'v=data&ex=expo'],
        ['Creer que SPI = 1 significa «a tiempo»', 'Si se acaba tarde, al final EV = PV y el SPI vale 1. Un 1,00 no distingue una entrega puntual de otra tardía.', 'v=compare&p=late&at=13'],
        ['Dar ES sin la parte decimal', 'Hay que interpolar entre las dos semanas del plan que rodean al EV.', 'v=es&p=late&at=7'],
        ['Tomar una previsión por un resultado', 'Cada fórmula supone algo sobre el trabajo que falta. Pide siempre el supuesto.', 'v=forecast'],
      ],
      nav: 'Para el profesorado', project: 'Proyectar', exit: 'Salir del modo proyector', dl: 'Descargar gráficos', chart: 'Gráfico', none: 'En esta pantalla no hay gráficos.', failed: 'No se ha podido crear el PNG. Prueba con el SVG.',
    },
    en: {
      title: 'For teachers: 10 things you can do',
      lead: 'Each one has a link that opens it.', book: 'The book explains it in its second part (in Spanish)',
      things: [
        ['Project any module', '“Project”, at the top right of every module, enlarges it to full screen. Esc exits.', 'Open a module', 'v=evm&p=late&at=7'],
        ['Ask before showing', 'Three sites have spent the same and are doing differently. The class votes and then sees the missing figure.', 'Open the three sites', 'v=start'],
        ['An exam on paper', 'A problem, interpretation questions and a short report, with solution, marking scheme and up to four versions.', 'Prepare an exam', 'v=exam'],
        ['Question banks for Moodle', 'Calculation and interpretation questions in Moodle XML, at three levels and with a link to the solution.', 'Generate a bank', 'v=moodle'],
        ['New exercises, marked', 'Each number gives a different exercise. Marking recognises common mistakes and errors carried forward.', 'Open the practice', 'v=practice'],
        ['Start from progress notes and invoices', 'Students work out PV, EV and AC from raw data. Add “sol=1” to the address to project the solution.', 'Open the fencing job', 'v=data&ex=fence'],
        ['Your own project', 'Type your activities or move the Gantt bars. The link keeps the whole project.', 'Open the editor', 'v=evm&p=late&at=6'],
        ['A meeting at each milestone', 'The same refurbishment at weeks 3, 6, 9 and 12. Each group writes its forecast before seeing the next one.', 'Open week 3', 'v=evm&p=late&at=3'],
        ['The charts, in your notes', '“Download charts”, in the modules that have them, saves them as SVG or PNG with their legend on a white background.', 'See the curves', 'v=compare&p=late&at=7'],
        ['Everything fits in a link', 'The address keeps the project, the date, the options and the language. To share what you see, copy it. Everything is computed in the browser.', '', ''],
      ],
      planT: 'Two 50-minute classes', planL: 'A proposal we have not yet tried in the classroom. Each part opens what is projected.', ask: 'Stop and ask:', open: 'Open',
      classes: [
        ['Class 1', 'From spending to indices', [
          ['0–10', 'The three sites. Vote before calculating.', 'Less than planned has been spent. Is the site doing well?', 'v=start'],
          ['10–20', 'Measure progress with five rules.', 'How much of a half-finished activity is done? Who gains with each rule?', 'v=measure'],
          ['20–40', 'The refurbishment at week 7: PV, EV and AC, and the indices.', 'What is actual cost compared with, PV or EV? Why?', 'v=evm&p=late&at=7'],
          ['40–50', 'Homework: work out the indices from progress notes and invoices.', 'Does material that has been bought but not fitted count as cost?', 'v=data&ex=fence'],
        ]],
        ['Class 2', 'From money to time, and to the decision', [
          ['0–10', 'The refurbishment at week 12, past its deadline.', 'Since week 7, SPI has gone up from 0.78 to 0.87. Is the project catching up?', 'v=evm&p=late&at=12'],
          ['10–25', 'Earned schedule at week 7, by hand.', 'In which week did the plan expect to have done what is done today?', 'v=es&p=late&at=7'],
          ['25–38', 'Forecast: three assumptions, three endings.', 'What would have to be true for each forecast to come true?', 'v=forecast'],
          ['38–47', 'Locate the problem in the network.', 'Which activity in progress moves the delivery?', 'v=path'],
          ['47–50', 'Homework: an exercise with marking.', '', 'v=practice&lvl=easy&b=evm.es'],
        ]],
      ],
      errT: 'Common mistakes', errL: 'Those the marking recognises or a module deals with, and where to see them.',
      errors: [
        ['Controlling time and cost separately', 'It is the most usual mistake before studying the topic. Three sites with the same spending and the same plan are doing very differently: you also need to know the work done.', 'v=start'],
        ['Subtracting PV − AC and calling it an overrun', 'Cost is compared with the work done: CV = EV − AC. It is where the first module starts.', 'v=start'],
        ['Turning the division upside down', 'CPI = EV/AC and SPI = EV/PV: earned value goes on top. The practice warns if the inverse comes out.', 'v=practice'],
        ['Adding payments instead of costs', 'An advance is not a cost of the work done, and work without an invoice is.', 'v=data&ex=expo'],
        ['Believing SPI = 1 means “on time”', 'When a project ends late, EV = PV at completion and SPI is 1. A 1.00 does not tell an on-time delivery from a late one.', 'v=compare&p=late&at=13'],
        ['Giving ES without its decimals', 'You must interpolate between the two weeks of the plan around EV.', 'v=es&p=late&at=7'],
        ['Taking a forecast for a result', 'Each formula assumes something about the remaining work. Always ask for the assumption.', 'v=forecast'],
      ],
      nav: 'For teachers', project: 'Project', exit: 'Exit projector mode', dl: 'Download charts', chart: 'Chart', none: 'There are no charts on this screen.', failed: 'The PNG could not be created. Try the SVG.',
    },
  };

  if (isNode) { module.exports = { TEXT }; return; }

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function renderTeach(container, lang) {
    const T = TEXT[lang];
    const href = (q) => `#${esc(`${q}&lang=${lang}`)}`;
    const go = (q, label, about) => (q ? `<a href="${href(q)}" aria-label="${esc(`${label}: ${about}`)}">${esc(label)} →</a>` : '');
    container.innerHTML = `<section class="hero"><h1>${esc(T.title)}</h1><p class="lead">${esc(T.lead)} <a href="${BOOK}12-portal.html" target="_blank" rel="noopener" hreflang="es">${esc(T.book)} ↗</a></p></section>
      <ol class="te-things">${T.things.map(([a, b, l, q], i) => `<li class="card"><span class="card-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h2>${esc(a)}</h2><p>${esc(b)}</p>${go(q, l, a)}</li>`).join('')}</ol>
      <section><h2 class="te-h">${esc(T.planT)}</h2><p class="te-l">${esc(T.planL)}</p><div class="te-classes">${T.classes.map(([k, name, steps]) => `<article class="card"><p class="eyebrow">${esc(k)}</p><h3>${esc(name)}</h3><ol>${steps.map(([min, what, q, link]) => `<li><span class="te-min">${esc(min)} min</span><div><p>${esc(what)}</p>${q ? `<p class="te-ask"><strong>${esc(T.ask)}</strong> ${esc(q)}</p>` : ''}${go(link, T.open, what)}</div></li>`).join('')}</ol></article>`).join('')}</div></section>
      <section><h2 class="te-h">${esc(T.errT)}</h2><p class="te-l">${esc(T.errL)}</p><ul class="te-errors">${T.errors.map(([a, b, q]) => `<li class="card"><h3>${esc(a)}</h3><p>${esc(b)}</p>${go(q, T.open, a)}</li>`).join('')}</ul></section>`;
  }

  // ---- Modo proyector ----------------------------------------------------------

  const projecting = () => document.documentElement.classList.contains('projector');
  function setProjector(on) {
    document.documentElement.classList.toggle('projector', on);
    if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    document.querySelectorAll('[data-projector]').forEach((b) => { b.textContent = TEXT[document.documentElement.lang === 'en' ? 'en' : 'es'][on ? 'exit' : 'project']; b.setAttribute('aria-pressed', String(on)); });
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && projecting()) setProjector(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && projecting()) setProjector(false); });

  // ---- Descarga de gráficos ----------------------------------------------------

  const NS = 'http://www.w3.org/2000/svg';
  const PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'letter-spacing', 'visibility', 'display', 'paint-order'];

  function charts() {
    const main = [...document.querySelectorAll('main')].find((m) => !m.hidden);
    const names = new Map(); const T = TEXT[document.documentElement.lang === 'en' ? 'en' : 'es'];
    return [...main.querySelectorAll('svg')].filter((s) => s.getBoundingClientRect().width > 200 && !s.closest('[hidden], details:not([open])')).map((svg) => {
      const card = svg.closest('.card'); const h = card && card.querySelector('h2, h3');
      let name = h ? h.textContent.replace(/^\d+/, '').trim() : T.chart;
      const k = (names.get(name) || 0) + 1; names.set(name, k);
      if (k > 1) name += ` (${k})`;
      return { svg, name };
    });
  }

  /** Leyenda HTML que acompaña al gráfico: la más cercana antes que él, dentro de su tarjeta. */
  function legendOf(svg) {
    const card = svg.closest('.card'); if (!card) return [];
    const uls = [...card.querySelectorAll('ul.legend')].filter((u) => u.compareDocumentPosition(svg) & Node.DOCUMENT_POSITION_FOLLOWING);
    const own = uls.pop(); if (!own) return [];
    // Si entre la leyenda y este gráfico hay otro, la leyenda es del otro.
    const between = [...card.querySelectorAll('svg')].some((s) => s !== svg && (own.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING) && (s.compareDocumentPosition(svg) & Node.DOCUMENT_POSITION_FOLLOWING));
    return between ? [] : [...own.children].map((li) => ({ text: li.textContent, color: li.firstElementChild ? getComputedStyle(li.firstElementChild).backgroundColor : '#888', box: Boolean(li.querySelector('.swatch-box')) }));
  }

  /** SVG independiente: estilos calculados dentro de cada elemento, tema claro, fondo blanco y leyenda. */
  function standalone(svg) {
    const html = document.documentElement; const theme = html.dataset.theme;
    html.dataset.theme = 'light';
    try {
      const vb = svg.viewBox.baseVal; const box = vb && vb.width ? { x: vb.x, y: vb.y, w: vb.width, h: vb.height } : { x: 0, y: 0, w: svg.clientWidth, h: svg.clientHeight };
      const out = svg.cloneNode(true);
      const from = [svg, ...svg.querySelectorAll('*')]; const to = [out, ...out.querySelectorAll('*')];
      from.forEach((n, i) => { const cs = getComputedStyle(n); for (const p of PROPS) { const v = cs.getPropertyValue(p); if (v) to[i].style.setProperty(p, v); } to[i].removeAttribute('class'); to[i].removeAttribute('tabindex'); });
      const ink = getComputedStyle(html).getPropertyValue('--ink').trim();
      const g = document.createElementNS(NS, 'g'); let x = 12; let y = 16; const items = legendOf(svg);
      const ctx = document.createElement('canvas').getContext('2d'); ctx.font = '13px sans-serif';
      const put = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text) n.textContent = text; g.append(n); };
      for (const it of items) {
        const w = 24 + ctx.measureText(it.text).width * 1.08 + 18;
        if (x + w > box.w && x > 12) { x = 12; y += 20; }
        put('rect', it.box ? { x, y: y - 9, width: 12, height: 10, rx: 2, fill: it.color } : { x, y: y - 5, width: 16, height: 2.5, fill: it.color });
        put('text', { x: x + 22, y, 'font-size': 13, 'font-family': 'Arial, Helvetica, sans-serif', fill: ink }, it.text);
        x += w;
      }
      const top = items.length ? y + 12 : 0;
      g.setAttribute('transform', `translate(${box.x},${box.y - top})`);
      const bg = document.createElementNS(NS, 'rect');
      for (const [k, v] of Object.entries({ x: box.x, y: box.y - top, width: box.w, height: box.h + top, fill: '#ffffff' })) bg.setAttribute(k, v);
      out.prepend(bg); out.append(g);
      out.setAttribute('xmlns', NS); out.setAttribute('viewBox', `${box.x} ${box.y - top} ${box.w} ${box.h + top}`);
      out.setAttribute('width', box.w); out.setAttribute('height', box.h + top); out.style.removeProperty('display');
      return { xml: `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(out)}`, w: box.w, h: box.h + top };
    } finally { if (theme) html.dataset.theme = theme; else delete html.dataset.theme; }
  }

  function save(blob, name) {
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'grafico';

  function toPng(d) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => { const c = document.createElement('canvas'); c.width = Math.round(d.w * 2); c.height = Math.round(d.h * 2); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'); };
      img.onerror = reject;
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(d.xml)}`;
    });
  }

  function fillMenu(menu) {
    const T = TEXT[document.documentElement.lang === 'en' ? 'en' : 'es']; menu.textContent = '';
    const list = charts();
    if (!list.length) { menu.textContent = T.none; return; }
    for (const { svg, name } of list) {
      const row = document.createElement('div'); row.append(Object.assign(document.createElement('span'), { textContent: name }));
      for (const kind of ['SVG', 'PNG']) {
        const b = Object.assign(document.createElement('button'), { type: 'button', className: 'btn', textContent: kind });
        b.setAttribute('aria-label', `${name}, ${kind}`);
        b.addEventListener('click', async () => {
          // El gráfico puede haberse redibujado con el menú abierto: se busca otra vez por su nombre.
          const cur = svg.isConnected ? svg : (charts().find((c) => c.name === name) || {}).svg; if (!cur) return;
          const d = standalone(cur);
          try { save(kind === 'SVG' ? new Blob([d.xml], { type: 'image/svg+xml' }) : await toPng(d), `${slug(name)}.${kind.toLowerCase()}`); } catch (e) { menu.append(Object.assign(document.createElement('p'), { textContent: T.failed })); }
        });
        row.append(b);
      }
      menu.append(row);
    }
  }

  /** Botones de clase para la barra de un módulo. */
  function tools(lang) {
    const T = TEXT[lang]; const box = document.createElement('div'); box.className = 'class-tools';
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'linkish', textContent: projecting() ? T.exit : T.project });
    b.dataset.projector = ''; b.setAttribute('aria-pressed', String(projecting())); b.addEventListener('click', () => setProjector(!projecting()));
    const d = document.createElement('details'); d.className = 'dl'; const menu = document.createElement('div'); menu.className = 'dl-menu';
    d.append(Object.assign(document.createElement('summary'), { textContent: T.dl }), menu);
    d.addEventListener('toggle', () => { if (d.open) fillMenu(menu); });
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && d.open) { d.open = false; d.firstElementChild.focus(); e.stopPropagation(); } });
    d.addEventListener('focusout', (e) => { if (e.relatedTarget && !d.contains(e.relatedTarget)) d.open = false; });
    box.append(b, d);
    return box;
  }
  document.addEventListener('click', (e) => document.querySelectorAll('.dl[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; }));

  root.PCClassroom = { TEXT, renderTeach, tools, setProjector, standalone, charts };
})(typeof window !== 'undefined' ? window : globalThis);
