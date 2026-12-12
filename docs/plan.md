# Plan

Goal, in order: **the text before the calculator conveys the hypothesis
and its test (R) → the benchmark runs again (N) → CI for the release
workflow (F) → Merton inputs (H) → leveraged DCA engine (C2) →
discretionary reserve (D) → copy after the calculator keeps only planned
promises (L) → DataFlow.md follows the review (I).** The project exists
to test one hypothesis: leveraged DCA is probably as close to perfect as
possible ([DEVELOPMENT.md, What the project is for](DEVELOPMENT.md#what-the-project-is-for)).
The simulator models one behaviour: an investor with a monthly budget
and a margin account sets a recurring buy larger than the budget, lets
the margin account lend the difference, and meets margin calls when
they come. Every purchase is made at the same purchasing LTV, whatever
the portfolio's own LTV is. The docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-11: `dev` at `0023105` (#5 part 3), one commit
ahead of `origin/dev`, seven ahead of `origin/main`. Uncommitted: R,
landed (`docs/DEVELOPMENT.md`, `docs/plan.md`, `README.md`,
`index.html`, `scripts/copywritingHelper.js`,
`tests/unit/leveragedDcaCopy.test.js`; message
`temp/commit-message-R.txt`). Open issues: #4 (bug fixes, `ac73b09`),
#6 (architecture review, `8c1ac7e`), #7 (brandbook, `20b231a`), each
landed on `dev` and closed when the release reaches `main`; #5
(leveraged DCA in the docs and copy): parts 1 (`748ec7e`), 2
(`62ccab1`) and 3 (`0023105`) committed, part 4 is R. N, F, H, C2, D, L
and I open their issues under their `/go`.

## Commits

- **R. The hypothesis, conveyed and tested** (#5 part 4): landed,
  uncommitted. The text before the calculator as `temp/preamble-R.md`
  gives it; squashed into #5's commit before the release.
- **N. The benchmark runs again** (N.1 to N.3): next, `/go N`. Bug fix;
  N.1 and N.2 signed off, N.3 waits for your rerun of the integration
  tests.
- **F. CI for the release workflow** (F.1 to F.3): signed off, after N
  (both change the benchmark's CI job).
- **H. Merton inputs reach the engine** (H.1 to H.4): signed off; before
  C2 (both change `math.ts`).
- **C2. Leverage engine: leveraged DCA** (C2.1 to C2.12): signed off;
  after H. Makes the engine true to the docs.
- **D. Discretionary reserve** (D.1 to D.3): signed off; after C2.
  `v0.4.0` is released after D.
- **L. Copy after the calculator: only planned promises** (L.1, L.2):
  signed off; after D.
- **I. DataFlow.md follows the review** (I.1, I.2): after C2 and D.
  Docs only.

## Awaiting sign-off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| N.3 | Raise the integration tests' timeout from 20 s to 60 s. | [ ] | Only if your rerun of the file alone passes (Your steps, Now): then the timeouts are contention, 26 Node workers each compiling the WASM while other test files run, and a timeout is not a compared output (development-shared.md, Tests). If it fails alone too, I diagnose instead. | |

## Your steps

### Now

- Commit R and push `dev` (`0023105` isn't pushed either), so CI's
  Tests job runs on both; report a failed job.
- Run the integration file alone and report pass or fail with its
  duration: it settles N.3.
- `/gh`, to post the corrected #5 body (`temp/gh/5.md`).

### Before the next release

- Squash #5's parts 2, 3 and 4 (R) into part 1, so `dev` keeps one
  commit per issue. I write the rebase once R is committed.

### After commits H, C2 and D

- `npm run asbuild`, then commit the rebuilt `build/` with the source
  (DEVELOPMENT.md, Change workflow 2).
- After C2: `npm run dev`, Custom Mode: the max purchasing LTV slider
  reaches 98.0% / 50x and 99.0% / 100x; the strategies are spread out in
  leverage (C2.9).

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| N.1 | The benchmark passes `statsConfig`, as the page does. | [x] | Bug fix: CI's performance job fails on it ("reading 'retainedPercentile'", run 48897468763). | |
| N.2 | One test harness for the orchestrator, shared by the integration test and the benchmark. | [x] | CRAFT-3: the benchmark's copy of it drifted, which is N.1's bug. | |
| F.3 | `_config.yml` excludes all of `docs/` from the Pages site, not only `docs/DataFlow.md`. | [x] | Your answer (2026-12-11): none of `docs/` is for the page's reader. | |
| L.1 | Cut the "future backtest mode … eliminating calibration disputes entirely" promise (`index.html:444`, `:467`). | [x] | Your answer: cut both. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators (GARCH, MS-GARCH, Heston) and the stochastic prime are parked as one long-term project; the saga IDs and the deposit-model part of the function names are cut. | [x] | Your answer: "other oscillators are parked". The rest takes my recommendation ([I in full](#i-dataflowmd-follows-the-review-i1-i2)). | |
| F.1 | Deploy Pages only after Tests pass on `main`. | [x] | Your answer. | |
| F.2 | Run the benchmark only on release pull requests. | [x] | You ticked it. | |
| H.1 | Merton's jump intensity, mean and volatility reach the engine as config values. | [x] | Bug fix ([review](architecture-review.md), finding 5). | |
| H.2 | The engine draws jumps as Merton's model defines them. | [x] | The correct model (DEVELOPMENT.md, Finance and modelling questions). | |
| H.3 | Tests for H, and the page's jump copy. | [x] | Follows from H.1 and H.2. | |
| H.4 | Merton's default mean jump: `JUMP_MU` −0.258, not −0.225. | [x] | Bug fix, H in full. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| C2.1 | Each month buys `budget / (1 − LTV)` and borrows the difference. | [x] | Your answer. | |
| C2.2 | Interest stays capitalized. | [x] | Your answer; `math.ts:180-182`. | |
| C2.3 | The deposit repays debt first; the recurring buy is drawn wholly on margin. | [x] | Your step order (C2.11). | |
| C2.4 | No borrowing to bring the LTV back to target. | [x] | Your instruction. | |
| C2.6 | The max purchasing LTV slider, "98.0% / 50x leverage": Custom 0 to 99% by 0.1, Standard locked at 40%. | [x] | Your instructions. | |
| C2.7 | The "max test LTV" comments and the "DCA Ruin" / "DCA Survived" chart labels. | [x] | In C2's files. | |
| C2.9 | Space the strategies evenly in leverage. | [x] | Bug fix. | |
| C2.10 | The recurring buy is skipped when buying power is below the purchase. | [x] | Model fix: Wealthsimple skips it ([help centre](https://help.wealthsimple.com/hc/en-ca/articles/9544942923547-Set-up-a-recurring-investment)). | |
| C2.11 | The monthly step: market, interest, deposit repays debt, margin check, recurring buy if fundable. | [x] | Your proposal, with C2-step's funding test. | |
| C2.12 | The Lifecycle Investing link points to NBER w14094, not w5793 (`index.html:487`). | [x] | Bug fix: w5793 is an unrelated paper. | |
| D.1 | The reserve input, % of the monthly budget, default 0%. | [x] | Your instruction. | |
| D.2 | The reserve is paid in at the margin call only, before anything is sold. | [x] | Your answer. | |
| D.3 | The reserve repays debt; unused, it isn't carried over. | [x] | Your answer. | |
| L.2 | The GBM line "assumes each month's return is independent … obviously completely false" (`index.html:370`) names the weakness GBM has for this page. | [x] | Finance correction, mine to settle once sourced: [L in full](#l-copy-after-the-calculator-only-planned-promises-l1-l2). | |

## The items in full

### R. The hypothesis, conveyed and tested (R.2 to R.9)

**Landed, uncommitted (2026-12-11).** The text before the calculator
is `temp/preamble-R.md` word for word, with its read-through; delete
that file once R is committed. Changed from the plan as written: R.2's
marker is "Problems with DCA and a Potential Fix", R.8's heading (the
plan's list said "and Potential Fixes"); R.7 took the recommended
wording (below).

**R8-order, the page after R:**

```mermaid
flowchart TB
    A["1 What Would the Perfect Wealth Strategy Look Like?"] --> B["2 Common Investing Strategies Compared"]
    B --> C["3 Investing 101: Dollar Cost Averaging"]
    C --> D["4 Problems with DCA and a Potential Fix: last decade risk, borrowing, leveraged DCA, on paper a candidate"]
    D --> E["5 Isn't This Insane? ...Kinda?: assumptions, drag, maths box"]
    E --> F["6 How the Simulator Models It: what it explores, the example investor, purchasing LTV, how it breaks, Nerds box"]
    F --> G["7 Outputs: the one question, why no formula, Monte Carlo, the results"]
```

- R.2 `tests/unit/leveragedDcaCopy.test.js`: the order test checks
  each section's marker comes after the one before.
- R.7 `README.md`'s first sentence: "A browser-based simulator that
  tests a hypothesis: on paper, leveraged dollar-cost averaging is a
  candidate for the perfect long-term wealth strategy, and according to
  models it beats plain dollar-cost averaging."
- R.8 `scripts/copywritingHelper.js` `getConstantPreambleHtml`, and
  "in this framework" in `index.html`.
- R.9 `index.html` `#outputs`: the question, path dependence and the
  Monte Carlo line sit under the Outputs heading.

### N. The benchmark runs again (N.1 to N.3)

CI's performance job fails because the worker reads `statsConfig`
(added in `ba0f512`) and the benchmark doesn't send it (run 48897468763: "Strategy 0:
TypeError: Cannot read properties of undefined (reading
'retainedPercentile')"). `tests/perf/performanceBenchmark.js:102-123`
builds its inputs without it; the integration test
(`tests/integration/orchestrator-worker-wasm.test.js:100-107`) has it.
Both files carry their own `loadOrchestrator` and Node worker wrapper.

**The local timeouts (your run, 2026-12-11):** the three tests that
timed out are the integration file's. `62ccab1` changed only comments in
the code it runs (`git show 62ccab1`) and not `build/sim.wasm` (only its
`.map`), and CI ran the same tests green on `09744ad`. So part 2 didn't
cause them; each test starts 26 Node workers that compile the WASM at
once ([architecture review](architecture-review.md), finding 2), and the
run took 95 s with 75% in imports. Unverified: whether the file passes
alone on your machine (Your steps).

- N.1 `tests/perf/performanceBenchmark.js`: inputs come from N.2's
  builder, with `statsConfig`.
- N.2 `tests/helpers/orchestratorHarness.js`: `loadOrchestrator`,
  `createNodeWorkerConstructor`, `buildSimulationInputs(overrides)`;
  the integration test and the benchmark call it. Tests: the
  integration test is its test.
- N.3 the integration tests' timeout 60 s (row awaiting your rerun).

### F. CI for the release workflow (F.1 to F.3)

- F.1 `.github/workflows/jekyll-gh-pages.yml`: trigger on `workflow_run`
  of Tests (completed, branch `main`), deploy only when it succeeded,
  keep `workflow_dispatch`, drop the `push` trigger. Docs:
  DEVELOPMENT.md, CI; README, Production.
- F.2 `.github/workflows/test.yml`, `performance` job: run only on
  `pull_request` into `main`. Docs: DEVELOPMENT.md, CI.
- F.3 `_config.yml`: `docs/DataFlow.md` → `docs/`. Docs: README,
  Production (it lists what the site holds).

### H. Merton inputs reach the engine (H.1 to H.4)

- H.1 `assembly/contracts.ts`: `CONFIG_JUMP_LAMBDA`, `CONFIG_JUMP_MU`,
  `CONFIG_JUMP_SIGMA` (indices 10 to 12); `scripts/simulationWorker.js`
  (`marshalInputs`) writes them; `scripts/calculatorHandler.js` reads
  the three inputs (Standard mode: `MERTON_PARAMS_DEFAULTS`);
  `scripts/simulationOrchestrator.js` passes them through.
- H.2 `assembly/math.ts`: `simulateMertonJumpFactor` (`math.ts:44-49`,
  today a 1/96 chance of a uniform −15% to −30% drop) takes λ (per
  year), μ and σ: each month a jump arrives with probability
  `1 − e^(−λ/12)`, its factor `exp(μ + σ·Z)`. Rebuild `build/` (your
  step).
- H.3 tests: `tests/unit/` (the request carries the three inputs);
  `tests/integration/orchestrator-worker-wasm.test.js` (λ = 0 matches no
  jumps). Docs: DataFlow.md, math's Configuration; the page's jump copy
  (`index.html:378-379`, `:422`), before and after for sign-off.
- H.4 `config.js:72`: `JUMP_MU` −0.258. Today's mean jump factor is
  0.775; a lognormal jump has mean `exp(μ + σ²/2)`, so μ = ln(0.775) −
  0.075²/2 ≈ −0.258.

### C2. Leverage engine: leveraged DCA (C2.1 to C2.12)

The initial deposit (month 0) is bought at the purchasing LTV, as today
(`initializeLeveragedDCAState`).

**C2-step, the monthly step, today and after C2:**

```mermaid
flowchart TB
    subgraph Now["Today: hold the portfolio at target LTV"]
        N0["market move, interest added"] --> N1["margin call check"] --> N2["budget repays debt first"] --> N3["borrow to restore target LTV"]
    end
    subgraph New["After C2"]
        M0["1 market move"] --> M1["2 interest added to debt"] --> M2["3 deposit B repays debt"]
        M2 --> M3["4 available margin A = m·S − D"]
        M3 --> M4{"A < 0?"}
        M4 -->|yes| M5["margin call: reserve repays debt (D), lender sells the rest to m"]
        M4 -->|no| M6{"buying power A / (1 − m) ≥ purchase C?"}
        M5 --> M8["buy skipped"]
        M6 -->|yes| M7["5 buy C = B / (1 − L), all on margin"]
        M6 -->|no| M8
    end
```

`m` is the margin-call LTV, `S` securities, `D` debt, `B` the deposit,
`L` the purchasing LTV. The funding test is buying power against the
whole purchase: the deposit has already gone to the debt, and each
dollar bought adds `m` of borrowing room, so `A` funds `A / (1 − m)`.
Example: `m` = 60%, `S` = 100, `L` = 20%, `B` = 10 (`C` = 12.5), `D` = 57
after the deposit, `A` = 3: buying power 7.5 < 12.5, skip (testing `A`
against the borrowed 2.5 would buy into a 61.8% LTV).

- C2.1 `assembly/math.ts`: replace `purchaseToRestoreTargetLTV`
  (`math.ts:204-211`) with `recurringBuy(state, budget, L, m)`. Tests: at
  0% interest in a flat market the LTV stays at L; with interest it
  rises; the worked example skips. Also the integration test.
- C2.2 interest: unchanged (`accrueDebtInterest`).
- C2.3 `deposit` (`math.ts:197-202`) moves before the margin check.
- C2.11 the composite step in C2-step's order. Tests: a month with a
  call buys nothing; a deposit that cures the call avoids the sale.
- C2.4 no top-up borrowing; 0% stays plain DCA.
- C2.6.1 `index.html` `#ltvSlider`: `min="0"`, `max="99"`, `step="0.1"`;
  `calculatorHandler.js` `setMode`. Tests: `modeToggle.test.js`.
- C2.6.2 the label "98.0% / 50x leverage". Tests: 98 → 50x, 50 → 2x,
  40 → 1.7x, 0 → 1x.
- C2.6.3 `clampTargetLTV` unchanged at 0.99. Test: 0.995 → 0.99.
- C2.7.1 `config.js:66-67` comments say "max purchasing LTV".
- C2.7.2 `calculatorHandler.js:783-784`: "DCA below deposits" / "DCA
  above deposits".
- C2.9 `simulationOrchestrator.js` `generateLTVSteps`: ~20 steps evenly
  in log(leverage) from 1x to `1 / (1 − max)`, 0% first. Tests: constant
  ratio; ends at 50x for 98%.
- C2.10 the skip is C2.1's test; a wiped-out account recovers.
- C2.12 `index.html:487`: `https://www.nber.org/papers/w14094`.

### D. Discretionary reserve (D.1 to D.3)

At a margin call the investor pays in up to a % of the budget (10% of
500 is up to 50), which repays debt before anything is sold. Repaying
beats buying: at V = 100, D = 65, x = 5, repaying gives 60% LTV, buying
61.9%.

- D.1 `config.js`, `index.html`, `scripts/calculatorHandler.js`: the
  "Discretionary Reserve (% of Monthly Budget)" input, default 0, with
  its tooltip. Tests: default and range.
- D.2 `assembly/math.ts`: before `applyMarginCall` sells, the reserve
  repays only what the call needs, up to its cap. Tests: the sale shrinks
  by the reserve; at 0% nothing changes.
- D.3 `assembly/math.ts`: the reserve is used that month only.

### L. Copy after the calculator: only planned promises (L.1, L.2)

The page promises readers things no plan holds. Under DEVELOPMENT.md,
Design docs lead the code, an aspiration has a commit or a long-term
project, or it goes.

- L.1 `index.html:444` ("A future backtest mode will replay realized
  historical monthly sequences directly, eliminating parameter-calibration
  disputes entirely") and `:467` (the same sentence). The page's results
  are odds over 30-year paths; a century of monthly data holds about three
  non-overlapping 30-year paths (arithmetic: 100 / 30), and overlapping
  windows share most of their months, so a backtest can check the model
  against history but can't estimate those odds, and settles no
  calibration dispute. Cut both.
- L.2 `index.html:370`: GBM's weakness for this page is that volatility
  clusters (calm and stormy periods, crashes close together), which is
  what drives repeated margin calls; month-to-month return dependence is
  not the issue the line says it is. The new line is written with a
  source before sign-off of its wording; it also justifies GARCH as the
  one next oscillator.
- The hidden Lifecycle Investing tab stays: you parked it as
  [long-term project 4](long_term_plan.md).

### I. DataFlow.md follows the review (I.1, I.2)

**I-scope, what DataFlow.md aims at, against what the simulator is for:**

```mermaid
flowchart LR
    subgraph Keep["Fits the question (keep, planned)"]
        K1["leveraged DCA step order: C2"]
        K2["reserve: D"]
        K3["Merton parameters: H"]
        K4["schedules, providers by integer: implemented"]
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
  and 7. After C2 and D.
- I.2 `docs/DataFlow.md`: each section and table row says Implemented,
  Planned (with its commit) or Long-term; `docs/long_term_plan.md` gets
  one project for the market models (GARCH first, since volatility
  clustering is what drives clustered margin calls, then stochastic
  prime), and the rest (Heston, MS-GARCH, the deposit-model dimension)
  is cut. Recommended: the simulator's question is about account
  mechanics, and every new oscillator multiplies the composites.
