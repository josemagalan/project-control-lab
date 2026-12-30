# Integrated project control: earned value, earned schedule and earned duration

[![Live demo](https://img.shields.io/badge/Live_demo-GitHub_Pages-2ea44f?logo=github)](https://josemagalan.github.io/project-control-lab/)
[![Tests](https://github.com/josemagalan/project-control-lab/actions/workflows/tests.yml/badge.svg)](https://github.com/josemagalan/project-control-lab/actions/workflows/tests.yml)
[![Code: MIT](https://img.shields.io/badge/Code-MIT-yellow.svg)](LICENSE)
[![Content: CC BY 4.0](https://img.shields.io/badge/Content-CC_BY_4.0-lightgrey.svg)](LICENSE-CONTENT.md)
[![D3.js v7 · no build](https://img.shields.io/badge/D3.js_v7-no_build-f9a03c?logo=d3dotjs&logoColor=white)](https://d3js.org/)
[![Languages: ES | EN](https://img.shields.io/badge/Languages-ES_%7C_EN-blue.svg)](#features)
[![Purpose: Teaching tool](https://img.shields.io/badge/Purpose-Teaching_tool-informational.svg)](#pedagogical-purpose)

**José Manuel Galán**¹ · **Silvia Díaz-de la Fuente**² · **Virginia Ahedo**¹ · **María Pereda**³ · **José Ignacio Santos**¹

¹ Universidad de Burgos · ² Universidad de Salamanca · ³ Universidad Politécnica de Madrid
All authors are members of the Los Goonies research group (Group of Organization and Industrial Engineering and Simulation).

---

## Overview

Is a project on schedule and on budget? Comparing what has been spent with what was planned is misleading: you also need to know how much work has been done. This interactive tool explains, step by step and in Spanish or English, the three methods of integrated project control — **earned value (EVM)**, **earned schedule (ES)** and **earned duration (EDM)** — on the same editable project, shows how their indicators and forecasts evolve over time, and lets students practise the calculations with graded exercises.

It runs entirely in the browser, with no build step and no server: open `index.html` or use the [live demo](https://josemagalan.github.io/project-control-lab/).

## Methods

| Module | What it covers |
| --- | --- |
| How is the project doing? | Three sites with the same plan and the same spending in three different situations: why spending against plan says nothing without earned value |
| Baseline | From the activity table (duration, budget, precedences) to the calendar, the early and late S-curves and the reserves |
| Measuring progress | The same work under five measurement rules, the effect of optimistic reporting and of level of effort |
| From data to indices | Three projects given as raw data (plan, progress reports, invoices and delivery notes): work out PV, EV, AC and the indices with step-by-step feedback, and choose the diagnosis |
| Earned value (EVM) | PV, EV and AC; SV and CV; CPI, SPI and CSI; EAC, ETC, VAC, TCPI and EAC(t); why SPI tends to 1 at the end of a late project |
| Earned schedule (ES) | Lipke’s ES, SV(t), SPI(t) and IEAC(t) |
| Earned duration (EDM) | Khamooshi and Golafshani’s TPD, TED, ED(t), EDI and DPI, and a comparison of the duration forecasts |
| Forecast | Final cost and duration depending on the assumption about the remaining work, how each forecast evolves and its error by project stage |
| Locate the problem | The network recomputed at the status date (forecast finish, remaining float, current critical path), buffer consumption, a scenario where indices hide a delay, Lipke’s P-factor and control under uncertainty |
| Decide | Where to spend to recover a week; a scope change handled quietly, approved with a new baseline, or hidden with a rubber baseline |
| Control under uncertainty (advanced) | Monte Carlo runs of the plan: percentile bands of time and cost against work done, joint time–cost anomalies, chances of meeting the targets, most influential activities, and the SCoI and CCoI indices |
| Comparison over time | All indicators and forecasts period by period for the example projects |
| Practice | Random graded exercises |

## Features

- **One shared, editable project:** a draggable Gantt chart (start, duration, % complete and status date) and an editable cut-off table at the top of every module. Five invented example projects with a full weekly history, or your own project; days, weeks or months. Everything is saved in the URL, ready to project in class or share.
- **Step-by-step explanations** with every formula filled in with the project’s numbers, S-curves and duration curves drawn with D3, and a traffic light for the indices.
- **Practice mode:** random exercises with a reproducible number and three levels; students compute the EVM, ES and EDM indicators and the tool grades each box (±1 % margin), detects errors carried over from previous answers, explains common mistakes (inverted ratios, reversed subtractions, SPI used instead of SPI(t)…), asks cost and schedule decisions, and shows hints and the step-by-step solution.
- **Question banks for Moodle (for teachers):** generates graded questions in Moodle XML — compute the EVM, ES or EDM indicators (cloze, one numeric box per indicator, with the Practice mode margin) and interpret the results (project status from SV and CV, what TCPI says, why SPI misleads at the end of a project, cost and schedule decisions) — in three difficulty levels, one category per type and level, ready for Moodle’s random questions. Each question’s general feedback gives the solution and links to that very exercise in the tool and in Practice mode.
- **For teachers:** a page with ten things to do in class, two 50-minute lesson outlines and common mistakes; a printable exam with up to four versions, solutions and marking scheme; a projector mode; and chart downloads (SVG and PNG).
- **Spanish and English**, light and dark themes, usable on a phone.

## Pedagogical purpose

The tool is designed for undergraduate courses on project management, industrial engineering and operations management. It can be projected in lectures to walk through each method on the same project, used by students on their own to check hand-worked exercises in Practice mode, used in seminars to discuss the limits of each method (the SPI flaw, the stability of CPI, cost-weighted versus duration-weighted progress), or used to build Moodle quizzes with a different exercise for every student.

## Running locally

Open `index.html` in any modern browser. No server or internet connection is needed: D3 v7 is bundled in `vendor/`.

## Tests

Requires Node.js 22 or later.

```
npm test
```

The tests check the calculation engine (worked examples solved by hand, invariants, and the time projections against an independent implementation), the example projects, the project model and its URL encoding, the practice exercise generator and grader (including number parsing in both languages), the texts in both languages, edge cases (no progress yet, budget exhausted, non-finite input) and the Moodle question generator (stored answers match the engine applied to what each statement shows, one correct option, well-formed XML, links that reproduce each exercise) and the printable exam. They run on every push with GitHub Actions.

## Project structure

| Path | Contents |
| --- | --- |
| `index.html`, `css/` | Page and styles |
| `js/core/` | Calculation engine (EVM, ES, EDM and forecasts), project model, example projects, precedence network, measurement rules and scope changes, practice exercise generator, forecast errors, P-factor and critical-path scenario |
| `js/modules/` | One file per module, with their Spanish and English texts |
| `js/charts/`, `js/ui/` | D3 charts (Gantt, lines) and the shared project editor |
| `js/narration.js`, `js/i18n.js`, `js/format.js` | Step-by-step narration; Spanish and English texts; number formatting |
| `js/moodle.js` | Moodle question-bank generator (Moodle XML) |
| `js/core/exam.js`, `js/modules/exam-page.js` | Printable exam |
| `js/modules/classroom.js` | Teachers’ page, projector mode and chart downloads |
| `js/home.js` | Home page and menus |
| `js/about.js`, `js/app.js` | About page and footer; page controller |
| `img/logos/`, `vendor/` | Institution logos; D3.js v7 |
| `tests/` | Tests with `node:test` |

## References

- Anbari, F. T. (2003). Earned value project management method and extensions. *Project Management Journal*, 34(4), 12–23.
- Jacob, D. (2003). Forecasting project schedule completion with earned value metrics. *The Measurable News*, March, 7–9.
- Lipke, W. (2003). Schedule is different. *The Measurable News*, Summer, 31–34.
- Lipke, W. (2004). Connecting earned value to the schedule. *The Measurable News*, Winter.
- Pajares, J., & López-Paredes, A. (2011). An extension of the EVM analysis for project monitoring: The Cost Control Index and the Schedule Control Index. *International Journal of Project Management*, 29(5), 615–621.
- Acebes, F., Pajares, J., Galán, J. M., & López-Paredes, A. (2014). A new approach for project control under uncertainty. Going back to the basics. *International Journal of Project Management*, 32(3), 423–434.
- Acebes, F., Pereda, M., Poza, D. J., Pajares, J., & Galán, J. M. (2015). Stochastic earned value analysis using Monte Carlo simulation and statistical learning techniques. *International Journal of Project Management*, 33(7), 1597–1609.
- Vandevoorde, S., & Vanhoucke, M. (2006). A comparison of different project duration forecasting methods using earned value metrics. *International Journal of Project Management*, 24(4), 289–302.
- Khamooshi, H., & Golafshani, H. (2014). EDM: Earned Duration Management, a new approach to schedule performance management and measurement. *International Journal of Project Management*, 32(6), 1019–1041.
- Project Management Institute (2019). *The Standard for Earned Value Management*. PMI.

## How to cite

If you would like to cite this tool, please contact the authors.

## License

- Code: MIT (see [LICENSE](LICENSE)).
- Teaching texts (explanations, step narration, question statements and feedback): CC BY 4.0 (see [LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
- D3.js: ISC licence (see [vendor/d3-LICENSE](vendor/d3-LICENSE)).

## Acknowledgements

This work was partially supported by access to OpenAI and Claude models, granted through the ChatGPT for Academic Researchers programme and Anthropic’s Claude Team plan for scientists, respectively.

<p>
  <img src="img/logos/ubu.png" alt="Universidad de Burgos" height="56">&nbsp;&nbsp;
  <img src="img/logos/usal.png" alt="Universidad de Salamanca" height="44">&nbsp;&nbsp;
  <img src="img/logos/upm.png" alt="Universidad Politécnica de Madrid" height="44">&nbsp;&nbsp;
  <img src="img/logos/goonies.png" alt="Los Goonies research group" height="44">
</p>
