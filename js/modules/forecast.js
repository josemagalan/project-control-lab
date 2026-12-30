/*
 * Módulo «Proyectar»: coste y duración finales según lo que se suponga del trabajo pendiente, su
 * evolución y su error. URL: ex, at, f (factor: plan | index), me (método), err (abs | sgn).
 */
(function (root) {
  'use strict';

  const E = root.PCEngine; const F = root.PCFormat; const K = root.PCKit; const A = root.PCAdvanced; const P = root.PCProject; const X = root.PCExamples; const Q = root.PCLab;
  const COL = { pv: 'var(--c-evm)', ed: 'var(--c-jacob)', es: 'var(--c-es)', edm: 'var(--c-edm)' };
  const S = { ex: 'nave', at: 4, f: 'index', me: 'es', err: 'abs' };
  const RD = () => E.actualDuration(X.byId(S.ex));

  function setFromHash(h) {
    if (X.byId(h.get('ex'))) S.ex = h.get('ex');
    if (['plan', 'index'].includes(h.get('f'))) S.f = h.get('f');
    if (COL[h.get('me')]) S.me = h.get('me');
    if (['abs', 'sgn'].includes(h.get('err'))) S.err = h.get('err');
    const at = parseInt(h.get('at'), 10); if (at >= 1) S.at = at;
    S.at = Math.min(S.at, RD());
  }
  const params = () => ({ ...S });
  const supports = (id) => Boolean(X.byId(id));

  function create(container, { t, lang, onChange, current }) {
    let focus = null;
    const change = (c, id) => { Object.assign(S, c); S.at = Math.min(S.at, RD()); focus = id; onChange(); render(); };

    function render() {
      const lg = lang();
      const L = root.PCLabText.TEXT[lg].forecast;
      const money = (v) => (v === null ? '—' : F.money(lg, v));
      const n1 = (v) => (v === null || !Number.isFinite(v) ? '—' : F.num(lg, v, 1));
      const n2 = (v) => F.num(lg, v, 2);
      const project = P.fromExample(S.ex);
      const rd = RD();
      const m = E.metricsAt(project, S.at);
      const finalAC = E.ac(project, rd);
      const units = t(`unit_${project.unit}`);
      const hist = Array.from({ length: rd }, (_, i) => E.metricsAt(project, i + 1));
      container.textContent = '';

      // 1. Coste
      container.append(K.step(1, L.s1, [
        current && current().source === 'custom' ? K.aside(null, [K.p(L.cont)]) : null,
        K.p(L.s1a),
        Q.controls(
          Q.select('fo-ex', L.project, S.ex, X.examples.map((e) => [e.id, e.name[lg]]), (v) => change({ ex: v }, 'fo-ex')),
          Q.range('fo-at', L.at, S.at, [1, rd], (v) => `AT = ${v}`, (v) => change({ at: v }, 'fo-at')),
        ),
        Q.table(Q.fill(L.cap1, { ac: money(m.AC), rest: money(m.BAC - m.EV), cpi: n2(m.CPI), spi: n2(m.SPI) }), [L.suppose, L.formula, 'EAC'], [
          [L.c1, 'AC + (BAC − EV)', money(m.costEAC.pf1)],
          [L.c2, 'AC + (BAC − EV)/CPI', money(m.costEAC.cpi)],
          [L.c3, 'AC + (BAC − EV)/(CPI·SPI)', money(m.costEAC.sci)],
        ]),
        notes(L, m, money),
        K.p(t('roundNote'), 'f-note'),
        K.p(Q.fill(L.budget, { bac: money(m.BAC) })),
        reveal(L, Q.fill(L.realCost, { v: money(finalAC) })),
      ]));

      // 2. Plazo
      const d = m.durationEAC;
      const past = (v) => E.forecastExpired(project, S.at, v);
      const cellT = (v) => `${n1(v)}${past(v) ? ' *' : ''}`;
      const anyPast = ['pv', 'es', 'edm'].some((k) => { const x = A.METHODS.find((q) => q.key === k); return past(x.plan(d)) || past(x.pick(d)); });
      const pick = Object.fromEntries(A.METHODS.map((x) => [x.key, x]));
      container.append(K.step(2, L.s2, [
        K.p(L.s2a),
        Q.table(Q.fill(L.cap2, { pd: m.PD, units, spit: n2(m.SPIt), dpi: n2(m.DPI) }), [L.method, L.fPlan, L.fIndex],
          ['pv', 'es', 'edm'].map((k) => [L.methods[k], cellT(pick[k].plan(d)), cellT(pick[k].pick(d))])),
        anyPast ? K.p(t('fcPastMark')) : null,
        E.outcome(project, S.at) ? K.p(t('noDateLeft')) : null,
        reveal(L, Q.fill(L.realTime, { v: rd, units })),
        blindLink(L, lg),
      ]));

      // 3. Evolución
      const c = K.chartBox(); const leg = K.el('ul', 'legend');
      const get = (mm, kind) => pick[S.me][kind](mm.durationEAC);
      container.append(K.step(3, L.s3, [
        K.p(L.s3a),
        Q.controls(Q.seg('fo-me', L.method, S.me, ['pv', 'es', 'edm'].map((k) => [k, L.short[k]]), (v, id) => change({ me: v }, id))),
        leg, c, K.p(L.lessons[S.ex]),
      ]));

      // 4. Error
      const fe = A.forecastErrors(project, S.f);
      const src = S.err === 'sgn' ? fe.bias : fe.mape;
      const cell = (v) => (v === null ? '—' : `${S.err === 'sgn' && v > 0.05 ? '+' : ''}${F.num(lg, v, 1)} %`);
      container.append(K.step(4, L.s4, [
        K.p(L.s4a),
        Q.controls(
          Q.seg('fo-f', L.factor, S.f, [['plan', L.fPlan], ['index', L.fIndex]], (v, id) => change({ f: v }, id)),
          Q.seg('fo-err', L.err, S.err, [['abs', L.abs], ['sgn', L.sgn]], (v, id) => change({ err: v }, id)),
        ),
        Q.table(S.err === 'sgn' ? L.capS : L.capA, ['', L.short.pv, L.short.es, L.short.edm], ['early', 'middle', 'late', 'all'].map((s) => [`${L.stage[s]} (${src[s].n})`, ...['pv', 'es', 'edm'].map((k) => cell(src[s][k]))])),
        S.err === 'sgn' ? K.p(L.sgnNote) : null,
        K.aside(L.evT, [K.p(L.ev)]),
        Q.think(L.think, L.q, L.show, L.a),
      ]));

      const pts = (kind) => hist.map((mm) => ({ x: mm.AT, y: get(mm, kind) }));
      const vals = [...pts('plan'), ...pts('pick')].map((q) => q.y).filter((v) => v !== null && Number.isFinite(v)).concat(rd, m.PD);
      root.PCCharts.legend(leg, [{ label: L.fPlan, color: 'var(--c-plan)' }, { label: L.fIndex, color: COL[S.me] }]);
      root.PCLines.render(c, {
        height: 270, xMax: rd, yMin: Math.max(0, Math.floor(Math.min(...vals)) - 1), yMax: Math.ceil(Math.max(...vals)) + 1,
        yFormat: (v) => F.num(lg, v, 0), ariaLabel: L.s3, xAxisTitle: units,
        series: [{ key: 'plan', color: 'var(--c-plan)', points: pts('plan') }, { key: 'index', color: COL[S.me], points: pts('pick') }],
        refY: [{ y: rd, label: L.real }].concat(m.PD !== rd ? [{ y: m.PD, label: 'PD' }] : []), at: { x: S.at, label: `AT = ${S.at}` },
        xHoverMin: 1, xHoverMax: rd,
        tooltip: { title: (x) => `${t(`unitOne_${project.unit}`)} ${x}`, rows: (x) => [{ label: L.fPlan, color: 'var(--c-plan)', value: n1(get(hist[x - 1], 'plan')) }, { label: L.fIndex, color: COL[S.me], value: n1(get(hist[x - 1], 'pick')) }] },
      });
      if (focus) { const n = document.getElementById(focus); if (n) n.focus({ preventScroll: true }); focus = null; }
    }

    /** Qué dicen de verdad las filas dos y tres con estos índices: encarecer o abaratar. */
    function notes(L, m, money) {
      const c = m.costEAC;
      if (c.cpi === null || c.sci === null || E.outcome(P.fromExample(S.ex), S.at)) return null;
      const d2 = c.cpi - c.pf1; const d3 = c.sci - c.pf1;
      return K.list([
        Math.abs(d2) < 0.5 ? null : d2 > 0 ? L.up : L.down,
        d3 < -0.5 ? Q.fill(L.third, { v: money(-d3) }) : c.sci > c.cpi + 0.5 ? L.thirdUp : null,
      ]);
    }

    function blindLink(L, lg) {
      const a = K.el('a', 'step-link', `${L.blind} →`);
      a.href = `#${new URLSearchParams({ v: 'compare', lang: lg, p: S.ex, at: S.at, r: 0 })}`;
      const x = K.p(''); x.append(a); return x;
    }

    function reveal(L, text) {
      const x = K.el('details', 'adv-answer');
      x.append(K.el('summary', null, L.reveal), K.p(text));
      return x;
    }
    return { render };
  }

  root.PCModuleForecast = { create, params, setFromHash, supports };
})(this);
