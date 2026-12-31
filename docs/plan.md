# Plan

Goal: **stop counting crash risk twice: the page's crash inputs reach
the engine (H, written and tested), then the defaults change
(J).** The page asks one question: given a margin account, a monthly
budget and a horizon, how do the odds of ruin and of beating DCA change
as more of each purchase is borrowed (`index.html:61-65`)? A **simulated
market** is one made-up history of monthly market moves over the whole
period, 360 of them at 30 years.

State, checked 2026-12-31: `v1.0.0` is released, tagged (`b17f45d`) and
deployed. `dev` is at `a636203` (the market-by-market comparison, #29),
pushed, its CI tests passed. Uncommitted: all of H's code, copy, tests
and docs, and the rebuilt `build/`. The build compiled and the suite
passed on it: 187 tests in 16 files, 2026-12-31 11:48.

**The wait at 200,000 markets, measured:** 28 to 61 s at 30 years and 46
to 100 s at 50, depending on CI's machine
([architecture review, 8](architecture-review.md#8-time)).

## Commits

- **H. Merton inputs reach the engine** (H.1 to H.3, H.5), #18: written,
  built and tested, uncommitted. Left: your commit and push.
- **J. The market model's defaults and the jump overlay** (J.1 to
  J.4), #13: next, waiting for `/go J`, after H's commit (both change
  `assembly/math.ts`, `config.js` and `index.html`). All signed off,
  J.3's wording included. Every number on the page moves with it.
- **The pull request** `dev` → `main`, the release after `v1.0.0`: what it
  holds is yours to say; the market-by-market comparison (`a636203`), H
  and J make one unit, since J changes every number the comparison shows.
- **D. Discretionary reserve** (D.1 to D.4), #12: signed off; after J.
  #11 took its promise off the page; D puts it back.
- **I. DataFlow.md follows the review** (I.1, I.2): signed off; after D.

## Awaiting sign-off

Nothing.

## Your steps

### Now

- H: its commit, `build/` included, and push. The message is
  `temp/commit-message.txt`.
- H on the page (`npm run dev`): the three Merton inputs show only in
  Custom mode with Merton Jump Diffusion selected; changed there, they
  are back at 0.125, −0.225 and 0.075 after a visit to Standard mode.
- The market-by-market comparison (`a636203`) on the page, at the
  defaults: at 0% there is no
  difference chart and no average; at a leveraged level the chart is as
  wide as the histogram, $0 has a dashed line, no orange (Sucker) is right
  of it and no green (Profit) left of it, and dragging it right shows the
  worst runs. Each card with a share above 0 gives an average, Sucker's
  never above $0 and Profit's always above; each share times its average,
  added up, is about the expected impact under the cards.
- `/gh`, to bring two issues' text up to date from `temp/gh/`: #29
  still asks for the median that `a636203` replaced, and #12 (D) says it lands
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
| J.4 | Wu's fitted jumps as the Standard mode's Merton defaults (J4-A): λ 0.2029, μ −0.0560, σ 0.0886. | [x] | Your answer. H moves before J. | |
| J.1 | The growth and volatility inputs are the whole model's: with jumps on, the diffusion's drift and variance are reduced by the jumps' own. | [x] | Bug fix: the defaults are Wu's whole-model figures and the engine adds jumps on top uncompensated, counting crash risk twice (J in full). Wu's own eq. (1) compensates the drift this way. | |
| J.3.1 | The two input tooltips (`index.html:253`, `:261`): return and volatility are the whole market's, crashes included. | [x] | Your answer: approved as drafted in J in full. Both now say crashes are handled apart from them, which Wu's eq. (1) contradicts. | |
| J.3.2 | The Tail Models text (`:404`, `:408`, `:412`): the month without a jump, how often a big one comes, and why the drift is adjusted. | [x] | Your answer: approved. `:404`'s "it" points at a trial H took off the page. `:408`'s "once per decade" is false with Wu's jumps. `:412` argues for the double count J.1 removes. | |
| J.3.3 | The Standard Mode list (`:447`, `:448`, `:451`): growth, volatility and jumps, all three from Wu's fit. | [x] | Your answer: approved. "Black Swan" would name a typical drop of about 5%: the line becomes "Jump Frequency". | |
| J.3.4 | The calibration reference (`:496`) cites Wu in place of Hanson & Westman. | [x] | Your answer: approved. Hanson & Westman holds neither number; Wu's Table II and §V.A hold both. | |
| D.1 | The reserve input, % of the monthly budget, default 0%. | [x] | Your instruction. | |
| D.2 | The reserve is paid in at the margin call only, before anything is sold. | [x] | Your answer. | |
| D.3 | The reserve repays debt; unused, it isn't carried over. | [x] | Your answer. | |
| H.1 | Merton's jump intensity, mean and volatility reach the engine as config values. | [x] | Bug fix ([review](architecture-review.md), finding 5). | |
| H.2 | The engine draws jumps as Merton's model defines them. | [x] | The correct model (DEVELOPMENT.md, Finance and modelling questions). | |
| H.3 | Tests for H, and the page's jump copy. | [x] | Follows from H.1 and H.2. | |
| H.3.1 | `index.html:403`, the monthly jump trial, as drafted in H in full. | [x] | Your answer: approved. | |
| H.3.2 | `index.html:404`, the jump size, as drafted; your aside "(standard models would typically use a normal or log-normal distribution … too lazy …)" is cut. | [x] | Your answer: approved, the cut included. H makes the aside's premise false. | |
| H.3.3 | `index.html:452`, Black Swan Frequency, as drafted. | [x] | Your answer: approved. | |
| H.5 | Only Custom mode shows and unlocks a model's inputs, and only when that model is selected. Standard mode hides them and always runs at the defaults, also after a visit to Custom mode. | [x] | Your comment on the review's finding 5, and your instruction: the advanced inputs unlock in Custom mode only. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |

## The items in full

### AE. Why the defaults show almost no 💀 (evidence for the 💀 page check)

Scope: Standard mode at its defaults (`config.js`: margin call at 60%
LTV, highest purchasing LTV 40%, borrowing at 7% nominal, growth 12.64%,
volatility 13.75%, H's jumps at λ 0.125, μ −0.225, σ 0.075). Inflation
plays no part in points 1 to 3.

From the code:

1. 💀 is final net worth at or below zero (`assembly/stats.ts`, `outcomeOf`).
2. A margin call, checked once a month (`assembly/math.ts`,
   `runAccountStep`), sells only enough to bring the LTV back to 60%,
   which leaves net worth at 40% of securities.
3. So net worth reaches zero only if securities fall 40% or more within
   one month that starts at the threshold. In a month with a jump, that
   is a log move of −0.511 against a mean of −0.215 and a standard
   deviation of 0.085: 3.5 of them. Upper bound: about 3 in a million
   market-months (modelled; my arithmetic). Before H, whose jumps have
   no −30% limit, it was about 2 in 10 million.
4. After a wipe-out, each deposit repays debt first. Net worth climbs
   back above zero, so the run ends as Ruin unless the wipe-out came in
   its last months.

So no 💀, or a handful of runs that round to 0.0%, is what the model
gives at these settings. To see it clearly, 💀 needs a
threshold close to 100%, so that one month's drop of 1 − threshold is
enough, a purchasing LTV close to it, and a short period. The rule stays
as it is, final month only ([DEVELOPMENT.md, Copy](DEVELOPMENT.md#copy)),
so nothing here is to be built.

### H. Merton inputs reach the engine (H.1 to H.3, H.5)

Written as below, uncommitted; "today" and "before" mean `a636203`.
Two things differ from what was signed off, neither visible in Standard
mode: selecting None in Custom mode also puts the hidden Merton inputs
back to their defaults, so an invisible blank can't block a run; and the
three inputs are validated (λ and σ not negative, μ any number).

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
  In Standard mode every group is hidden, and `setMode` puts the three
  Merton inputs back to `MERTON_PARAMS_DEFAULTS`, as it does for growth
  and volatility: today it only locks them, so a value typed in Custom
  mode would stay. Tests: `tests/unit/providerSelection.test.js` (shown
  and editable in Custom with Merton; hidden in Standard; a value changed
  in Custom, then back to Standard, is the default again in the request).
- What H changes in Standard mode's results: the defaults
  (λ 0.125, μ −0.225, σ 0.075) approximate today's hard-coded drop, they
  don't equal it. The average drop goes from 22.5% to about 19.9%
  (1 − e^(−0.225 + 0.075²/2)), at nearly the same monthly chance, 1.04%,
  so results come out slightly better (my arithmetic, not simulated).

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
written here). `index.html:496`
paraphrases Wu §V.A but cites Hanson & Westman (2002), which holds
neither number (the survival report, section 0, read that PDF).
`index.html:253`, `:261`, `:412`, `:447`, `:448` and `:496`'s last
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
- J.3 Copy, line numbers as H leaves them; wording signed off. The figures come from `config.js`
  through `<span>`s. Docs: DataFlow.md's GBM and Merton sections.

  What Wu's jumps mean for the copy (modelled; my arithmetic from λ
  0.2029, μ −0.0560, σ 0.0886): a jump about every 5 years, a typical
  drop of about 5%, about 1 in 4 jumps a rise. One of 15% or more:
  ln 0.85 = −0.1625 is 1.20 standard deviations below the mean, 11.5% of
  jumps, 0.0233 a year, one about every 43 years. At H's defaults it is
  79.8% of jumps, one about every 10 years.

  - J.3.1 `:253`. Before: "Diffusion drift for the underlying portfolio:
    the expected return carried by routine (non-crash) monthly movements
    only. … The S&P 500 has averaged ~12.64% historically in total return
    terms." After: "The market's expected return per year, crashes
    included. With the Merton tail model on, the simulator raises the
    routine months' drift by what the jumps cost on average, so the whole
    keeps this return. 12.64% is a fit to the S&P 500, 1962 to 1997 (Wu,
    2003)." `:261`, the second sentence only. Before: "This captures
    routine fluctuation only when the Merton overlay handles crashes
    separately." After: "It includes the jumps: with the Merton tail
    model on, the simulator takes their share out of the routine months."
  - J.3.2 `:404`. Before: "If it does not fire, the month proceeds with
    the oscillator alone." After: "Without a jump, the month proceeds
    with the oscillator alone." `:408`. Before: "This approximates the
    empirical expectation of a major market correction occurring
    approximately once per decade." After: "Standard Mode's jumps are a
    fit to the S&P 500, 1962 to 1997 (Wu, 2003). Most are mild: according
    to the model, one that costs 15% or more comes about every 43 years.
    Deeper falls build up over several bad months." `:412`. Before:
    "**Important:** because crashes are modeled by the jump overlay, the
    oscillator's drift input must represent the routine (jump-free)
    component of returns … understates expected returns." After:
    "**Important:** the expected return and volatility inputs describe
    the whole market, crashes included. Jumps cost money on average and
    add swings of their own, so the simulator raises the oscillator's
    drift and lowers its volatility to make room for them. Jumps added on
    top of those inputs would count crash risk twice."
  - J.3.3 `:447`. After: "**Market Growth:** 12.64% per year — Expected
    return of the S&P 500, crashes included, from a jump-diffusion fit to
    1962 to 1997. See the jump-diffusion calibration reference below."
    `:448`, the first sentence only. After: "**Volatility:** 13.75% per
    year — From the same fit, jumps included." Its last sentence stays.
    `:451`. After: "**Jump Frequency:** 0.2029 per year — From the same
    fit: a jump about every 5 years, with a typical drop of about 5%."
  - J.3.4 `:496`. After: "**S&P 500 Jump-Diffusion Calibration:** Standard
    Mode's return, volatility and jumps come from Liuren Wu's fit to
    daily S&P 500 returns, 1962 to 1997 (Jumps and Dynamic Asset
    Allocation, 2003). The 12.64% return includes the jumps, and 13.75%
    is the volatility of routine months and jumps together." It links to
    the working paper's page.

  Read-through: `:402` and `:403` (H's) define the jump, `:404` is the
  month without one, `:408` says how often a big one comes, `:412` how
  jumps and the inputs fit together. No "you", no instruction (§5.3.4);
  the frequency carries "according to the model" (§6.4.3). WBS (§1.3):
  a product page (§1.3.2) whose step is that crash risk is counted once
  (§1.3.1, §1.3.3); the claims are Wu's Table II and §V.A (§1.3.4).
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
        K4["Merton parameters: implemented (H)"]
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
