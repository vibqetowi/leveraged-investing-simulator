# Plan

Goal: **release `v0.4.0`, the first version whose results keep the
page's promise.** The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? Today
the engine answers it for a different strategy (it holds the portfolio at
a target LTV) and measures "beating DCA" against DCA's mean on other
market paths. The critical path is **C2 → P → L → release**; D, H and I
come after. The project tests one hypothesis
([DEVELOPMENT.md, What the project is for](DEVELOPMENT.md#what-the-project-is-for));
the docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-11: `dev` at `a04566a` (issue #8), level with
`origin/dev` (Tests passed, run 48918912640), ten ahead of `origin/main`,
none behind. Uncommitted: C2 (code, tests, docs), with this plan and the
last `/review`'s doc updates; `build/` is not yet rebuilt for it (Your
steps). On `dev` and waiting for the release: #4 (`ac73b09`), #6
(`8c1ac7e`), #7 (`20b231a`), #5 (`748ec7e`, `62ccab1`, `0023105`,
`86af32a`, `2a03138`), #8 (`a04566a`). Issues: C2 is #9, P #10, L #11,
D #12; each commit's message ends with `Closes #<n>`.

## Commits

- **C2. Leverage engine: leveraged DCA** (C2.1 to C2.13), #9: written,
  uncommitted, C2.13's timeout fix included; waits for your test run
  and commit (Your steps, Now).
- **P. Beating DCA is measured on the same market path** (P.1 to P.6), #10:
  next, after C2's commit (both change `math.ts`); pre-ticked (finance
  correction and a bug fix). Its copy lines (P.5) are written here,
  before and after, for your sign-off before `/go P`.
- **L. Copy after the calculator: only what the simulator keeps**
  (L.1 to L.4), #11: after P. The wording of L.2, L.3 and L.4 needs your
  sign-off.
- **Release `v0.4.0`**: squash #5's parts, pull request `dev` into `main`,
  merge, tag (Your steps).
- **D. Discretionary reserve** (D.1 to D.4), #12: signed off; after the
  release, your answer. L.4 takes its promise off the page until then;
  D puts it back.
- **H. Merton inputs reach the engine** (H.1 to H.5): after the release
  (its inputs are never shown today, so nothing on the page is false).
- **I. DataFlow.md follows the review** (I.1, I.2): after the release.
  Docs only.

## Awaiting sign-off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| P.5 | The wording "the simulated DCA mean" follows P: `index.html:302`, `copywritingHelper.js:438-439`. | [ ] | Before and after are written here, after reading the brandbook, before `/go P`. | |
| L.2 | The GBM line's new wording (`index.html:387`). | [ ] | Written here with its source before `/go L` ([L in full](#l-copy-after-the-calculator-only-what-the-simulator-keeps-l1-to-l4)). | |
| L.3, L.4 | The wording of the Wealth distribution line and of methodology step 4 without the reserve. | [ ] | Written here, before and after, before `/go L`. | |

## Your steps

### Now: C2

- `npm run asbuild` (the tests load the committed `build/`, so C2's
  tests fail until it runs), then `npm test`; report any failure before
  committing. Message: `temp/commit-message-C2.txt`.
- `npm run dev`, Custom Mode: the max purchasing LTV input reaches
  "98.0% / 50x leverage" and "99.0% / 100x leverage"; a run's strategy
  slider spreads the strategies out in leverage (C2.9).

### After commit P

- `npm run asbuild`, then `npm test`, then commit the rebuilt `build/`
  with the source (DEVELOPMENT.md, Change workflow 2).

### Release `v0.4.0`, after L

- Squash #5's parts 2 to 5 into part 1, so `dev` keeps one commit per
  issue. I write the rebase when you get there.
