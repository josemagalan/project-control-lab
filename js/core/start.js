/*
 * Módulo «¿Cómo va el proyecto?»: por qué el gasto, comparado con el plan, no dice cómo va.
 *
 * Una nave pequeña, al final de la semana 4. Tres obras con el mismo plan y el mismo gasto, y
 * distinto trabajo hecho. El plan es el del escenario del camino crítico (advanced.js):
 *   A Cimentación (3) → B Estructura (4) → D Montaje (2); C Fabricación en taller (5) → D.
 */
(function (root) {
  'use strict';

  const E = root.PCEngine || require('./engine.js');

  const WEEK = 4;
  const PLAN = [
    { id: 'A', name: { es: 'Cimentación', en: 'Foundations' }, start: 0, duration: 3, budget: 3000 },
    { id: 'B', name: { es: 'Estructura', en: 'Structure' }, start: 3, duration: 4, budget: 6000 },
    { id: 'C', name: { es: 'Fabricación en taller', en: 'Off-site fabrication' }, start: 0, duration: 5, budget: 15000 },
    { id: 'D', name: { es: 'Montaje y acabados', en: 'Assembly and finishes' }, start: 7, duration: 2, budget: 4000 },
  ];
  // Fracción hecha y gasto acumulado de cada actividad al final de la semana 4.
  const SITES = {
    1: { pc: [1, 0.25, 0.8, 0], ac: [2700, 1400, 10900, 0], answer: 'saving' },
    2: { pc: [1, 0, 0.8, 0], ac: [3000, 0, 12000, 0], answer: 'late' },
    3: { pc: [1, 0, 0.6, 0], ac: [3600, 0, 11400, 0], answer: 'lateOver' },
  };
  const PREDECESSORS = { A: [], B: ['A'], C: [], D: ['B', 'C'] };
  const PLANNED_END = Math.max(...PLAN.map((a) => a.start + a.duration));
  const BUDGET = PLAN.reduce((s, a) => s + a.budget, 0);
  const PLANNED = PLAN.reduce((s, a) => s + E.pvActivity(a, WEEK), 0);
  const STEP = 500;

  /** Foto de una obra: por actividad, lo previsto, lo hecho (a precio de presupuesto) y lo gastado. */
  function site(id) {
    const s = SITES[id];
    const rows = PLAN.map((a, i) => ({
      ...a, planned: E.pvActivity(a, WEEK), plannedPc: E.pvActivity(a, WEEK) / a.budget,
      pc: s.pc[i], done: a.budget * s.pc[i], spent: s.ac[i],
    }));
    const sum = (k) => rows.reduce((t, r) => t + r[k], 0);
    return { id: Number(id), rows, planned: sum('planned'), done: sum('done'), spent: sum('spent'), answer: s.answer };
  }

  /** Semana de entrega si lo que falta dura lo previsto: es lo que dice el informe de calendario. */
  function delivery(id) {
    const end = {};
    PLAN.forEach((a, i) => { // PLAN está en orden de precedencia
      const left = (1 - SITES[id].pc[i]) * a.duration;
      end[a.id] = left > 0 ? Math.max(WEEK, ...PREDECESSORS[a.id].map((p) => end[p])) + left : WEEK;
    });
    return Math.max(...Object.values(end));
  }

  /**
   * gasto − plan = (gasto − hecho) + (hecho − plan)
   * cost > 0: lo hecho ha costado de más. work > 0: se ha hecho más trabajo del previsto.
   */
  function decompose(planned, done, spent) {
    return { diff: spent - planned, cost: spent - done, work: done - planned };
  }

  const sign = (x, lo, mid, hi) => (Math.abs(x) < 0.5 ? mid : x < 0 ? lo : hi);
  function diagnose(planned, done, spent) {
    const d = decompose(planned, done, spent);
    return { cost: sign(d.cost, 'under', 'on', 'over'), time: sign(d.work, 'behind', 'on', 'ahead') };
  }

  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Caso de práctica reproducible: tres cantidades múltiplos de 1.000. */
  function practiceCase(seed) {
    const r = rng(seed);
    const planned = 1000 * (20 + Math.floor(r() * 60));
    const shift = () => 1000 * Math.round((r() * 2 - 1) * 8);
    const done = planned + shift();
    const spent = r() < 0.2 ? planned : done + shift(); // a veces, gasto y plan coinciden
    return { seed, planned, done, spent, ...diagnose(planned, done, spent) };
  }

  const clampStep = (v, dflt) => {
    if (v === null || v === undefined || v === '') return dflt; // Number(null) es 0
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.min(BUDGET, Math.round(n / STEP) * STEP)) : dflt;
  };

  const api = { WEEK, PLAN, SITES, BUDGET, PLANNED, PLANNED_END, STEP, site, delivery, decompose, diagnose, practiceCase, clampStep };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PCStart = api;
})(this);
