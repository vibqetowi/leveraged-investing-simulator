# Plan

Goal: **release `v0.4.0`, the first version whose results keep the
page's promise.** The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? The
engine runs that strategy (#9), "beating DCA" is measured on the same
market path (#10), the copy passes its read-through (#11), and each
level is shown beside plain DCA on the same paths (#14). The critical
path is **V → K → M → H → J → release**; D and I come after. The page
compares each level with plain DCA and judges none (Rule 2,
[DEVELOPMENT.md, What the project is for](DEVELOPMENT.md#what-the-project-is-for));
the docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-14: `dev` at `2a63158` (#14), level with
`origin/dev`, 14 commits ahead of `origin/main`; V is written and
uncommitted.
On `dev` and waiting for the release: #4 (`ac73b09`), #7 (`20b231a`),
#6 (`8c1ac7e`), #5 (six commits, `748ec7e` to `2a03138`), #8
(`a04566a`), #9 (`313516a`), #10 (`33f193e`), #11 (`6c4a2d1`), #14
(`2a63158`). Each commit's message ends with `Closes #<n>`. Issues: V
#15, K #16, M #17, H #18, J #13, D #12. GitHub refused the blocked-by
links (#16 by #15, #13 by #18: the account lacks the `addBlockedBy`
permission); each body names its dependency instead.
`temp/survival-rate-report.md` (another session's study of the market
model) and `temp/wu-2003.pdf`, `temp/hanson-westman-2002.pdf` are J's
evidence.

## Commits

- **V. No verdict or success-criteria code** (V.1 to V.6), #15:
  landed, uncommitted, with this round's doc edits. Message:
  `temp/commit-message-V.txt`.
- **K. The 💀 outcome in the results** (K.1, K.2), #16: next, after V
  is committed; signed off, waiting for `/go K`. Its copy
  and DataFlow.md are written. Needs your `npm run asbuild` after the
  round (K.1 changes `assembly/stats.ts`).
- **M. No new borrowing below a minimum equity** (M.1 to M.3), #17: after K,
  before the release (your instruction). M.1 writes its copy and
  DataFlow.md, M.2 and M.3 the code.
- **H. Merton inputs reach the engine** (H.1 to H.3, H.5), #18: after M,
  before J (your answer J4-A: J's defaults are Merton inputs).
- **J. The market model's defaults and the jump overlay** (J.1 to
  J.4), #13: after H; signed off (J4-A, Wu's fitted jumps). J.3's
  wording for your sign-off comes first. Every number on the page
  moves with it.
- **Release `v0.4.0`**: squash #5's parts, pull request `dev` into `main`,
  merge, tag (Your steps).
- **D. Discretionary reserve** (D.1 to D.4), #12: signed off; after the
  release. #11 took its promise off the page; D puts it back.
- **I. DataFlow.md follows the review** (I.1, I.2): after the release.

## Awaiting sign-off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |

## Your steps

### Now

- Commit V on `dev` and push. CI runs `npm test` on the push; report a
  failed job (V's tests are unrun until then).

```powershell
git -C "$HOME/Dev/Other/leveraged-investing-simulator" add docs/architecture-review.md docs/gap-audit.md docs/long_term_plan.md docs/plan.md index.html scripts/calculatorHandler.js scripts/copywritingHelper.js styles.css tests/unit/copywritingHelpers.test.js
git -C "$HOME/Dev/Other/leveraged-investing-simulator" commit -F "$HOME/Dev/Other/leveraged-investing-simulator/temp/commit-message-V.txt"
git -C "$HOME/Dev/Other/leveraged-investing-simulator" push
```

- `/go K`, to write commit K.

### After commit K

- Run `npm run asbuild` (K.1 changes `assembly/stats.ts`; the tests load
  the committed `build/`), then commit the rebuilt `build/` with K.

### Release `v0.4.0`, after K, M, H and J

- Squash #5's parts 2 to 6 into part 1, so `dev` keeps one commit per
  issue. I write the rebase when you get there.
- Pull request `dev` into `main`; report a failed `performance` job (its
  first run since #8's fix). After the merge, check in Actions that "Deploy
  Jekyll …" ran after Tests on `main`, then tag `v0.4.0`.

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| K | 💀: final net worth (securities − debt) at or below zero, a fourth outcome, drawn in black; Ruin keeps the rest of "at or below real deposits". Its card appears only when the level has 💀 outcomes. | [x] | Your answers. Four exclusive outcomes, so Ruin becomes "above zero and at or below deposits"; survival doesn't change. The surprise rule is law: DEVELOPMENT.md, Copy. | |
| M | No new borrowing, the initial loan included, while nominal net worth is below x; below x the deposit repays debt and buys only with cash; no forced sale for being below x. x = $5,000 nominal, the Standard mode's default, editable in both modes. | [x] | Your instruction and answers: brokers ask a minimum of liquid assets to open margin, and below it the account is plain DCA until it is back at x; the $5,000 is arbitrary, and the tooltip says so. No regulator sets it for Canada (CIRO's margin rates are percentages; another session's search, unverified); Questrade asks $1,000 to open margin (secondary sources, unverified). | |
| Scope | The release holds V, K, M, H and J beside what is on `dev`; D and I come after it. | [x] | Your answers for D, M, V and J.4 (J4-A needs H's Merton inputs). | |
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

### V. No verdict or success-criteria code (V.1 to V.6), landed, uncommitted

Done as planned, nothing skipped or changed: V.1 to V.5 in
`scripts/copywritingHelper.js`, `scripts/calculatorHandler.js`,
`index.html`, `styles.css`, `tests/unit/copywritingHelpers.test.js`
(the leveraged-summary test also checks no "Simulation results" text).
V.6: no doc mentions the deleted code (`git grep`, 2026-12-14). The
one visible change: the empty dark "Simulation results" box above the
outcome cards is gone. Tests unrun until CI.

### K. The 💀 outcome in the results (K.1, K.2)

The copy is in place: Outputs, before the calculator, doesn't announce
💀; its label and definition are in `scripts/copywritingHelper.js`
(`getOutcomeDescription('skull')`) for the card; the rule is in
DEVELOPMENT.md, Copy, and DataFlow.md's Outcome Categories.

- K.1 `assembly/stats.ts`: a fourth category, final net worth ≤ 0, taken
  out of Ruin; counts still sum to the scenario count; the output carries
  its share and each histogram value's category. Rebuild `build/` (your
  step). Tests: `tests/integration/orchestrator-worker-wasm.test.js`
  (a run with a forced wipe-out classifies 💀; at 0% LTV the share is 0).
- K.2 `scripts/calculatorHandler.js`, `styles.css`: a 💀 card and a black
  histogram trace, from `getOutcomeLabel('skull')` (V.1's name) and
  `getOutcomeDescription('skull')`. The card renders only when the
  level's 💀 share is above 0; the grid then takes four columns, three
  otherwise. Tests: `tests/unit/copywritingHelpers.test.js` (no 💀 card
  at a 0 share, one at a share above 0; the trace).

### M. No new borrowing below a minimum equity (M.1 to M.3)

The rule, from your answers (Signed off, M): while nominal net worth
(securities − debt) is below x, nothing new is borrowed, the initial
loan included. The deposit repays debt as today (step 4), and the
month's purchase is what cash is left, unborrowed: plain DCA once the
debt is gone. Being below x forces no sale. x is compared in nominal
dollars, not indexed. Today `recurringBuy` borrows at any net worth
(`assembly/math.ts:222`).

- M.1 Copy and design, before the code: `docs/DataFlow.md` (Monthly
  Step Order, step 6; the config), `index.html` (the input "Minimum
  Equity to Borrow ($)", its tooltip saying $5,000 is completely
  arbitrary, set by no broker or regulator; methodology step 5),
  `scripts/copywritingHelper.js` (`#how-it-breaks`, one sentence).
  Wording for your sign-off before the `/go` that writes it.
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
