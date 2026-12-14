# Plan

Goal: **release `v0.4.0`, the first version whose results keep the
page's promise.** The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? The
engine runs that strategy (#9), "beating DCA" is measured on the same
market path (#10), the copy passes its read-through (#11), and each
level is shown beside plain DCA on the same paths (#14), and the
histogram shows each outcome's share of all runs (#19). The critical
path is **M → H → J → release**; D and I come after. The page
compares each level with plain DCA and judges none (Rule 2,
[DEVELOPMENT.md, What the project is for](DEVELOPMENT.md#what-the-project-is-for));
the docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-14: `dev` at `c576522` (AA, #21's second
commit). M (#17) is written and uncommitted, waiting for your rebuild
and commit.
On `dev` and waiting for the release: #4 (`ac73b09`), #7 (`20b231a`),
#6 (`8c1ac7e`), #5 (six commits, `748ec7e` to `2a03138`), #8
(`a04566a`), #9 (`313516a`), #10 (`33f193e`), #11 (`6c4a2d1`), #14
(`2a63158`), #15 (`5dba09d`), #19 (`1af6d91`), #22 (`2b14ca8`), #21
(`820175d`, `c576522`), #16 (`d78d5d8`). Each commit's message ends with `Closes #<n>`. Issues:
M #17, H #18, J #13, D #12; #20 (the pipeline cuts) is
now part of [long-term project 3](long_term_plan.md). GitHub refused the blocked-by
links (#16 by #15, #13 by #18: the account lacks the `addBlockedBy`
permission); each body names its dependency instead.
`temp/survival-rate-report.md` (another session's study of the market
model) and `temp/wu-2003.pdf`, `temp/hanson-westman-2002.pdf` are J's
evidence.

## Commits

- **M. No new borrowing below a minimum equity** (M.1 to M.3), #17:
  landed, uncommitted. Needs `npm run asbuild` (M.2 changes
  `assembly/`), then the commit (Your steps).
- **H. Merton inputs reach the engine** (H.1 to H.3, H.5), #18: next,
  after M's commit; signed off, H.3's copy included; waiting for
  `/go H`. Before J (your answer J4-A: J's
  defaults are Merton inputs).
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
- AA (landed, `c576522`): load the page: the Simulation Period goes up
  to 99 years, and methodology Step 3 reads "runs the same 10,000
  randomized market scenarios".
- M: `npm run asbuild` (M.2 changes `assembly/math.ts` and
  `assembly/contracts.ts`; the tests load the committed `build/`), then
  commit with `build/`, push; report a failed Tests run on the push.
  Then load the page: the Minimum Equity to Borrow input shows 5000
  after Margin Call Threshold, editable in both modes; in Custom mode an
  Initial Deposit below it gives every level the same results as 0%
  until net worth reaches it.

### After commit M

- `/go H`, then `npm run asbuild` after that round (H changes
  `assembly/math.ts`).

### Release `v0.4.0`, after M, H and J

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
| Order | The rest of X (#20) stays out of the release, in long-term project 3 (X-A). | [x] | Your answers. Those cuts change no number the page shows, and project 3 replaces the raw tensor they trim. A margin-call figure, when the page shows one, is a counter per run (long_term_plan.md, project 3). | |
| Rule | The efficiency rule binds every repo: request row AN.1 in Claude-Code-Setup's `docs/plan.md`; this repo's DEVELOPMENT.md, Efficiency, keeps its own applications. | [x] | Your answer. | |
| Scope | The release holds M, H and J beside what is on `dev`; D and I come after it, and so does the shared-paths question (long-term project 3). | [x] | Your answers for D, M, V and J.4 (J4-A needs H's Merton inputs); your message of 2026-12-14 for the shared paths. | |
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

### M. No new borrowing below a minimum equity (M.1 to M.3)

Landed, uncommitted, every item as signed off (your instruction: while
nominal net worth is below x = $5,000, nothing new is borrowed, the
initial loan included; the deposit repays debt and only cash buys; no
sale for being below x). `build/` is not rebuilt: your step.

- M.1 Done: `index.html` (the input and its tooltip after Margin Call
  Threshold; methodology step 5's sentence), `scripts/copywritingHelper.js`
  (`#how-it-breaks`'s sentence; `getMinEquityToBorrowText` fills the
  tooltip's "$5,000" from config), `docs/DataFlow.md` (step 6 and
  math's Configuration). The wording is the signed-off text, verbatim.
- M.2 Done: `assembly/contracts.ts` (`CONFIG_MIN_EQUITY_TO_BORROW` = 11);
  `assembly/math.ts` (`initializeLeveragedDCAState` takes no loan when
  equity < x; `recurringBuy`, below x, buys with the account's cash only,
  through `buyWithCash`; its unread 1.0/0.0 return is cut);
  `config.js` (`DEFAULT_INPUTS.MIN_EQUITY_TO_BORROW` 5000);
  `scripts/simulationWorker.js` (writes index 11; a request without the
  value raises, so a missing value can't run as no limit);
  `scripts/simulationOrchestrator.js` (passes it on); 
  `scripts/calculatorHandler.js` (reads it, validates it as
  non-negative, fills the default; `setMode` doesn't lock or reset it).
  Also cut in `simulationOrchestrator.js`: `initialLoan`, read by
  nothing and false below x (DEVELOPMENT.md, Efficiency: an output no
  reader reads is cut).
- M.3 Done: `tests/unit/assembly/math.test.js` (five cases: no initial
  loan and cash-only buys below x; the loan taken at exactly x; borrowing
  again once net worth reaches x from 4,999; below x, no sale and no
  buy while debt is repaid, against a run with no minimum; the cash left
  after repaying debt buys); `tests/unit/modeToggle.test.js` (default
  5000, "$5,000" in the tooltip, editable and kept across mode
  switches); `tests/unit/inputValidation.test.js` (negative and
  non-numeric blocked); `tests/unit/buttons.test.js` (the adapter gets
  5000); `tests/helpers/orchestratorHarness.js` (sends 5000, the page's
  default); `tests/integration/orchestrator-worker-wasm.test.js` (the 💀
  case's arithmetic redone under x: about 4,400 of debt left, still 💀;
  a request without the value returns no results).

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
