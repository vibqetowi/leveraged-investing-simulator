# Plan

Goal: **release `v0.4.0`, the first version whose results keep the
page's promise.** The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? The
engine runs that strategy (#9), "beating DCA" is measured on the same
market path (#10), the copy passes its read-through (#11), and each
level is shown beside plain DCA on the same paths (#14), and the
histogram shows each outcome's share of all runs (#19). The critical
path is **AA → M → H → J → release**; D and I come after. The page
compares each level with plain DCA and judges none (Rule 2,
[DEVELOPMENT.md, What the project is for](DEVELOPMENT.md#what-the-project-is-for));
the docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-14: `dev` at `d78d5d8` (K, #16). AA (#21's
second commit) is written and uncommitted, waiting for your rebuild
and commit.
On `dev` and waiting for the release: #4 (`ac73b09`), #7 (`20b231a`),
#6 (`8c1ac7e`), #5 (six commits, `748ec7e` to `2a03138`), #8
(`a04566a`), #9 (`313516a`), #10 (`33f193e`), #11 (`6c4a2d1`), #14
(`2a63158`), #15 (`5dba09d`), #19 (`1af6d91`), #22 (`2b14ca8`), #21
(`820175d`), #16 (`d78d5d8`). Each commit's message ends with `Closes #<n>`. Issues:
AA #21, M #17, H #18, J #13, D #12; #20 (the pipeline cuts) is
now part of [long-term project 3](long_term_plan.md). GitHub refused the blocked-by
links (#16 by #15, #13 by #18: the account lacks the `addBlockedBy`
permission); each body names its dependency instead.
`temp/survival-rate-report.md` (another session's study of the market
model) and `temp/wu-2003.pdf`, `temp/hanson-westman-2002.pdf` are J's
evidence.

## Commits

- **AA. One run count for every level, plain DCA's included** (AA.1 to
  AA.3), for #21: landed, uncommitted. Needs `npm run asbuild` (AA.3.1
  changes `assembly/`), then the commit (Your steps).
- **M. No new borrowing below a minimum equity** (M.1 to M.3), #17: next,
  after AA's commit; signed off, M.1's wording included; waiting for `/go M`. Before the release
  (your instruction). M.1 writes its copy and DataFlow.md, M.2 and M.3
  the code.
- **H. Merton inputs reach the engine** (H.1 to H.3, H.5), #18: after M,
  before J (your answer J4-A: J's defaults are Merton inputs).
- **J. The market model's defaults and the jump overlay** (J.1 to
  J.4), #13: after H; signed off (J4-A, Wu's fitted jumps). J.3's
  wording for your sign-off comes first. Every number on the page
  moves with it.
- **Release `v0.4.0`**: rebase `dev` onto `origin/main` if `main` has
  moved, pull request `dev` into `main`, merge commit, tag (Your steps).
- **D. Discretionary reserve** (D.1 to D.4), #12: signed off; after the
  release. #11 took its promise off the page; D puts it back.
- **I. DataFlow.md follows the review** (I.1, I.2): after the release.

Waiting on Claude-Code-Setup: its request AN (development-shared.md
rule 10, "Efficient by default") is written there, uncommitted. Once it
lands, DEVELOPMENT.md, Efficiency, links to it (a doc edit, made then).

## Awaiting sign-off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |

## Your steps

### Now

- Load the page (`npm run dev`), run the defaults, and check at 0% and
  at a leveraged level that the red bars add up to about the Ruin
  card's share (all of it when every Ruin run is below the 95th
  percentile), and that the grey outline is plain DCA's (W's check on
  the page; CI covered its tests).
- K: load the page in Custom mode at a high purchasing LTV and a low
  margin call: a level with 💀 runs shows a fourth, black card and a
  black bar; a level without shows three cards.
- AA: `npm run asbuild`
  (AA.3.1 changes `assembly/stats.ts`; the tests load the committed
  `build/`), commit with `build/`, push; report a failed Tests run on
  the push. Then load the page: the Simulation Period goes up to 99
  years, and methodology Step 3 reads "runs the same 10,000 randomized
  market scenarios".

### After commit AA

- `/go M`, then `npm run asbuild` after that round (M changes
  `assembly/math.ts`).

### Release `v0.4.0`, after AA, M, H and J

- If `origin/main` holds commits `dev` lacks, rebase `dev` onto it
  first (I give the commands and the rebase mode then). Every commit
  stays as it landed, #5's six and #21's two included (DEVELOPMENT.md,
  Branches and releases).
