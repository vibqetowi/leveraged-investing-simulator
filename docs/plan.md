# Plan

Goal: **stop counting crash risk twice (J, written), then release it.** The page asks one
question: given a margin account, a monthly budget and a horizon, how do the
odds of ruin and of beating DCA change as more of each purchase is borrowed
(`index.html:61-65`)? A **simulated market** is one made-up history of
monthly market moves over the whole period, 360 of them at 30 years.

State, checked 2026-12-31: `v1.0.0` is released, tagged (`b17f45d`) and
deployed. `dev` is at `cd88e35` (the crash model runs on the page's jump
inputs, #18), pushed, its CI tests passed (run 53003312247). `origin/main`
holds nothing `dev` lacks. Uncommitted: all of J's code, copy, tests and
docs. `build/` is rebuilt with it (`temp/asbuild.txt`, 2026-12-31 13:06, no
error), and the suite passes on it: 194 of 194, a local run at 13:12.

## Commits

- **J. The market model's defaults and the jump overlay** (J.1 to J.4),
  #13: written, built and tested, uncommitted. Left: the commit.
  Every number on the page moves with it.
- **The pull request** `dev` → `main`, the release after `v1.0.0`: next,
  once J's CI run passes. It would hold the market-by-market comparison
  (`a636203`), the jump inputs (`cd88e35`) and J, which make one unit: J
  changes every number the comparison shows. Signed off (R.1).
- **I. DataFlow.md follows the review** (I.1, I.2): signed off; after the
  release. It also takes the dropped reserve (D.0) out of DataFlow.md.

## Awaiting sign-off

Nothing.

## Your steps

### Now

- Commit J and push `dev`: every changed file but those in `temp/`, with
  the message in `temp/commit-message.txt`. Once its CI passes, `/gh` opens
  the release's pull request.
- J on the page (`npm run dev`): in Standard mode the
  assumptions read 12.64%, 13.75% and "0.2029 per year"; Tail Models says
  "15% or more comes about every 43 years". In Custom mode, Volatility at 3
  with Merton on is refused with a message that the volatility must be above
  the jumps' own (4.7% at the defaults), and runs with the tail model at
  None.
- The jump inputs (`cd88e35`): they show only in Custom mode with Merton Jump
  Diffusion selected; changed there, they are back at 0.2029, −0.056 and
  0.0886 after a visit to Standard mode.
- The market-by-market comparison (`a636203`) on the page, at the
  defaults: at 0% there is no
  difference chart and no average; at a leveraged level the chart is as
  wide as the histogram, $0 has a dashed line, no orange (Sucker) is right
  of it and no green (Profit) left of it, and dragging it right shows the
  worst runs. Each card with a share above 0 gives an average, Sucker's
  never above $0 and Profit's always above; each share times its average,
  added up, is about the expected impact under the cards.
- Close #12 (the dropped reserve, D.0) as not planned, on GitHub's web page,
  signed in as `vibqetowi`.
- `/gh`, to bring #29's text up to date: it still asks for the median that
  `a636203` replaced. The drafts in `temp/gh/` are empty files today; the
  agent writes the text under that `/gh`.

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
| J.4 | Wu's fitted jumps as the Standard mode's Merton defaults (J4-A): λ 0.2029, μ −0.0560, σ 0.0886. | [x] | Your answer. | |
| J.1 | The growth and volatility inputs are the whole model's: with jumps on, the diffusion's drift and variance are reduced by the jumps' own. | [x] | Bug fix: the defaults are Wu's whole-model figures and the engine added jumps on top uncompensated, counting crash risk twice (J in full). Changed as built: the jumps' own are those the engine draws, one a month at most, not λκ and λE[J²]. | |
| J.3 | The copy of the inputs' tooltips, Tail Models, the Standard Mode list and the calibration reference (J.3.1 to J.3.4). | [x] | Your answer: approved as drafted. | |
| R.1 | Release the comparison, the jump inputs and J once J is committed and its CI passes. | [x] | Your answer. The live page counts crash risk twice until then. | |
| D.0 | Drop the discretionary reserve: no input, no code, #12 closed as not planned. | [x] | Your answer. Its one mention leaves DataFlow.md (step 5) with I. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |

## The items in full

### AE. Why the defaults show almost no 💀 (evidence for the 💀 page check)

Scope: Standard mode at J's defaults (`config.js`: margin call at 60%
LTV, highest purchasing LTV 40%, borrowing at 7% nominal, growth 12.64%,
volatility 13.75%, jumps at λ 0.2029, μ −0.0560, σ 0.0886). Inflation
plays no part in points 1 to 3.

From the code:

1. 💀 is final net worth at or below zero (`assembly/stats.ts`, `outcomeOf`).
2. A margin call, checked once a month (`assembly/math.ts`,
   `runAccountStep`), sells only enough to bring the LTV back to 60%,
   which leaves net worth at 40% of securities.
3. So net worth reaches zero only if securities fall 40% or more within
   one month that starts at the threshold. In a month with a jump, that
   is a log move of −0.511 against a mean of −0.045 and a standard
   deviation of 0.096: 4.8 of them. Upper bound: about 1 in 100 million
   market-months (modelled; my arithmetic).
4. After a wipe-out, each deposit repays debt first. Net worth climbs
   back above zero, so the run ends as Ruin unless the wipe-out came in
   its last months.

