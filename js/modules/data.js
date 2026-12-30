/*
 * Módulo «De los datos a los índices»: del plan, los partes de avance y los apuntes de coste a
 * PV, EV, AC y los índices. El alumno calcula y la herramienta corrige cada casilla.
 * URL: ex (proyecto), sol (1: solución a la vista). Las respuestas solo viven en memoria.
 */
(function (root) {
  'use strict';

  const E = root.PCEngine; const F = root.PCFormat; const K = root.PCKit; const D = root.PCPrimary; const PR = root.PCPractice; const Q = root.PCLab;
  const S = { ex: 'fence', sol: 0, raw: {}, checked: {}, verdict: null, lang: null };
  const UNIT = { money: '€', pct: '%' };

  function reset() { S.raw = {}; S.checked = {}; S.verdict = null; }
  function setFromHash(h) {
    const ex = h.get('ex');
    if (D.byId(ex) && ex !== S.ex) { S.ex = ex; reset(); }
    S.sol = h.get('sol') === '1' ? 1 : 0;
  }
  const params = () => ({ ex: S.ex, sol: S.sol });

  function create(container, { t, lang, onChange, openProject }) {
    let focus = null;
    const redraw = (id) => { focus = id; onChange(); render(); };

    function render() {
      const lg = lang();
      // Al cambiar de idioma se reescriben las respuestas: «1.000» no se lee igual en los dos.
      if (S.lang && S.lang !== lg) for (const k of Object.keys(S.raw)) { const v = PR.parseNum(S.lang, S.raw[k]); if (v !== null) S.raw[k] = PR.formatAnswer(lg, v); }
      S.lang = lg;
      const L = root.PCDataText.TEXT[lg];
      const c = D.byId(S.ex);
      const cells = Object.fromEntries(D.cells(c).map((q) => [q.key, q]));
      const project = D.toProject(c);
      const PD = E.plannedDuration(project);
      const money = (v) => F.money(lg, v);
      const show = (q) => (q.kind === 'money' ? money(q.truth) : q.kind === 'pct' ? `${F.num(lg, q.truth, 1)} %` : F.num(lg, q.truth, 2));
      const label = (a) => `${a.id} · ${a.name[lg]}`;
      container.textContent = '';

      const cell = (key, name) => {
        const q = cells[key]; const id = `da-${key}`;
        const box = K.el('div', 'da-cell');
        const inp = K.el('input', 'cell-in pr-in');
        Object.assign(inp, { id, type: 'text', inputMode: 'decimal', autocomplete: 'off', value: S.raw[key] || '' });
        inp.setAttribute('aria-label', name); inp.setAttribute('aria-describedby', `${id}-st`);
        inp.addEventListener('input', () => { S.raw[key] = inp.value; });
        const row = K.el('div', 'pr-row'); row.append(inp, K.el('span', 'pr-unit', UNIT[q.kind] || (q.kind === 'time' ? t(`unit_${c.unit}`) : '')));
        const st = K.el('div', 'pr-status'); st.id = `${id}-st`;
        const r = S.checked[q.step] && S.checked[q.step][key];
        if (r && r.status !== 'empty') {
          st.append(K.el('span', `pr-${r.status}`, L[r.status]));
          if (r.status === 'wrong') inp.setAttribute('aria-invalid', 'true');
          if (r.mistake) st.append(K.el('span', 'pr-mistake', L.mk[r.mistake]));
        }
        if (S.sol) st.append(K.el('span', 'pr-truth', ` ${Q.fill(L.truth, { v: show(q) })}`));
        box.append(row, st);
        return box;
      };
      const actions = (step) => {
        const row = K.el('div', 'btn-row');
        const mk = (id, text, cls, fn) => { const b = K.el('button', `btn ${cls}`, text); b.type = 'button'; b.id = id; b.addEventListener('click', () => { fn(); redraw(id); }); row.append(b); };
        mk(`da-check-${step}`, L.check, 'primary', () => {
          const ans = {};
          for (const q of Object.values(cells)) if (q.step === step) ans[q.key] = PR.parseNum(lg, S.raw[q.key]);
          S.checked[step] = D.check(c, ans, step);
        });
        mk(`da-sol-${step}`, S.sol ? L.hide : L.sol, '', () => { S.sol = S.sol ? 0 : 1; });
        const res = S.checked[step] ? Object.values(S.checked[step]) : null;
        const s = K.el('p', 'pr-score', res ? Q.fill(L.score, { ok: res.filter((r) => r.status === 'ok').length, n: res.length }) : '');
        s.setAttribute('role', 'status');
        const d = K.el('div'); d.append(row, s);
        return d;
      };
      // En pantallas estrechas cada fila pasa a ser una ficha: data-h lleva el título de la columna.
      const table = (head, rows) => {
        const w = Q.table(null, head, rows); const tb = w.querySelector('table'); tb.classList.add('da-table');
        for (const tr of tb.tBodies[0].rows) [...tr.cells].forEach((td, i) => { td.dataset.h = head[i]; if (!td.childNodes.length || td.textContent + td.querySelectorAll('input').length === '0') td.classList.add('da-empty'); if (td.querySelector('input')) td.classList.add('da-in'); });
        return w;
      };
      const strong = (text) => K.el('b', null, text);
      const clear = K.el('button', 'btn', L.clear); clear.type = 'button'; clear.id = 'da-clear';
      clear.addEventListener('click', () => { reset(); redraw('da-clear'); });
      const clearBox = K.el('div', 'field'); clearBox.append(clear);

      container.append(K.step(1, L.s1, [
        Q.controls(Q.select('da-ex', L.project, S.ex, D.CASES.map((x) => [x.id, x.name[lg]]), (v) => { S.ex = v; S.sol = 0; reset(); redraw('da-ex'); }), clearBox),
        K.p(Q.fill(L.s1a, { when: Q.when(lg, c.unit), at: c.at })),
        table([L.act, `${L.start} (${t(`unitOne_${c.unit}`)})`, `${L.duration} (${t(`unit_${c.unit}`)})`, L.budget, 'PV'], [
          ...c.activities.map((a) => [label(a), String(a.start + 1), String(a.duration), money(a.budget), cell(`pv_${a.id}`, `PV ${label(a)}`)]),
          [strong(L.total), '', '', money(E.bac(project)), cell('PV', 'PV')],
        ]),
        K.p(L.s1h, 'f-note'), K.p(L.tol, 'f-note'), actions(1),
      ]));

      const report = (w) => {
        if (w.kind === 'units') return Q.fill(L.units, { done: w.done, total: w.total, unit: w.unit[lg] });
        if (w.kind === 'whole') return w.done ? L.done : L.todo;
        const ul = K.el('ul', 'da-ms');
        for (const x of w.list) ul.append(K.el('li', null, `${x.done ? '✓' : '○'} ${x.name[lg]} (${x.weight} %): ${x.done ? L.reached : L.pending}`));
        return ul;
      };
      container.append(K.step(2, L.s2, [
        K.p(L.s2a),
        table([L.act, L.report, L.budget, '%', 'EV'], [
          ...c.activities.map((a) => [label(a), report(a.work), money(a.budget), cell(`pc_${a.id}`, `% ${label(a)}`), cell(`ev_${a.id}`, `EV ${label(a)}`)]),
          [strong(L.total), '', '', '', cell('EV', 'EV')],
        ]),
        K.p(L.s2h, 'f-note'), actions(2),
      ]));

      const seen = S.sol || S.checked[3];
      container.append(K.step(3, L.s3, [
        K.p(L.s3a),
        table([L.act, L.entry, L.amount, L.counts], [
          ...c.entries.map((x, i) => {
            const text = K.el('div'); text.append(K.el('div', null, x.text[lg]), K.el('div', 'f-note', L[x.type]));
            if (S.sol) text.append(K.el('div', 'da-why', x.why[lg]));
            return [x.act, text, money(x.amount), cell(`c_${i}`, x.text[lg])];
          }),
          [strong(L.total), '', '', cell('AC', 'AC')],
        ]),
        K.p(L.s3h, 'f-note'), actions(3),
        seen && (S.sol || S.checked[3].AC.status === 'ok') ? K.aside(null, [K.p(Q.fill(L.naive, { v: money(D.paid(c)), ac: money(cells.AC.truth) }))]) : null,
      ]));

      const ACR = { SPIt: 'SPI(t)' };
      container.append(K.step(4, L.s4, [
        K.p(L.s4a),
        Q.table(L.curve, [L.period, ...Array.from({ length: PD }, (_, i) => String(i + 1))], [['PV', ...Array.from({ length: PD }, (_, i) => F.num(lg, E.pv(project, i + 1), 0))]]),
        (() => {
          const g = K.el('div', 'pr-grid');
          for (const k of ['CV', 'SV', 'CPI', 'SPI', 'ES', 'SPIt', 'EAC']) { const d = K.el('div', 'pr-item'); const l = K.el('label', 'pr-label', ACR[k] || k); l.htmlFor = `da-${k}`; d.append(l, cell(k, ACR[k] || k)); g.append(d); }
          return g;
        })(),
        K.p(L.s4h, 'f-note'), actions(4),
      ]));

      const fs = K.el('fieldset', 'pr-choice'); fs.append(K.el('legend', null, L.s5a));
      for (const v of D.VERDICTS) {
        const lab = K.el('label', 'check da-opt'); const r = K.el('input');
        Object.assign(r, { type: 'radio', name: 'da-verdict', id: `da-v-${v}`, checked: S.verdict === v });
        r.addEventListener('change', () => { S.verdict = v; redraw(r.id); });
        lab.append(r, document.createTextNode(` ${L.v[v]}`)); fs.append(lab);
      }
      const good = S.verdict === c.verdict;
      const res = K.el('p', S.verdict ? (good ? 'pr-ok' : 'pr-wrong') : '', S.verdict ? (good ? L.right : L.notRight) : ''); res.setAttribute('role', 'status');
      const open = K.el('button', 'btn', L.next); open.type = 'button'; open.addEventListener('click', () => openProject(project, c.at));
      container.append(K.step(5, L.s5, [fs, res, good || S.sol ? K.aside(L.v[c.verdict], [K.p(L.lesson[c.id]), open]) : null]));

      if (focus) { const n = document.getElementById(focus); if (n) n.focus({ preventScroll: true }); focus = null; }
    }
    return { render };
  }

  root.PCModuleData = { create, params, setFromHash };
})(this);
