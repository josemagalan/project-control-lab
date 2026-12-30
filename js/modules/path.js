/*
 * Módulo «Localizar»: la red en la fecha de control (qué actividad mueve la entrega y cuánta holgura
 * queda), el colchón y, del módulo avanzado, el escenario del camino crítico, el factor P y la
 * incertidumbre. URL: ex, at, pa (plan | own), b (colchón) y los parámetros d, s, cat, e3, at3.
 */
(function (root) {
  'use strict';

  const E = root.PCEngine; const F = root.PCFormat; const K = root.PCKit; const N = root.PCNetwork; const P = root.PCProject; const X = root.PCExamples; const Q = root.PCLab;
  const IDS = ['nave', 'electrona', 'late'];
  const S = { ex: 'nave', at: 4, pa: 'plan', b: 2 };
  const last = () => E.reportedPeriods(X.byId(S.ex));

  function setFromHash(h) {
    if (IDS.includes(h.get('ex'))) S.ex = h.get('ex');
    if (['plan', 'own'].includes(h.get('pa'))) S.pa = h.get('pa');
    const at = parseInt(h.get('at'), 10); if (at >= 1) S.at = at;
    const b = parseInt(h.get('b'), 10); if (b >= 0 && b <= 6) S.b = b;
    S.at = Math.min(S.at, last());
    root.PCModuleAdvanced.setFromHash(h);
  }
  const supports = (id) => IDS.includes(id);
  const params = () => { const a = root.PCModuleAdvanced.params(); return { ...S, d: a.d, s: a.s, cat: a.cat, e3: a.e3, at3: a.at3 }; };

  function create(container, { t, lang, onChange, current }) {
    let focus = null;
    const own = K.el('div'); const rest = K.el('div');
    const adv = root.PCModuleAdvanced.create(rest, { t, lang, onChange, sections: [2, 4, 5], first: 3 });
    const change = (c, id) => { Object.assign(S, c); S.at = Math.min(S.at, last()); focus = id; onChange(); draw(); };

    function draw() {
      const lg = lang();
      const L = root.PCLabText.TEXT[lg].path;
      const project = P.fromExample(S.ex);
      const units = t(`unit_${project.unit}`);
      const st = N.status(project, S.at, S.pa);
      const m = E.metricsAt(project, S.at);
      const n2 = (v) => F.num(lg, v, 2);
      own.textContent = '';

      const verdict = (r) => (r.state === 'done' ? (r.delay > 0 ? L.vDoneLate : L.vDone) : r.critical ? (st.end > st.PD ? L.vMoves : L.vCrit) : r.delay > 0 ? Q.fill(L.vEats, { n: r.margin }) : Q.fill(L.vFloat, { n: r.margin }));
      const mover = st.rows.filter((r) => r.critical).map((r) => r.id).join(' → ');
      own.append(K.step(1, L.s1, [
        current && current().source === 'custom' ? K.aside(null, [K.p(root.PCLabText.TEXT[lg].forecast.cont)]) : null,
        K.p(L.s1a),
        Q.controls(
          Q.select('pa-ex', L.project, S.ex, IDS.map((id) => [id, X.byId(id).name[lg]]), (v) => change({ ex: v }, 'pa-ex')),
          Q.range('pa-at', L.at, S.at, [1, last()], (v) => `AT = ${v}`, (v) => change({ at: v }, 'pa-at')),
          Q.seg('pa-pa', L.pace, S.pa, [['plan', L.pPlan], ['own', L.pOwn]], (v, id) => change({ pa: v }, id)),
        ),
        K.figures([
          { label: 'SPI(t)', value: n2(m.SPIt), color: 'var(--c-es)' },
          { label: L.end, value: `${st.end}`, note: `PD = ${st.PD} ${units}`, color: 'var(--ink)' },
          { label: L.path, value: mover || '—', color: 'var(--c-ac)' },
        ]),
        Q.table(L.cap, [L.act, L.pc, L.planF, L.nowF, L.delay, L.slack, L.margin, L.read],
          st.rows.map((r) => [`${r.id} · ${r.name[lg]}`, F.pct(lg, r.pc), String(r.planFinish), String(r.finish), r.delay > 0 ? `+${r.delay}` : String(r.delay), String(r.slack), r.state === 'done' ? '—' : String(r.margin), verdict(r)]),
          (i) => (st.rows[i].critical ? 'lab-crit' : '')),
        K.p(L.s1b),
      ]));

      const c = K.chartBox();
      const used = Math.max(0, st.end - st.PD);
      const hist = Array.from({ length: last() }, (_, i) => ({ x: i + 1, y: N.status(project, i + 1, S.pa).end }));
      own.append(K.step(2, L.s2, [
        K.p(L.s2a),
        Q.controls(Q.range('pa-b', L.buffer, S.b, [0, 6], (v) => `${v} ${units}`, (v) => change({ b: v }, 'pa-b'))),
        c,
        K.aside(null, [K.p(Q.fill(used > S.b ? L.bOver : L.bOk, { u: used, b: S.b, c: st.PD + S.b, e: st.end, p: F.pct(lg, m.percentComplete) }))]),
      ]));
      const hi = Math.max(st.PD + S.b, ...hist.map((q) => q.y));
      root.PCLines.render(c, {
        height: 240, xMax: last(), yMin: st.PD - 1, yMax: hi + 1, yTicks: Math.min(8, hi - st.PD + 2), yFormat: (v) => (Number.isInteger(v) ? String(v) : ''), ariaLabel: L.s2, xAxisTitle: units,
        series: [{ key: 'end', color: 'var(--c-ac)', width: 3, points: hist.filter((q) => q.x <= S.at) }],
        refY: [{ y: st.PD, label: 'PD' }].concat(S.b ? [{ y: st.PD + S.b, label: L.commit }] : []), at: { x: S.at, label: `AT = ${S.at}` },
        xHoverMin: 1, xHoverMax: S.at,
        tooltip: { title: (x) => `${t(`unitOne_${project.unit}`)} ${x}`, rows: (x) => [{ label: L.end, color: 'var(--c-ac)', value: String(hist[x - 1].y) }] },
      });
      if (focus) { const n = document.getElementById(focus); if (n) n.focus({ preventScroll: true }); focus = null; }
    }

    return { render() { container.replaceChildren(own, rest); draw(); adv.render(); } };
  }

  root.PCModulePath = { create, params, setFromHash, supports };
})(this);
