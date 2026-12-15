# Plan

Goal: **release `v0.4.0`, the first version whose results keep the
page's promise.** The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? The
code that answers it is on `dev`. **No pull request until the backend's
tests and the benchmark are written** (your instruction): the tests have
landed, and the benchmark, the test timeout fix and the worker limit are
written, uncommitted. The release comes next, and the other commits after
it. The page
compares each level with plain DCA and judges none (Rule 2,
[DEVELOPMENT.md, What the project is for](DEVELOPMENT.md#what-the-project-is-for));
the docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-15: `dev` at `02040bb` (the backend tests, #23),
pushed, 24 commits ahead of `origin/main` and 0 behind; Tests passed on
that push. Uncommitted: the test timeout fix
(`temp/commit-message-T.txt`), the benchmark (`temp/commit-message-P.txt`)
and the worker limit (`temp/commit-message-U.txt`), which carries the docs
audit of the same day. The issues landed on
`dev` close when the release reaches `main` (`temp/gh/pr-release.md`
lists them). The open work's issues: P #24, U #25, H #18, J #13, D #12;
#20 is in [long-term project 3](long_term_plan.md).
`temp/survival-rate-report.md` (another session's study of the market
model) and `temp/wu-2003.pdf`, `temp/hanson-westman-2002.pdf` are J's
evidence.

## Commits

- **P. The benchmark, comparable between releases** (P.1 to P.7), #24:
  written, uncommitted. Your run of 2026-12-15 timed the 30-year
  configuration without jumps: mean 33.0 s, 17.3 to 58.5 s over 10 runs,
  on your machine. The jump and 99-year configurations haven't run.
- **T. One test timeout for the whole suite** (T.1, T.2): written,
  uncommitted; the full suite passes on your machine (2026-12-15). No
  issue.
- **U. A worker starts only when a core is free for it** (U.1, U.2), #25:
  written, uncommitted; its tests haven't run yet. It lands after P: its
  `tests/helpers/orchestratorHarness.js` also drops the option only P's
  deleted script used.
- **Release `v0.4.0`**: once these three are pushed. `dev` holds `origin/main`'s tip, so no
  rebase: pull request `dev` into `main`, merge commit, tag (Your steps).

After the release:

- **H. Merton inputs reach the engine** (H.1 to H.3, H.5), #18: signed
  off, H.3's copy included. Before J (J4-A: J's defaults are Merton
  inputs).
- **J. The market model's defaults and the jump overlay** (J.1 to
  J.4), #13: after H; signed off (J4-A, Wu's fitted jumps). J.3's
  wording for your sign-off comes first. Every number on the page
  moves with it.
- **D. Discretionary reserve** (D.1 to D.4), #12: signed off; after the
  release. #11 took its promise off the page; D puts it back.
- **I. DataFlow.md follows the review** (I.1, I.2): after the release.

## Awaiting sign-off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |

## Your steps

### Now

- Commit and push, in this order: the test timeout fix
  (`temp/commit-message-T.txt`), the benchmark
  (`temp/commit-message-P.txt`; its `git rm` deletes the old script, which
  the agent's tools can't), the worker limit
  (`temp/commit-message-U.txt`), which also carries this plan. CI runs
  the tests on the push; tell me if they fail. CI runs the benchmark on
  the release's pull request only.
- Time one calculation again (the 30-year benchmark without jumps; 33.0 s
  on average before the worker limit) and report the mean.

Checks of what has landed, on the page (`npm run dev`), before the
release; tell me which fail:

- The histogram (#19), at the defaults, at 0% and at a leveraged level:
  the red bars add up to about the Ruin card's share (all of it when
  every Ruin run is below the 95th percentile), and the grey outline is
  plain DCA's.
- 💀 (#16), in Custom mode at a high purchasing LTV and a low margin
  call: a level with 💀 runs shows a fourth, black card and a black bar;
  a level without shows three cards.
- The run count (#21): the Simulation Period goes up to 99 years (the
  longest the buffers hold at today's 10,000 runs), and
  methodology Step 3 reads "runs the same 10,000 randomized market
  scenarios".
- The minimum equity (#17): the Minimum Equity to Borrow input shows
  5000 after Margin Call Threshold, editable in both modes; in Custom
  mode an Initial Deposit below it gives every level the same results
  as 0% until net worth reaches it.

### Release `v0.4.0`, after the three commits are pushed and Tests pass

- `/gh` opens the pull request `dev` into `main`
  (`temp/gh/pr-release.md`) and ticks #24 and #25. Merge it with a merge commit; report a
  failed `performance` job (its first run since #8's fix). After the
  merge, check in Actions that "Deploy Jekyll …" ran after Tests on
  `main`, then tag `v0.4.0`.

### After the release

- Download the `performance-report` artifact of the release's pull
  request and copy its JSON files into `tests/perf/baseline/`: they are
  what the next release is compared with (P.2). They land with the next
  commit.
- `/go H`, then `npm run asbuild` after that round (H changes
  `assembly/math.ts`; the tests load the committed `build/`).

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| Scope | The release holds what is on `dev`, plus P, T and U; H, J, D and I come after it, and so does the shared-paths question (long-term project 3). | [x] | Your instructions (2026-12-14): only the critical path goes in a release, and no pull request until the backend's tests and the benchmark are written. J.1's bug (crash risk counted twice) is in the live v0.3.0 too, so releasing without it makes nothing worse. | |
| P.1 | The benchmark runs fixed configs instead of random ones. | [x] | Your answer: speed, comparable between releases. | |
| P.2 | Each config runs several times; the report gives mean and range per config. | [x] | Follows from P.1. | |
| P.3 | The report goes to `temp/test-results/`. | [x] | Follows from development-shared.md, Generated files (long-term project 1's benchmark row, pulled forward since P touches the file). | |
| P.4 | No time budget fails CI. | [x] | Your answer: report only. | |
| P.5 | The benchmark is written as Vitest bench files (P-B), replacing the hand-written script. | [x] | Your answer. Vitest's own docs are read (P in full). | |
| P.6 | The benchmark times the whole calculation only; the split between simulation time and statistics time goes with the old script. | [x] | Your answer. The total is what a visitor waits for; the split still prints in the browser console under `npm run dev` (`scripts/simulationOrchestrator.js:5-52`). | |
| P.7 | A benchmark config's name holds the run count, so a changed count starts a new baseline. | [x] | Bug fix in the uncommitted benchmark. | |
| T.1 | `vitest.config.js` gives every test and hook 60 s. | [x] | Bug fix: the page-loading hooks are the only slow ones left at Vitest's 10 s default (T in full). | |
| T.2 | The 60 s copies in the WASM and integration tests go. | [x] | Shared value (CLAUDE.md CRAFT-3); follows from T.1. | |
| U.1 | At most as many workers run at once as the machine has cores; the next starts when one finishes. | [x] | Your instruction: before the pull request, and only this. | |
| U.2 | After a worker fails, no waiting one starts. | [x] | Follows from U.1: without it, the queue would go on launching workers for a run that has already failed. | |
| J.4 | Wu's fitted jumps as the Standard mode's Merton defaults (J4-A): λ 0.2029, μ −0.0560, σ 0.0886. | [x] | Your answer. H moves before J. | |
| J.1 | The growth and volatility inputs are the whole model's: with jumps on, the diffusion's drift and variance are reduced by the jumps' own. | [x] | Bug fix: the defaults are Wu's whole-model figures and the engine adds jumps on top uncompensated, counting crash risk twice (J in full). Wu's own eq. (1) compensates the drift this way. | |
| D.1 | The reserve input, % of the monthly budget, default 0%. | [x] | Your instruction. | |
| D.2 | The reserve is paid in at the margin call only, before anything is sold. | [x] | Your answer. | |
| D.3 | The reserve repays debt; unused, it isn't carried over. | [x] | Your answer. | |
| H.1 | Merton's jump intensity, mean and volatility reach the engine as config values. | [x] | Bug fix ([review](architecture-review.md), finding 5). | |
| H.2 | The engine draws jumps as Merton's model defines them. | [x] | The correct model (DEVELOPMENT.md, Finance and modelling questions). | |
| H.3 | Tests for H, and the page's jump copy. | [x] | Follows from H.1 and H.2. | |
| H.3.1 | `index.html:398`, the monthly jump trial, as drafted in H in full. | [x] | Your answer (2026-12-14): approved. | |
| H.3.2 | `index.html:399`, the jump size, as drafted; your aside "(standard models would typically use a normal or log-normal distribution … too lazy …)" is cut. | [x] | Your answer: approved, the cut included. H makes the aside's premise false. | |
| H.3.3 | `index.html:453`, Black Swan Frequency, as drafted. | [x] | Your answer: approved. | |
| H.5 | Custom mode shows each model's inputs only when that model is selected. | [x] | Your comment on the review's finding 5. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |

## The items in full

### P. The benchmark, comparable between releases (P.1 to P.7)

Written, uncommitted, every item below. `tests/perf/pipeline.bench.js`
replaces `tests/perf/performanceBenchmark.js`, which ran 10 random
configs once each and is deleted by the commit's `git rm`.

**What Vitest 5 offers** (the repo installs Vitest 5.1.0,
`package-lock.json:1761`, and tinybench 6.2.3, its bench engine,
`package-lock.json:1600`). Read in full 2026-12-15, at tag `v5.1.0`:
`docs/guide/benchmarking.md` and `docs/config/benchmark.md` of
https://github.com/vitest-dev/vitest, copied to
`temp/vitest-guide-benchmarking.md` and `temp/vitest-config-benchmark.md`.

- A benchmark is a `bench` fixture inside a regular `test()`, only in
  files `benchmark.include` matches. Its default,
  `**/*.{bench,benchmark}.?(c|m)[jt]s?(x)`, already matches
  `tests/perf/pipeline.bench.js`, so `vitest.config.js` needs no change
  for it.
- `benchmark.enabled` defaults to false, so `vitest run` (`npm test`)
  ignores those files; `vitest bench` runs only them, one at a time.
- `bench(name, options, fn)`: the options are tinybench's per-function
  ones, and `writeResult`, a JSON path resolved against the project
  root, rewritten on every successful run, not written if it throws.
- `bench.compare(…, options)` takes the run count (`iterations`, `time`)
  last. `bench.from(name, path)` reads a stored result into it.
- A baseline is a committed file, generated in one environment,
  "typically CI": results vary between machines.
- The config page marks `benchmark` experimental: a Vitest upgrade may
  change it.

**Settled by the installed code**, read 2026-12-15 (your copies,
`temp/vitest-dist/chunks/` and `temp/tinybench-dist/index.js`):

- `.run(options)` takes the run count; `bench.compare()` throws on fewer
  than 2 benchmarks (`index.CZzC1gGg.js:8166`, `:8203`). So a config with
  no baseline calls `.run()`, one with a baseline `bench.compare()`.
- tinybench runs until both `time` (default 1,000 ms) and `iterations`
  (64) are reached, after a warmup of 250 ms and 16 runs
  (`tinybench-dist/index.js:438`, `:610`). An exact count needs all four
  set: `{ iterations: 10, time: 0, warmupIterations: 1, warmupTime: 0 }`.
- A per-benchmark `afterEach` is awaited and untimed (`:421-427`): it
  terminates each run's workers before the next starts.
- `writeResult` makes its folder (`index.Di8au7q4.js:4016-4020`); the
  file has the mean, min and max.
- A benchmark test times out at 60 s by default
  (`index.Di8au7q4.js:7501`): each gets an hour, to stop a hang, not as a budget (P.4).
- `vitest bench` watches in a local terminal (`defaults.B1FCaFfh.js:53`),
  so `perf` is `vitest bench --run`, or it would never exit.

**Memory:** the 99-year configuration needs about 30% more than the
30-year one, which ran on your machine
([review, section 7](architecture-review.md#7-required-invariants)).
Whether it fits CI's runner shows on the release's pull request.

**Diagram P1, how the benchmark is built (P.5):**

```mermaid
flowchart LR
    A["P-A: fix the hand-written script<br/>fixed configs, own repeat loop, own mean and range"] --> AX["a second timing harness beside Vitest's;<br/>no baseline: releases compared by eye"]
    B["P-B (taken): Vitest bench files<br/>tests/perf/*.bench.js, the same fixed configs"] --> BX["tinybench's statistics (mean, margin, samples);<br/>a stored baseline compared by bench.compare;<br/>npm test unchanged; the script is deleted"]
```

Why P-B: Vitest is already the test runner and its bench gives
the statistics and the baseline P-A would hand-write (development-shared.md,
rule 3, one way to do each thing).

- `tests/helpers/loadConfig.js` loads `config.js` outside the browser,
  for `tests/unit/config.test.js` and `tests/perf/pipeline.bench.js`.
- P.1 the configs: the Standard mode's defaults
  (`config.js`, `DEFAULT_INPUTS`) with each provider, and the longest
  period (`MAX_LOAN_PERIOD`) at the defaults; one seed. They pass the
  page's retained percentile, 95 (`config.js`), since the harness's own
  default is 90 (`tests/helpers/orchestratorHarness.js`). Written in
  `tests/perf/pipeline.bench.js`, through `tests/helpers/orchestratorHarness.js`;
  `package.json`'s `perf` becomes `vitest bench --run`;
  `tests/perf/performanceBenchmark.js` is deleted: the agent's tools can't
  delete a tracked file, so `git rm` is in the commit steps. A config's
  name holds its period, its provider and its run count (P.7).
- P.2 tinybench's samples, with the run count set in the bench file. Each config's result is written by
  `writeResult` to `temp/test-results/benchmark/<config>.json`, and
  compared by `bench.compare()` with the last release's,
  `tests/perf/baseline/<config>.json`, committed from CI's artifact after
  each release. A config with no baseline file runs alone: so does every
  config at `v0.4.0`, the first measured. GitHub's runners differ from
  one run to the next, so a small difference between releases is noise.
- P.3 `writeResult`'s files are the report, so no JSON reporter:
  `.github/workflows/test.yml` uploads `temp/test-results/benchmark/`. Docs: DEVELOPMENT.md's Generated files
  row moves out of pending, and its CI section; the README's perf lines.
- P.4 No budget; the report is read by you at each release.
- P.7 `tests/perf/pipeline.bench.js`: a config's name also holds the run
  count (`30-years-gbm-none-10000-runs`). Without it, a changed
  `SIMULATION_COUNT` would print the 30-year configs beside a baseline
  that measured a different amount of work.
- P.6 `tests/perf/pipeline.bench.js` reports no split. The harness's
  `perfTracing` option (`tests/helpers/orchestratorHarness.js:38`, `:54`)
  then has no caller and is cut, in U's commit. The orchestrator's
  `onPerfTrace` hook (`scripts/simulationOrchestrator.js:270-277`) has
  none either:
  `docs/long_term_plan.md`, project 2, takes its removal.

**Diagram P2, the sim and stats split (P.6):**

```mermaid
flowchart LR
    A["drop it (taken)"] --> AX["one time per config, all from Vitest;<br/>the split stays in the browser console"]
    B["keep it"] --> BX["shows which module slowed down;<br/>hand-written averaging beside Vitest's, no baseline for it"]
```

### T. One test timeout for the whole suite (T.1, T.2)

Your local `npm test`, 2026-12-15 13:10: 6 of 127 tests failed, all with
"Hook timed out in 10000ms", no assertion failed, 96.22 s in all. CI's
last run, on `02040bb`, passed all 14 files in 15.28 s (run 49579596845).
Each failure is the `beforeEach` of one test in its file, the one that
calls `loadApp()` (`tests/helpers/loadApp.js:26`): `buttons`,
`loanLtvSync`, `modeToggle`, `navTabs`, `providerSelection`, `smoke`.

Cause: the page loads while the WASM tests compete for the machine, the
reason the WASM tests already had their own 60 s. The
six files pass when run without the WASM tests (your run, 2026-12-15).
Unmeasured: how long the hooks need under the full suite.

- T.1 `vitest.config.js`: `testTimeout: 60000` and `hookTimeout: 60000`,
  with the reason in a comment. It changes no assertion.
- T.2 `tests/unit/assembly/math.test.js`, `tests/unit/assembly/stats.test.js`,
  `tests/integration/orchestrator-worker-wasm.test.js`: their own 60 s
  (`TIMEOUT_MS`, `60000`) go, since the config gives it. The integration
  test that runs the pipeline three times keeps its own 120 s.

### U. A worker starts only when a core is free for it (U.1, U.2)

Written, uncommitted. At `02040bb`, all 20 leveraged workers start at once
after plain DCA's run
(`scripts/simulationOrchestrator.js:225`), and each holds about 450 MB
from its start to its end at 30 years
([review, section 7](architecture-review.md#7-required-invariants)), while
only as many compute as there are cores. The raw paths stay as they are
(DEVELOPMENT.md, Efficiency), and `build/` doesn't change.

**Diagram U1, when the workers start:**

```mermaid
flowchart LR
    A["before: all 20 at once"] --> AX["20 × 450 MB = 9.0 GB at most,<br/>on any machine"]
    B["U (taken): one per core,<br/>the next when one finishes"] --> BX["cores × 450 MB at most:<br/>3.6 GB on 8 cores, 1.8 GB on 4;<br/>20 cores or more: as today"]
```

- U.1 `scripts/simulationOrchestrator.js`: `runLimited(jobs, limit)` runs
  the jobs in order, at most `limit` at once, and returns their results in
  order; the leveraged strategies go through it.
  - U.1.1 The limit is `options.maxWorkers`, else
    `navigator.hardwareConcurrency`. Each strategy keeps a worker of its
    own, and its 10-minute timeout counts from its own start.
  - U.1.2 `tests/helpers/orchestratorHarness.js`: the sandbox gets Node's
    `navigator`, so the tests and the benchmark run under the same limit as
    the page.
- U.2 Same file: the first failure empties the queue. Workers already
  running are still left to end; stopping them stays in
  [long-term project 3](long_term_plan.md).
- Tests: `tests/unit/simulationOrchestrator.test.js`, new, with fake
  workers: at a limit of 3, never more than 3 alive and all 20 run; results
  in strategy order when they finish out of order; a limit above 20 starts
  20; with no limit given, it is the core count; after a failure, none of the
  waiting ones starts.
- Docs: DataFlow.md, the request lifecycle's step 3 and
  simulationOrchestrator.js; the review's findings 1, 2 and 4, and its
  sections 1, 4, 6 and 7.

### H. Merton inputs reach the engine (H.1 to H.3, H.5)

- H.1 `assembly/contracts.ts`: `CONFIG_JUMP_LAMBDA`, `CONFIG_JUMP_MU`,
  `CONFIG_JUMP_SIGMA` (12 to 14, the next free indices: 11 is M's
  `CONFIG_MIN_EQUITY_TO_BORROW`);
  `scripts/simulationWorker.js` (`marshalInputs`) writes them;
  `scripts/calculatorHandler.js` reads the three inputs (Standard mode:
  `MERTON_PARAMS_DEFAULTS`, `config.js:70`);
  `scripts/simulationOrchestrator.js` passes them through.
- H.2 `assembly/math.ts:45`: `simulateMertonJumpFactor` (today a 1/96
  chance of a uniform −15% to −30% drop) takes λ (per year), μ and σ:
  each month a jump arrives with probability `1 − e^(−λ/12)`, its factor
  `exp(μ + σ·Z)`. Rebuild `build/` (your step).
- H.3 tests: `tests/unit/` (the request carries the three inputs);
  `tests/unit/assembly/math.test.js` (its test of the 1/96 jump is
  rewritten for H.2's model);
  `tests/integration/orchestrator-worker-wasm.test.js` (λ = 0 matches no
  jumps). Docs: DataFlow.md, math's Configuration. Code comments made
  false by H.1 go: `index.html:179-180` ("Aspirational … still
  hardcoded") and `config.js:55-56`. The page's jump copy, drafted
  2026-12-14 after reading the brandbook and the posts in full (no copy
  edits of yours uncommitted), signed off 2026-12-14.
  Every figure is a `<span>` filled from `MERTON_PARAMS_DEFAULTS` by a
  `CopywritingHelpers` function, so J.2's new defaults reach the page
  without a copy edit; the figures shown are today's defaults (λ 0.125,
  μ −0.225, σ 0.075): 1/λ = 8 years; e^μ − 1 = −20.1%, "about 20%" (my
  arithmetic).
  - H.3.1 `index.html:398`. Before: "Each month, a Poisson trial fires
    with probability 1/96 (roughly once every 8 years)." After: "Each
    month, a jump arrives with probability 1 − e^(−λ/12), where λ is the
    expected number of jumps per year (0.125 in Standard Mode, about one
    every 8 years)."
  - H.3.2 `index.html:399`. Before: "If it fires, a jump magnitude is
    drawn uniformly from −15% to −30%. (standard models would typically
    use a normal or log-normal distribution for jumps but I'm too lazy
    to look into this right now)" After: "When one arrives, securities
    are multiplied by e^(μ + σZ), with Z a standard normal draw: the
    jump's log-return is normal with mean μ and standard deviation σ, as
    in Merton's model (−0.225 and 0.075 in Standard Mode, a typical drop
    of about 20%)."
  - H.3.3 `index.html:453`. Before: "**Black Swan Frequency:** 1/96 per
    month — Approximates the expectation of a 15-30% drop every 8
    years." After: "**Black Swan Frequency:** 0.125 per year —
    Approximates the expectation of a drop of about 20% every 8 years."

  Read-through, as a visitor reading the Tail Models list in order:
  :398 says when a jump comes, :399 what it does, :400 (unchanged) the
  month without one. Terms: λ is defined in :398, μ, σ and Z in :399,
  each where first used (brandbook §5.3.5). Category: securities are
  multiplied, not "the portfolio" (debt isn't). Claims: the log-normal
  jump is Merton's (1976) construction, settled (§6.2, level 4);
  "about one every 8 years" is 1/λ, an expected rate. Rule 2: no "you",
  no instruction (§5.3.4). Once: :453 restates the defaults in the
  Standard Mode list, which is that list's job; the mechanism stays in
  :398-:399. The line :404 ("once per decade") and the drift lines :408,
  :449-:450 are J.3's. WBS (brandbook §1.3): the step is a mechanism
  stated exactly (§1.3.1); product page, micro-manual (§1.3.2); no
  deniable side is added to a formula line (§5.3.3's ceiling).
- H.5 `scripts/calculatorHandler.js`: in Custom mode, the Merton groups
  (`index.html:181-201`) lose `is-hidden` when the tail model is Merton
  and get it back otherwise; the GARCH and Heston groups stay hidden.
  Tests: `tests/unit/providerSelection.test.js`.

H's Merton default mean jump is set by J.2 (Wu's fit), not here.

### J. The market model's defaults and the jump overlay (J.1 to J.4)

What holds today: the engine uses the growth and volatility inputs as
the GBM's own drift and volatility (`assembly/math.ts:38`) and applies
the jump factor on top (`math.ts:44-49`). With the defaults 12.64% and
13.75% (`config.js:45-46`) the whole model's expected return is about
10.3% and its volatility about 16.6%, annual, nominal (modelled: the
other session's arithmetic, `temp/survival-rate-report.md`, section 2).
Plain DCA's 94% survival comes from these numbers (a modelled figure,
the page's own run).

**Where 12.64% and 13.75% come from, read 2026-12-11**
(`temp/wu-2003.pdf`: Liuren Wu, "Jumps and Dynamic Asset Allocation",
Fordham CRIF working paper 28, version of 2000-04-12, published in Rev.
Quant. Finance & Accounting 20 (2003) 207–243;
https://research.library.fordham.edu/crif_working_papers/28/):

- Data: CRSP S&P 500 index, daily, 1962-07-03 to 1997-12-31, 8,938
  observations (§I).
- Model, eq. (1): dP/P = (μ − λg)dt + σdZ + (e^q − 1)dQ(λ), q ~
  N(μq, σq²), g = E[e^q − 1]. "We adjust the diffusion drift by λg such
  that the conditional drift of the asset price is kept at μ" (p. 7):
  **μ is the whole process's expected return, jumps included.**
- Table II, Panel A (daily, annualised, GMM matching the first five
  moments): μ 0.1264, σ 0.1292, λ 0.2029, μq −0.0560, σq 0.0886.
  Panel B (monthly): μ 0.1285, σ 0.1289, λ 0.4478, μq −0.0432, σq
  0.0879.
- §V.A, p. 35: "when the jump risk is ignored. The mean drift remains at
  μ = 12.64%, but the volatility is adjusted to σ̂ = √(σ² + λ(μq² +
  σq²)) = 13.75%." Checked: 0.1292² + 0.2029 × (0.0560² + 0.0886²) =
  0.01669 + 0.00223 = 0.01892, √ = 13.76% (my arithmetic). The jumps
  are 11.8% of the variance, as the paper says.

So **12.64% and 13.75% are the whole model's mean and volatility**: a
GBM matched to the same two moments as the jump-diffusion, crash risk
inside both. Adding the page's crash overlay on top, uncompensated,
counts crash risk twice, as the survival report found. `index.html:498`
paraphrases Wu §V.A but cites Hanson & Westman (2002), which holds
neither number (the survival report, section 0, read that PDF).
`index.html:253`, `:261`, `:408`, `:449`, `:450` and `:498`'s last
sentences say 12.6% is a jump-free drift that the jumps pull down to
about 10%: by Wu's eq. (1), false. In Wu's fit the diffusion drift is
μ − λg = 12.64% + 1.03% = 13.67%, and the total stays 12.64% (my
arithmetic: g = e^(−0.056 + 0.0886²/2) − 1 = −5.07%).

Breaks, not settled by the paper: Table IV's returns include
distributions (dividends); Tables I and II don't say. Table I's
annualised sample mean of daily returns is 12.64, the same digits as μ,
and the table doesn't say whether it is of log or simple returns; if
log, the arithmetic mean is about 1 point higher. The sample (1962–1997)
is one 35-year window.

**J.1 holds whatever J.4 picks:** the growth and volatility inputs are
the whole model's; with jumps on, the diffusion's drift and variance are
reduced by the jumps' own, so the jumps change the paths' shape, not
their mean or spread. This is Wu's own construction.

**Diagram J2, which jumps (J.4, answered J4-A):**

```mermaid
flowchart LR
    A["J4-A (taken): Wu's fitted jumps<br/>λ 0.2029/yr (1.7%/month), log jump N(−5.6%, 8.86%)"] --> AX["diffusion 13.67% drift, 12.92% vol = Wu's own fit;<br/>one source for every default;<br/>needs H before the release"]
    B["J4-B: the page's crash<br/>1/96 a month, uniform −15% to −30%"] --> BX["diffusion 15.45% drift, 10.19% vol;<br/>bigger, rarer crashes than any fit;<br/>H stays after the release"]
```

Both keep the whole model at 12.64% and 13.75% (J.1). In J4-A a jump
two spreads below the mean is a 21% drop, three spreads 28% (my
arithmetic); J4-B's crashes are always 15–30%. Diffusion figures above
are my arithmetic, from J.1's formulas.

**Diagram J1, how GBM and Merton combine:**

```mermaid
flowchart LR
    T["today: GBM at the inputs,<br/>jumps on top"] --> TX["the inputs aren't the model's:<br/>expected return and volatility both shift"]
    C["J: diffusion drift = growth − λκ,<br/>diffusion variance = vol² − jump variance"] --> CX["the whole model keeps the inputs;<br/>jumps change the paths' shape, not their mean or spread"]
```

- J.1 `assembly/math.ts`: with jumps on, the GBM drift is
  `growthRate − λκ` (κ = E[jump factor] − 1) and its variance
  `volatility² − λ·E[J²]` (J the log jump); with no jumps, both are the
  inputs. A volatility at or below the jumps' own raises an error that
  names it, shown on the page. Rebuild `build/` (your step). Tests:
  `tests/unit/assembly/math.test.js`.
- J.2 `config.js`: growth 12.64 and volatility 13.75 stay (Wu, Table II
  A and §V.A); the comments say "whole model, jumps included" and cite
  Wu. `MERTON_PARAMS_DEFAULTS` become λ 0.2029, μ −0.0560, σ 0.0886.
- J.3 Copy: `index.html:253`, `:261`, `:404`, `:408`, `:449`, `:450`,
  `:498` (line numbers at `70e8db8`; recheck at `/go`) say what the
  defaults are, cite Wu instead of Hanson & Westman, and drop the
  "jump-free drift" claim; wording for your sign-off before the `/go`
  that writes it. Docs: DataFlow.md's GBM and Merton sections.
- J.4 Your answer: J4-A, Wu's fitted jumps (J.2's Merton defaults). H
  lands before J.

### D. Discretionary reserve (D.1 to D.4)

After the release. At a margin call the investor pays in up to a % of
the budget (10% of 500 is up to 50), which repays debt before anything
is sold. Repaying beats buying: at V = 100, D = 65, x = 5, repaying
gives 60% LTV, buying 61.9%.

- D.1 `config.js`, `index.html`, `scripts/calculatorHandler.js`: the
  "Discretionary Reserve (% of Monthly Budget)" input, default 0, with
  its tooltip; the worker marshals it into a new `CONFIG_*` index
  (`assembly/contracts.ts`; the next free index after H's 12 to 14).
  Tests: default and range.
- D.2 `assembly/math.ts`: before `applyMarginCall` sells, the reserve
  repays only what the call needs, up to its cap. Tests: the sale shrinks
  by the reserve; at 0% nothing changes.
- D.3 `assembly/math.ts`: the reserve is used that month only.
- D.4 `index.html` methodology step 4: its reserve clause back (#11 cut
  it).
- Docs: DataFlow.md step 5 already describes it.

### I. DataFlow.md follows the review (I.1, I.2)

**I-scope, what DataFlow.md aims at, against what the simulator is for:**

```mermaid
flowchart LR
    subgraph Keep["Fits the question (keep, planned)"]
        K1["leveraged DCA step order: implemented"]
        K2["reserve: D"]
        K3["same-path DCA twin: implemented"]
        K4["Merton parameters: H"]
        K5["schedules, providers by integer: implemented"]
    end
    subgraph Wish["Wishes with no commit (I.2: mark or move)"]
        W1["saga request IDs, state machine: the review says not needed"]
        W2["Heston, MS-GARCH regime state and config"]
        W3["stochastic prime, variable inflation"]
        W4["4-part names sim_osc_tail_deposit_ltv: one function per combination of four"]
        W5["lifecycle LTV schedule: long-term project 4"]
    end
```

- I.1 `docs/DataFlow.md`: the review's verdicts of sections 1 to 4, 6
  and 7.
- I.2 `docs/DataFlow.md`: each section and table row says Implemented,
  Planned (with its commit) or Long-term; `docs/long_term_plan.md` gets
  one project for the market models (GARCH first, since volatility
  clustering is what drives clustered margin calls, then stochastic
  prime), and the rest (Heston, MS-GARCH, the deposit-model dimension)
  is cut. The page's mentions of Heston and Markov regime-switching
  (`index.html:412`, `:505-507`) follow in the same commit.
  Recommended: the simulator's question is about account mechanics, and
  every new oscillator multiplies the composites.
