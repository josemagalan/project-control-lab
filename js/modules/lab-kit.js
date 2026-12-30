/*
 * Controles comunes de los módulos con estado propio: selector, deslizador, botones, tabla y pregunta.
 * onSet recibe el valor nuevo; el módulo redibuja y devuelve el foco al control por su id.
 */
(function (root) {
  'use strict';

  const K = root.PCKit;
  const fill = (s, o) => Object.entries(o).reduce((acc, [k, v]) => acc.split(`{${k}}`).join(String(v)), s);

  /** «Al final {when} 4» / «At the end of {when} 4». */
  const WHEN = { es: { day: 'del día', week: 'de la semana', month: 'del mes' }, en: { day: 'day', week: 'week', month: 'month' } };
  const when = (lang, unit) => WHEN[lang][unit];

  function field(id, label) {
    const f = K.el('div', 'field');
    const l = K.el('label', null, label);
    l.htmlFor = id;
    f.append(l);
    return f;
  }

  function select(id, label, value, options, onSet) {
    const f = field(id, label);
    const s = K.el('select');
    s.id = id;
    for (const [v, text] of options) { const o = K.el('option', null, text); o.value = v; s.append(o); }
    s.value = value;
    s.addEventListener('change', () => onSet(s.value));
    f.append(s);
    return f;
  }

  function range(id, label, value, [min, max, step], fmt, onSet) {
    const f = field(id, label);
    f.classList.add('at-field');
    const row = K.el('div', 'at-row');
    const r = K.el('input');
    Object.assign(r, { type: 'range', id, min, max, step: step || 1 });
    r.value = value;
    const out = K.el('output', null, fmt(value));
    out.htmlFor = id;
    r.setAttribute('aria-valuetext', fmt(value));
    r.addEventListener('input', () => { out.textContent = fmt(Number(r.value)); r.setAttribute('aria-valuetext', fmt(Number(r.value))); });
    r.addEventListener('change', () => onSet(Number(r.value)));
    row.append(r, out);
    f.append(row);
    return f;
  }

  function seg(id, label, value, options, onSet) {
    const f = K.el('div', 'field');
    const l = K.el('span', 'label', label);
    l.id = `${id}-label`;
    const box = K.el('div', 'seg');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-labelledby', l.id);
    for (const [v, text] of options) {
      const b = K.el('button', null, text);
      b.type = 'button';
      b.id = `${id}-${v}`;
      b.setAttribute('aria-pressed', String(v === value));
      b.addEventListener('click', () => onSet(v, b.id));
      box.append(b);
    }
    f.append(l, box);
    return f;
  }

  const controls = (...items) => { const d = K.el('div', 'controls adv-controls'); d.append(...items); return d; };

  /** rows: celdas de texto o nodos. mark(i): clase de la fila. */
  function table(caption, head, rows, mark) {
    const t = K.el('table', 'mini-table cmp adv-table lab-table');
    if (caption) t.append(K.el('caption', null, caption));
    const hr = t.createTHead().insertRow();
    for (const h of head) { const th = K.el('th', null, h); th.scope = 'col'; hr.append(th); }
    const tb = t.createTBody();
    rows.forEach((r, i) => {
      const tr = tb.insertRow();
      if (mark && mark(i)) tr.className = mark(i);
      for (const c of r) tr.insertCell().append(c instanceof Node ? c : document.createTextNode(c));
    });
    const w = K.el('div', 'table-wrap');
    w.append(t);
    return w;
  }

  function think(title, q, show, a) {
    const box = K.aside(title, [K.p(q)]);
    const d = K.el('details', 'adv-answer');
    d.append(K.el('summary', null, show), K.p(a));
    box.append(d);
    return box;
  }

  root.PCLab = { fill, when, select, range, seg, controls, table, think };
})(this);