- Pull request `dev` into `main`, merged with a merge commit; report a failed `performance` job (its
  first run since #8's fix). After the merge, check in Actions that "Deploy
  Jekyll …" ran after Tests on `main`, then tag `v0.4.0`.

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| M.1.1 | The new input's label and tooltip, as in M in full. | [x] | Your answer: "wording is that in standard mode its 5k chosen arbitrarily by dev"; the last sentence says so, with the author as "I" (brandbook §5.3.4). | |
| M.1.2 | The monthly step list's item 5 gains one sentence, as drafted. | [x] | Your answer: approved. | |
| M.1.3 | `#how-it-breaks` gains one sentence, as drafted. | [x] | Your answer: approved. | |
| Order | The rest of X (#20) stays out of the release, in long-term project 3 (X-A). | [x] | Your answers. Those cuts change no number the page shows, and project 3 replaces the raw tensor they trim. A margin-call figure, when the page shows one, is a counter per run (long_term_plan.md, project 3). | |
| Rule | The efficiency rule binds every repo: request row AN.1 in Claude-Code-Setup's `docs/plan.md`; this repo's DEVELOPMENT.md, Efficiency, keeps its own applications. | [x] | Your answer. | |
| M | No new borrowing, the initial loan included, while nominal net worth is below x; below x the deposit repays debt and buys only with cash; no forced sale for being below x. x = $5,000 nominal, the Standard mode's default, editable in both modes. | [x] | Your instruction and answers: brokers ask a minimum of liquid assets to open margin, and below it the account is plain DCA until it is back at x; the $5,000 is arbitrary, and the tooltip says so. No regulator sets it for Canada (CIRO's margin rates are percentages; another session's search, unverified); Questrade asks $1,000 to open margin (secondary sources, unverified). | |
| Scope | The release holds AA, M, H and J beside what is on `dev`; D and I come after it, and so does the shared-paths question (long-term project 3). | [x] | Your answers for D, M, V and J.4 (J4-A needs H's Merton inputs); your message of 2026-12-14 for AA and the shared paths. | |
| J.4 | Wu's fitted jumps as the Standard mode's Merton defaults (J4-A): λ 0.2029, μ −0.0560, σ 0.0886. | [x] | Your answer. H moves before J. | |
| J.1 | The growth and volatility inputs are the whole model's: with jumps on, the diffusion's drift and variance are reduced by the jumps' own. | [x] | Bug fix: the defaults are Wu's whole-model figures and the engine adds jumps on top uncompensated, counting crash risk twice (J in full). Wu's own eq. (1) compensates the drift this way. | |
| D.1 | The reserve input, % of the monthly budget, default 0%. | [x] | Your instruction. | |
| D.2 | The reserve is paid in at the margin call only, before anything is sold. | [x] | Your answer. | |
| D.3 | The reserve repays debt; unused, it isn't carried over. | [x] | Your answer. | |
| H.1 | Merton's jump intensity, mean and volatility reach the engine as config values. | [x] | Bug fix ([review](architecture-review.md), finding 5). | |
| H.2 | The engine draws jumps as Merton's model defines them. | [x] | The correct model (DEVELOPMENT.md, Finance and modelling questions). | |
| H.3 | Tests for H, and the page's jump copy. | [x] | Follows from H.1 and H.2. | |
| H.5 | Custom mode shows each model's inputs only when that model is selected. | [x] | Your comment on the review's finding 5. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |

## The items in full

### AA. One run count for every level, plain DCA's included (AA.1 to AA.3)

Your instruction (2026-12-14): every leveraged level carries plain DCA
on each of its own paths (its twin, `assembly/math.ts:176-178`), and
every comparison with plain DCA reads the benchmark's first
`SIMULATION_COUNT` runs, so the benchmark's extra 10,000 fed no
comparison. Done in the working tree, both items:

- AA.1 Plain DCA runs 10,000, as every level (AA.3 then cut its own
  count). The longest Simulation Period goes from 49 to 99 years. Tests: `tests/unit/config.test.js` (99 at the
  defaults; the cases with their own counts stay);
  `tests/unit/inputValidation.test.js` (99 allowed, 100 blocked, the
  input's max 99); `tests/helpers/orchestratorHarness.js` and
  `tests/perf/performanceBenchmark.js` send 10,000 and 10,000. Docs:
  `docs/DataFlow.md` (sim.wasm's Longest run),
  `docs/architecture-review.md` (finding 1 and the note under R1). The
  test cases in `tests/unit/copywritingHelpers.test.js` that give the
  benchmark 20,000 runs stay: they test different counts on purpose.
- AA.2 `index.html:348`, your answer: "For each LTV strategy, the
  simulator runs the same `<span id="sim-count-step3-2">` randomized
  market scenarios.", the count from `UI_CONSTANTS.SIMULATION_COUNT`.
  `getBaseCaseSimulationsText` (`scripts/copywritingHelper.js`) and its
  fill in `scripts/calculatorHandler.js` are gone, read by nothing else.

- AA.3 Your instruction (2026-12-14): "you dont need 2 vars to hold sim
  count refactor it all to simulation_count". With one count, the
  benchmark's run is the levels' paths, so everything that served a
  second count goes: the second stats pass over a prefix, the stats
  header's layout slot, and the prefix reader.
  - AA.3.1 Done. `assembly/contracts.ts`: `STATS_LAYOUT_SCENARIOS` cut,
    `STATS_INPUT_HEADER_SIZE` 11 → 10. `assembly/stats.ts`: the tensor's
    offsets come from `scenarios`; the prefix check is cut.
  - AA.3.2 Done. `scripts/simulationWorker.js`: one stats run
    (`runStatsOf`, `sharedScenarioCount`, `sharedStatsResults` cut).
    `scripts/simulationOrchestrator.js`: `baselineSimulationCount` cut,
    every job runs `simulationCount`; `plainDcaOnSharedPaths` becomes
    `plainDcaFigures`, read from the benchmark's own stats.
    `scripts/calculatorHandler.js`: `baselineSimulationCount` cut.
  - AA.3.3 Done. `config.js`: `BASE_CASE_SIMULATIONS` cut;
    `requiredBufferValues(years, simulationCount)` and
    `deriveMaxSimulationYears(simulationCount)` take the one count; 99
    years at 10,000 (10 + 2 × 10,000 × 1,189 + 10,000 = 23,790,010 fit;
    100 years' 24,030,010 don't; my arithmetic).
  - AA.3.4 Done. Tests: `tests/unit/config.test.js` (rewritten for one
    count: 99 at 10,000, 49 at 20,000, the error),
    `tests/unit/inputValidation.test.js` (the comment's sums),
    `tests/unit/buttons.test.js` (the inputs carry no second count),
    `tests/helpers/orchestratorHarness.js`,
    `tests/perf/performanceBenchmark.js` (`BASELINE_SIMULATION_COUNT`
    and `PERF_BASELINE_SIMULATION_COUNT` cut).
  - AA.3.5 Done. Docs: `docs/DataFlow.md` (stats header, the worker's
    step 5, the orchestrator's plain-DCA figures, the seed, Longest
    run), `docs/architecture-review.md` (finding 1, the note under R1).
  - AA.3.6 Done. `tests/integration/orchestrator-worker-wasm.test.js`:
    the 40-versus-20 prefix test becomes "runs plain DCA on as many
    scenarios as every level": one run at 20, the benchmark and every
    level at 20 scenarios, `plainDca` equal to the benchmark's survival,
    Ruin share, median and average securities path; the five
    `baselineSimulationCountOverride` lines go.
  - AA.3.7 Done. `tests/unit/assembly/stats.test.js`:
    `STATS_INPUT_HEADER_SIZE` 10, the layout slot cut, the tensor laid
    out by its one count; the prefix test and its header note go, as
    the feature they tested is gone.
  - AA.3.8 Done. `scripts/calculatorHandler.js`: two comments name
    `plainDcaFigures`.

Also in this commit: `docs/DEVELOPMENT.md`, your answer on commits per
issue (Commits and messages; Branches and releases: rebase onto
`origin/main` when needed, then a merge commit).

### M. No new borrowing below a minimum equity (M.1 to M.3)

The rule, from your answers (Signed off, M): while nominal net worth
(securities − debt) is below x, nothing new is borrowed, the initial
loan included. The deposit repays debt as today (step 4), and the
month's purchase is what cash is left, unborrowed: plain DCA once the
debt is gone. Being below x forces no sale. x is compared in nominal
dollars, not indexed. Today `recurringBuy` borrows at any net worth
(`assembly/math.ts:222`).

- M.1 Copy and design, before the code: `docs/DataFlow.md` (Monthly
  Step Order, step 6; the config), and the three lines below, for your
  sign-off (Signed off). Drafted 2026-12-14 after reading the
  brandbook and the posts; no copy edits of yours are uncommitted.
  "$5,000" is a `<span>` filled from config, as the other defaults are.
  - M.1.1 `index.html`, a new input after Margin Call Threshold (today
    nothing), signed off with your change to its last sentence. Label: "Minimum Equity to Borrow ($)". Tooltip: "While the
    account's net worth (securities − debt) is below this amount, the
    simulator borrows nothing new, the initial loan included: each
    deposit repays debt, and only the cash left buys. Being below it
    forces no sale. The amount is in dollars of the day, not adjusted
    for inflation. In Standard Mode it is $5,000, an amount I chose
    arbitrarily."
  - M.1.2 `index.html:358`, the methodology's monthly step list, item 5.
    Before: "**Recurring
    investment:** The fixed purchase is bought on margin if the account
    can fund it without crossing the margin call threshold. Otherwise it
    is skipped this month." After: the same, then "While net worth is
    below the minimum equity to borrow, nothing is borrowed: the month
    buys only with the cash the deposit left after repaying debt."
  - M.1.3 `scripts/copywritingHelper.js`, `#how-it-breaks`, after "…the
    broker skips it (Wealthsimple)." Before: nothing. After: "Below a
    minimum net worth (securities − debt), nothing new is borrowed:
    each deposit repays debt first, and only the cash left buys."

  Read-through, as a visitor who opens no dropdown: `#how-it-breaks`
  says how the account fails (margin call, skipped buy), then the new
  line says what the account does below the minimum; the monthly step
  list's item 3 (Deposit) already says the deposit pays down debt, so
  item 5's sentence refers back to it. Terms: net worth is defined where it first appears
  in each (the preamble and the tooltip); "minimum equity to borrow" is
  the input's own name. Category: nothing "borrows" but the simulator or
  the account, passive where no actor is named. Claims: the rule is the
  signed-off mechanism; "an amount I chose arbitrarily" says only where
  the default comes from, as the author's own. No "you", no instruction
  (brandbook §5.3.4). Nothing is said twice: the tooltip carries the
  nominal-dollar detail, the preamble doesn't.
- M.2 `config.js`, `assembly/contracts.ts` (the next free `CONFIG_*`
  index), `scripts/simulationWorker.js`, `scripts/calculatorHandler.js`,
  `assembly/math.ts`: the input, default 5000 in both modes, editable in
  both; the rule in the template's recurring-investment step. Rebuild
  `build/` (your step).
- M.3 Tests: `tests/unit/assembly/math.test.js` (below x: no borrowing,
  cash buys; at x: borrowing resumes; no sale); `tests/unit/` (default
  and validation).

### H. Merton inputs reach the engine (H.1 to H.3, H.5)

- H.1 `assembly/contracts.ts`: `CONFIG_JUMP_LAMBDA`, `CONFIG_JUMP_MU`,
  `CONFIG_JUMP_SIGMA` (the next free indices);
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
  jumps). Docs: DataFlow.md, math's Configuration; the page's jump copy,
  before and after for sign-off.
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
counts crash risk twice, as the survival report found. `index.html:494`
paraphrases Wu §V.A but cites Hanson & Westman (2002), which holds
neither number (the survival report, section 0, read that PDF).
`index.html:254`, `:262`, `:404`, `:445`, `:446` and `:494`'s last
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
- J.3 Copy: `index.html:254`, `:262`, `:395`, `:404`, `:445`, `:446`,
  `:494` (line numbers at `6c4a2d1`; recheck at `/go`) say what the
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
  (`assembly/contracts.ts`; index 10 is taken, M and H take the next).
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
  (`index.html:406`, `:499-501`) follow in the same commit.
  Recommended: the simulator's question is about account mechanics, and
  every new oscillator multiplies the composites.
