/*
 * Módulo «¿Cómo va el proyecto?»: del informe de gastos a las tres cantidades.
 * En la URL van la obra (o), los controles del apartado 3 (ev, ac) y el caso (n). Las respuestas
 * no van, para que quien abra un enlace responda antes de ver el resultado.
 */
(function (root) {
  'use strict';

  const S = root.PCStart;
  const F = root.PCFormat;
  const K = root.PCKit;
  const COL = { planned: 'var(--c-plan)', done: 'var(--c-evm)', spent: 'var(--c-ac)' };
  const fill = (s, o) => Object.entries(o).reduce((acc, [k, v]) => acc.split(`{${k}}`).join(String(v)), s);

  const st = { o: 1, ev: 15000, ac: 15000, n: 1, first: null, second: null, sites: {}, cost: null, time: null };

  function setFromHash(h) {
    const o = Number(h.get('o'));
    if (S.SITES[o]) st.o = o;
    st.ev = S.clampStep(h.get('ev'), st.ev);
    st.ac = S.clampStep(h.get('ac'), st.ac);
    const n = Number(h.get('n'));
    if (Number.isInteger(n) && n >= 1 && n <= 99999 && n !== st.n) { st.n = n; st.cost = null; st.time = null; }
  }
  const params = () => ({ o: st.o, ev: st.ev, ac: st.ac, n: st.n });

  function create(container, { lang, onChange, go }) {
    let L; let money; let signed;

    /** Botones de respuesta única. options: [{ key, label }]. */
    function options(name, label, opts, chosen, pick) {
      const box = K.el('div', 'st-options');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', label);
      for (const o of opts) {
        const b = K.el('button', 'btn', o.label);
        b.type = 'button';
        b.id = `st-${name}-${o.key}`;
        b.setAttribute('aria-pressed', String(chosen === o.key));
        b.addEventListener('click', () => { pick(o.key); update(b.id); });
        box.append(b);
      }
      return box;
    }

    function verdict(ok, text, no) {
      const p = K.el('p', `st-verdict ${ok ? 'good' : 'bad'}`);
      p.append(K.el('strong', null, `${ok ? '✓' : '✕'} ${ok ? L.right : no || L.wrong} `), document.createTextNode(text));
      p.setAttribute('role', 'status');
      return p;
    }

    const formulas = (...lines) => { const f = K.formulas(...lines); f.classList.add('st-formulas'); return f; };

    /** Barras horizontales con la misma escala. rows: [{ label, value, color }]. */
    function bars(rows, max) {
      const d = K.el('div', 'st-bars');
      for (const r of rows) {
        const track = K.el('span', 'st-track');
        const bar = K.el('span', 'st-bar');
        bar.style.width = `${(100 * r.value) / max}%`;
        bar.style.background = r.color;
        track.append(bar);
        d.append(K.el('span', 'st-label', r.label), track, K.el('strong', 'st-value', money(r.value)));
      }
      return d;
    }

    function report() {
      const s = S.site(1);
      const d = money(s.planned - s.spent);
      const keys = ['good', 'late', 'both', 'unknown'];
      return K.step(1, L.s1, [
        K.p(fill(L.s1a, { bac: money(S.BUDGET), w: S.WEEK })),
        bars([{ label: L.planned, value: s.planned, color: COL.planned }, { label: L.spent, value: s.spent, color: COL.spent }], S.BUDGET),
        K.el('p', 'st-question', fill(L.s1q, { d })),
        options('r1', fill(L.s1q, { d }), keys.map((k) => ({ key: k, label: L[`r1${k}`] })), st.first, (k) => { st.first = k; }),
        st.first ? verdict(st.first === 'unknown', L[`r1${st.first}F`], L.cannot) : null,
        ...(st.first ? calendar() : []),
      ]);
    }

    /** El otro informe por separado. Aparece al responder al primero: juntos tampoco bastan. */
    function calendar() {
      const list = K.el('ul', 'step-list');
      for (const t of L.calItems) list.append(K.el('li', null, fill(t, { end: S.delivery(3), plan: S.PLANNED_END })));
      const q = (k) => ({ key: k, label: L[`r3${k}`] });
      return [K.p(L.calIntro), list, K.el('p', 'st-question', L.calQ),
        options('r3', L.calQ, ['saving', 'none', 'unknown'].map(q), st.second, (k) => { st.second = k; }),
        st.second ? verdict(st.second === 'unknown', L[`r3${st.second}F`], L.cannot) : null];
    }

    function sites() {
      const s = S.site(st.o);
      const seg = K.el('div', 'seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', L.s2);
      for (const n of Object.keys(S.SITES)) {
        const b = K.el('button', null, fill(L.site, { n }));
        b.type = 'button';
        b.id = `st-site-${n}`;
        b.setAttribute('aria-pressed', String(Number(n) === st.o));
        b.addEventListener('click', () => { st.o = Number(n); update(b.id); });
        seg.append(b);
      }
      const t = K.el('table', 'st-table');
      const hr = t.createTHead().insertRow();
      for (const h of [L.act, L.budget, L.should, L.is]) { const th = K.el('th', null, h); th.scope = 'col'; hr.append(th); }
      const tb = t.createTBody();
      for (const r of s.rows) {
        const tr = tb.insertRow();
        tr.insertCell().textContent = `${r.id} · ${r.name[lang()]}`;
        tr.insertCell().textContent = money(r.budget);
        for (const [v, color] of [[r.plannedPc, COL.planned], [r.pc, COL.done]]) {
          const c = tr.insertCell();
          const track = K.el('span', 'st-track');
          const bar = K.el('span', 'st-bar');
          bar.style.width = `${100 * v}%`;
          bar.style.background = color;
          track.append(bar);
          c.append(track, K.el('span', 'st-pct', F.pct(lang(), v)));
        }
      }
      const wrap = K.el('div', 'table-wrap');
      wrap.append(t);
      wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', fill(L.site, { n: st.o })); // se desplaza con el teclado
      const chosen = st.sites[st.o] || null;
      const d = S.decompose(s.planned, s.done, s.spent);
      const q = fill(L.s2q, { n: st.o });
      const end = S.delivery(st.o);
      const reports = K.p(fill(L.s2r, { d: money(s.planned - s.spent), end, on: end > S.PLANNED_END ? L.s2late : L.s2on }));
      const out = [K.p(L.s2a), seg, reports, wrap, K.el('p', 'st-question', q),
        options('r2', q, ['saving', 'late', 'lateOver', 'ahead'].map((k) => ({ key: k, label: L[`r2${k}`] })), chosen, (k) => { st.sites[st.o] = k; })];
      if (chosen) {
        const terms = s.rows.filter((r) => r.pc > 0).map((r) => `${money(r.budget)}·${F.pct(lang(), r.pc)}`);
        out.push(
          verdict(chosen === s.answer, fill(L[`s2f${st.o}`], { c: money(Math.abs(d.cost)), w: money(Math.abs(d.work)), d: money(Math.abs(d.diff)) })),
          K.p(L.s2sum),
          formulas(`${terms.join(' + ')} = ${money(s.done)}`),
          bars([{ label: L.planned, value: s.planned, color: COL.planned }, { label: L.done, value: s.done, color: COL.done }, { label: L.spent, value: s.spent, color: COL.spent }], S.BUDGET),
        );
      }
      return K.step(2, L.s2, out);
    }

    function slider(id, label, value, color, set) {
      const f = K.el('div', 'field');
      const l = K.el('label', null, label);
      l.htmlFor = id;
      const r = K.el('div', 'at-row');
      const i = K.el('input');
      Object.assign(i, { type: 'range', id, min: 0, max: S.BUDGET, step: S.STEP, value });
      i.style.accentColor = color;
      i.setAttribute('aria-valuetext', money(value));
      const o = K.el('output', null, money(value));
      i.addEventListener('input', () => { set(Number(i.value)); i.setAttribute('aria-valuetext', money(Number(i.value))); o.textContent = money(Number(i.value)); drawSplit(); onChange(); });
      r.append(i, o);
      f.append(l, r);
      return f;
    }

    let splitBox = null;
    function drawSplit() {
      const d = S.decompose(S.PLANNED, st.ev, st.ac);
      const g = S.diagnose(S.PLANNED, st.ev, st.ac);
      splitBox.textContent = '';
      const b = bars([{ label: L.planned, value: S.PLANNED, color: COL.planned }, { label: L.done, value: st.ev, color: COL.done }, { label: L.spent, value: st.ac, color: COL.spent }], S.BUDGET);
      b.setAttribute('role', 'img');
      b.setAttribute('aria-label', `${L.s3Aria}: ${money(S.PLANNED)}, ${money(st.ev)}, ${money(st.ac)}`);
      const sums = K.el('ul', 'step-list');
      sums.append(K.el('li', null, fill(L[`cost${g.cost}`], { v: money(Math.abs(d.cost)) })), K.el('li', null, fill(L[`time${g.time}`], { v: money(Math.abs(d.work)) })));
      splitBox.append(b, formulas(L.s3f, `${signed(d.diff)} = (${signed(d.cost)}) + (${signed(d.work)})`), sums);
    }

    function split() {
      splitBox = K.el('div');
      splitBox.id = 'st-split';
      const ctl = K.el('div', 'st-sliders');
      ctl.append(
        slider('st-ev', L.s3Done, st.ev, COL.done, (v) => { st.ev = v; }),
        slider('st-ac', L.s3Spent, st.ac, COL.spent, (v) => { st.ac = v; }),
      );
      drawSplit();
      const b = K.el('button', 'btn primary', L.go);
      b.type = 'button';
      b.addEventListener('click', () => go('evm'));
      return K.step(3, L.s3, [K.p(L.s3a), ctl, splitBox, K.aside(L.s3names, [K.p(L.s3namesP), K.p(L.s3caveat), b])]);
    }

    function practice() {
      const c = S.practiceCase(st.n);
      const max = 1.05 * Math.max(c.planned, c.done, c.spent);
      const q = (name, label, keys, prefix, hint, correct) => {
        const g = K.el('div', 'st-q');
        g.append(K.el('p', 'st-question', label), options(name, label, keys.map((k) => ({ key: k, label: L[prefix + k] })), st[name], (k) => { st[name] = k; }));
        if (st[name]) g.append(verdict(st[name] === correct, hint));
        return g;
      };
      const next = K.el('button', 'btn', L.another);
      next.type = 'button';
      next.id = 'st-next';
      next.addEventListener('click', () => { st.n = 1 + Math.floor(Math.random() * 99999); st.cost = null; st.time = null; update('st-next'); });
      return K.step(4, L.s4, [
        K.p(L.s4a), K.el('p', 'f-note', fill(L.caseN, { n: st.n })),
        bars([{ label: L.planned, value: c.planned, color: COL.planned }, { label: L.done, value: c.done, color: COL.done }, { label: L.spent, value: c.spent, color: COL.spent }], max),
        q('cost', L.qCost, ['under', 'on', 'over'], 'c', L.hintCost, c.cost),
        q('time', L.qTime, ['behind', 'on', 'ahead'], 't', L.hintTime, c.time),
        next,
      ]);
    }

    function render() {
      L = root.PCStartText.TEXT[lang()];
      money = (v) => F.money(lang(), v);
      signed = (v) => (v > 0.5 ? `+${money(v)}` : money(v).replace('-', '−'));
      container.textContent = '';
      container.append(report(), sites(), split(), practice());
    }

    function update(focusId) {
      render();
      onChange();
      const n = document.getElementById(focusId);
      if (n) n.focus({ preventScroll: true });
    }

    return { render };
  }

  root.PCModuleStart = { create, params, setFromHash };
})(this);
