# Plan

Goal: **commit the comparison of leveraged and plain DCA
market by market (AC, written and tested), then stop counting crash risk twice (H,
then J).** The page asks one question: given a margin account, a monthly
budget and a horizon, how do the odds of ruin and of beating DCA change
as more of each purchase is borrowed (`index.html:61-65`)? A **simulated
market** is one made-up history of monthly market moves over the whole
period, 360 of them at 30 years.

State, checked 2026-12-31: `v1.0.0` is released, tagged (`b17f45d`) and
deployed. `dev` is at `4c15f39`, equal to `origin/dev`, one docs commit
ahead of `main`. Uncommitted: all of AC's code, tests and docs, the
rebuilt `build/`, and a row of the gap audit. The build compiled and the
suite passed on it: 162 tests in 16 files, 2026-12-31 11:31.

**The wait at 200,000 markets, measured:** 28 to 61 s at 30 years and 46
to 100 s at 50, depending on CI's machine
([architecture review, 8](architecture-review.md#8-time)).

## Commits

- **AC. Leveraged minus plain DCA, market by market** (AC.2, AC.3), #29:
  written, built and tested, uncommitted. The chart of each market's
  difference (AC.2), the average difference on each outcome card and the
  expected one under them (AC.3). Left: your commit and push.
- **H. Merton inputs reach the engine** (H.1 to H.3, H.5), #18: next,
  waiting for `/go H`, after AC's commit, since both change
  `scripts/calculatorHandler.js` and `scripts/copywritingHelper.js`;
  signed off, H.3's copy included. Before J, whose defaults are Merton
  inputs.
- **J. The market model's defaults and the jump overlay** (J.1 to
  J.4), #13: after H; signed off (J4-A, Wu's fitted jumps). J.3's
  wording for your sign-off comes first. Every number on the page
  moves with it.
- **The pull request** `dev` → `main`, the release after `v1.0.0`: what it
  holds is yours to say; AC, H and J make one unit, since J changes every
  number AC shows.
- **D. Discretionary reserve** (D.1 to D.4), #12: signed off; after J.
  #11 took its promise off the page; D puts it back.
- **I. DataFlow.md follows the review** (I.1, I.2): signed off; after D.

## Awaiting sign-off

Nothing. J.3's wording comes here before `/go J`.

## Your steps

### Now

- AC: its commit, `build/` included, and push. The message is
  `temp/commit-message.txt`.
- AC on the page (`npm run dev`), at the defaults: at 0% there is no
  difference chart and no average; at a leveraged level the chart is as
  wide as the histogram, $0 has a dashed line, no orange (Sucker) is right
  of it and no green (Profit) left of it, and dragging it right shows the
  worst runs. Each card with a share above 0 gives an average, Sucker's
  never above $0 and Profit's always above; each share times its average,
  added up, is about the expected impact under the cards.
- `/go H`, once AC is committed, then `npm run asbuild` (H changes
  `assembly/math.ts`; the tests load the committed `build/`).
- `/gh`, to bring two issues' text up to date from `temp/gh/`: #29 (AC)
  still asks for the median that AC.3 replaced, and #12 (D) says it lands
  after `v1.0.0`, not after #13 (J).
- In `.claude/agent-profile.json`, which only you may write, replace
  `commands` and `interpreters`, which the hooks no longer read, with
  `"checks": ["npm test"]`. A `/test` then runs the suite; today it has
  nothing to run.

Checks of what was released, on the live page; tell me which fail:

- Today's dollars (#33): in Standard mode, Inflation reads 3.5 and
  the results say "real"; in Custom mode, Inflation at 0 gives nominal
  wording, and Standard mode brings 3.5 back. The outcome cards are under the slider, and the slider
  doesn't jump as it moves.
- The borrowing rate (#30): under Standard Mode Assumptions, the line
  reads "Prime rate 6% plus lender spread 1% equals 7% annual cost".
- The chart width: reload, Calculate, and both charts are as wide as the
  boxes above them, before touching the slider or the window.
- The histogram (#19, #28), at the defaults, at 0% and at a leveraged
  level: the red bars add up to about the Ruin card's share (all of it
  when every Ruin run is below the 95th percentile); the grey outline
  doesn't move or change height as the slider moves; dragging the chart
  sideways shows what lies beyond it; the probability axis shows one
  decimal.
- 💀 (#16), in Custom mode with Margin Call Threshold at 95%, purchasing
  LTV at 90% and the Simulation Period at 1 year (AE in full says why
  all three are needed): a level with 💀 runs shows a fourth, black card
  and a black bar; a level without shows three cards.
- The run count (#21, #26): the Simulation Period goes up to 50 years
  (51 is refused with a message), and methodology Step 3 reads "runs the
  same 200,000 randomized market scenarios".
- The minimum equity (#17): the Minimum Equity to Borrow input shows
  5000 after Margin Call Threshold, editable in both modes; in Custom
  mode an Initial Deposit below it gives every level the same results
  as 0% until net worth reaches it.

### When convenient

- Download the `performance-report` artifact of #27's last run
  (52992167306, passed) and copy its JSON files into `tests/perf/baseline/`. They
  land with the next commit. A difference of up to about 2 times against
  them can be the machine's alone ([gap audit](gap-audit.md), 3).
- `/tests/helpers/loadApp.js` and `/CLAUDE.md` on the
  live site answer 404 (#31: `_config.yml` leaves them out).

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| AC.2 | A chart of each market's difference, leveraged minus plain DCA, with $0 marked. | [x] | Your answer: build both. The histogram can't show which leveraged run goes with which plain DCA run; this chart shows only that. | |
| AC.2.1 | The chart's title: "Leveraged Minus Plain DCA, in the Same Simulated Market". | [x] | Your `/go`. | |
| AC.2.2 | The Outputs line: "**Difference from plain DCA:** Final wealth of each leveraged scenario minus plain DCA's in the same simulated market, up to the 95th percentile, with $0 marked. Above $0, leverage added wealth; below it, leverage cost wealth." | [x] | Your `/go`, and your answer for the percentile: the chart leaves out the runs above it, as the histogram does. | |
| AC.3 | The results split the difference from plain DCA by outcome, each with its share and its average, in place of the median sentence. | [x] | Your idea: "x% ended in ruin and avg -x1, y% ended in sucker …". One median says nothing of how the results are spread, and its sentence needed explaining. | |
| AC.3.1 | The average goes on each outcome card, under the share the card already shows: "On average −$41,000 against plain DCA in the same simulated market". The median sentence is deleted. | [x] | Your answer: on each card. The cards already are the split, 💀 included when a level has it, and the line has one wording for a gain and a loss. | |
| AC.3.2 | An expected-outcome sentence under the cards, where the median sentence was: "**The expected wealth impact of leverage is +$61,100**: the average difference from plain DCA across all simulated markets." | [x] | Your answer: this wording. It is the mean of every run's difference, which is also each card's share times its average, added up. | |
| J.4 | Wu's fitted jumps as the Standard mode's Merton defaults (J4-A): λ 0.2029, μ −0.0560, σ 0.0886. | [x] | Your answer. H moves before J. | |
| J.1 | The growth and volatility inputs are the whole model's: with jumps on, the diffusion's drift and variance are reduced by the jumps' own. | [x] | Bug fix: the defaults are Wu's whole-model figures and the engine adds jumps on top uncompensated, counting crash risk twice (J in full). Wu's own eq. (1) compensates the drift this way. | |
| D.1 | The reserve input, % of the monthly budget, default 0%. | [x] | Your instruction. | |
| D.2 | The reserve is paid in at the margin call only, before anything is sold. | [x] | Your answer. | |
| D.3 | The reserve repays debt; unused, it isn't carried over. | [x] | Your answer. | |
| H.1 | Merton's jump intensity, mean and volatility reach the engine as config values. | [x] | Bug fix ([review](architecture-review.md), finding 5). | |
| H.2 | The engine draws jumps as Merton's model defines them. | [x] | The correct model (DEVELOPMENT.md, Finance and modelling questions). | |
| H.3 | Tests for H, and the page's jump copy. | [x] | Follows from H.1 and H.2. | |
| H.3.1 | `index.html:403`, the monthly jump trial, as drafted in H in full. | [x] | Your answer: approved. | |
| H.3.2 | `index.html:404`, the jump size, as drafted; your aside "(standard models would typically use a normal or log-normal distribution … too lazy …)" is cut. | [x] | Your answer: approved, the cut included. H makes the aside's premise false. | |
| H.3.3 | `index.html:452`, Black Swan Frequency, as drafted. | [x] | Your answer: approved. | |
| H.5 | Custom mode shows each model's inputs only when that model is selected. | [x] | Your comment on the review's finding 5. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |

## The items in full

### AE. Why the defaults show no 💀 (evidence for the 💀 page check)

Scope: Standard mode at its defaults (`config.js`: margin call at 60%
LTV, highest purchasing LTV 40%, borrowing at 7% nominal, growth 12.64%,
volatility 13.75%, the 1/96 jump of −15% to −30%), checked at `ffd0172`.
Inflation plays no part in points 1 to 3.

From the code:

1. 💀 is final net worth at or below zero (`assembly/stats.ts`, `outcomeOf`).
2. A margin call, checked once a month (`math.ts:112`), sells only
   enough to bring the LTV back to 60% (`math.ts:136-139`), which
   leaves net worth at 40% of securities.
3. So net worth reaches zero only if securities fall 40% or more within
   one month that starts at the threshold. The largest jump is −30%
   (`math.ts:46-50`), so the same month's GBM move would also have to
   be −14.3% or worse, about 4.1 standard deviations below its mean.
   Upper bound: about 2 in 10 million market-months (modelled; my
   arithmetic).
4. After a wipe-out, each deposit repays debt first
   (`math.ts:108-109`). Net worth climbs back above zero, so the run
   ends as Ruin unless the wipe-out came in its last months.

So no 💀 is what the model gives at these settings. 💀 needs a
threshold close to 100%, so that one month's drop of 1 − threshold is
enough, a purchasing LTV close to it, and a short period. The rule stays
as it is, final month only ([DEVELOPMENT.md, Copy](DEVELOPMENT.md#copy)),
so nothing here is to be built.

### AC. Leveraged minus plain DCA, market by market (AC.2, AC.3)

In `v1.0.0`, only Sucker and Profit compare each run with plain DCA in its
own market (`assembly/stats.ts`, `outcomeOf`); the impact line subtracts
plain DCA's median from the level's, and the two medians can come from
different markets. The working tree replaces that with each market's
difference: its chart, its average per outcome and its average over all
markets.

**Diagram AC1, what the results could show:**

```mermaid
flowchart LR
    R["every market, two final figures each:<br/>leveraged and plain DCA"] --> H["histogram: the two figures<br/>counted separately, the pairs lost"]
    R --> D["AC (taken): leveraged − plain DCA<br/>in each market, then counted"]
    D --> C["AC.2: its chart, $0 marked"]
    D --> S["AC.3.1: its average per outcome,<br/>on each card, under the share"]
    D --> E["AC.3.2: its average over all markets,<br/>in the sentence under the cards"]
```

- AC.3, written. The page with made-up figures: Ruin 8.0%, "On average
  −$41,000 against plain DCA in the same simulated market"; Sucker 21.0%,
  −$18,000; Profit 71.0%, +$96,000; and under them, 8% × −41,000 +
  21% × −18,000 + 71% × 96,000 = +$61,100.

  - `assembly/stats.ts`: per level and outcome, the mean difference over
    all its runs, those above the 95th percentile included. Shares times
    averages add up to the level's mean difference. A mean is pulled up by
    the few largest Profit runs.
  - `scripts/simulationOrchestrator.js` reads them (`differences.mean`,
    `differences.outcomeMeans`); `scripts/calculatorHandler.js` puts each
    on its card, and no line on a card whose outcome has no run;
    `scripts/copywritingHelper.js` has the wording. A share that rounds to
    0.0% but has a run keeps its average. `styles.css` gives the line the
    look of plain DCA's comparison above it.
  - One helper, `getSign`, now writes the sign of the averages and of the
    percentage points, "−" for a loss; what rounds to $0 has no sign.
  - AC.3.2: the level's mean difference
    over all runs is counted directly, with no distribution fitted. The
    lognormal mean, e^(m + s²/2), is exact for one lump sum under GBM.
    It doesn't fit here: a difference can be negative, which a lognormal
    never is, and margin calls and skipped buys depend on the path. The
    mean's own sampling error is the runs' standard deviation / √200,000,
    0.22% of it (my arithmetic). Test, same ten markets: (−45 − 20 − 10 +
    1,390) / 10 = 131.5.
  - Ruin's average can be a gain: a run can beat plain DCA in its market
    and still end below its deposits. Sucker's is never above $0, and
    Profit's always is.
  - Tests, on `stats.test.js`'s ten markets: 💀 −45; Ruin (−10 − 10) / 2 =
    −10; Sucker (0 − 10 + 0) / 3 = −3.33; Profit (50 + 140 + 100 + 1,100) /
    4 = 347.5. The card line, and its absence for an outcome with no run,
    in `copywritingHelpers.test.js`. Docs: DataFlow.md, stats.wasm.
- AC.2, written. `assembly/stats.ts`: the differences binned, with an edge at $0, as
  each outcome's share of all runs. `scripts/calculatorHandler.js`,
  `index.html`: the chart under the histogram, absent at 0%.
  - Each level has its own bins, view and probability scale, unlike the
    histogram: at the first level the leverage above 1x is about 1/25 of
    the 40% level's (0.026 of 0.667, my arithmetic), so on one scale its
    differences would fill a few bins and hide the other levels' bars.
  - It opens on the 5th to the 95th percentile, $0 always in view; dragging
    it reaches the lowest run. Runs above the 95th percentile's bin are
    left out, as in the histogram; the Outputs line says so (AC.2.2).
  - The two charts share one helper for their outcome bars
    (`getOutcomeBars`), which replaces the histogram's own copy. Plain
    DCA's median left `plainDca`: nothing reads it now.

  Tests: `tests/unit/assembly/stats.test.js` (no Profit at or below $0, no
  Sucker above it); `tests/unit/copywritingHelpers.test.js` (drawn at a
  leveraged level, absent at 0%). Docs: `docs/DataFlow.md`, stats.wasm.

### H. Merton inputs reach the engine (H.1 to H.3, H.5)

- H.1 `assembly/contracts.ts`: `CONFIG_JUMP_LAMBDA`, `CONFIG_JUMP_MU`,
  `CONFIG_JUMP_SIGMA` (11 to 13, the next free indices: 10 is
  `CONFIG_MIN_EQUITY_TO_BORROW`);
  `scripts/simulationWorker.js` (`runBatch`) writes them;
  `scripts/calculatorHandler.js` reads the three inputs (Standard mode:
  `MERTON_PARAMS_DEFAULTS`, `config.js`);
  `scripts/simulationOrchestrator.js` (`buildRequest`) passes them through.
- H.2 `assembly/math.ts`: `simulateMertonJumpFactor` (today a 1/96
  chance of a uniform −15% to −30% drop) takes λ (per year), μ and σ:
  each month a jump arrives with probability `1 − e^(−λ/12)`, its factor
  `exp(μ + σ·Z)`. Rebuild `build/` (your step).
- H.3 tests: `tests/unit/` (the request carries the three inputs);
  `tests/unit/assembly/math.test.js` (its test of the 1/96 jump is
  rewritten for H.2's model);
  `tests/integration/orchestrator-worker-wasm.test.js` (λ = 0 matches no
  jumps). Docs: DataFlow.md, math's Configuration. Code comments made
  false by H.1 go: `index.html:180-181` ("Aspirational … still
  hardcoded"), `config.js:55-56` and `:71`. The page's jump copy, signed off.
  Every figure is a `<span>` filled from `MERTON_PARAMS_DEFAULTS` by a
  `CopywritingHelpers` function, so J.2's new defaults reach the page
  without a copy edit; the figures shown are today's defaults (λ 0.125,
  μ −0.225, σ 0.075): 1/λ = 8 years; e^μ − 1 = −20.1%, "about 20%" (my
  arithmetic).
  - H.3.1 `index.html:403`. Before: "Each month, a Poisson trial fires
    with probability 1/96 (roughly once every 8 years)." After: "Each
    month, a jump arrives with probability 1 − e^(−λ/12), where λ is the
    expected number of jumps per year (0.125 in Standard Mode, about one
    every 8 years)."
  - H.3.2 `index.html:404`. Before: "If it fires, a jump magnitude is
    drawn uniformly from −15% to −30%. (standard models would typically
    use a normal or log-normal distribution for jumps but I'm too lazy
    to look into this right now)" After: "When one arrives, securities
    are multiplied by e^(μ + σZ), with Z a standard normal draw: the
    jump's log-return is normal with mean μ and standard deviation σ, as
    in Merton's model (−0.225 and 0.075 in Standard Mode, a typical drop
    of about 20%)."
  - H.3.3 `index.html:452`. Before: "**Black Swan Frequency:** 1/96 per
    month — Approximates the expectation of a 15-30% drop every 8
    years." After: "**Black Swan Frequency:** 0.125 per year —
    Approximates the expectation of a drop of about 20% every 8 years."

  Read-through, as a visitor reading the Tail Models list in order:
  :403 says when a jump comes, :404 what it does, :405 (unchanged) the
  month without one. Terms: λ is defined in :403, μ, σ and Z in :404,
  each where first used (brandbook §5.3.5). Category: securities are
  multiplied, not "the portfolio" (debt isn't). Claims: the log-normal
  jump is Merton's (1976) construction, settled (§6.2, level 4);
  "about one every 8 years" is 1/λ, an expected rate. Rule 2: no "you",
  no instruction (§5.3.4). Once: :452 restates the defaults in the
  Standard Mode list, which is that list's job; the mechanism stays in
  :403-:404. The line :409 ("once per decade") and the drift lines :413,
  :448-:449 are J.3's. WBS (brandbook §1.3): the step is a mechanism
  stated exactly (§1.3.1); product page, micro-manual (§1.3.2); no
  deniable side is added to a formula line (§5.3.3's ceiling).
- H.5 `scripts/calculatorHandler.js`: in Custom mode, the Merton groups
  (`index.html:182-202`) lose `is-hidden` when the tail model is Merton
  and get it back otherwise; the GARCH and Heston groups stay hidden.
  Tests: `tests/unit/providerSelection.test.js`.

H's Merton default mean jump is set by J.2 (Wu's fit), not here.

### J. The market model's defaults and the jump overlay (J.1 to J.4)

What holds today: the engine uses the growth and volatility inputs as
the GBM's own drift and volatility (`assembly/math.ts`) and applies
the jump factor on top (`sim_gbm_merton_const_const`). With the defaults 12.64% and
13.75% (`config.js`) the whole model's expected return is about
10.3% and its volatility about 16.6%, annual, nominal (modelled:
arithmetic on the code's parameters, not simulated).
Plain DCA's 94% survival, at 3.5% inflation, comes from these
numbers (a modelled figure, the page's own run).

**Where 12.64% and 13.75% come from, read 2026-12-11**
(Liuren Wu, "Jumps and Dynamic Asset Allocation",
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
counts crash risk twice, as your survival report found (a file no
longer in `temp/`, nor are the two papers' PDFs; what J needs of them is
written here). `index.html:497`
paraphrases Wu §V.A but cites Hanson & Westman (2002), which holds
neither number (the survival report, section 0, read that PDF).
`index.html:254`, `:262`, `:413`, `:448`, `:449` and `:497`'s last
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
    A["J4-A (taken): Wu's fitted jumps<br/>λ 0.2029/yr (1.7%/month), log jump N(−5.6%, 8.86%)"] --> AX["diffusion 13.67% drift, 12.92% vol = Wu's own fit;<br/>one source for every default"]
    B["J4-B: the page's crash<br/>1/96 a month, uniform −15% to −30%"] --> BX["diffusion 15.45% drift, 10.19% vol;<br/>bigger, rarer crashes than any fit"]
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
- J.3 Copy: `index.html:254`, `:262`, `:409`, `:413`, `:448`, `:449`,
  `:497` say what the
  defaults are, cite Wu instead of Hanson & Westman, and drop the
  "jump-free drift" claim; wording for your sign-off before the `/go`
  that writes it. Docs: DataFlow.md's GBM and Merton sections.
- J.4 Your answer: J4-A, Wu's fitted jumps (J.2's Merton defaults). H
  lands before J.

### D. Discretionary reserve (D.1 to D.4)

At a margin call the investor pays in up to a % of the budget (10% of 500 is up to 50), which repays debt before anything
is sold. Repaying beats buying: at V = 100, D = 65, x = 5, repaying
gives 60% LTV, buying 61.9%.

- D.1 `config.js`, `index.html`, `scripts/calculatorHandler.js`: the
  "Discretionary Reserve (% of Monthly Budget)" input, default 0, with
  its tooltip; the worker marshals it into a new `CONFIG_*` index
  (`assembly/contracts.ts`; the next free index after H's 11 to 13).
  Tests: default and range.
- D.2 `assembly/math.ts`: before `marginCallSale` is sold, the reserve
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
        K3["plain DCA in the same market: implemented"]
        K4["Merton parameters: H"]
        K5["schedules, providers by integer: implemented"]
    end
    subgraph Wish["Wishes with no commit (I.2: mark or move)"]
        W2["Heston, MS-GARCH regime state and config"]
        W3["stochastic prime, variable inflation"]
        W4["4-part names sim_osc_tail_deposit_ltv: one function per combination of four"]
        W5["lifecycle LTV schedule: long-term project 4"]
    end
```

- I.1 `docs/DataFlow.md`: the review's verdicts of sections 2 to 4 and 6.
  It already has those of sections 1 and 7.
- I.2 `docs/DataFlow.md`: each section and table row says Implemented,
  Planned (with its commit) or Long-term; `docs/long_term_plan.md` gets
  one project for the market models (GARCH first, since volatility
  clustering is what drives clustered margin calls, then stochastic
  prime), and the rest (Heston, MS-GARCH, the deposit-model dimension)
  is cut. The page's mentions of Heston and Markov regime-switching
  (`index.html:417`, `:504-506`) follow in the same commit.
  Recommended: the simulator's question is about account mechanics, and
  every new oscillator multiplies the composites.
