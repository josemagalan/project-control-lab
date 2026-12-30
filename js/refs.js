/*
 * Referencias de cada módulo: las obras en las que se apoya lo que el módulo hace o dice.
 * Los datos son los de referencias.bib, del libro, con sus mismas claves. Solo están aquí jacob2003 (un método
 * que el libro no trata) y pmi2019. «ch» es el capítulo del libro con la bibliografía completa del tema.
 */
(function (root) {
  'use strict';

  const WORKS = {
    acebes2014: { text: 'Acebes, F., Pajares, J., Galán, J. M., & López-Paredes, A. (2014). A new approach for project control under uncertainty. Going back to the basics. *International Journal of Project Management*, *32*(3), 423–434.', doi: '10.1016/j.ijproman.2013.08.003' },
    acebes2015: { text: 'Acebes, F., Pereda, M., Poza, D. J., Pajares, J., & Galán, J. M. (2015). Stochastic earned value analysis using Monte Carlo simulation and statistical learning techniques. *International Journal of Project Management*, *33*(7), 1597–1609.', doi: '10.1016/j.ijproman.2015.06.012' },
    acebes2022: { text: 'Acebes, F., Poza, D. J., González-Varona, J. M., & López-Paredes, A. (2022). Stochastic earned duration analysis for project schedule management. *Engineering*, *9*, 148–161.', doi: '10.1016/j.eng.2021.07.019' },
    acebes2024: { text: 'Acebes, F., Curto, D., González-Varona, J. M., & Pajares, J. (2024). MCSimulRisk: An educational tool for quantitative risk analysis. *Simulation Notes Europe*, *34*(3), 149–153.', doi: '10.11128/sne.34.en.10695' },
    anbari2003: { text: 'Anbari, F. T. (2003). Earned value project management method and extensions. *Project Management Journal*, *34*(4), 12–23.', doi: '10.1177/875697280303400403' },
    barrientos2021: { text: 'Barrientos-Orellana, A., Ballesteros-Pérez, P., Mora-Melià, D., González-Cruz, M. C., & Vanhoucke, M. (2022). Stability and accuracy of deterministic project duration forecasting methods in earned value management. *Engineering, Construction and Architectural Management*, *29*(3), 1449–1469.', doi: '10.1108/ECAM-12-2020-1045' },
    batselier2015: { text: 'Batselier, J., & Vanhoucke, M. (2015). Empirical evaluation of earned value management forecasting accuracy for time and cost. *Journal of Construction Engineering and Management*, *141*(11), 05015010.', doi: '10.1061/(ASCE)CO.1943-7862.0001008' },
    christensen1992: { text: 'Christensen, D. S., & Payne, K. (1992). Cost performance index stability: Fact or fiction? *Journal of Parametrics*, *12*(1), 27–40.', doi: '10.1080/10157891.1992.10462509' },
    colin2014: { text: 'Colin, J., & Vanhoucke, M. (2014). Setting tolerance limits for statistical project control using earned value management. *Omega*, *49*, 107–122.', doi: '10.1016/j.omega.2014.06.001' },
    dekoning2016: { text: 'de Koning, P., & Vanhoucke, M. (2016). Stability of earned value management: Do project characteristics influence the stability moment of the cost and schedule performance index. *The Journal of Modern Project Management*, *4*(1), 8–25.', doi: '10.3963/jmpm.v4i1.185' },
    fleming1994: { text: 'Fleming, Q. W., & Koppelman, J. M. (1994). The earned value concept: Back to the basics. *PM Network*, *8*(1), 27–29.', url: 'https://www.pmi.org/learning/library/earned-value-control-systems-criteria-3406' },
    gao2020: { text: 'U.S. Government Accountability Office. (2020). *Cost estimating and assessment guide: Best practices for developing and managing program costs* (GAO-20-195G).', url: 'https://gaoinnovations.gov/cost-guide/evm-process.html' },
    goldratt1997: { text: 'Goldratt, E. M. (1997). *Critical chain*. North River Press.' },
    henderson2008: { text: 'Henderson, K., & Zwikael, O. (2008). Does project performance stability exist? A re-examination of CPI and evaluation of SPI(t) stability. *CrossTalk*, *21*(4), 7–13.' },
    jacob2003: { text: 'Jacob, D. (2003). Forecasting project schedule completion with earned value metrics. *The Measurable News*, March, 7–9.' },
    khamooshi2014: { text: 'Khamooshi, H., & Golafshani, H. (2014). EDM: Earned Duration Management, a new approach to schedule performance management and measurement. *International Journal of Project Management*, *32*(6), 1019–1041.', doi: '10.1016/j.ijproman.2013.11.002' },
    kim2003: { text: 'Kim, E., Wells, W. G., & Duffey, M. R. (2003). A model for effective implementation of Earned Value Management methodology. *International Journal of Project Management*, *21*(5), 375–382.', doi: '10.1016/S0263-7863(02)00049-2' },
    lipke2003: { text: 'Lipke, W. (2003). Schedule is different. *The Measurable News*, 31–34.' },
    lipke2004: { text: 'Lipke, W. (2004). Connecting earned value to the schedule. *The Measurable News*, (1), 6–16.' },
    lipke2009: { text: 'Lipke, W. (2009). Schedule adherence: A useful measure for project management. *The Measurable News*, (3).', url: 'https://www.earnedschedule.com/Docs/Schedule%20Adherence%20-%202009MNIssue3.pdf' },
    lipke2013: { text: 'Lipke, W. (2013). Earned schedule: Ten years after. *The Measurable News*, (3), 15–21.' },
    pajares2011: { text: 'Pajares, J., & López-Paredes, A. (2011). An extension of the EVM analysis for project monitoring: The Cost Control Index and the Schedule Control Index. *International Journal of Project Management*, *29*(5), 615–621.', doi: '10.1016/j.ijproman.2010.04.005' },
    pmi2019: { text: 'Project Management Institute. (2019). *The standard for earned value management*. Project Management Institute.' },
    pmi2025: { text: 'Project Management Institute. (2025). *The standard for project management and a guide to the project management body of knowledge (PMBOK guide)* (8th ed.). Project Management Institute.' },
    raz1998: { text: 'Raz, T., & Globerson, S. (1998). Effective sizing and content definition of work packages. *Project Management Journal*, *29*(4), 17–23.', doi: '10.1177/875697289802900403' },
    rozenes2004: { text: 'Rozenes, S. (2004). *Multidimensional project control system* [PhD thesis, Coventry University].', url: 'https://core.ac.uk/download/417955724.pdf' },
    rozenes2006: { text: 'Rozenes, S., Vitner, G., & Spraggett, S. (2006). Project control: Literature review. *Project Management Journal*, *37*(4), 5–14.', doi: '10.1177/875697280603700402' },
    santos2023: { text: 'Santos, J. I., Pereda, M., Ahedo, V., & Galán, J. M. (2023). Explainable machine learning for project management control. *Computers & Industrial Engineering*, *180*, 109261.', doi: '10.1016/j.cie.2023.109261' },
    sulaiman2006: { text: 'Sulaiman, T., Barton, B., & Blackburn, T. (2006). AgileEVM: Earned value management in Scrum projects. *AGILE 2006 Conference*, 7–16.', doi: '10.1109/AGILE.2006.15' },
    vandevoorde2006: { text: 'Vandevoorde, S., & Vanhoucke, M. (2006). A comparison of different project duration forecasting methods using earned value metrics. *International Journal of Project Management*, *24*(4), 289–302.', doi: '10.1016/j.ijproman.2005.10.004' },
    vanhoucke2009: { text: 'Vanhoucke, M., & Vandevoorde, S. (2009). Forecasting a project’s duration under various topological structures. *The Measurable News*, (1), 26–29.' },
    vanhoucke2010: { text: 'Vanhoucke, M. (2010). Using activity sensitivity and network topology information to monitor project time performance. *Omega*, *38*(5), 359–370.', doi: '10.1016/j.omega.2009.10.001' },
    vanhoucke2011: { text: 'Vanhoucke, M. (2011). On the dynamic use of project performance and schedule risk information during project tracking. *Omega*, *39*(4), 416–426.', doi: '10.1016/j.omega.2010.09.006' },
    vanhoucke2016: { text: 'Vanhoucke, M. (2016). *Integrated project management sourcebook: A technical guide to project scheduling, risk and control*. Springer.', doi: '10.1007/978-3-319-27373-0' },
    vanhoucke2019: { text: 'Vanhoucke, M. (2019). Tolerance limits for project control: An overview of different approaches. *Computers & Industrial Engineering*, *127*, 467–479.', doi: '10.1016/j.cie.2018.10.035' },
    willems2015: { text: 'Willems, L. L., & Vanhoucke, M. (2015). Classification of articles and journals on project control and earned value management. *International Journal of Project Management*, *33*(7), 1610–1634.', doi: '10.1016/j.ijproman.2015.06.003' },
  };

  const MODULES = {
    start: { ch: 1, refs: ['fleming1994', 'pmi2025', 'rozenes2004'] },
    plan: { ch: 2, refs: ['gao2020', 'pmi2025', 'raz1998', 'vanhoucke2016'] },
    measure: { ch: 3, refs: ['gao2020', 'kim2003', 'sulaiman2006'] },
    evm: { ch: 4, refs: ['anbari2003', 'christensen1992', 'henderson2008', 'lipke2003', 'pmi2019'] },
    es: { ch: 5, refs: ['lipke2003', 'lipke2013', 'vandevoorde2006'] },
    edm: { ch: 5, refs: ['jacob2003', 'khamooshi2014'] },
    compare: { ch: 5, refs: ['anbari2003', 'jacob2003', 'khamooshi2014', 'lipke2003', 'vandevoorde2006'] },
    forecast: { ch: 6, refs: ['barrientos2021', 'batselier2015', 'christensen1992', 'dekoning2016', 'henderson2008', 'vandevoorde2006', 'vanhoucke2009'] },
    path: { ch: 7, refs: ['goldratt1997', 'lipke2004', 'lipke2009', 'pajares2011', 'vanhoucke2011'] },
    decide: { ch: 8, refs: ['gao2020', 'rozenes2006', 'willems2015'] },
    data: { ch: 4, refs: ['gao2020', 'lipke2003'] },
    practice: { ch: 5, refs: ['anbari2003', 'khamooshi2014', 'lipke2003'] },
    risk: { ch: 11, refs: ['acebes2014', 'acebes2015', 'acebes2022', 'acebes2024', 'colin2014', 'pajares2011', 'santos2023', 'vanhoucke2010', 'vanhoucke2011', 'vanhoucke2019'] },
  };

  /** Escribe la lista de un módulo en su sitio. Devuelve false si la vista no lleva referencias. */
  function render(box, view, { title, more, page }) {
    const m = MODULES[view];
    box.hidden = !m;
    if (!m) return false;
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
    const link = (href, text) => { const a = el('a', null, text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
    const list = el('ol', 'refs');
    for (const k of m.refs) {
      const w = WORKS[k]; const li = el('li');
      w.text.split('*').forEach((s, i) => li.append(i % 2 ? el('em', null, s) : s));
      const href = w.doi ? `https://doi.org/${w.doi}` : w.url;
      if (href) li.append(' ', link(href, href));
      list.append(li);
    }
    const h = el('h2', null, title); h.id = 'refsH';
    const p = el('p', 'refs-more'); const a = link(`${page(m.ch)}#referencias`, more.replace('{n}', m.ch)); a.hreflang = 'es'; a.append(' ↗');
    p.append(a);
    box.replaceChildren(h, list, p);
    return true;
  }

  const api = { WORKS, MODULES, render };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PCRefs = api;
})(this);