So no 💀, or a handful of runs that round to 0.0%, is what the model
gives at these settings. To see it clearly, 💀 needs a
threshold close to 100%, so that one month's drop of 1 − threshold is
enough, a purchasing LTV close to it, and a short period. The rule stays
as it is, final month only ([DEVELOPMENT.md, Copy](DEVELOPMENT.md#copy)),
so nothing here is to be built.

### J. The market model's defaults and the jump overlay (J.1 to J.4)

Written, built and tested, uncommitted. Before it, the engine used the
growth and volatility inputs as the GBM's own and applied the jumps on top:
at `cd88e35`'s defaults the whole model's expected return was about 10.1%
and its volatility about 16.1%, annual, nominal (modelled: arithmetic on the
code's parameters, not simulated). With J they are the inputs, 12.64% and
13.75%, so Ruin should fall and survival rise at every level.

**The source of the defaults, read 2026-12-11:** Liuren Wu, "Jumps and
Dynamic Asset Allocation", Fordham CRIF working paper 28, version of
2000-04-12, published in Rev. Quant. Finance & Accounting 20 (2003) 207–243;
https://research.library.fordham.edu/crif_working_papers/28/.

- Data: CRSP S&P 500 index, daily, 1962-07-03 to 1997-12-31 (§I).
- Eq. (1) and p. 7: μ is the whole process's expected return, jumps
  included; the diffusion's drift is reduced by the jumps' own.
- Table II, Panel A (annualised): μ 0.1264, σ 0.1292, λ 0.2029, μq −0.0560,
  σq 0.0886. §V.A: 13.75% is the volatility of diffusion and jumps together.
- Not settled by the paper: whether Tables I and II include dividends
  (Table IV's returns do), and whether μ is fitted to log or simple returns;
  if log, the arithmetic mean is about 1 point higher.

**What changed from the plan signed off (J.1).** The formulas signed off,
drift less λκ and variance less λE[J²], hold for any number of jumps a
month. The engine draws one a month at most (H), so it draws fewer than λ a
year, and those formulas would take off too much: at Wu's λ by less than 0.01
point of return a year, at one jump a year of −0.225 by about 0.6 (my
arithmetic). J takes off what the engine draws, exactly:

```mermaid
flowchart LR
    I["inputs: the whole market<br/>growth g, volatility v"] --> P["prepareMarketModel, once per batch<br/>p = 1 − e^(−λ/12)"]
    P --> D["diffusion, a month:<br/>growth g/12 − ln(1 + pκ)<br/>variance v²/12 − (p(μ² + σ²) − (pμ)²)"]
    P --> J["jump, with probability p:<br/>e^(μ + σZ)"]
    D & J --> W["the month's move:<br/>mean e^(g/12), variance v²/12, as asked"]
```

- J.1 `assembly/math.ts` (`prepare_gbm_none`, `prepare_gbm_merton`,
  `prepareMarketModel`), called by `assembly/index.ts` (`runSimulation`);
  three computed config slots in `assembly/contracts.ts` (14 to 16). Worked
  out once per batch, so a month costs one exponential less than before. A
  volatility at or below the jumps' own raises "The volatility must be above
  the jumps' own: raise it, or lower the jump intensity, mean size or
  volatility", shown on the page.
- J.2 `config.js`: the defaults, their comments citing Wu.
- J.3 `index.html`, as signed off; every figure is a `<span>` filled from
  `config.js`. "15% or more … every 43 years" is worked out by
  `getYearsPerBigJumpText` (`scripts/copywritingHelper.js`): ln 0.85 is 1.202
  standard deviations below the mean, 11.46% of jumps, 0.0233 a year.
- Tests: `tests/unit/assembly/math.test.js` (jumps drawn, the whole market's
  mean and volatility, the error's two sides),
  `tests/integration/orchestrator-worker-wasm.test.js`,
  `tests/unit/copywritingHelpers.test.js`,
  `tests/unit/providerSelection.test.js`. Docs: DataFlow.md (math, Composite
  Provider Pattern, Future Extensibility), DEVELOPMENT.md (Change workflow,
  3), architecture-review.md, 3.

### D. Discretionary reserve: drop it (D.0)

The idea, in this plan since `c401118` (2026-11-09): at a margin call the
investor pays in extra cash, up to a % of the month's budget (10% of 500 is
up to 50), which repays debt before anything is sold.

It is not what the minimum equity to borrow does. That one stops new
borrowing while net worth is below $5,000 and never acts on a margin call;
the reserve acts only on one. But the reserve doesn't earn its place:

- **It is too small to matter.** A $100,000 portfolio at 65% LTV, with the
  call at 60%, has $12,500 sold: (65,000 − 60,000) / 0.4. A $50 reserve cuts
  that by 50 / 0.4 = $125, 1% of it (my arithmetic). The gap grows with the
  portfolio; the budget doesn't.
- **The deposit already does it:** each month's deposit repays debt before
  the margin check (`assembly/math.ts`, `runAccountStep`).
- **It breaks the premise:** the investor sets the plan once and doesn't
  watch it.
- **It would cost more than was planned:** the cash paid in would have to
  count in the run's deposits and in the plain DCA it is compared with, or a
  reserve would raise survival and Profit by money the page never counts.

Left: #12 closed (Your steps), and its mention cut from DataFlow.md, step 5,
with I.

### I. DataFlow.md follows the review (I.1, I.2)

**I-scope, what DataFlow.md aims at, against what the simulator is for:**

```mermaid
flowchart LR
    subgraph Keep["Fits the question (keep, planned)"]
        K1["leveraged DCA step order: implemented"]
        K3["plain DCA in the same market: implemented"]
        K4["Merton parameters: implemented"]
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
  (`index.html:416`, `:503-505`) follow in the same commit.
  Recommended: the simulator's question is about account mechanics, and
  every new oscillator multiplies the composites.
