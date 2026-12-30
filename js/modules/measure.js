/*
 * Módulo «Medir el avance»: el mismo trabajo con varias reglas de medición, el efecto del optimismo
 * y el del esfuerzo continuo. URL: ex, at, r (regla), op (optimismo, puntos), le (esfuerzo continuo, %).
 */
(function (root) {
  'use strict';

  const E = root.PCEngine; const F = root.PCFormat; const K = root.PCKit; const M = root.PCMeasure; const P = root.PCProject; const X = root.PCExamples; const Q = root.PCLab;
  const S = { ex: 'late', at: 5, r: 'r50', op: 0, le: 20 };
  const last = () => E.reportedPeriods(X.byId(S.ex));

  function setFromHash(h) {
    if (X.byId(h.get('ex'))) S.ex = h.get('ex');
    if (M.RULE_KEYS.includes(h.get('r'))) S.r = h.get('r');
    const int = (k, lo, hi) => { const v = parseInt(h.get(k), 10); if (v >= lo && v <= hi) S[k] = v; };
    int('at', 1, 99); int('op', 0, 40); int('le', 0, 60);
    S.at = Math.min(S.at, last());
  }
  const params = () => ({ ex: S.ex, at: S.at, r: S.r, op: S.op, le: S.le });

  function create(container, { t, lang, onChange }) {
    let focus = null;
    const change = (c, id) => { Object.assign(S, c); S.at = Math.min(S.at, last()); focus = id; onChange(); render(); };

    function render() {
      const lg = lang();
      const L = root.PCLabText.TEXT[lg].measure;
      const money = (v) => F.money(lg, v);
      const n2 = (v) => F.num(lg, v, 2);
      const project = P.fromExample(S.ex);
      const at = S.at;
      const real = E.metricsAt(project, at);
      container.textContent = '';

      // 1. Cinco reglas
      const all = M.RULE_KEYS.map((k) => ({ k, m: M.metrics(project, at, k, 0) }));
      const lo = Math.min(...all.map((x) => x.m.EV)); const hi = Math.max(...all.map((x) => x.m.EV));
      container.append(K.step(1, L.s1, [
        K.p(L.s1a),
        Q.controls(
          Q.select('me-ex', L.project, S.ex, X.examples.map((e) => [e.id, e.name[lg]]), (v) => change({ ex: v }, 'me-ex')),
          Q.range('me-at', L.at, at, [1, last()], (v) => `AT = ${v}`, (v) => change({ at: v }, 'me-at')),
        ),
        Q.table(Q.fill(L.cap1, { at, when: Q.when(lg, project.unit), ac: money(real.AC), pv: money(real.PV) }), [L.rule, 'EV', 'CPI', 'SPI'],
          all.map(({ k, m }) => [L.rules[k], money(m.EV), n2(m.CPI), n2(m.SPI)])),
        K.aside(null, [K.p(Q.fill(L.spread, { lo: money(lo), hi: money(hi), a: n2(Math.min(...all.map((x) => x.m.CPI))), b: n2(Math.max(...all.map((x) => x.m.CPI))) }))]),
      ]));

      // 2. Actividad a actividad
      const doing = project.activities.map((a) => ({ a, pc: E.pcAt(a, at) }));
      container.append(K.step(2, L.s2, [
        K.p(L.s2a),
        Q.controls(Q.seg('me-r', L.rule, S.r, M.RULE_KEYS.map((k) => [k, L.short[k]]), (v, id) => change({ r: v }, id))),
        K.p(L.what[S.r]),
        Q.table(null, [L.act, L.budget, L.realPc, L.credit, 'EV'], doing.map(({ a, pc }) => [`${a.id} · ${a.name[lg]}`, money(a.budget), F.pct(lg, pc), F.pct(lg, M.RULES[S.r](pc)), money(a.budget * M.RULES[S.r](pc))])),
      ]));

      // 3. Optimismo
      const o = M.metrics(project, at, 'pct', S.op / 100);
      const fig = (m, ref) => ['EV', 'CPI', 'SPI'].map((k) => ({ label: k, value: k === 'EV' ? money(m[k]) : n2(m[k]), note: `${L.realV}: ${k === 'EV' ? money(ref[k]) : n2(ref[k])}`, color: k === 'CPI' ? 'var(--c-ac)' : 'var(--c-evm)' }));
      container.append(K.step(3, L.s3, [
        K.p(L.s3a),
        Q.controls(Q.range('me-op', L.op, S.op, [0, 40, 5], (v) => `+${v} ${L.pts}`, (v) => change({ op: v }, 'me-op'))),
        K.figures(fig(o, real)),
        K.p(S.op ? L.s3on : L.s3off),
      ]));

      // 4. Esfuerzo continuo
      const w = M.withLOE(real, S.le / 100);
      container.append(K.step(4, L.s4, [
        K.p(L.s4a),
        Q.controls(Q.range('me-le', L.le, S.le, [0, 60, 5], (v) => `${v} %`, (v) => change({ le: v }, 'me-le'))),
        K.figures(fig(w, real)),
        K.p(L.s4b),
        Q.think(L.think, L.q, L.show, L.a),
      ]));
      if (focus) { const n = document.getElementById(focus); if (n) n.focus({ preventScroll: true }); focus = null; }
    }
    return { render };
  }

  root.PCModuleMeasure = { create, params, setFromHash };
})(this);
