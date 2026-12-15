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
| 3 | No test shows that every level runs on the benchmark's paths, which every same-path comparison rests on: the integration test checks that one seed repeats each level's results, not that a level's DCA twin, run by run, is the benchmark's run. A test in `tests/unit/assembly/math.test.js` would run sim.wasm at 0% and at a leveraged LTV from one seed and compare the twins' finals with the 0% run's. Planned as [plan](plan.md), N.7. | `tests/` | 2026-12-14, K |
