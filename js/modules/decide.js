/*
 * Módulo «Decidir»: dónde acortar (laboratorio) y qué hacer con un cambio de alcance: aprobarlo con una
 * línea base nueva, hacerlo sin decirlo o mover la línea base. URL: d, s, xat, cp (proyecto), h (opción).
 */
(function (root) {
  'use strict';

  const E = root.PCEngine; const F = root.PCFormat; const K = root.PCKit; const M = root.PCMeasure; const P = root.PCProject; const X = root.PCExamples; const Q = root.PCLab;
  const HOW = ['silent', 'approved', 'rubber'];
  const S = { cp: 'nave', h: 'approved' };

  function setFromHash(h) {
    if (M.CHANGES[h.get('cp')]) S.cp = h.get('cp');
    if (HOW.includes(h.get('h'))) S.h = h.get('h');
    root.PCModuleAdvanced.setFromHash(h);
  }
  const params = () => { const a = root.PCModuleAdvanced.params(); return { d: a.d, s: a.s, xat: a.xat, ...S }; };

  function create(container, { t, lang, onChange }) {
    let focus = null;
    const own = K.el('div'); const lab = K.el('div');
    const adv = root.PCModuleAdvanced.create(lab, { t, lang, onChange, sections: [3], first: 1, scenario: true });
    const change = (c, id) => { Object.assign(S, c); focus = id; onChange(); draw(); };

    function draw() {
      const lg = lang();
      const L = root.PCLabText.TEXT[lg].decide;
      const money = (v) => F.money(lg, v);
      const n2 = (v) => F.num(lg, v, 2);
      const project = P.fromExample(S.cp);
      const units = t(`unit_${project.unit}`);
      const r = M.change(project, S.cp, S.h);
      const b = r.before;
      const c = r.extra;
      const row = (label, a, z) => [label, a, a === z ? z : K.el('strong', null, z)];
      own.textContent = '';
      own.append(K.step(2, L.s2, [
        K.p(L.s2a),
        Q.controls(Q.select('de-cp', L.project, S.cp, Object.keys(M.CHANGES).map((id) => [id, X.byId(id).name[lg]]), (v) => change({ cp: v }, 'de-cp'))),
        K.p(Q.fill(L.ask, { when: Q.when(lg, project.unit), at: r.AT, name: `${c.id} · ${c.name[lg]}`, d: `${c.duration} ${t(c.duration === 1 ? `unitOne_${project.unit}` : `unit_${project.unit}`)}`, b: money(c.budget), after: c.after.join(', '), before: c.before.join(', ') }), 'adv-status'),
        Q.controls(Q.seg('de-h', L.how, S.h, HOW.map((h) => [h, L[h]]), (v, id) => change({ h: v }, id))),
        Q.table(null, ['', L.before, L.after], [
          row(L.bac, money(b.BAC), money(r.BAC)),
          row(`${L.pd} (${units})`, String(b.PD), String(r.PD)),
          row('CPI', n2(b.CPI), n2(r.CPI)),
          row('SPI', n2(b.SPI), n2(r.SPI)),
          row('SPI(t)', n2(b.SPIt), n2(r.SPIt)),
          row(L.eac, money(b.costEAC.pf1), money(r.eac)),
          row(`${L.end} (${units})`, String(r.end0), String(r.end)),
        ]),
        K.aside(L[S.h], [K.p(L[`${S.h}T`])]),
        K.p(L.s2b),
        S.cp === 'electrona' ? bookLink(L) : null,
      ]));
      own.append(K.step(3, L.s3, [K.list(L.list), Q.think(L.think, L.q, L.show, L.a)]));
      if (focus) { const n = document.getElementById(focus); if (n) n.focus({ preventScroll: true }); focus = null; }
    }

    function bookLink(L) {
      const a = K.el('a', 'step-link', `${L.book} ↗`);
      a.href = `${root.PCHome.BOOK}09-electrona.html#ejemplo-electrona-dia10`; a.target = '_blank'; a.rel = 'noopener'; a.hreflang = 'es';
      const x = K.p(''); x.append(a); return x;
    }

    return { render() { container.replaceChildren(lab, own); draw(); adv.render(); } };
  }

  root.PCModuleDecide = { create, params, setFromHash };
})(this);
