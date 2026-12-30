/*
 * Módulo avanzado «Control con incertidumbre». Es el único que usa simulación.
 * URL: ex, at, lo, hi, rho, lk (modelo); m (real | own), ox, ot, oc (estado propio); dl, bu (objetivos).
 */
(function (root) {
  'use strict';

  const E = root.PCEngine; const F = root.PCFormat; const K = root.PCKit; const P = root.PCProject; const X = root.PCExamples; const Q = root.PCLab; const R = root.PCStochastic; const G = root.PCStochCharts;
  const MODEL = { lo: [0, 40, 5], hi: [0, 100, 5], rho: [0, 100, 10] };
  const S = { ex: 'nave', at: 4, ...R.DEFAULTS, m: 'real', ox: 50, ot: null, oc: null, dl: null, bu: null };
  const RD = () => E.actualDuration(X.byId(S.ex));
  const cache = {};
  const memo = (slot, key, f) => { if (!cache[slot] || cache[slot].key !== key) cache[slot] = { key, v: f() }; return cache[slot].v; };

  function setFromHash(h) {
    const num = (k, lo, hi) => { const v = parseFloat(h.get(k)); return v >= lo && v <= hi ? v : null; };
    if (R.EXAMPLES.includes(h.get('ex'))) {
      if (h.get('ex') !== S.ex) Object.assign(S, { ot: null, oc: null, dl: null, bu: null });
      S.ex = h.get('ex');
    }
    for (const [k, [lo, hi]] of Object.entries(MODEL)) { const v = num(k, lo, hi); if (v !== null) S[k] = v; }
    if (['0', '1'].includes(h.get('lk'))) S.lk = Number(h.get('lk'));
    if (['real', 'own'].includes(h.get('m'))) S.m = h.get('m');
    const ox = num('ox', 10, 90); if (ox !== null) S.ox = ox;
    for (const k of ['ot', 'oc', 'dl', 'bu']) { const v = num(k, 0, 1e7); if (v !== null) S[k] = v; }
    const at = parseInt(h.get('at'), 10); if (at >= 1) S.at = at;
    S.at = Math.min(S.at, RD());
  }
  const params = () => Object.fromEntries(Object.entries(S).filter(([k, v]) => v !== null && (S.m === 'own' || !['ox', 'ot', 'oc'].includes(k))));

  function create(container, { t, lang, onChange }) {
    let focus = null;
    const change = (c, id) => { Object.assign(S, c); S.at = Math.min(S.at, RD()); focus = id; onChange(); render(); };
    const nice = (v, step) => Math.round(v / step) * step;

    function render() {
      const lg = lang(); const L = root.PCRiskText.TEXT[lg];
      const project = P.fromExample(S.ex); const units = t(`unit_${project.unit}`);
      const money = (v) => F.money(lg, v); const n1 = (v) => F.num(lg, v, 1); const n2 = (v) => F.num(lg, v, 2);
      const pct = (v) => (v > 0 && v < 0.005 ? (lg === 'es' ? '< 1 %' : '< 1%') : v < 1 && v > 0.995 ? (lg === 'es' ? '> 99 %' : '> 99%') : F.pct(lg, v));
      const key = [S.ex, S.lo, S.hi, S.rho, S.lk].join();
      const sim = memo('sim', key, () => R.simulate(S.ex, S));
      const bands = memo('bands', key, () => R.bands(sim));
      const ci = memo('ci', key, () => R.controlIndices(sim, project, RD()));
      const m = E.metricsAt(project, S.at);
      container.textContent = '';
      const deg = S.lo + S.hi === 0;

      // 1. Simulación
      const h1 = K.chartBox(); const h2 = K.chartBox();
      const two = (a, b) => { const d = K.el('div', 'risk-two'); d.append(a, b); return d; };
      const pc = (v) => `${v} %`;
      container.append(K.step(1, L.s1, [
        K.p(Q.fill(L.s1a, { n: F.num(lg, R.RUNS, 0) })),
        Q.controls(
          Q.select('ri-ex', L.project, S.ex, R.EXAMPLES.map((id) => [id, X.byId(id).name[lg]]), (v) => change({ ex: v, ot: null, oc: null, dl: null, bu: null }, 'ri-ex')),
          Q.range('ri-lo', L.lo, S.lo, MODEL.lo, pc, (v) => change({ lo: v }, 'ri-lo')),
          Q.range('ri-hi', L.hi, S.hi, MODEL.hi, pc, (v) => change({ hi: v }, 'ri-hi')),
          Q.range('ri-rho', L.rho, S.rho, MODEL.rho, pc, (v) => change({ rho: v }, 'ri-rho')),
          Q.seg('ri-lk', L.link, S.lk, [[1, L.link1], [0, L.link0]], (v, id) => change({ lk: v }, id)),
        ),
        K.p(L.model, 'f-note'), two(h1, h2),
        Q.table(null, ['', L.plan, L.mean, L.meets, L.q80], [
          [L.dur, `${n1(sim.PD)} ${units}`, n1(sim.T.reduce((a, b) => a + b, 0) / sim.T.length), pct(R.below(sim.T, sim.PD)), n1(R.quantile(sim.T, 0.8))],
          [L.cost, money(sim.BAC), money(sim.C.reduce((a, b) => a + b, 0) / sim.C.length), pct(R.below(sim.C, sim.BAC)), money(R.quantile(sim.C, 0.8))],
        ]),
        K.p(L.s1b), Q.think(L.think, L.q, L.show, L.a),
      ]));

      // 2. Bandas
      const b1 = K.chartBox(); const b2 = K.chartBox(); const leg = K.el('ul', 'legend');
      const real = { x: Math.min(1, m.EV / m.BAC), t: S.at, c: m.AC };
      const cmpReal = memo('real', `${key},${S.at}`, () => R.compare(sim, real));
      const tit = (s) => K.el('p', 'risk-title', s);
      const left = K.el('div'); left.append(tit(Q.fill(L.time, { units })), b1); const right = K.el('div'); right.append(tit(L.costA), b2);
      container.append(K.step(2, L.s2, [
        K.p(L.s2a), Q.controls(Q.range('ri-at', L.at, S.at, [1, RD()], (v) => `AT = ${v}`, (v) => change({ at: v }, 'ri-at'))),
        leg, two(left, right),
        Q.table(Q.fill(L.cap2, { when: Q.when(lg, project.unit), at: S.at, x: F.pct(lg, real.x) }), ['', L.now, L.range, L.rank], [
          [Q.fill(L.time, { units }), n1(real.t), `${n1(cmpReal.t.lo)} – ${n1(cmpReal.t.hi)}`, pct(cmpReal.t.rank)],
          [L.cost, money(real.c), `${money(cmpReal.c.lo)} – ${money(cmpReal.c.hi)}`, pct(cmpReal.c.rank)],
        ]),
      ]));

      // 3. Tiempo y coste a la vez
      let state = real; let cmp = cmpReal; let own = null;
      if (S.m === 'own') {
        const pts = memo('own', `${key},${S.ox}`, () => R.compare(sim, { x: S.ox / 100, t: 0, c: 0 })).pts;
        const ts = pts.map((p) => p.t); const cs = pts.map((p) => p.c);
        const [a, b] = [Math.min(...ts), Math.max(...ts)]; const [c, d] = [Math.min(...cs), Math.max(...cs)];
        const tr = [nice(a * 0.9, 0.05), nice(b * 1.1, 0.05) + 0.05, 0.05]; const cr = [nice(c * 0.9, 100), nice(d * 1.1, 100) + 100, 100];
        const clamp = (v, [lo, hi], def, st) => Number(nice(Math.min(hi, Math.max(lo, v === null ? def : v)), st).toFixed(2));
        S.ot = clamp(S.ot, tr, R.quantile(ts, 0.5), 0.05); S.oc = clamp(S.oc, cr, R.quantile(cs, 0.5), 50);
        state = { x: S.ox / 100, t: S.ot, c: S.oc }; cmp = R.compare(sim, state);
        own = Q.controls(
          Q.range('ri-ox', L.ox, S.ox, [10, 90, 5], pc, (v) => change({ ox: v, ot: null, oc: null }, 'ri-ox')),
          Q.range('ri-ot', L.ot, S.ot, tr, (v) => `${n2(v)} ${units}`, (v) => change({ ot: v }, 'ri-ot')),
          Q.range('ri-oc', L.oc, S.oc, [cr[0], cr[1], 50], money, (v) => change({ oc: v }, 'ri-oc')),
        );
      }
      const inside = state.t >= cmp.t.lo && state.t <= cmp.t.hi && state.c >= cmp.c.lo && state.c <= cmp.c.hi;
      const odd = cmp.rarity < 0.05;
      const verdict = K.el('p', odd ? 'pr-wrong' : 'pr-ok', odd ? (inside ? L.vHidden : L.vOut) : L.vOk);
      verdict.setAttribute('role', 'status');
      const cl = K.chartBox();
      container.append(K.step(3, L.s3, [
        K.p(L.s3a), Q.controls(Q.seg('ri-m', L.state, S.m, [['real', L.real], ['own', L.own]], (v, id) => change({ m: v }, id))), own, tit(L.costA), cl, verdict,
        K.p(Q.fill(L.rare, { p: pct(cmp.rarity) }), 'f-note'),
      ]));

      // 4. Probabilidad de cumplir
      const dl = S.dl === null ? sim.PD + 1 : S.dl; const bu = S.bu === null ? nice(sim.BAC * 1.1, 500) : S.bu;
      const ch = R.chances(sim, cmp.near, dl, bu);
      container.append(K.step(4, L.s4, [
        K.p(L.s4a),
        Q.controls(
          Q.range('ri-dl', L.deadline, dl, [Math.floor(sim.PD * 0.8), Math.ceil(sim.PD * 1.6), 0.5], (v) => `${n1(v)} ${units}`, (v) => change({ dl: v }, 'ri-dl')),
          Q.range('ri-bu', L.budget, bu, [nice(sim.BAC * 0.8, 500), nice(sim.BAC * 1.6, 500), 500], money, (v) => change({ bu: v }, 'ri-bu')),
        ),
        ch ? K.figures([{ label: L.pT, value: pct(ch.time) }, { label: L.pC, value: pct(ch.cost) }, { label: L.pB, value: pct(ch.both), note: Q.fill(L.count, { n: ch.n }) }])
          : K.aside(null, [K.p(Q.fill(L.none, { n: cmp.near.length, m: F.num(lg, sim.runs.length, 0) }))]),
        ch ? K.p(Q.fill(L.span, { a: n1(ch.T[0]), b: n1(ch.T[1]), units, c: money(ch.C[0]), d: money(ch.C[1]) })) : null,
        K.p(L.warn, 'f-note'),
      ]));

      // 5. Actividades
      const dr = memo('dr', key, () => R.drivers(sim));
      const top = (k) => dr.reduce((a, b) => (b[k] > a[k] ? b : a)); const nm = (d) => `${d.id} · ${d.name[lg]}`;
      const bar = (v) => { const w = K.el('span', 'risk-bar'); const i = K.el('i'); i.style.width = `${Math.max(0, v) * 90}px`; w.append(i, document.createTextNode(n2(v))); return w; };
      container.append(K.step(5, L.s5, [
        K.p(L.s5a), Q.table(null, [L.act, L.withT, L.withC], dr.map((d) => [nm(d), bar(d.time), bar(d.cost)])),
        deg ? null : K.p(top('time') === top('cost') ? Q.fill(L.same, { a: nm(top('time')) }) : Q.fill(L.diff, { a: nm(top('time')), b: nm(top('cost')) })),
      ]));

      // 6. SCoI y CCoI
      container.append(K.step(6, L.s6, [
        K.p(L.s6a), K.formula(L.s6b), K.p(Q.fill(L.buf, { t: n2(ci.SPBf), units, c: money(ci.CPBf) })),
        Q.table(null, ['AT', 'SV(t)', 'SCoI', 'CV', 'CCoI'], ci.rows.filter((r) => r.t <= S.at).map((r) => [String(r.t), n2(r.SVt), n2(r.SCoI), money(r.CV), money(r.CCoI)]), (i) => (i === S.at - 1 ? 'next' : '')),
        K.p(L.s6c, 'f-note'),
      ]));

      // Gráficas, con los contenedores ya medibles
      const xf = (v) => F.pct(lg, v); const kf = (v) => F.num(lg, v, 0);
      const hist = (box, values, limit, xFormat, xTitle, aria) => G.histogram(box, { values, limit, limitLabel: L.plan, p80: R.quantile(values, 0.8), p80Label: L.p80, xFormat, xTitle, aria });
      hist(h1, sim.T, sim.PD, n1, Q.fill(L.axisT, { units }), L.dur); hist(h2, sim.C, sim.BAC, kf, L.axisC, L.cost);
      root.PCCharts.legend(leg, [{ label: L.bandL, color: 'color-mix(in srgb, var(--c-evm) 30%, transparent)', box: true }, { label: L.realL, color: 'var(--c-ac)' }]);
      const pts = [{ x: 0, t: 0, c: 0 }]; for (let i = 1; i <= S.at; i++) { const q = E.metricsAt(project, i); pts.push({ x: q.EV / q.BAC, t: i, c: q.AC }); }
      for (const [box, k, fmt] of [[b1, 't', (v) => F.num(lg, v, 0)], [b2, 'c', kf]]) {
        const bs = bands.map((b) => ({ x: b.x, lo: b[k][0], hi: b[k][1] })); const rs = pts.map((p) => ({ x: p.x, y: p[k] }));
        G.band(box, { bands: bs, real: rs, yMax: Math.max(...bs.map((b) => b.hi), ...rs.map((r) => r.y)) * 1.06, yFormat: fmt, xFormat: xf, xTitle: L.work, aria: `${k === 't' ? L.dur : L.cost}: ${L.bandL}` });
      }
      G.cloud(cl, { pts: cmp.pts, near: cmp.near, state, box: { t: cmp.t, c: cmp.c }, yFormat: kf, xFormat: n1, xTitle: Q.fill(L.time, { units }), aria: L.s3 });
      if (focus) { const n = document.getElementById(focus); if (n) n.focus({ preventScroll: true }); focus = null; }
    }
    return { render };
  }

  root.PCModuleRisk = { create, params, setFromHash };
})(this);
