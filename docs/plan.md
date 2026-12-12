# Plan

Goal: **release `v0.4.0`, the first version whose results keep the
page's promise.** The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? C2
(#9) made the engine run that strategy; P (#10) measures "beating DCA"
on the same market path; L (#11) made the copy pass its read-through
and promise what K, R and M deliver; R (#14) shows plain DCA beside
each level. The critical path is **V → K → M → H → J → release**; D
and I come after. The page compares each level with plain DCA and
judges none (Rule 2, [DEVELOPMENT.md](DEVELOPMENT.md#what-the-project-is-for)). The project tests
one hypothesis
([DEVELOPMENT.md, What the project is for](DEVELOPMENT.md#what-the-project-is-for));
the docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-11: `dev` at `6c4a2d1` (L, #11), level with
`origin/dev`; R is written and uncommitted. On `dev` and waiting for the
release: #4, #6, #7, #5 (five commits, `748ec7e` to `2a03138`), #8
(`a04566a`), #9 (`313516a`), #10 (`33f193e`), #11 (`6c4a2d1`). Issues: J #13,
R #14, D #12; K and M have none yet. Each commit's message ends with
`Closes #<n>`. The session "Base survival rate 94T%" in this folder
investigates the market model and writes only
`temp/survival-rate-report.md`; its findings are recorded here.

## Commits

- **R. Each level's ruin and survival beside plain DCA's** (R.1 to
  R.4), #14: landed, uncommitted. Message: `temp/commit-message-R.txt`.
- **V. No verdict or success-criteria code** (V.1 to V.6): next, after
  R is committed; signed off, waiting for `/go V`. Lands before K,
  which would otherwise extend `generateVerdict`.
- **K. The 💀 outcome in the results** (K.1, K.2): after V; K.4 (the
  surprise) answered and done in R. L wrote its copy and
  DataFlow.md. Needs your `npm run asbuild` after the round (K.1
  changes `assembly/stats.ts`).
- **M. No new borrowing below a minimum equity** (M.1 to M.3): after K,
  before the release (your instruction). M.1 writes its copy and
  DataFlow.md, M.2 and M.3 the code.
- **H. Merton inputs reach the engine** (H.1 to H.5): after M, before J
  (your answer J4-A: J's defaults are Merton inputs).
- **J. The market model's defaults and the jump overlay** (J.1 to
  J.4), #13: after H; signed off (J4-A, Wu's fitted jumps). J.3's
  wording for your sign-off comes first. Every number on the page
  moves with it.
- **Release `v0.4.0`**: squash #5's parts, pull request `dev` into `main`,
  merge, tag (Your steps).
- **D. Discretionary reserve** (D.1 to D.4), #12: signed off; after the
  release. L.4 took its promise off the page; D puts it back.
- **I. DataFlow.md follows the review** (I.1, I.2): after the release.

## Awaiting sign-off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |

## Your steps

### Now

- `index.html` and `scripts/copywritingHelper.js` hold your own
  uncommitted copy edits beside R's (the SPIVA and Damodaran sources
  cut, the DCA heading renamed, the "Leveraged DCA" heading and the
  "candidate for the perfect strategy" lines removed). R's commit adds
  both files whole, so commit only once those edits are final, or say
  so and they wait. Your "surprise" note is replaced by K.4's answer
  (K4-A, done in R): Outputs no longer announces 💀, and the label and
  definition are back, for K's card only.
- Commit R and push. CI runs `npm test` on the push; report a failed
  job (R's tests are unrun until then).

```powershell
git -C "$HOME/Dev/Other/leveraged-investing-simulator" add docs/DataFlow.md docs/DEVELOPMENT.md docs/gap-audit.md docs/long_term_plan.md docs/plan.md index.html styles.css scripts/calculatorHandler.js scripts/copywritingHelper.js scripts/simulationOrchestrator.js scripts/simulationWorker.js tests/integration/orchestrator-worker-wasm.test.js tests/unit/copywritingHelpers.test.js
git -C "$HOME/Dev/Other/leveraged-investing-simulator" commit -F "$HOME/Dev/Other/leveraged-investing-simulator/temp/commit-message-R.txt"
git -C "$HOME/Dev/Other/leveraged-investing-simulator" push
```

### After commit K

- Run `npm run asbuild` (K.1 changes `assembly/stats.ts`; the tests load
  the committed `build/`), then commit the rebuilt `build/` with K.

### Release `v0.4.0`, after R, V, K, M, H and J

- Squash #5's parts 2 to 5 into part 1, so `dev` keeps one commit per
  issue. I write the rebase when you get there.
- Pull request `dev` into `main`; report a failed `performance` job (its
  first run since #8's fix). After the merge, check in Actions that "Deploy
  Jekyll …" ran after Tests on `main`, then tag `v0.4.0`.

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| R | Plain DCA's ruin and survival, on the same paths as every level, beside each level's; no verdict. | [x] | Your instruction. Same paths: a finance correction (R in full). | |
| K | 💀: final net worth (securities − debt) at or below zero, a fourth outcome, drawn in black; Ruin keeps the rest of "at or below real deposits". | [x] | Your answer, through the other session: "end because debt collectors duh just yknow dont buy if youre negativem or at a level where a broker would never take you seriously". Four exclusive outcomes, so Ruin becomes "above zero and at or below deposits"; survival doesn't change. | |
| M | No new borrowing, the initial loan included, while nominal net worth is below x; below x the deposit repays debt and buys only with cash; no forced sale for being below x. x = $5,000 nominal, the Standard mode's default, editable in both modes. | [x] | Your instruction and answers, through the other session: "some brokers dont even let you open margin without at least x in liquid assets … such that you dont get margin again until back at x so then youd be in plain sdca if you paid back until you hit x again"; "in standard mode 5k default but opejn input alweays"; "5k nom … completely arbitrary, write as mich ins the tooltip". No regulator sets it for Canada (CIRO's margin rates are percentages; the other session's search, unverified); Questrade asks $1,000 to open margin (secondary sources). | |
| Scope | The release holds C2, P, L, R, V, K, M, H and J; D and I come after it. | [x] | Your answers for D, M, V and J.4 (J4-A needs H's Merton inputs). | |
| V | No success criteria, verdict or "safe" target left in the code: the page compares each level with plain DCA and judges none. | [x] | Your instruction: "remove any sort of success criteria code remnants, we're not making value judgement (get sued), we're comparing against base". V in full lists every remnant. | |
| J.4 | Wu's fitted jumps as the Standard mode's Merton defaults (J4-A): λ 0.2029, μ −0.0560, σ 0.0886. | [x] | Your answer. H moves before J. | |
| K.4 | 💀 is an easter egg: its card appears only when the level has 💀 outcomes, and Outputs (before the calculator) doesn't list it. | [x] | Your answer: "the 4th square only appears if you actually have death outcomes as an easter egg". Replaces your "surprise" note in `copywritingHelper.js`. The outcome colours stay green, orange, red (your answer on V). | |
| J.1 | The growth and volatility inputs are the whole model's: with jumps on, the diffusion's drift and variance are reduced by the jumps' own. | [x] | Bug fix: the defaults are Wu's whole-model figures and the engine adds jumps on top uncompensated, counting crash risk twice (J in full). Wu's own eq. (1) compensates the drift this way. | |
| D.1 | The reserve input, % of the monthly budget, default 0%. | [x] | Your instruction. | |
| D.2 | The reserve is paid in at the margin call only, before anything is sold. | [x] | Your answer. | |
| D.3 | The reserve repays debt; unused, it isn't carried over. | [x] | Your answer. | |
| H.1 | Merton's jump intensity, mean and volatility reach the engine as config values. | [x] | Bug fix ([review](architecture-review.md), finding 5). | |
| H.2 | The engine draws jumps as Merton's model defines them. | [x] | The correct model (DEVELOPMENT.md, Finance and modelling questions). | |
| H.3 | Tests for H, and the page's jump copy. | [x] | Follows from H.1 and H.2. | |
| H.4 | Merton's default mean jump: `JUMP_MU` −0.258, not −0.225. | [x] | Superseded by J4-A: J.2 sets Wu's μ −0.0560 (and λ, σ). H.4 is not done. | |
| H.5 | Custom mode shows each model's inputs only when that model is selected. | [x] | Your comment on the review's finding 5. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |

## The items in full

### R. Each level's ruin and survival beside plain DCA's (R.1 to R.4), landed, uncommitted

Your instruction: 7% ruin means little alone; if plain DCA ruins 5% of
the time, the page says 7%, 2 points above plain DCA's 5%, and the reader
judges. Before R, plain DCA's ruin and survival appeared nowhere: at 0%
the summary showed only "Results Ready", and the cards only the level's
shares.

**What landed, and where it differs from the items below** (each with
its reason):

- R.1: the worker also instantiates `sim.wasm` afresh for each request
  (the compiled module is cached): Math.random seeds once per instance,
  so a reused instance would ignore a second request's seed. A request
  without a seed raises an error. `tests/helpers/simulationWorkerNode.js`
  needed no change: it runs the real worker script.
- R.2, how plain DCA's shared-path figures are computed: the benchmark
  worker runs stats a second time on its first `simulationCount`
  scenarios (`sharedScenarioCount`), a prefix of each state's block. No
  extra simulation and no `assembly/` change, so no rebuild.
  `aggregated.plainDca` (survival, Ruin %, scenario count) goes on every
  strategy.
- R.2, the card: the Ruin percent, then the line "plain DCA 5.0% · +2.0
  points" (`.outcome-comparison`, muted text, in `styles.css`), from
  `getPlainDcaComparison`. Each share is rounded to 0.1 before the
  difference, so the three numbers on the card agree.
- R.2, at 0%: the summary adds "Plain DCA: 6.0% Ruin, 94.0% survival."
  (`getPlainDcaSummary`), and the slider's survival at 0% is the
  shared-path figure, so 0% and every level's "plain DCA" show one
  number. The 0% histogram still plots the benchmark's own 20,000.
- R.2, the slider line: "… survival rate (plain DCA 94%) and …",
  hidden at 0% (`index.html`, `#dcaSurvivalComparison`).

Which plain-DCA number to compare with is a statistics question, so it's
mine to settle (DEVELOPMENT.md, Finance and modelling questions). Before
R, each level ran on its own random paths: every worker answered the
WASM's `seed` import with `Math.random`.

**Verified this round** (`temp/as-math.ts`, AssemblyScript's
`std/assembly/math.ts`, lines 391, 1418-1431): `Math.random` calls
`seed()` once per instance (`random_seeded`) and is a deterministic
xorshift128+ from it. The engine's draws depend only on the market
(`assembly/math.ts:25-26`, `:46-47`), never on the account, so one seed
gives every level the same paths, and the benchmark's first 10,000
scenarios are theirs.

**Diagram R1, which plain-DCA ruin:**

```mermaid
flowchart LR
    B["benchmark's ruin, 20,000 other paths"] --> BX["difference noise about ±0.3 points (1 SE):<br/>at low LTVs it can show leverage lowering ruin"]
    T["each level's same-path twin"] --> TX["difference exact, but plain DCA's<br/>number shifts about ±0.2 points from level to level"]
    C["one seed per run, every level on the same paths (recommended)"] --> CX["plain DCA's ruin is one number;<br/>every difference is leverage's alone"]
```

Standard errors at 5% ruin: √(0.05·0.95/10,000) ≈ 0.22 points;
against the 20,000-scenario benchmark, √(0.05·0.95/20,000 +
0.07·0.93/10,000) ≈ 0.30 points (arithmetic, on illustrative shares).

- R.1 `scripts/simulationOrchestrator.js`, `scripts/simulationWorker.js`,
  `tests/helpers/simulationWorkerNode.js`: one seed per Calculate, passed
  to every worker, which returns it from the `seed` import.
- R.2 `scripts/calculatorHandler.js`, `scripts/copywritingHelper.js`:
  the Ruin card shows "7.0% · plain DCA 5.0% · +2.0 points"; the slider
  line shows plain DCA's survival beside the level's; at 0% the summary
  shows plain DCA's own ruin and survival. A difference of two shares is
  in percentage points, never percent. Plain DCA's ruin is its 10,000
  shared paths' (the benchmark's first `scenarioCount`), so the
  difference is leverage's alone.
- R.3 No verdict, colour or label on the difference.
- R.4 Tests: `tests/integration/orchestrator-worker-wasm.test.js` (two
  workers with one seed give the same final wealth; at zero volatility
  and no jumps, every level's ruin equals plain DCA's);
  `tests/unit/` (the difference's text from hand-computed shares).
  Written: the integration file has a same-seed run repeated and a new
  seed differing (Merton on, 21 strategies), a 40-scenario benchmark
  whose `plainDca` equals a 20-scenario benchmark's own figures, and
  `plainDca` at zero volatility (100% survival, 0% Ruin, on every
  strategy); `tests/unit/copywritingHelpers.test.js` has four
  hand-computed differences and the card, slider and 0% summary
  showing plain DCA's figures. Unrun: CI runs them on the push.
- Docs: DataFlow.md, written in L.

### V. No verdict or success-criteria code (V.1 to V.6)

Your instruction (Signed off, V). What is left today, checked in the
working tree on top of `6c4a2d1` with R's edits (line numbers shift
when R lands):

- `scripts/copywritingHelper.js:390-408` `generateVerdict`: a "verdict"
  object (status, colour, icon, title, message, `spread` = Profit % −
  Sucker %, `fixSuggestion`); only its title "Simulation results" is
  rendered. `:410-415` `getSuccessCriteriaHeaders` ("Target Goal",
  "Status") and `:444-449` `getSuccessCriteriaNoteText` ("A 51/49 split
  is a coin flip; a 60/40 split is a strategy"): called nowhere.
  `:417-428` `getSuccessCriteriaLabel`: the outcome names, under a
  success-criteria name. (`getSuccessCriteriaThreshold`, "≤ 2%",
  "≥ 20% Spread", is already gone in the working tree.)
- `scripts/calculatorHandler.js:326-356` `findTargetStrategyIndex`:
  picks the "safe" level for a survival target; called nowhere.
  `:395`, `:407-411`: the verdict box ("Traffic Light").
  `:372`, `:388`: the `#strategyCriteria` box, always empty.
- `index.html:309`: `#strategyCriteria`.
- `styles.css:226-235` `.result-verdict`; `:252-259` `.result-criteria`,
  `.result-fixes`, `.result-sucker`, `.result-profit`, `.result-status*`;
  `:322-342` `.result-criteria` and `.result-fixes`: no markup uses
  them but the verdict box.
- `tests/unit/copywritingHelpers.test.js:53-63` (the verdict's two
  tests), `:192-195` (asserts `#strategyCriteria` stays empty).

What stays: the Ruin, Sucker and Profit categories and their
definitions (your copy; each is a fact about the scenario against
deposits and plain DCA), and the median-wealth line against plain DCA.

- V.1 `scripts/copywritingHelper.js`: delete `generateVerdict`,
  `getSuccessCriteriaHeaders`, `getSuccessCriteriaNoteText`; rename
  `getSuccessCriteriaLabel` to `getOutcomeLabel`.
- V.2 `scripts/calculatorHandler.js`: delete `findTargetStrategyIndex`,
  the verdict box and its `generateVerdict` call, and the
  `#strategyCriteria` lines; call `getOutcomeLabel`.
- V.3 `index.html`: delete `#strategyCriteria`.
- V.4 `styles.css`: delete the rules listed above.
- V.5 `tests/unit/copywritingHelpers.test.js`: delete the verdict tests
  and the `#strategyCriteria` assertion; `getOutcomeLabel` in the
  Outputs test; a test that the leveraged summary holds no
  `.result-verdict`.
- V.6 Docs: `docs/long_term_plan.md` project 2 drops what V deletes
  (`findTargetStrategyIndex`, `#strategyCriteria`, the
  `getSuccessCriteria*` helpers); `docs/architecture-review.md` and
  DataFlow.md hold no verdict (checked).

The outcome colours (green, orange, red) stay: your answer.

### K. The 💀 outcome in the results (K.1, K.2, K.4)

- K.1 `assembly/stats.ts`: a fourth category, final net worth ≤ 0, taken
  out of Ruin; counts still sum to the scenario count; the output carries
  its share and each histogram value's category. Rebuild `build/` (your
  step). Tests: `tests/integration/orchestrator-worker-wasm.test.js`
  (a run with a forced wipe-out classifies 💀; at 0% LTV the share is 0).
- K.2 `scripts/calculatorHandler.js`, `styles.css`: a 💀 card and a black
  histogram trace, from `getOutcomeLabel('skull')` (V.1's name) and
  `getOutcomeDescription('skull')`. The card renders only when the
  level's 💀 share is above 0 (K.4); the grid then takes four columns,
  three otherwise. Tests: `tests/unit/copywritingHelpers.test.js` (no
  💀 card at a 0 share, one at a share above 0; the trace). Docs:
  DataFlow.md's Outcome Categories says the card shows only then.
  (K.3, the 💀 share in `generateVerdict`, is gone: V deletes it.)
- K.4 💀 is a surprise (your answer: "i dont show skull itll jsut appear
  after calculate this is deliberate bait and switch"): done in R, since
  the note blocked R's commit. Outputs (`index.html`) dropped its 💀 line
  and its category count ("one of four" became "mutually exclusive
  categories"); the Outputs loop and its test cover Ruin, Sucker and
  Profit, and a test checks Outputs has no 💀 line; the label and
  definition are restored for K.2's card; the decision is in
  DEVELOPMENT.md, Copy, and DataFlow.md's Outcome Categories. Left to
  K.2: the card, shown only when the level has 💀 outcomes (your
  answer, Signed off K.4, already in DEVELOPMENT.md), and the black
  trace.

### M. No new borrowing below a minimum equity (M.1 to M.3)

The rule, from your answers (Signed off, M): while nominal net worth
(securities − debt) is below x, nothing new is borrowed, the initial
loan included. The deposit repays debt as today (step 4), and the
month's purchase is what cash is left, unborrowed: plain DCA once the
debt is gone. Being below x forces no sale. x is compared in nominal
dollars, not indexed. Today `recurringBuy` borrows at any net worth
(`assembly/math.ts:228-236`).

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

### J. The market model's defaults and the jump overlay (J.1 to J.4)

What holds today, at `6c4a2d1`: the engine uses the growth and
volatility inputs as the GBM's own drift and volatility
(`assembly/math.ts:38`) and applies the jump factor on top
(`math.ts:44-49`). With the defaults 12.64% and 13.75% (`config.js:45-46`)
the whole model's expected return is about 10.3% and its volatility
about 16.6%, annual, nominal (modelled: the other session's arithmetic,
`temp/survival-rate-report.md`, section 2). Plain DCA's 94% survival
comes from these numbers (a modelled figure, the page's own run).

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

**Diagram J2, which jumps (J.4):**

```mermaid
flowchart LR
    A["J4-A (recommended): Wu's fitted jumps<br/>λ 0.2029/yr (1.7%/month), log jump N(−5.6%, 8.86%)"] --> AX["diffusion 13.67% drift, 12.92% vol = Wu's own fit;<br/>one source for every default;<br/>needs H before the release"]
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
  Wu. With J4-A, `MERTON_PARAMS_DEFAULTS` become λ 0.2029, μ −0.0560,
  σ 0.0886 (replacing H.4's −0.258).
- J.3 Copy: `index.html:254`, `:262`, `:395`, `:404`, `:445`, `:446`,
  `:494` (line numbers at `6c4a2d1`) say what the defaults are, cite Wu
  instead of Hanson & Westman, and drop the "jump-free drift" claim;
  wording for your sign-off before the `/go` that writes it. Docs:
  DataFlow.md's GBM and Merton sections.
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
  (`assembly/contracts.ts`; P took index 10, M takes the next). Tests:
  default and range.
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
- H.2 `assembly/math.ts`: `simulateMertonJumpFactor` (today a 1/96
  chance of a uniform −15% to −30% drop) takes λ (per year), μ and σ:
  each month a jump arrives with probability `1 − e^(−λ/12)`, its factor
  `exp(μ + σ·Z)`. Rebuild `build/` (your step).
- H.3 tests: `tests/unit/` (the request carries the three inputs);
  `tests/integration/orchestrator-worker-wasm.test.js` (λ = 0 matches no
  jumps). Docs: DataFlow.md, math's Configuration; the page's jump copy,
  before and after for sign-off.
- H.4 `config.js`: `JUMP_MU` −0.258. Today's mean jump factor is
  0.775; a lognormal jump has mean `exp(μ + σ²/2)`, so μ = ln(0.775) −
  0.075²/2 ≈ −0.258.
- H.5 `scripts/calculatorHandler.js`: in Custom mode, the Merton groups
  (`index.html:181-201`) lose `is-hidden` when the tail model is Merton
  and get it back otherwise; the GARCH and Heston groups stay hidden.
  Tests: `tests/unit/providerSelection.test.js`.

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
