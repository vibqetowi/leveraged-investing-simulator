# Plan

Goal: **release `v0.4.0`, the first version whose results keep the
page's promise.** The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? The
code that answers it is on `dev`. **No pull request until the backend's
tests and the benchmark are written** (your instruction): N and P are
the critical path, then the release. H, J, D and I come after it. The page
compares each level with plain DCA and judges none (Rule 2,
[DEVELOPMENT.md, What the project is for](DEVELOPMENT.md#what-the-project-is-for));
the docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-15: `dev` at `70e8db8`, even with `origin/dev`,
22 commits ahead of `origin/main` and 0 behind; Tests passed on that
push. Uncommitted: docs only (this plan and the `/review`). Fifteen
issues have landed on `dev` and close when the release reaches `main`
(`temp/gh/pr-release.md` lists them). The open work's issues: H #18,
J #13, D #12; #20 is in [long-term project 3](long_term_plan.md); N and
P have none yet (drafts `temp/gh/new-n.md` and `temp/gh/new-p.md`, for
a `/gh`). `temp/survival-rate-report.md` (another session's study of the market
model) and `temp/wu-2003.pdf`, `temp/hanson-westman-2002.pdf` are J's
evidence.

## Commits

- **N. Backend tests** (N.1 to N.7): next, signed off, waiting for
  `/go N`. Tests of `sim.wasm` and `stats.wasm` for what the page shows
  and no test covers today. Tests only: no code changes.
- **P. The benchmark, comparable between releases** (P.1 to P.5):
  after N; signed off, then `/go P`.
- **Release `v0.4.0`**: after N and P. `dev` holds `origin/main`'s tip
  (0 behind), so no rebase: pull request `dev` into
  `main`, merge commit, tag (Your steps).

After the release:

- **H. Merton inputs reach the engine** (H.1 to H.3, H.5), #18: signed
  off, H.3's copy included. Its first round's code was reverted
  uncommitted; nothing of it is on `dev`. Before J (J4-A: J's defaults
  are Merton inputs).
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

Checks of what has landed, on the page (`npm run dev`), before the
release; tell me which fail:

- The histogram (#19), at the defaults, at 0% and at a leveraged level:
  the red bars add up to about the Ruin card's share (all of it when
  every Ruin run is below the 95th percentile), and the grey outline is
  plain DCA's.
- 💀 (#16), in Custom mode at a high purchasing LTV and a low margin
  call: a level with 💀 runs shows a fourth, black card and a black bar;
  a level without shows three cards.
- The run count (#21): the Simulation Period goes up to 99 years, and
  methodology Step 3 reads "runs the same 10,000 randomized market
  scenarios".
- The minimum equity (#17): the Minimum Equity to Borrow input shows
  5000 after Margin Call Threshold, editable in both modes; in Custom
  mode an Initial Deposit below it gives every level the same results
  as 0% until net worth reaches it.

### Release `v0.4.0`, after N and P are committed and pushed

- `/gh` opens the pull request `dev` into `main`
  (`temp/gh/pr-release.md`, which gains N's and P's lines once they
  land). Merge it with a merge commit; report a
  failed `performance` job (its first run since #8's fix). After the
  merge, check in Actions that "Deploy Jekyll …" ran after Tests on
  `main`, then tag `v0.4.0`.

### After the release

- `/go H`, then `npm run asbuild` after that round (H changes
  `assembly/math.ts`; the tests load the committed `build/`).

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| Scope | The release holds what is on `dev`, plus N and P; H, J, D and I come after it, and so does the shared-paths question (long-term project 3). | [x] | Your instructions (2026-12-14): only the critical path goes in a release, and no pull request until the backend's tests and the benchmark are written. J.1's bug (crash risk counted twice) is in the live v0.3.0 too, so releasing without it makes nothing worse. | |
| N.1 | `sim.wasm`'s GBM month: the log factor's mean and spread match the model's. | [x] | Your instruction (backend tests). No unit test runs volatility above 0 (`math.test.js:38`). Statistical and deterministic: the WASM's seed is fixed (`seed: () => 0.5`). | |
| N.2 | `sim.wasm`'s Merton provider: today's jump frequency and size. | [x] | Your answer: test it now, since v0.4.0 ships it; H rewrites the test. Provider 1 is never run in a unit test today. | |
| N.3 | Interest accrues at prime plus spread. | [x] | Your instruction. Every test sets the spread to 0 (`math.test.js:36`). | |
| N.4 | Each month uses its own deposit; an unknown provider raises. | [x] | Your instruction. The tests fill one deposit for every month (`math.test.js:49`); `math.ts:100`'s error is untested. | |
| N.5 | `stats.wasm` deflates by inflation before judging outcomes. | [x] | Your instruction. Every stats test uses month 0 and 0% inflation (`stats.test.js:65`, `:71`). | |
| N.6 | `stats.wasm`'s median and survival rate. | [x] | Your instruction. The page shows both (`calculatorHandler.js:347-348`). p90, mean, standard deviation and the mean paths stay untested: the page reads none, and long-term project 3 cuts them. | |
| N.7 | A test that every level runs on plain DCA's own market paths. | [x] | Your answer. Every comparison the page makes rests on it, and no test shows it ([gap audit](gap-audit.md), 3). | |
| P.1 | The benchmark runs fixed configs instead of random ones. | [x] | Your answer: speed, comparable between releases. | |
| P.2 | Each config runs several times; the report gives mean and range per config. | [x] | Follows from P.1. | |
| P.3 | The report goes to `temp/test-results/`. | [x] | Follows from development-shared.md, Generated files (long-term project 1's benchmark row, pulled forward since P touches the file). | |
| P.4 | No time budget fails CI. | [x] | Your answer: report only. | |
| P.5 | The benchmark is written as Vitest bench files (P-B), replacing the hand-written script. | [x] | Your answer. Vitest's own docs are read in full before the code: what P in full says of them comes from search excerpts. | |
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

### N. Backend tests (N.1 to N.7)

What exists, checked at `70e8db8`: `tests/unit/assembly/math.test.js`
(18 cases: the monthly step at zero volatility, provider 0 only, one
scenario, spread 0, one deposit for all months),
`tests/unit/assembly/stats.test.js` (6 cases: the histogram and the
outcomes at month 0, 0% inflation), and
`tests/integration/orchestrator-worker-wasm.test.js` (6 cases through
the worker). Every assertion's expected value is worked out by hand from
the model (development-shared.md, Assertions). A statistical assertion
takes its expected value from the model's formula and its tolerance
from the sample's standard error (4 SE): the seed is fixed, so the test
is deterministic, and the tolerance is the sampling error the formula
predicts, not a fudge.

- N.1 `tests/unit/assembly/math.test.js`: 10,000 scenarios of 1 month,
  ltv 0, no deposit, growth 10%, volatility 20%: the mean of
  ln(S₁/S₀) is (0.10 − 0.02)/12 and its standard deviation
  0.20/√12, each within 4 standard errors.
- N.2 same file: provider 1 at volatility 0, growth 0, no deposit, ltv
  0, 10,000 scenarios of 12 months: the share of months whose factor
  isn't 1 is 1/96 within 4 SE; every such factor is in [0.70, 0.85].
  H rewrites this test with H.2's model.
- N.3 same file: debt 1,000, prime 5%, spread 1%: after one month,
  1,000 × (1 + 0.06/12) before the deposit.
- N.4 same file: a deposits schedule of 100, 200, 300 shows each month's
  own deposit; provider 2 throws.
- N.5 `tests/unit/assembly/stats.test.js`: 12 months, inflation 10%:
  nominal 110 against real deposits 100 is real 100, Ruin (equality is
  not survival); nominal 111 is Profit or Sucker by its twin, deflated
  the same way.
- N.6 same file: on the existing ten runs, median index
  i32(10 × 50 / 100) = 5, the sixth sorted run, 150; survival 7 of 10,
  70% (three Ruin).
- N.7 `tests/unit/assembly/math.test.js`: volatility 20%, provider 1,
  one seed, two fresh `sim.wasm` instances, at 0% and at 40%: each
  run's final DCA twin at 40% equals the 0% run's final securities.

Docs: with N.7, gap 3 leaves `docs/gap-audit.md`; else none. `build/` is unchanged: N adds no code.

### P. The benchmark, comparable between releases (P.1 to P.5)

What exists: `tests/perf/performanceBenchmark.js` (`npm run perf`),
run by `test.yml`'s `performance` job on a pull request into `main`
only. It runs 10 random configs (`:35-51`) through the real orchestrator,
worker and WASM, once each, and writes `performance-report.log` at the
root (ignored). Its per-worker sim and stats times already split the two
modules, so no separate module benchmark is needed.

**What Vitest 5 offers, checked 2026-12-14** (the repo installs Vitest
5.1.0, `package-lock.json:1761`, and tinybench 6.2.3, Vitest's bench
engine, `package-lock.json:1600`; docs: https://vitest.dev/guide/benchmarking,
https://vitest.dev/config/benchmark, https://vitest.dev/guide/migration.md,
known only from web search excerpts: fetching the pages failed again on
2026-12-15, so they are read in full before P's code is written):

- A benchmark is a `bench` fixture inside a regular `test()`; v5
  removed the top-level `bench` import.
- Benchmark files are picked by `benchmark.include` and run in their own
  project. `benchmark.enabled` defaults to false, so plain `vitest run`
  (`npm test`) skips them; `vitest bench` runs only them.
- Results to a file: `--reporter=json --outputFile=<path>` (v5 removed
  `--outputJson` and `--compare`). A baseline: `writeResult` saves a
  result, `bench.from()` reads it back, `bench.compare()` compares, with
  interleaved iterations to reduce noise.
- Not settled by those sources: whether v5's benchmarking is still
  marked experimental (the note found is on the v4 API page).

**Diagram P1, how the benchmark is built (P.5):**

```mermaid
flowchart LR
    A["P-A: fix the hand-written script<br/>fixed configs, own repeat loop, own mean and range"] --> AX["a second timing harness beside Vitest's;<br/>no baseline: releases compared by eye"]
    B["P-B (taken): Vitest bench files<br/>tests/perf/*.bench.js, the same fixed configs"] --> BX["tinybench's statistics (mean, margin, samples);<br/>a stored baseline compared by bench.compare;<br/>npm test unchanged; the script is deleted"]
```

Why P-B: Vitest is already the test runner and its bench gives
the statistics and the baseline P-A would hand-write (development-shared.md,
rule 3, one way to do each thing). The exact CLI flags and config keys
are taken from the Benchmarking guide at `/go P`.

- P.1 the configs: the Standard mode's defaults
  (`config.js`, `DEFAULT_INPUTS`) with each provider, and the longest
  period (`MAX_LOAN_PERIOD`) at the defaults; one seed. They pass the
  page's retained percentile, 95 (`config.js`), since the harness's own
  default is 90 (`tests/helpers/orchestratorHarness.js`). Written in
  `tests/perf/pipeline.bench.js`, through `tests/helpers/orchestratorHarness.js`;
  `vitest.config.js` sets `benchmark.include`; `package.json`'s `perf`
  becomes `vitest bench` with the JSON reporter; `tests/perf/performanceBenchmark.js`
  is deleted.
- P.2 tinybench's samples; a baseline per config, written by
  `writeResult` and compared by `bench.compare()`.
- P.3 the results to `temp/test-results/`; `.github/workflows/test.yml`'s
  upload path follows. Docs: DEVELOPMENT.md's Generated files row moves
  out of pending; the README's perf lines.
- P.4 No budget; the report is read by you at each release.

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
