/*
 * Precedencias: programación de un plan (pasada adelante y atrás) y seguimiento de la red en una
 * fecha de control. Precedencias fin-comienzo, sin desfases, periodos enteros.
 */
(function (root) {
  'use strict';

  const E = root.PCEngine || require('./engine.js');
  const EPS = 1e-9;

  /** «A, C» → ['A', 'C'] (sin repetidos). */
  const parsePred = (s) => [...new Set(String(s || '').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean))];

  /** Orden topológico, o null si hay un ciclo. */
  function topo(acts) {
    const left = new Map(acts.map((a) => [a.id, new Set(a.pred || [])]));
    const out = [];
    while (left.size) {
      const free = [...left].filter(([, p]) => p.size === 0).map(([id]) => id);
      if (!free.length) return null;
      for (const id of free) { left.delete(id); out.push(id); }
      for (const p of left.values()) for (const id of free) p.delete(id);
    }
    return out;
  }

  /** Errores de la tabla: { key, id, pred? }. */
  function check(acts) {
    const ids = new Set(acts.map((a) => a.id));
    for (const a of acts) for (const p of a.pred || []) {
      if (p === a.id) return { key: 'self', id: a.id };
      if (!ids.has(p)) return { key: 'missing', id: a.id, pred: p };
    }
    return topo(acts) ? null : { key: 'cycle', id: '' };
  }

  /**
   * Programa la red. fixed (opcional): { id: { start, finish } } para las actividades con fechas ya
   * conocidas; from: ninguna otra puede empezar antes.
   * → { PD, byId: { id: { es, ef, ls, lf, tf, critical } } }
   */
  function schedule(acts, { duration = (a) => a.duration, fixed = {}, from = 0 } = {}) {
    const order = topo(acts);
    if (!order) return null;
    const map = new Map(acts.map((a) => [a.id, a]));
    const r = {};
    for (const id of order) {
      const a = map.get(id);
      const f = fixed[id];
      const es = f ? f.start : Math.max(from, 0, ...(a.pred || []).map((p) => r[p].ef));
      r[id] = { es, ef: f ? f.finish : es + duration(a) };
    }
    const PD = Math.max(...Object.values(r).map((x) => x.ef));
    for (const id of [...order].reverse()) {
      const succ = acts.filter((a) => (a.pred || []).includes(id)).map((a) => r[a.id].ls);
      const lf = Math.min(PD, ...succ);
      r[id].lf = lf;
      r[id].ls = lf - (r[id].ef - r[id].es);
      r[id].tf = lf - r[id].ef;
      r[id].critical = r[id].tf < EPS;
    }
    return { PD, byId: r };
  }

  /** Actividades del motor con su comienzo en las fechas tempranas o tardías. */
  function toActivities(acts, mode = 'early') {
    const s = schedule(acts);
    return acts.map((a) => ({ ...a, start: mode === 'late' ? s.byId[a.id].ls : s.byId[a.id].es }));
  }

  /** Presupuesto acumulado en t = 0..PD para una tabla ya programada. */
  function curve(acts) {
    const p = { activities: acts };
    const PD = E.plannedDuration(p);
    return Array.from({ length: PD + 1 }, (_, t) => E.pv(p, t));
  }

  /**
   * Estado de la red en AT. pace: 'plan' (lo que falta dura lo previsto) o 'own' (cada actividad
   * empezada sigue a su propio ritmo). Lo que queda se redondea a periodos enteros.
   * → { PD, end, rows: [{ id, state, pc, planFinish, finish, delay, slack, margin, critical }] }
   *   slack: holgura total del plan; margin: holgura que le queda respecto al final previsto ahora.
   */
  function status(project, AT, pace = 'plan') {
    const acts = project.activities;
    if (acts.some((a) => !a.pred)) return null;
    const plan = schedule(acts);
    const fixed = {};
    const state = {};
    for (const a of acts) {
      const pc = E.pcAt(a, AT);
      let started = null; let done = null;
      for (let t = 1; t <= Math.min(AT, a.pc.length); t++) {
        if (started === null && a.pc[t - 1] > EPS) started = t - 1;
        if (done === null && a.pc[t - 1] >= 1 - EPS) done = t;
      }
      state[a.id] = done !== null ? 'done' : started !== null ? 'doing' : 'todo';
      if (done !== null) fixed[a.id] = { start: started, finish: done };
      else if (started !== null) {
        const left = pace === 'own' ? ((AT - started) / pc) * (1 - pc) : a.duration * (1 - pc);
        fixed[a.id] = { start: started, finish: AT + Math.ceil(left - 1e-6) };
      }
    }
    const now = schedule(acts, { fixed, from: AT });
    return {
      PD: plan.PD, end: now.PD,
      rows: acts.map((a) => {
        const p = plan.byId[a.id]; const n = now.byId[a.id];
        return {
          id: a.id, name: a.name, state: state[a.id], pc: E.pcAt(a, AT), planFinish: p.ef, start: n.es, finish: n.ef,
          delay: n.ef - p.ef, slack: p.tf, margin: n.tf, critical: state[a.id] !== 'done' && n.critical, planCritical: p.critical,
        };
      }),
    };
  }

  const api = { parsePred, topo, check, schedule, toActivities, curve, status };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PCNetwork = api;
})(this);
