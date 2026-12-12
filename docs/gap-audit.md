# Gap audit

What the docs don't cover yet, and where they disagree with the repo
(CLAUDE.md TRUTH-3, CRAFT-4). An entry goes when the gap is closed. Gaps
between the design docs and the code are not listed: they are the
architecture review's subject ([DEVELOPMENT.md, Design docs lead the
code](DEVELOPMENT.md#design-docs-lead-the-code)).

| # | Gap | Where | Found |
| --- | --- | --- | --- |
| 1 | `index.protondoc` is tracked at the root, but nothing references it and no doc says what it is. | repo root | 2026-11-06, /review |
| 2 | DEVELOPMENT.md loosens two shared rules, which a repo may only narrow: Tests run on every push to every branch, where development-shared.md, CI 4 allows no job on a push but to the staging or production branch; and work is committed on `dev`, where How work lands says nothing is committed on a target branch. DEVELOPMENT.md's CI doesn't say whether `dev` is a staging branch, which settles the second. | `docs/DEVELOPMENT.md`, Branches and releases, CI | 2026-12-11, /review |
| 3 | `scripts/simulationWorkerNode.js` duplicates `tests/helpers/simulationWorkerNode.js` (the Node bridge to the worker), and nothing loads it: the harness, the integration tests and the benchmark use the tests' copy. Its comment names `scripts/performanceBenchmark.js`, which moved to `tests/perf/`. | `scripts/` | 2026-12-11, R |
