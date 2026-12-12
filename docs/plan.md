# Plan

Goal: **release `v0.4.0`, the first version whose results keep the
page's promise.** The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? C2
(#9) made the engine run that strategy; P (#10) measures "beating DCA"
against plain DCA on the same market path. The critical path is
**P → L → release**; D, H and I come after. The project tests one
hypothesis
([DEVELOPMENT.md, What the project is for](DEVELOPMENT.md#what-the-project-is-for));
the docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-11: `dev` at `313516a` (C2, #9), level with
`origin/dev`. Uncommitted: P, all of it, with M folded in at your
instruction (your notes in `copywritingHelper.js` are replaced by M.1's
text; none is left in a tracked file). `build/` is not yet rebuilt for
P (Your steps). On `dev` and waiting for the release: #4 (`ac73b09`),
#6 (`8c1ac7e`), #7 (`20b231a`), #5 (`748ec7e`, `62ccab1`, `0023105`,
`86af32a`, `2a03138`), #8 (`a04566a`), #9 (`313516a`). Issues: P #10,
L #11, D #12; each commit's message ends with `Closes #<n>`.

## Commits

- **P. Beating DCA is measured on the same market path**, #10, with M
  ("Isn't This Insane?" carries the argument again) folded in: landed,
  uncommitted. Waiting for your rebuild, test run and commit
  (message: `temp/commit-message-P.txt`).
- **L. Copy after the calculator: only what the simulator keeps**
  (L.1 to L.4), #11: next. L.1, L.3 and L.4's wording is signed off;
  L.2's is written with its source in the next round, then `/go L`.
- **Release `v0.4.0`**: squash #5's parts, pull request `dev` into `main`,
  merge, tag (Your steps).
- **D. Discretionary reserve** (D.1 to D.4), #12: signed off; after the
  release. L.4 takes its promise off the page until then; D puts it
  back.
- **H. Merton inputs reach the engine** (H.1 to H.5): after the release
  (its inputs are never shown today, so nothing on the page is false).
- **I. DataFlow.md follows the review** (I.1, I.2): after the release.
  Docs only.

## Awaiting sign-off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| L.2 | The GBM line's new wording (`index.html:384`). | [ ] | Written here with a primary source for volatility clustering before `/go L` ([L in full](#l-copy-after-the-calculator-only-what-the-simulator-keeps-l1-to-l4)). | |

## Your steps

### Now: land P

`npm run asbuild` rebuilds `build/` from P's `assembly/` changes (the
tests load the committed `build/`, so P's tests fail until it runs);
then the suite. Stop and report any failure; otherwise commit and push.
P is committed on `dev`, as every issue's commit is (DEVELOPMENT.md,
Branches and releases).

```powershell
Push-Location "$HOME/Dev/Other/leveraged-investing-simulator"; npm run asbuild; Pop-Location
Push-Location "$HOME/Dev/Other/leveraged-investing-simulator"; npm test; Pop-Location
git -C "$HOME/Dev/Other/leveraged-investing-simulator" add assembly/contracts.ts assembly/index.ts assembly/math.ts assembly/stats.ts build config.js docs/DataFlow.md docs/DEVELOPMENT.md docs/plan.md index.html scripts/calculatorHandler.js scripts/copywritingHelper.js scripts/simulationOrchestrator.js scripts/simulationWorker.js tests/integration/orchestrator-worker-wasm.test.js tests/unit/assembly/math.test.js tests/unit/copywritingHelpers.test.js tests/unit/inputValidation.test.js
git -C "$HOME/Dev/Other/leveraged-investing-simulator" commit -F "$HOME/Dev/Other/leveraged-investing-simulator/temp/commit-message-P.txt"
git -C "$HOME/Dev/Other/leveraged-investing-simulator" push
```

- `npm run dev`: a leveraged strategy's histogram and its Profit share
  now differ from the old mean-based split; 34 years is refused.

### Release `v0.4.0`, after L

- Squash #5's parts 2 to 5 into part 1, so `dev` keeps one commit per
  issue. I write the rebase when you get there.
- Pull request `dev` into `main`; report a failed `performance` job (its
  first run since #8's fix). After the merge, check in Actions that "Deploy
  Jekyll …" ran after Tests on `main`, then tag `v0.4.0`.

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| D.1 | The reserve input, % of the monthly budget, default 0%. | [x] | Your instruction. | |
| D.2 | The reserve is paid in at the margin call only, before anything is sold. | [x] | Your answer. | |
| D.3 | The reserve repays debt; unused, it isn't carried over. | [x] | Your answer. | |
| L.1 | Cut the "future backtest mode … eliminating calibration disputes entirely" promise (`index.html:469`). | [x] | Your answer. | |
| L.2 | The GBM line names the weakness GBM has for this page. | [x] | Finance correction; the wording waits for sign-off (row above). | |
| L.3 | The Outputs line "Wealth distribution: For surviving scenarios, final wealth compared to plain DCA" (`index.html:78`) is changed to what the chart shows. | [x] | Your answer: change the line. The histogram plots every scenario up to the 95th percentile, ruined ones included, over DCA's (`calculatorHandler.js`, `renderHistogram`; `stats.ts`). | |
| L.3, L.4 wording | The wording of L.3 and L.4 as in [L in full](#l-copy-after-the-calculator-only-what-the-simulator-keeps-l1-to-l4). | [x] | Your sign-off, 2026-12-11. | |
| L.4 | Methodology step 4 (`index.html:359`) drops the reserve clause until D lands. | [x] | Follows from your answer that D is after the release: the live page would otherwise describe a reserve the engine doesn't have. DataFlow.md step 5 keeps it, since D is planned (DEVELOPMENT.md, Design docs lead the code). | |
| Scope | The release holds C2, P and L; D, H and I come after it. | [x] | Your answer for D. H: its inputs carry `is-hidden` (`index.html:185-205`) and nothing in `scripts/` removes it, and Standard mode's jump is the one the methodology describes (`math.ts:44-49`). | |
| H.1 | Merton's jump intensity, mean and volatility reach the engine as config values. | [x] | Bug fix ([review](architecture-review.md), finding 5). | |
| H.2 | The engine draws jumps as Merton's model defines them. | [x] | The correct model (DEVELOPMENT.md, Finance and modelling questions). | |
| H.3 | Tests for H, and the page's jump copy. | [x] | Follows from H.1 and H.2. | |
| H.4 | Merton's default mean jump: `JUMP_MU` −0.258, not −0.225. | [x] | Bug fix, H in full. | |
| H.5 | Custom mode shows each model's inputs only when that model is selected. | [x] | Your comment on the review's finding 5: "change the inputs of the calculator intelligently depending on the simulation engine chosen". | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators (GARCH, MS-GARCH, Heston) and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". The rest takes my recommendation ([I in full](#i-dataflowmd-follows-the-review-i1-i2)). | |

## The items in full

### L. Copy after the calculator: only what the simulator keeps (L.1 to L.4)

The page promises readers things no plan holds. Under DEVELOPMENT.md,
Design docs lead the code, an aspiration has a commit or a long-term
project, or it goes. Read for this round: `temp/brandbook.md`, the
posts, and your latest edits (DEVELOPMENT.md, Copy).

- L.1 `index.html:469`, the No Backtest Mode line. The page's results
  are odds over 30-year paths; a century of monthly data holds about
  three non-overlapping 30-year paths (arithmetic: 100 / 30), and
  overlapping windows share most of their months, so a backtest can
  check the model against history but can't estimate those odds.
  - Before: "**No Backtest Mode:** All market paths are synthetic,
    generated from parametric models (GBM + jump overlay). A future
    backtest mode will replay realized historical monthly sequences
    directly, eliminating parameter-calibration disputes entirely."
  - After: "**No Backtest Mode:** All market paths are synthetic,
    generated from parametric models (GBM + jump overlay)."
- L.2 `index.html:384`: GBM's weakness for this page is that volatility
  clusters (calm and stormy periods, crashes close together), which is
  what drives repeated margin calls; month-to-month return dependence is
  not the issue the line says it is.
  - Before: "GBM is the standard base process in quantitative finance.
    Its weakness: it assumes each month's return is independent of the
    previous one. This is obviously completely false, even at the
    intuitive level."
  - After: written next round, with a primary source for volatility
    clustering (§6.3.1), for sign-off before `/go L`.
- L.3 `index.html:78`: the line says what the chart shows.
  - Before: "**Wealth distribution:** For surviving scenarios, final
    wealth compared to plain DCA with the same real monthly budget."
  - After: "**Wealth distribution:** Final real wealth of every
    scenario, ruined ones included, up to the 95th percentile, against
    plain DCA with the same real monthly budget."
- L.4 `index.html:359`: the reserve clause goes until D lands; D
  restores it.
  - Before: "**Check margin:** If LTV exceeds the threshold, the
    discretionary reserve repays debt first; if that's not enough, the
    lender forces a liquidation to restore the margin requirement."
  - After: "**Check margin:** If LTV exceeds the threshold, the lender
    forces a liquidation to restore the margin requirement."
- The hidden Lifecycle Investing tab stays: you parked it as
  [long-term project 4](long_term_plan.md).
- Tests: none (the copy is read, never tested: DEVELOPMENT.md, Copy).
  Docs: none; DataFlow.md keeps the reserve (D is planned).

### D. Discretionary reserve (D.1 to D.4)

After the release. At a margin call the investor pays in up to a % of
the budget (10% of 500 is up to 50), which repays debt before anything
is sold. Repaying beats buying: at V = 100, D = 65, x = 5, repaying
gives 60% LTV, buying 61.9%.

- D.1 `config.js`, `index.html`, `scripts/calculatorHandler.js`: the
  "Discretionary Reserve (% of Monthly Budget)" input, default 0, with
  its tooltip; the worker marshals it into a new `CONFIG_*` index
  (`assembly/contracts.ts`; P took index 10). Tests: default and range.
- D.2 `assembly/math.ts`: before `applyMarginCall` sells, the reserve
  repays only what the call needs, up to its cap. Tests: the sale shrinks
  by the reserve; at 0% nothing changes.
- D.3 `assembly/math.ts`: the reserve is used that month only.
- D.4 `index.html` methodology step 4: its reserve clause back (L.4 cut
  it).
- Docs: DataFlow.md step 5 already describes it.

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
  jumps). Docs: DataFlow.md, math's Configuration; the page's jump copy,
  before and after for sign-off.
- H.4 `config.js`: `JUMP_MU` −0.258. Today's mean jump factor is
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
