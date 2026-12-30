/*
 * Gráficas del control con incertidumbre: histograma, banda con el proyecto real y nube tiempo–coste.
 */
(function (root) {
  'use strict';

  function frame(container, H, xd, yd, opts) {
    const d3 = root.d3;
    container.querySelectorAll(':scope > svg').forEach((n) => n.remove());
    const W = root.PCCharts.width(container); const m = { top: 18, right: 16, bottom: 42, left: 56 };
    const iw = W - m.left - m.right; const ih = H - m.top - m.bottom;
    const x = d3.scaleLinear().domain(xd).range([0, iw]); const y = d3.scaleLinear().domain(yd).range([ih, 0]);
    const svg = d3.select(container).insert('svg', ':first-child').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', opts.aria);
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);
    if (opts.yFormat) {
      g.append('g').attr('class', 'gridline').call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat(''));
      g.append('g').attr('class', 'axis').call(d3.axisLeft(y).ticks(5).tickFormat(opts.yFormat).tickSizeOuter(0));
    }
    g.append('g').attr('class', 'axis').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).ticks(Math.min(8, iw / 50)).tickFormat(opts.xFormat).tickSizeOuter(0));
    g.append('text').attr('x', iw).attr('y', ih + 38).attr('text-anchor', 'end').text(opts.xTitle);
    return { g, x, y, iw, ih };
  }

  const vline = (f, v, label, end) => {
    f.g.append('line').attr('class', 'ref').attr('x1', f.x(v)).attr('x2', f.x(v)).attr('y1', 0).attr('y2', f.ih);
    f.g.append('text').attr('class', 'ref-label').attr('x', f.x(v) + (end ? -5 : 5)).attr('y', 6).attr('text-anchor', end ? 'end' : 'start').text(label);
  };

  /** opts: { values, limit: el plan, limitLabel, p80, p80Label, xFormat, xTitle, aria } */
  function histogram(container, opts) {
    const d3 = root.d3; const ext = d3.extent(opts.values.concat(opts.limit));
    const bins = d3.bin().domain(ext).thresholds(26)(opts.values);
    const f = frame(container, 220, [bins[0].x0, bins[bins.length - 1].x1], [0, d3.max(bins, (b) => b.length)], opts);
    f.g.append('g').selectAll('rect').data(bins).join('rect')
      .attr('x', (b) => f.x(b.x0) + 1).attr('width', (b) => Math.max(0, f.x(b.x1) - f.x(b.x0) - 1.5)).attr('y', (b) => f.y(b.length)).attr('height', (b) => f.ih - f.y(b.length))
      .style('fill', 'var(--c-evm)').style('fill-opacity', (b) => (b.x1 <= opts.limit + 1e-9 ? 0.95 : 0.35));
    vline(f, opts.limit, opts.limitLabel, f.x(opts.limit) > f.iw * 0.4);
    vline(f, opts.p80, opts.p80Label, f.x(opts.p80) > f.iw * 0.6);
  }

  /** opts: { bands: [{ x, lo, hi }], real: [{ x, y }], yMax, yFormat, xFormat, xTitle, aria } */
  function band(container, opts) {
    const d3 = root.d3; const f = frame(container, 260, [0, 1], [0, opts.yMax], opts);
    f.g.append('path').attr('d', d3.area().x((d) => f.x(d.x)).y0((d) => f.y(d.lo)).y1((d) => f.y(d.hi))(opts.bands)).style('fill', 'var(--c-evm)').style('fill-opacity', 0.25);
    f.g.append('path').attr('class', 'line').attr('d', d3.line().x((d) => f.x(d.x)).y((d) => f.y(d.y))(opts.real)).style('stroke', 'var(--c-ac)').style('stroke-width', 2);
    opts.real.forEach((d, i) => f.g.append('circle').attr('class', 'dot').attr('r', i === opts.real.length - 1 ? 5 : 2.5).attr('cx', f.x(d.x)).attr('cy', f.y(d.y)).style('fill', 'var(--c-ac)'));
  }

  /** opts: { pts, state, box: { t, c }, near: índices, yFormat, xFormat, xTitle, aria } */
  function cloud(container, opts) {
    const d3 = root.d3; const pts = opts.pts.slice(0, 1200);
    const pad = (v, s) => { const [a, b] = d3.extent(v.concat(s)); const k = (b - a) * 0.06; return [a - k, b + k]; };
    const f = frame(container, 320, pad(pts.map((p) => p.t), opts.state.t), pad(pts.map((p) => p.c), opts.state.c), opts);
    const near = new Set(opts.near);
    f.g.append('g').selectAll('circle').data(pts).join('circle').attr('r', 2).attr('cx', (p) => f.x(p.t)).attr('cy', (p) => f.y(p.c))
      .style('fill', (p, i) => (near.has(i) ? 'var(--c-es)' : 'var(--c-evm)')).style('fill-opacity', (p, i) => (near.has(i) ? 0.9 : 0.35));
    const { t, c } = opts.box;
    f.g.append('rect').attr('x', f.x(t.lo)).attr('width', f.x(t.hi) - f.x(t.lo)).attr('y', f.y(c.hi)).attr('height', f.y(c.lo) - f.y(c.hi)).style('fill', 'none').style('stroke', 'var(--muted)').style('stroke-dasharray', '4 4');
    f.g.append('circle').attr('class', 'dot').attr('r', 7).attr('cx', f.x(opts.state.t)).attr('cy', f.y(opts.state.c)).style('fill', 'var(--c-ac)');
  }

  root.PCStochCharts = { histogram, band, cloud };
})(this);