- Pull request `dev` into `main`; report a failed `performance` job (its
  first run since #8's fix). After the merge, check in Actions that "Deploy
  Jekyll …" ran after Tests on `main`, then tag `v0.4.0`.

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| C2.1 | Each month buys `budget / (1 − LTV)` and borrows the difference. | [x] | Your answer. | |
| C2.2 | Interest stays capitalized. | [x] | Your answer; `math.ts:180-182`. | |
| C2.3 | The deposit repays debt first; the recurring buy is drawn wholly on margin. | [x] | Your step order (C2.11). | |
| C2.4 | No borrowing to bring the LTV back to target. | [x] | Your instruction. | |
| C2.6 | The max purchasing LTV input, "98.0% / 50x leverage": Custom 0 to 99% by 0.1, Standard locked at 40%. | [x] | Your instructions. | |
| C2.7 | The "max test LTV" comments and the "DCA Ruin" / "DCA Survived" chart labels. | [x] | In C2's files. | |
| C2.9 | Space the strategies evenly in leverage. | [x] | Bug fix. | |
| C2.10 | The recurring buy is skipped when buying power is below the purchase. | [x] | Model fix: Wealthsimple skips it ([help centre](https://help.wealthsimple.com/hc/en-ca/articles/9544942923547-Set-up-a-recurring-investment)). | |
| C2.11 | The monthly step: market, interest, deposit repays debt, margin check, recurring buy if fundable. | [x] | Your proposal, with C2-step's funding test. | |
| C2.12 | The Lifecycle Investing link points to NBER w14094, not w5793 (`index.html:515`). | [x] | Bug fix: w5793 is an unrelated paper. | |
| C2.13 | The engine's step test instantiates the WASM once per file, with a 60 s timeout. | [x] | Bug fix: a test timed out under the full suite ([C2 in full](#c2-leverage-engine-leveraged-dca-c21-to-c212)). | |
| D.1 | The reserve input, % of the monthly budget, default 0%. | [x] | Your instruction. | |
| D.2 | The reserve is paid in at the margin call only, before anything is sold. | [x] | Your answer. | |
| D.3 | The reserve repays debt; unused, it isn't carried over. | [x] | Your answer. | |
| P.1 | Each leveraged scenario carries a plain-DCA shadow account on the same market path. | [x] | Finance correction, mine to settle (DEVELOPMENT.md, Finance and modelling questions): [P in full](#p-beating-dca-is-measured-on-the-same-market-path-p1-to-p6). | |
| P.2 | Sucker and Profit are split against the same-path DCA wealth, in stats. | [x] | Follows from P.1. | |
| P.3 | Leveraged strategies keep each scenario's final twin value; the benchmark doesn't. | [x] | Follows from P.1. Only the final value, not a fourth monthly state: nothing reads the twin's path. | |
| P.4 | The histogram's colours come from stats' categories. | [x] | CRAFT-3: one classification, not a second one in JavaScript that P.2 would contradict. | |
| P.6 | The Simulation Period input stops at 33 years. | [x] | Bug fix: past 33 years the benchmark overflows its buffer. | |
| L.1 | Cut the "future backtest mode … eliminating calibration disputes entirely" promise (`index.html:472`). | [x] | Your answer. | |
| L.2 | The GBM line names the weakness GBM has for this page. | [x] | Finance correction; the wording waits for sign-off (row above). | |
| L.3 | The Outputs line "Wealth distribution: For surviving scenarios, final wealth compared to plain DCA" (`index.html:82`) is changed to what the chart shows. | [x] | Your answer: change the line. The histogram plots every scenario up to the 95th percentile, ruined ones included, over DCA's (`calculatorHandler.js:778-810`, `stats.ts:151-170`). | |
| L.4 | Methodology step 4 (`index.html:362`) drops the reserve clause until D lands. | [x] | Follows from your answer that D is after the release: the live page would otherwise describe a reserve the engine doesn't have. DataFlow.md step 5 keeps it, since D is planned (DEVELOPMENT.md, Design docs lead the code). | |
| Scope | The release holds C2, P and L; D, H and I come after it. | [x] | Your answer for D. H: its inputs carry `is-hidden` (`index.html:185-205`) and nothing in `scripts/` removes it, and Standard mode's jump is the one the methodology describes (`index.html:395-396`, `math.ts:44-49`). | |
| H.1 | Merton's jump intensity, mean and volatility reach the engine as config values. | [x] | Bug fix ([review](architecture-review.md), finding 5). | |
| H.2 | The engine draws jumps as Merton's model defines them. | [x] | The correct model (DEVELOPMENT.md, Finance and modelling questions). | |
| H.3 | Tests for H, and the page's jump copy. | [x] | Follows from H.1 and H.2. | |
| H.4 | Merton's default mean jump: `JUMP_MU` −0.258, not −0.225. | [x] | Bug fix, H in full. | |
| H.5 | Custom mode shows each model's inputs only when that model is selected. | [x] | Your comment on the review's finding 5: "change the inputs of the calculator intelligently depending on the simulation engine chosen". | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators (GARCH, MS-GARCH, Heston) and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". The rest takes my recommendation ([I in full](#i-dataflowmd-follows-the-review-i1-i2)). | |

## The items in full

### The monthly step, today and after the release

What one simulated month does, in `runGenericSimulationTemplate`
(`assembly/math.ts:153-174`), called once per scenario per month by
`runSimulation` (`assembly/index.ts:52-65`). Month 0 opens the position:
the initial deposit bought at the purchasing LTV
(`initializeLeveragedDCAState`, `math.ts:104-115`).

**C2-step:**

```mermaid
flowchart TB
    subgraph Now["Today: hold the portfolio at target LTV"]
        N0["market move: GBM, then Merton jump"] --> N1["interest added to debt"] --> N2["margin call check: sell to m"] --> N3["deposit repays debt, rest buys"] --> N4["borrow to restore target LTV"]
    end
    subgraph New["After C2 (D adds the reserve, after the release)"]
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

`m` is the margin-call LTV, `S` securities, `D` debt, `B` the month's
deposit (the budget grown with inflation), `L` the purchasing LTV. The
funding test is buying power against the whole purchase: the deposit has
already gone to the debt, and each dollar bought adds `m` of borrowing
room, so `A` funds `A / (1 − m)` (after the buy, `D + C ≤ m·(S + C)`).
Example: `m` = 60%, `S` = 100, `L` = 20%, `B` = 10 (`C` = 12.5), `D` = 57
after the deposit, `A` = 3: buying power 7.5 < 12.5, skip.

After the last month, stats deflates each scenario's net worth `S − D`
to today's dollars and classifies it: Ruin at or below total real
deposits, else Profit or Sucker against DCA (P changes what "against
DCA" means).

### C2. Leverage engine: leveraged DCA (C2.1 to C2.12)

- C2.1 `assembly/math.ts`: replace `purchaseToRestoreTargetLTV`
  (`math.ts:204-211`) with `recurringBuy(state, budget, L, m)`. Tests: at
  0% interest in a flat market the LTV stays at L; with interest it
  rises; the worked example skips. Also the integration test.
- C2.2 interest: unchanged (`accrueDebtInterest`).
- C2.3 `deposit` (`math.ts:197-202`) moves before the margin check.
- C2.11 the composite step in C2-step's order. Tests: a month with a
  call buys nothing; a deposit that cures the call avoids the sale.
- C2.4 no top-up borrowing; 0% stays plain DCA.
- C2.6.1 `index.html:235` `#ltvSlider`: `min="0"`, `max="99"`,
  `step="0.1"`; `calculatorHandler.js` `setMode` (`:150-159` sets max
  100 today). Tests: `modeToggle.test.js`.
- C2.6.2 the label "98.0% / 50x leverage". Tests: 98 → 50x, 50 → 2x,
  40 → 1.7x, 0 → 1x.
- C2.6.3 `clampTargetLTV` unchanged at 0.99. Test: 0.995 → 0.99.
- C2.7.1 `config.js:81-82` comments say "max purchasing LTV".
- C2.7.2 `calculatorHandler.js:784-785`: "DCA below deposits" / "DCA
  above deposits".
- C2.9 `simulationOrchestrator.js` `generateLTVSteps` (`:106-123`): ~20
  steps evenly in log(leverage) from 1x to `1 / (1 − max)`, 0% first.
  Tests: `tests/unit/ltvStepGeneration.test.js`, constant ratio; ends at
  50x for 98%.
- C2.10 the skip is C2.1's test; a wiped-out account recovers (the
  deposit repays the shortfall before any buy).
- C2.12 `index.html:515`: `https://www.nber.org/papers/w14094`.
- Docs: DataFlow.md already describes this step (Monthly Step Order).

**As written (uncommitted):** a deposit the buy doesn't use is cash,
held as `debt` below zero, which earns no interest (`math.ts`
`deposit`, `accrueDebtInterest`). It is what keeps 0% plain DCA when the
deposit repays debt first (C2.3, C2.4) and what lets a wiped-out account
recover (C2.10); DataFlow.md step 4 now says so. A margin-call LTV of 0
means no limit on the buy, as it means no margin call today. The input's
tooltip still says "roughly 20 pretty steps" (`index.html:233`): your
copy, left as is; it is now exactly 20 steps in leverage. Tests:
`tests/unit/assembly/math.test.js` (new), `ltvStepGeneration.test.js`,
`modeToggle.test.js`, `copywritingHelpers.test.js`, the integration
test (21 strategies, not 26).

- C2.13 `tests/unit/assembly/math.test.js`: instantiate `build/sim.wasm`
  once per file (`beforeAll`) and reuse the instance, and give the file
  the integration tests' 60 s timeout. Bug fix: on your full `npm test`
  (2026-12-11) one of its 9 tests timed out at 5 s while 80 passed. Each
  test instantiated its own module, and each instance allocates the
  24,000,000-value output buffer (`assembly/index.ts:21`, 192 MB), while
  the integration file's 21 workers run at the same time: the contention
  #8 found. The step has no loop that could hang (`math.ts`, the
  template), so this is time, not a wrong result. One instance is
  correct: `runSimulation` resets the state at month 0 and each test
  writes every input it reads.

### D. Discretionary reserve (D.1 to D.3)

After the release. At a margin call the investor pays in up to a % of the budget (10% of
500 is up to 50), which repays debt before anything is sold. Repaying
beats buying: at V = 100, D = 65, x = 5, repaying gives 60% LTV, buying
61.9%.

- D.1 `config.js`, `index.html`, `scripts/calculatorHandler.js`: the
  "Discretionary Reserve (% of Monthly Budget)" input, default 0, with
  its tooltip; the worker marshals it into a new `CONFIG_*` index
  (`assembly/contracts.ts`). Tests: default and range.
- D.2 `assembly/math.ts`: before `applyMarginCall` sells, the reserve
  repays only what the call needs, up to its cap. Tests: the sale shrinks
  by the reserve; at 0% nothing changes.
- D.3 `assembly/math.ts`: the reserve is used that month only.
- D.4 `index.html:362`: methodology step 4 gets its reserve clause back
  (L.4 cut it).
- Docs: DataFlow.md step 5 already describes it.

### P. Beating DCA is measured on the same market path (P.1 to P.6)

**What exists** (`a04566a`): the DCA benchmark runs first, in its own
worker, on its own random paths (`simulationOrchestrator.js:180-188`).
Its mean final real wealth is sent to every leveraged worker
(`:218-220`), and stats calls a surviving scenario Profit when its
wealth is above that mean, else Sucker (`stats.ts:121-124`). The
histogram re-derives the same split in JavaScript
(`calculatorHandler.js:799-804`).

**Why it is wrong:** the page's question is the odds of beating DCA
(`index.html:61-65`), and its Sucker and Profit say "underperformed DCA"
and "outperformed the DCA baseline" (`:89-90`). Beating DCA means ending
richer than plain DCA would have in the same market. A comparison with
DCA's mean is a different statistic: final wealth is right-skewed, so the
mean sits above the median and plain DCA itself ends above its own mean
in fewer than half its scenarios. The paired comparison (same market
path, same deposits) is the correct one, and it also removes the noise of
comparing two independent samples.

**P-pairing, how each scenario gets its DCA twin:**

```mermaid
flowchart LR
    subgraph A["A. Shadow account (recommended)"]
        A1["each leveraged scenario also runs plain DCA on the same factors and deposits"] --> A2["only its final value is kept: one value per scenario"]
        A2 --> A3["stats compares scenario by scenario"]
        A3 --> A4["no data crosses workers; cost: one multiply and one add per month"]
    end
    subgraph B["B. Seeded paths"]
        B1["a seedable generator in WASM, seeded by scenario"] --> B2["DCA worker returns its unsorted final wealths"]
        B2 --> B3["orchestrator sends them to every strategy"]
        B3 --> B4["more plumbing; adds reproducible runs"]
    end
```

A, because it needs no new generator and no new data between workers.
Reproducible runs (a seed) stay a note in the
[review](architecture-review.md), section 6.

**Cost.** The scenario count doesn't change: a leveraged strategy still
runs 10,000 scenarios, the DCA benchmark 20,000. Each month's market
move is drawn once (Box-Muller: two `Math.random`, a log, a square root,
a cosine, then an `exp`, `math.ts:19-41`) and applied to both balances,
so the twin adds one multiply and one add per month, and its deposit an
add. Memory: only the twin's final value is kept, 10,000 values per
strategy, against the tensor's 10,000 × 361 × 3 = 10.8M. The CPU cost is
reasoned from the code, not measured: the release pull request's
`performance` job measures it.

Buffers (24,000,000 values each, `index.ts:21`, `stats.ts:22`): a
leveraged strategy at 30 years holds 10,000 × 361 × 3 + 10,000 = 10.8M;
the benchmark 20,000 × 361 × 3 = 21.7M. The benchmark overflows past 33
years (20,000 × 409 × 3 = 24.5M at 34 years), today as well: P.6.

- P.1 `assembly/math.ts`: the template moves a twin balance by the same
  factors and adds the month's deposit; month 0 opens it at the initial
  deposit. `assembly/contracts.ts`: its index in the state buffer, which
  is not recorded per month. `assembly/index.ts`: after the tensor, the
  output carries each scenario's final twin value (the benchmark's
  output doesn't).
- P.2 `assembly/stats.ts`: when the twin values are there, a survivor is
  Profit when its real wealth is above its own twin's (deflated the same
  way), else Sucker; the output carries each histogram value's
  category. `scripts/simulationWorker.js` copies the twin values into
  the stats input; the orchestrator's `unmarshalStrategyResults` reads
  the categories.
- P.3 `scripts/simulationOrchestrator.js`: leveraged strategies ask for
  the twin, the benchmark doesn't. `benchmarkMean` stays for the
  summary's line; the two tiers stay (removing them is
  [long-term project 3](long_term_plan.md)).
