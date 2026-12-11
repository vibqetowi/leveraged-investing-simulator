# Long-term plan

What the user is considering but hasn't scheduled, or has put out of scope
(CLAUDE.md TRUTH-3). When a project is picked up, its items move to
`docs/plan.md` and are deleted here. A parked project is never raised.

| # | Project | Depends on | State |
| --- | --- | --- | --- |
| 1 | Generated files under `temp/`: Vitest `cacheDir`, a `vite.config.js` with `cacheDir`, the benchmark report to `temp/test-results/` (and the upload path in `test.yml`), delete the committed `vitest-report.json` and `vitest-summary.json`, and a test that guards it. What each tool writes today is in `docs/DEVELOPMENT.md`, Generated files. | the leverage engine (plan, commits C2 and D) | Not scheduled: off the critical path (2026-11-06). |
| 4 | Lifecycle strategy: the purchasing LTV starts at a chosen x and deleverages to 0 over the horizon, as a second LTV schedule (`docs/DataFlow.md`, Schedule Optimization: one LTV per month). Its tab is hidden today (`index.html:17`, `:59`; placeholder `scripts/copywritingHelper.js:393-399`). | the engine (plan, C2 and D) | Parked by the user. |
| 3 | Leaner, faster pipeline ([architecture-review.md](architecture-review.md), findings 1 to 4, diagrams R1 and G1): the simulation accumulates per-scenario results and per-month sums instead of the raw tensor (also lifts the ~39-year loan cap); compile the WASM once for a pool of `navigator.hardwareConcurrency` workers; start all simulations together; terminate every worker on the first failure. A large refactor: diagrams signed off before code; `npm run perf` before and after. | the engine (plan, C2 and D) | Parked by the user: "later". |
| 2 | Dead code and deploy contents: delete the unused `scripts/simulationWorkerNode.js` (the tests use `tests/helpers/`'s, which has diverged); drop `asbuild:math` and `build/math.*`, which nothing loads; fix the comment at `scripts/simulationOrchestrator.js:240` (the benchmark is in `tests/perf/`); exclude `docs/`, `tools/`, `tests/`, `CLAUDE.md` and the test configs from the Pages site in `_config.yml`. | the pipeline rework (plan, G), which reshapes `simulationOrchestrator.js` and the workers; the review itself landed (`8c1ac7e`) | Not scheduled (2026-11-06). |
