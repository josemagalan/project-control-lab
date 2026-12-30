/*
 * Reglas para convertir el estado de una actividad en valor ganado, y control de cambios.
 */
(function (root) {
  'use strict';

  const E = root.PCEngine || require('./engine.js');
  const N = root.PCNetwork || require('./network.js');
  const EPS = 1e-9;

  // Crédito que da cada regla a una actividad con un avance real pc (0..1).
  const RULES = {
    pct: (pc) => pc,
    r0: (pc) => (pc >= 1 - EPS ? 1 : 0),
    r25: (pc) => (pc >= 1 - EPS ? 1 : pc > EPS ? 0.25 : 0),
    r50: (pc) => (pc >= 1 - EPS ? 1 : pc > EPS ? 0.5 : 0),
    ms: (pc) => Math.floor(pc * 4 + 1e-6) / 4, // cuatro hitos iguales
  };
  const RULE_KEYS = Object.keys(RULES);

  /** Copia del proyecto con el avance informado por la regla, solo hasta AT. */
  function apply(project, AT, rule, optimism = 0) {
    return {
      ...project,
      activities: project.activities.map((a) => {
        const pc = E.pcAt(a, AT);
        const real = pc > EPS && pc < 1 - EPS ? Math.min(0.99, pc + optimism) : pc;
        const v = RULES[rule](real);
        return { ...a, pc: new Array(AT).fill(0).map((_, k) => (k === AT - 1 ? v : 0)), ac: a.ac.slice(0, AT) };
      }),
    };
  }

  const metrics = (project, AT, rule, optimism) => E.metricsAt(apply(project, AT, rule, optimism), AT);

  /** Índices si se añade una partida de esfuerzo continuo (EV = PV siempre) de tamaño share · BAC. */
  function withLOE(m, share) {
    const loe = m.BAC * share * Math.min(1, m.AT / m.PD);
    const spent = m.BAC * share * (m.AT / m.PD); // si el proyecto se alarga, sigue costando y ya no gana valor
    return { PV: m.PV + loe, EV: m.EV + loe, AC: m.AC + spent, SPI: (m.EV + loe) / (m.PV + loe), CPI: (m.EV + loe) / (m.AC + spent) };
  }

  // Cambio de alcance de cada proyecto: una actividad nueva entre `after` y `before`.
  const CHANGES = {
    nave: { AT: 4, id: 'E', name: { es: 'Puerta de carga', en: 'Loading door' }, duration: 1, budget: 3000, after: ['B'], before: ['D'] },
    electrona: { AT: 10, id: 'L', name: { es: 'Ensayo de calidad', en: 'Quality test' }, duration: 2, budget: 3000, after: ['J'], before: ['K'] },
  };

  /**
   * Tres formas de tratar un trabajo nuevo pedido en AT:
   *   approved: línea base nueva con la actividad añadida; lo medido hasta hoy no cambia.
   *   silent:   se hace sin cambiar la línea base; cuesta dinero y tiempo, pero no gana valor.
   *   rubber:   se copia la realidad en el plan: las desviaciones desaparecen de los índices.
   * Previsión: lo que falta cuesta y dura lo previsto (factor 1).
   */
  function change(project, key, how) {
    const c = CHANGES[key];
    const AT = c.AT;
    const m = E.metricsAt(project, AT);
    const zeros = project.activities[0].pc.map(() => 0);
    const extra = { id: c.id, name: c.name, start: 0, duration: c.duration, budget: c.budget, pred: c.after, pc: zeros, ac: zeros };
    const acts = project.activities.map((a) => (c.before.includes(a.id) ? { ...a, pred: a.pred.filter((p) => !c.after.includes(p)).concat(c.id) } : a)).concat(extra);
    const withNew = { ...project, activities: N.toActivities(acts) };
    const end0 = N.status(project, AT).end;
    const end1 = N.status(withNew, AT).end;
    const base = { AT, extra: c, before: m, end0, end: end1 };
    if (how === 'approved') {
      const m1 = E.metricsAt(withNew, AT);
      return { ...base, BAC: m1.BAC, PD: m1.PD, PV: m1.PV, EV: m1.EV, AC: m1.AC, CPI: m1.CPI, SPI: m1.SPI, SPIt: m1.SPIt, eac: m1.costEAC.pf1 };
    }
    const eac = m.costEAC.pf1 + c.budget;
    if (how === 'silent') return { ...base, BAC: m.BAC, PD: m.PD, PV: m.PV, EV: m.EV, AC: m.AC, CPI: m.CPI, SPI: m.SPI, SPIt: m.SPIt, eac };
    return { ...base, BAC: eac, PD: end1, PV: m.AC, EV: m.AC, AC: m.AC, CPI: 1, SPI: 1, SPIt: 1, eac };
  }

  const api = { RULES, RULE_KEYS, apply, metrics, withLOE, CHANGES, change };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PCMeasure = api;
})(this);