- P.4 `scripts/calculatorHandler.js` `renderHistogram`: colours from the
  categories.
- P.5 copy: `index.html:302` ("probability of ending above the simulated
  DCA mean"), `copywritingHelper.js:438-439`; before and after in
  "Awaiting sign-off" before `/go P`.
- P.6 `index.html` `#loanPeriod` `max="33"`, `validateInputs` refuses
  above it, with the reason. Tests: `tests/unit/inputValidation.test.js`.
- Tests: `tests/integration/orchestrator-worker-wasm.test.js` with zero
  volatility and no jumps, growth above the loan rate: every leveraged
  scenario ends above its twin by the hand-computed amount, so Profit is
  100% of survivors; at L = 0 every scenario equals its twin, so none is
  Profit.
- Docs: DataFlow.md, stats.wasm's Outcome Categories ("against plain DCA
  on the same market path") and the State Vector.

### L. Copy after the calculator: only what the simulator keeps (L.1 to L.4)

The page promises readers things no plan holds. Under DEVELOPMENT.md,
Design docs lead the code, an aspiration has a commit or a long-term
project, or it goes. Before L's wording, I read `temp/brandbook.md`, the
posts and your latest edits (DEVELOPMENT.md, Copy).

- L.1 `index.html:472` ("A future backtest mode will replay realized
  historical monthly sequences directly, eliminating parameter-calibration
  disputes entirely"). The page's results are odds over 30-year paths; a
  century of monthly data holds about three non-overlapping 30-year paths
  (arithmetic: 100 / 30), and overlapping windows share most of their
  months, so a backtest can check the model against history but can't
  estimate those odds. Cut.
- L.2 `index.html:387`: GBM's weakness for this page is that volatility
  clusters (calm and stormy periods, crashes close together), which is
  what drives repeated margin calls; month-to-month return dependence is
  not the issue the line says it is. The new line is written with a
  source before sign-off of its wording.
- L.3 `index.html:82`: the Wealth distribution line says what the chart
  shows: every scenario up to the 95th percentile, against plain DCA.
- L.4 `index.html:362` ("If LTV exceeds the threshold, the discretionary
  reserve repays debt first; if that's not enough, the lender forces a
  liquidation …"): the reserve clause goes until D lands; D restores it.
- The hidden Lifecycle Investing tab stays: you parked it as
  [long-term project 4](long_term_plan.md).

### H. Merton inputs reach the engine (H.1 to H.5)

- H.1 `assembly/contracts.ts`: `CONFIG_JUMP_LAMBDA`, `CONFIG_JUMP_MU`,
  `CONFIG_JUMP_SIGMA` (the next free indices);
  `scripts/simulationWorker.js` (`marshalInputs`) writes them;
  `scripts/calculatorHandler.js` reads the three inputs (Standard mode:
  `MERTON_PARAMS_DEFAULTS`); `scripts/simulationOrchestrator.js` passes
  them through.
- H.2 `assembly/math.ts`: `simulateMertonJumpFactor` (`math.ts:44-49`,
  today a 1/96 chance of a uniform −15% to −30% drop) takes λ (per
  year), μ and σ: each month a jump arrives with probability
  `1 − e^(−λ/12)`, its factor `exp(μ + σ·Z)`. Rebuild `build/` (your
  step).
- H.3 tests: `tests/unit/` (the request carries the three inputs);
  `tests/integration/orchestrator-worker-wasm.test.js` (λ = 0 matches no
  jumps). Docs: DataFlow.md, math's Configuration; the page's jump copy
  (`index.html:395-396`, `:450`), before and after for sign-off.
- H.4 `config.js:72`: `JUMP_MU` −0.258. Today's mean jump factor is
  0.775; a lognormal jump has mean `exp(μ + σ²/2)`, so μ = ln(0.775) −
  0.075²/2 ≈ −0.258.
- H.5 `scripts/calculatorHandler.js`: in Custom mode, the Merton groups
  (`index.html:185-205`) lose `is-hidden` when the tail model is Merton
  and get it back otherwise; the GARCH and Heston groups stay hidden.
  Tests: `tests/unit/providerSelection.test.js`.

### I. DataFlow.md follows the review (I.1, I.2)

**I-scope, what DataFlow.md aims at, against what the simulator is for:**

```mermaid
flowchart LR
    subgraph Keep["Fits the question (keep, planned)"]
        K1["leveraged DCA step order: C2"]
        K2["reserve: D"]
        K3["same-path DCA twin: P"]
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
  is cut. Recommended: the simulator's question is about account
  mechanics, and every new oscillator multiplies the composites.
