/*
 * De los datos primarios a los índices: tres proyectos con su plan, sus partes de avance y sus
 * apuntes de coste. Cada apunte dice qué importe corresponde al trabajo hecho (count) y por qué.
 * Proyectos inventados. Periodos enteros; importes en euros.
 */
(function (root) {
  'use strict';

  const E = root.PCEngine || require('./engine.js');
  const PR = root.PCPractice || require('./practice.js');

  const u = (done, total, es, en) => ({ kind: 'units', done, total, unit: { es, en } });
  const ms = (...list) => ({ kind: 'milestones', list: list.map(([es, en, weight, done]) => ({ name: { es, en }, weight, done: Boolean(done) })) });
  const whole = (done) => ({ kind: 'whole', done });
  const act = (id, es, en, start, duration, budget, work) => ({ id, name: { es, en }, start, duration, budget, work });
  const cost = (actId, amount, count, type, es, en, whyEs, whyEn) => ({ act: actId, amount, count, type, text: { es, en }, why: { es: whyEs, en: whyEn } });

  const DONE = ['Es el coste de un trabajo ya hecho: cuenta entero.', 'It is the cost of work already done: it counts in full.'];
  const NOTE = ['Falta la factura, pero el trabajo está hecho y el EV ya lo incluye: cuenta entero.', 'The invoice is missing, but the work is done and already in EV: it counts in full.'];

  const CASES = [
    {
      id: 'fence', name: { es: 'Cercado de una finca', en: 'Fencing a field' }, unit: 'week', at: 3, verdict: 'lateOver',
      activities: [
        act('A', 'Replanteo y permisos', 'Setting out and permits', 0, 1, 600, whole(true)),
        act('B', 'Postes', 'Posts', 1, 2, 4000, u(50, 80, 'postes colocados', 'posts in place')),
        act('C', 'Malla', 'Wire mesh', 2, 3, 6000, u(40, 300, 'metros montados', 'metres installed')),
        act('D', 'Puerta y remates', 'Gate and finishing', 5, 1, 1400, whole(false)),
      ],
      entries: [
        cost('A', 650, 650, 'paid', 'Factura de la gestoría y del topógrafo', 'Invoice from the surveyor and permit agent', ...DONE),
        cost('B', 1600, 1000, 'paid', 'Factura de 80 postes, a 20 € cada uno', 'Invoice for 80 posts at €20 each', 'Se han colocado 50 postes: 50 · 20 = 1.000 €. Los otros 30 están en el almacén y su coste contará cuando se coloquen.', '50 posts are in place: 50 · 20 = €1,000. The other 30 are in storage and will count once placed.'),
        cost('B', 2000, 2000, 'paid', 'Factura de la cuadrilla por colocar 50 postes', 'Crew invoice for placing 50 posts', ...DONE),
        cost('C', 2400, 320, 'paid', 'Factura de 300 metros de malla, a 8 € el metro', 'Invoice for 300 metres of mesh at €8 per metre', 'Se han montado 40 metros: 40 · 8 = 320 €. El resto está acopiado.', '40 metres are installed: 40 · 8 = €320. The rest is in storage.'),
        cost('C', 580, 580, 'note', 'Parte de la cuadrilla por montar 40 metros, aún sin factura', 'Crew work note for installing 40 metres, not invoiced yet', ...NOTE),
      ],
    },
    {
      id: 'expo', name: { es: 'Exposición en una biblioteca', en: 'Library exhibition' }, unit: 'week', at: 4, verdict: 'lateNear',
      activities: [
        act('A', 'Guion', 'Script', 0, 2, 3000, ms(['Borrador', 'Draft', 40, 1], ['Revisión', 'Review', 30, 1], ['Versión final', 'Final version', 30, 0])),
        act('B', 'Paneles', 'Panels', 2, 3, 4500, u(8, 15, 'paneles aceptados', 'panels accepted')),
        act('C', 'Vitrinas', 'Display cases', 1, 4, 6000, ms(['Planos', 'Drawings', 20, 1], ['Fabricación', 'Manufacture', 50, 1], ['Entrega', 'Delivery', 30, 0])),
        act('D', 'Montaje', 'Assembly', 5, 2, 2500, whole(false)),
        act('E', 'Difusión', 'Promotion', 3, 4, 2000, u(2, 4, 'envíos hechos', 'mailings sent')),
      ],
      entries: [
        cost('A', 2520, 2520, 'paid', 'Partes de horas de la comisaria: 72 horas a 35 €', 'Curator timesheets: 72 hours at €35', ...DONE),
        cost('B', 2200, 2200, 'paid', 'Factura del diseñador por los 8 paneles aceptados', 'Designer invoice for the 8 accepted panels', ...DONE),
        cost('B', 900, 0, 'paid', 'Anticipo al diseñador por los 7 paneles que faltan', 'Advance payment to the designer for the 7 remaining panels', 'Es un pago por trabajo que aún no está hecho. Sale dinero de la caja, pero no es coste del trabajo realizado.', 'It pays for work not done yet. Cash goes out, but it is not a cost of the work performed.'),
        cost('C', 3600, 3600, 'paid', 'Factura del taller por la fabricación', 'Workshop invoice for the manufacture', ...DONE),
        cost('C', 750, 750, 'note', 'Albarán de los vidrios ya montados en las vitrinas, sin factura', 'Delivery note for glass already fitted in the cases, not invoiced', ...NOTE),
        cost('E', 800, 800, 'paid', 'Factura de los dos primeros envíos', 'Invoice for the first two mailings', ...DONE),
        cost('E', 640, 0, 'paid', 'Factura de los carteles de otra exposición, cargada por error', 'Invoice for posters of another exhibition, charged by mistake', 'No es de este proyecto. Hay que pedir que la cambien de sitio.', 'It does not belong to this project. Ask for it to be moved.'),
      ],
    },
    {
      id: 'park', name: { es: 'Sensores en un parque natural', en: 'Sensors in a nature park' }, unit: 'month', at: 5, verdict: 'aheadOver',
      activities: [
        act('A', 'Estudio previo', 'Preliminary study', 0, 2, 8000, whole(true)),
        act('B', 'Equipos', 'Devices', 1, 3, 24000, u(40, 40, 'equipos recibidos y probados', 'devices received and tested')),
        act('C', 'Instalación', 'Installation', 3, 4, 20000, u(26, 40, 'puntos instalados', 'points installed')),
        act('D', 'Plataforma de datos', 'Data platform', 2, 5, 15000, ms(['Diseño', 'Design', 20, 1], ['Recepción de datos', 'Data reception', 30, 1], ['Panel de control', 'Dashboard', 30, 1], ['Pruebas', 'Testing', 20, 0])),
        act('E', 'Formación', 'Training', 7, 2, 5000, whole(false)),
      ],
      entries: [
        cost('A', 7200, 7200, 'paid', 'Factura de la consultora, sin IVA', 'Consultancy invoice, VAT excluded', ...DONE),
        cost('B', 31460, 26000, 'paid', 'Factura de los 40 equipos recibidos y probados, con el 21 % de IVA incluido', 'Invoice for the 40 devices received and tested, 21% VAT included', 'El presupuesto está sin IVA y el coste debe estar igual: 31.460 / 1,21 = 26.000 €.', 'The budget excludes VAT and the cost must do the same: 31,460 / 1.21 = €26,000.'),
        cost('C', 17000, 17000, 'note', 'Certificación de la contrata por los 26 puntos instalados, pendiente de facturar', 'Contractor certificate for the 26 installed points, not invoiced yet', ...NOTE),
        cost('D', 11250, 11250, 'paid', 'Partes de horas de programación: 250 horas a 45 €', 'Programming timesheets: 250 hours at €45', ...DONE),
        cost('D', 1200, 200, 'paid', 'Licencia anual de la plataforma, en uso durante los dos últimos meses', 'Yearly platform licence, in use for the last two months', 'Cuentan los dos meses usados: 1.200 · 2/12 = 200 €. El resto es de meses que no han llegado.', 'The two months used count: 1,200 · 2/12 = €200. The rest belongs to months still to come.'),
      ],
    },
  ];

  const byId = (id) => CASES.find((c) => c.id === id) || null;

  /** Porcentaje completado (0 a 1) según lo que dice el parte. */
  function progress(w) {
    if (w.kind === 'units') return w.done / w.total;
    if (w.kind === 'milestones') return w.list.reduce((s, x) => s + (x.done ? x.weight : 0), 0) / 100;
    return w.done ? 1 : 0;
  }

  const acOf = (c, id) => c.entries.reduce((s, x) => s + (x.act === id ? x.count : 0), 0);

  /** Proyecto para el motor, con los datos solo en la fecha de control. */
  function toProject(c) {
    const at = (v) => { const a = new Array(c.at).fill(0); a[c.at - 1] = v; return a; };
    return {
      source: 'custom', exampleId: null, name: c.name, unit: c.unit, currency: 'EUR', historyKnown: false,
      activities: c.activities.map((a) => ({ id: a.id, name: a.name, start: a.start, duration: a.duration, budget: a.budget, pc: at(progress(a.work)), ac: at(acOf(c, a.id)) })),
    };
  }

  /** Lo que saldría si se sumaran los pagos anotados en la contabilidad. */
  const paid = (c) => c.entries.reduce((s, x) => s + (x.type === 'paid' ? x.amount : 0), 0);

  /**
   * Casillas del ejercicio, por pasos: { key, step, kind, truth, wrong: [[id, valor]] }.
   * wrong son los errores típicos que el corrector reconoce.
   */
  function cells(c) {
    const p = toProject(c); const m = E.metricsAt(p, c.at);
    const out = [];
    const add = (key, step, kind, truth, wrong = []) => out.push({ key, step, kind, truth, wrong });
    const elapsed = (a) => Math.min(a.duration, Math.max(0, c.at - a.start));
    for (const a of c.activities) add(`pv_${a.id}`, 1, 'money', a.budget * elapsed(a) / a.duration, [['allBudget', a.budget]]);
    add('PV', 1, 'money', m.PV, [['bac', m.BAC]]);
    for (const a of c.activities) {
      const pc = progress(a.work); const pv = a.budget * elapsed(a) / a.duration;
      add(`pc_${a.id}`, 2, 'pct', pc * 100, [['timeAsProgress', 100 * elapsed(a) / a.duration]]);
      add(`ev_${a.id}`, 2, 'money', a.budget * pc, [['evIsPv', pv]]);
    }
    add('EV', 2, 'money', m.EV, [['evIsPv', m.PV]]);
    c.entries.forEach((x, i) => add(`c_${i}`, 3, 'money', x.count, [['wholeEntry', x.amount], ['noInvoice', x.type === 'note' ? 0 : NaN]]));
    add('AC', 3, 'money', m.AC, [['cash', paid(c)]]);
    add('CV', 4, 'money', m.CV, [['sign', -m.CV]]);
    add('SV', 4, 'money', m.SV, [['sign', -m.SV]]);
    add('CPI', 4, 'ratio', m.CPI, [['inverted', 1 / m.CPI], ['cpiPv', m.EV / m.PV]]);
    add('SPI', 4, 'ratio', m.SPI, [['inverted', 1 / m.SPI], ['spiAc', m.EV / m.AC]]);
    add('ES', 4, 'time', m.ES, [['noInterp', Math.floor(m.ES)]]);
    add('SPIt', 4, 'ratio', m.SPIt, [['inverted', 1 / m.SPIt], ['spiInstead', m.SPI]]);
    add('EAC', 4, 'money', m.costEAC.cpi, [['times', m.BAC * m.CPI], ['eacPlan', m.costEAC.pf1]]);
    return out;
  }

  const TOL = { pct: 0.5 };
  const within = (x, ref, kind) => (TOL[kind] ? Number.isFinite(ref) && Math.abs(x - ref) <= TOL[kind] + 1e-9 : PR.within(x, ref, kind));

  /** Corrige: { clave: { status: 'empty' | 'ok' | 'wrong', truth, mistake? } }. */
  function check(c, answers, step) {
    const out = {};
    for (const q of cells(c)) {
      if (step && q.step !== step) continue;
      const x = answers[q.key];
      if (x === null || x === undefined || !Number.isFinite(x)) { out[q.key] = { status: 'empty', truth: q.truth }; continue; }
      if (within(x, q.truth, q.kind)) { out[q.key] = { status: 'ok', truth: q.truth }; continue; }
      const hit = q.wrong.find(([, v]) => within(x, v, q.kind));
      out[q.key] = { status: 'wrong', truth: q.truth, ...(hit ? { mistake: hit[0] } : {}) };
    }
    return out;
  }

  const VERDICTS = ['lateOver', 'lateNear', 'aheadOver', 'onTrack'];
  const api = { CASES, VERDICTS, byId, progress, acOf, toProject, paid, cells, check };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PCPrimary = api;
})(this);
