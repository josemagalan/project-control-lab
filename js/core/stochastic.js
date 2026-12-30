/*
 * Control con incertidumbre: simulación de Monte Carlo del plan con duraciones y costes variables,
 * tiempo y coste según el trabajo hecho (tríadas de Acebes et al., 2014, 2015), rareza conjunta,
 * probabilidad de cumplir, actividades que más pesan e índices de control SCoI y CCoI
 * (Pajares y López-Paredes, 2011). Semilla fija: los mismos datos dan siempre el mismo resultado.
 */
(function (root) {
  'use strict';

  const E = root.PCEngine || require('./engine.js');
  const N = root.PCNetwork || require('./network.js');
  const P = root.PCProject || require('./project.js');
  const RUNS = 10000;
  const EXAMPLES = ['nave', 'late', 'electrona']; // las que se pueden programar desde sus precedencias
  const DEFAULTS = { lo: 15, hi: 40, rho: 0, lk: 1 };

  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Inversa de la triangular (a, 1, b) con moda en 1. */
  function triangular(u, a, b) {
    if (b - a < 1e-12) return 1;
    const c = (1 - a) / (b - a);
    return u < c ? a + Math.sqrt(u * (b - a) * (1 - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - 1));
  }

  const quantile = (v, p) => {
    const s = Float64Array.from(v).sort();
    const h = (s.length - 1) * p; const i = Math.floor(h);
    return s[i] + (h - i) * ((s[i + 1] ?? s[i]) - s[i]);
  };
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  const below = (v, x) => v.filter((y) => y <= x + 1e-9).length / v.length;
  function corr(a, b) {
    const ma = mean(a); const mb = mean(b); let ab = 0; let aa = 0; let bb = 0;
    for (let i = 0; i < a.length; i++) { const x = a[i] - ma; const y = b[i] - mb; ab += x * y; aa += x * x; bb += y * y; }
    return aa < 1e-12 || bb < 1e-12 ? 0 : ab / Math.sqrt(aa * bb);
  }

  /** Fechas de una ejecución: d = duraciones por actividad, en orden topológico. */
  function dates(net, d) {
    const start = new Array(d.length); let T = 0;
    for (const i of net.order) {
      let s = 0;
      for (const p of net.pred[i]) s = Math.max(s, start[p] + d[p]);
      start[i] = s; T = Math.max(T, s + d[i]);
    }
    return { start, T };
  }

  function network(acts) {
    const idx = new Map(acts.map((a, i) => [a.id, i]));
    return { order: N.topo(acts).map((id) => idx.get(id)), pred: acts.map((a) => (a.pred || []).map((p) => idx.get(p))) };
  }

  const done = (r, i, t) => Math.min(1, Math.max(0, (t - r.start[i]) / r.d[i]));

  /**
   * opt: { lo, hi: % que una actividad puede acortarse o alargarse; rho: % de las veces que comparte
   * la suerte común; lk: 1 si su coste varía con su duración }. → { acts, BAC, PD, runs, T, C }
   */
  function simulate(exampleId, opt = {}, runs = RUNS, seed = 11) {
    const o = { ...DEFAULTS, ...opt };
    const acts = P.fromExample(exampleId).activities; const net = network(acts); const r = rng(seed);
    const a = 1 - o.lo / 100; const b = 1 + o.hi / 100;
    const out = [];
    for (let k = 0; k < runs; k++) {
      const common = r();
      const f = acts.map(() => { const own = r(); return triangular(r() * 100 < o.rho ? common : own, a, b); });
      const g = acts.map(() => { const own = r(); return o.lk ? triangular(own, 0.95, 1.05) : triangular(own, a, b); });
      const d = acts.map((x, i) => x.duration * f[i]);
      const c = acts.map((x, i) => x.budget * (o.lk ? f[i] : 1) * g[i]);
      const s = dates(net, d);
      out.push({ f, d, c, start: s.start, T: s.T, C: c.reduce((x, y) => x + y, 0) });
    }
    return { opt: o, acts, net, BAC: acts.reduce((s, x) => s + x.budget, 0), PD: dates(net, acts.map((x) => x.duration)).T, runs: out, T: out.map((x) => x.T), C: out.map((x) => x.C) };
  }

  /** Tiempo y coste con los que una ejecución llega a la fracción x del trabajo (EV/BAC). */
  function reach(sim, r, x) {
    let lo = 0; let hi = r.T; const goal = x * sim.BAC;
    for (let k = 0; k < 22; k++) {
      const m = (lo + hi) / 2; let ev = 0;
      for (let i = 0; i < sim.acts.length; i++) ev += sim.acts[i].budget * done(r, i, m);
      if (ev < goal - 1e-6) lo = m; else hi = m;
    }
    let c = 0;
    for (let i = 0; i < sim.acts.length; i++) c += r.c[i] * done(r, i, hi);
    return { t: hi, c };
  }

  /** Bandas de tiempo y coste para varios niveles de trabajo hecho. p: probabilidad central. */
  function bands(sim, p = 0.8, levels = 20, sample = 3000) {
    const q = (1 - p) / 2; const out = [{ x: 0, t: [0, 0], c: [0, 0] }];
    for (let k = 1; k <= levels; k++) {
      const pts = sim.runs.slice(0, sample).map((r) => reach(sim, r, k / levels));
      const t = pts.map((v) => v.t); const c = pts.map((v) => v.c);
      out.push({ x: k / levels, t: [quantile(t, q), quantile(t, 1 - q)], c: [quantile(c, q), quantile(c, 1 - q)] });
    }
    return out;
  }

  /**
   * Compara un estado { x, t, c } con las ejecuciones que llegaron a ese mismo x. rarity: parte de las
   * ejecuciones que están en zonas con menos vecinas que la del estado; por debajo de 0,05 es anómalo.
   */
  function compare(sim, state) {
    const pts = sim.runs.map((r) => reach(sim, r, state.x));
    const t = pts.map((v) => v.t); const c = pts.map((v) => v.c);
    const sd = (v) => { const m = mean(v); return Math.sqrt(mean(v.map((y) => (y - m) ** 2))) || 1e-9; };
    const wt = 0.35 * sd(t); const wc = 0.35 * sd(c);
    const near = (q) => { const o = []; for (let i = 0; i < pts.length; i++) if (Math.abs(pts[i].t - q.t) < wt && Math.abs(pts[i].c - q.c) < wc) o.push(i); return o; };
    const mine = near(state);
    const ref = pts.slice(0, 400).map((q) => near(q).length);
    return {
      pts, near: mine, rarity: ref.filter((n) => n <= mine.length).length / ref.length,
      t: { rank: below(t, state.t), lo: quantile(t, 0.1), hi: quantile(t, 0.9) },
      c: { rank: below(c, state.c), lo: quantile(c, 0.1), hi: quantile(c, 0.9) },
    };
  }

  /** Probabilidad de cumplir entre las ejecuciones parecidas, o null si hay menos de 60. */
  function chances(sim, near, deadline, budget) {
    if (near.length < 60) return null;
    const r = near.map((i) => sim.runs[i]);
    const T = r.map((x) => x.T); const C = r.map((x) => x.C);
    return { n: r.length, time: below(T, deadline), cost: below(C, budget), both: r.filter((x) => x.T <= deadline + 1e-9 && x.C <= budget + 1e-9).length / r.length, T: [quantile(T, 0.1), quantile(T, 0.9)], C: [quantile(C, 0.1), quantile(C, 0.9)] };
  }

  /** Correlación de la duración y el coste de cada actividad con los del proyecto. */
  const drivers = (sim) => sim.acts.map((a, i) => ({ id: a.id, name: a.name, time: corr(sim.runs.map((r) => r.d[i]), sim.T), cost: corr(sim.runs.map((r) => r.c[i]), sim.C) }));

  /**
   * Índices de control de Pajares y López-Paredes. El colchón es el percentil p menos la media, y se
   * reparte en cada periodo en proporción al riesgo que el plan elimina en él (línea base de riesgo:
   * varianza de lo que falta, suponiendo que hasta entonces todo fue según el plan).
   */
  function controlIndices(sim, project, last, p = 0.9) {
    const plan = dates(sim.net, sim.acts.map((x) => x.duration));
    const PR = { start: plan.start, d: sim.acts.map((x) => x.duration) };
    const T = Math.round(sim.PD); const varT = []; const varC = [];
    const v = (a) => { const m = mean(a); return mean(a.map((y) => (y - m) ** 2)); };
    for (let t = 0; t <= T; t++) {
      const k = sim.acts.map((_, i) => done(PR, i, t));
      const ds = []; const cs = [];
      for (const r of sim.runs) {
        ds.push(dates(sim.net, sim.acts.map((x, i) => x.duration * k[i] + r.d[i] * (1 - k[i]))).T);
        cs.push(sim.acts.reduce((s, x, i) => s + x.budget * k[i] + r.c[i] * (1 - k[i]), 0));
      }
      varT.push(v(ds)); varC.push(v(cs));
    }
    const SP = quantile(sim.T, p) - mean(sim.T); const CP = quantile(sim.C, p) - mean(sim.C);
    const acc = (V, B) => V.map((x) => (V[0] > 0 ? (B * (V[0] - x)) / V[0] : 0));
    const AS = acc(varT, SP); const AC = acc(varC, CP);
    const at = (A, t) => { const c = Math.min(T, Math.max(0, t)); const i = Math.floor(c); return A[i] + (c - i) * ((A[i + 1] ?? A[i]) - A[i]); };
    const rows = [];
    for (let t = 1; t <= last; t++) {
      const m = E.metricsAt(project, t);
      rows.push({ t, SVt: m.SVt, ASBf: at(AS, t), SCoI: at(AS, t) + m.SVt, CV: m.CV, ACBf: at(AC, m.ES), CCoI: at(AC, m.ES) + m.CV });
    }
    return { SPBf: SP, CPBf: CP, rows };
  }

  const api = { RUNS, EXAMPLES, DEFAULTS, triangular, quantile, below, simulate, reach, bands, compare, chances, drivers, controlIndices };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PCStochastic = api;
})(this);
