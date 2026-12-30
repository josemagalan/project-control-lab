/*
 * Módulo «Línea base»: de la tabla de actividades (alcance, plazo, coste y precedencias) al
 * calendario y a la curva S. El estado va en la URL: ex, t (tabla propia), m (early | late), rc, rg.
 */
(function (root) {
  'use strict';

  const E = root.PCEngine; const F = root.PCFormat; const K = root.PCKit; const N = root.PCNetwork; const X = root.PCExamples; const Q = root.PCLab;
  const IDS = ['nave', 'electrona', 'late'];
  const S = { ex: 'nave', acts: null, m: 'early', rc: 10, rg: 5 };

  const plain = (id) => X.byId(id).activities.map((a) => ({ id: a.id, name: a.name, duration: a.duration, budget: a.budget, pred: a.pred }));
  const table = () => S.acts || plain(S.ex);
  const encode = (acts) => acts.map((a) => [a.id, a.duration, a.budget, a.pred.join('.')].join('_')).join('-');
  function decode(s, id) {
    const base = plain(id);
    const rows = String(s).split('-').map((r) => r.split('_'));
    if (rows.length !== base.length) return null;
    const out = base.map((a, i) => {
      const [rid, d, b, p] = rows[i];
      const dur = Math.round(Number(d)); const bud = Number(b);
      if (rid !== a.id || !(dur >= 1 && dur <= 30) || !(bud >= 0 && bud <= 1e9)) return null;
      return { ...a, duration: dur, budget: Math.max(1, bud), pred: N.parsePred(p) };
    });
    return out.includes(null) || N.check(out) ? null : out;
  }

  function setFromHash(h) {
    if (IDS.includes(h.get('ex'))) { S.ex = h.get('ex'); S.acts = null; }
    if (h.get('t')) S.acts = decode(h.get('t'), S.ex);
    if (['early', 'late'].includes(h.get('m'))) S.m = h.get('m');
    for (const k of ['rc', 'rg']) { const v = parseInt(h.get(k), 10); if (v >= 0 && v <= 30) S[k] = v; }
  }
  const params = () => ({ ex: S.ex, m: S.m, rc: S.rc, rg: S.rg, ...(S.acts ? { t: encode(S.acts) } : {}) });

  function create(container, { t, lang, onChange, openProject }) {
    let error = null;
    let focus = null;
    const change = (c, id) => { Object.assign(S, c); focus = id; onChange(); render(); };

    function render() {
      const lg = lang();
      const L = root.PCLabText.TEXT[lg].plan;
      const money = (v) => F.money(lg, v);
      const acts = table();
      const unit = X.byId(S.ex).periodUnit;
      const units = t(`unit_${unit}`);
      const s = N.schedule(acts);
      const early = N.toActivities(acts); const late = N.toActivities(acts, 'late');
      const chosen = S.m === 'late' ? late : early;
      const BAC = acts.reduce((x, a) => x + a.budget, 0);
      const zero = (list) => ({ activities: list.map((a) => ({ ...a, pc: [0], ac: [0] })) });
      container.textContent = '';

      // 1. La tabla
      const input = (a, key, value, wide) => {
        const i = K.el('input', 'cell-in');
        i.id = `plan-${a.id}-${key}`;
        i.type = key === 'pred' ? 'text' : 'number';
        if (key !== 'pred') { i.min = 1; i.step = key === 'budget' ? 100 : 1; }
        i.value = value;
        i.style.width = wide;
        i.setAttribute('aria-label', `${a.id}: ${L[key]}`);
        i.addEventListener('change', () => {
          const next = acts.map((x) => ({ ...x }));
          const y = next.find((x) => x.id === a.id);
          if (key === 'pred') y.pred = N.parsePred(i.value);
          else if (key === 'duration') y.duration = Math.max(1, Math.min(30, Math.round(Number(i.value)) || 1));
          else y.budget = Math.max(1, Math.min(1e9, Number(i.value) || 1));
          const bad = N.check(next);
          error = bad ? Q.fill(L[`err_${bad.key}`], bad) : null;
          if (bad) { focus = i.id; render(); } else change({ acts: next }, i.id);
        });
        return i;
      };
      const rows = acts.map((a) => [`${a.id} · ${a.name[lg]}`, input(a, 'duration', a.duration, '64px'), input(a, 'budget', a.budget, '100px'), input(a, 'pred', a.pred.join(', '), '84px'), String(s.byId[a.id].tf) + (s.byId[a.id].critical ? ' ★' : '')]);
      const reset = K.el('button', 'btn', L.reset);
      reset.type = 'button'; reset.id = 'plan-reset'; reset.disabled = !S.acts;
      reset.addEventListener('click', () => { error = null; change({ acts: null }, 'plan-ex'); });
      const err = error ? K.p(error, 'st-verdict bad') : null;
      if (err) err.setAttribute('role', 'alert');
      container.append(K.step(1, L.s1, [
        K.p(L.s1a),
        Q.controls(Q.select('plan-ex', L.project, S.ex, IDS.map((id) => [id, X.byId(id).name[lg]]), (v) => { error = null; change({ ex: v, acts: null }, 'plan-ex'); })),
        Q.table(null, [L.act, `${L.duration} (${units})`, L.budget, L.pred, L.slack], rows),
        err, K.p(L.star, 'f-note'), reset,
      ]));

      // 2. El calendario
      const g = K.chartBox();
      container.append(K.step(2, L.s2, [
        K.p(L.s2a),
        Q.controls(Q.seg('plan-m', L.mode, S.m, [['early', L.early], ['late', L.late]], (v, id) => change({ m: v }, id))),
        g,
        K.figures([
          { label: L.pd, value: `${s.PD} ${units}`, note: 'PD', color: 'var(--c-plan)' },
          { label: L.critical, value: acts.filter((a) => s.byId[a.id].critical).map((a) => a.id).join(' → '), color: 'var(--ink)' },
        ]),
      ]));

      // 3. La curva S
      const c = K.chartBox(); const leg = K.el('ul', 'legend');
      const ce = N.curve(early); const cl = N.curve(late);
      const mid = Math.round(s.PD / 2);
      container.append(K.step(3, L.s3, [
        K.p(L.s3a), leg, c,
        K.formulas(`PV(${mid}) = ${chosen.map((a) => E.pvActivity(a, mid)).filter((v) => v > 0.5).map(money).join(' + ')} = ${money(S.m === 'late' ? cl[mid] : ce[mid])}`),
        K.aside(L.bandT, [K.p(Q.fill(L.band, { t: mid, a: money(ce[mid]), b: money(cl[mid]), when: Q.when(lg, unit) }))]),
      ]));

      // 4. Reservas
      const cont = (BAC * S.rc) / 100; const mgmt = (BAC * S.rg) / 100;
      const total = BAC + cont + mgmt;
      const stack = K.el('div', 'lab-stack');
      stack.setAttribute('role', 'img');
      stack.setAttribute('aria-label', `${L.work}: ${money(BAC)}; ${L.cont}: ${money(cont)}; ${L.mgmt}: ${money(mgmt)}`);
      for (const [v, col] of [[BAC, 'var(--c-plan)'], [cont, 'var(--c-es)'], [mgmt, 'var(--c-edm)']]) { const b = K.el('span'); b.style.width = `${(100 * v) / total}%`; b.style.background = col; stack.append(b); }
      container.append(K.step(4, L.s4, [
        K.p(L.s4a),
        Q.controls(
          Q.range('plan-rc', L.cont, S.rc, [0, 30], (v) => `${v} %`, (v) => change({ rc: v }, 'plan-rc')),
          Q.range('plan-rg', L.mgmt, S.rg, [0, 30], (v) => `${v} %`, (v) => change({ rg: v }, 'plan-rg')),
        ),
        stack,
        K.figures([
          { label: L.work, value: money(BAC), note: L.workN, color: 'var(--c-plan)' },
          { label: L.cont, value: money(cont), note: L.contN, color: 'var(--c-es)' },
          { label: L.mgmt, value: money(mgmt), note: L.mgmtN, color: 'var(--c-edm)' },
          { label: L.total, value: money(total), note: L.totalN, color: 'var(--ink)' },
        ]),
        K.p(L.s4b),
      ]));

      const go = K.el('button', 'btn primary', L.go);
      go.type = 'button';
      go.addEventListener('click', () => openProject({
        source: 'custom', exampleId: null, name: X.byId(S.ex).name, unit, currency: 'EUR', historyKnown: false,
        activities: chosen.map((a) => ({ id: a.id, name: a.name, start: a.start, duration: a.duration, budget: a.budget, pc: [0], ac: [0] })),
      }));
      container.append(K.step(5, L.s5, [K.p(L.s5a), go]));

      root.PCGantt.render(g, { project: zero(chosen), AT: 0, xMax: s.PD + 1, lang: lg, t, fmt: F, planOnly: true, hidePct: true, critical: (id) => s.byId[id].critical, ariaLabel: L.s2 });
      root.PCCharts.legend(leg, [{ label: L.early, color: 'var(--c-plan)' }, { label: L.late, color: 'var(--c-es)' }]);
      root.PCLines.render(c, {
        height: 280, xMax: s.PD, yMax: BAC * 1.05, yFormat: (v) => F.num(lg, v, 0), ariaLabel: L.s3, xAxisTitle: units,
        series: [
          { key: 'e', color: 'var(--c-plan)', width: S.m === 'early' ? 4 : 1.5, points: ce.map((y, x) => ({ x, y })) },
          { key: 'l', color: 'var(--c-es)', width: S.m === 'late' ? 4 : 1.5, points: cl.map((y, x) => ({ x, y })) },
        ],
        refY: [{ y: BAC, label: 'BAC' }], xHoverMin: 0, xHoverMax: s.PD,
        tooltip: { title: (x) => `${t(`unitOne_${unit}`)} ${x}`, rows: (x) => [{ label: L.early, color: 'var(--c-plan)', value: money(ce[x]) }, { label: L.late, color: 'var(--c-es)', value: money(cl[x]) }] },
      });
      if (focus) { const n = document.getElementById(focus); if (n) n.focus({ preventScroll: true }); focus = null; }
    }
    return { render };
  }

  root.PCModulePlan = { create, params, setFromHash };
})(this);
