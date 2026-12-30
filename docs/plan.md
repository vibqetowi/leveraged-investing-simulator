# Plan

Goal: **release `v1.0.0`, the first version built on the new premise,
leveraged DCA, whose results keep the page's promise.** What the release
needs is on `dev`, but for AH; what is left is AH, CI's run, your page
checks and the merge. The page asks one question: given a margin account, a monthly
budget and a horizon, how do the odds of ruin and of beating DCA change
as more of each purchase is borrowed (`index.html:61-65`)? A **simulated
market** is one made-up history of monthly market moves over the whole
period, 360 of them at 30 years.

State, checked 2026-12-30: `dev` at `ed90ef5` (dead code removed, #31),
pushed (equal to `origin/dev`), 39 commits ahead of `origin/main` and
none behind. CI's runs on `4b91663`, `630f0c9` and `ed90ef5` were all
still queued: they are the first on `jsdom` 31.3.0 with the new
`tests/helpers/loadApp.js`, which is unverified until one passes (the
last local run, before that file changed, failed 59 of 135 tests). The
release's pull request, #27, is open; its text doesn't name #31 yet.
Uncommitted: AH, complete, and this plan; message in
`temp/commit-message.txt`. J's three source files (the survival report,
Wu's and Hanson & Westman's PDFs) are no longer in `temp/`; what J uses
of them is written out in J.

**The wait at 200,000 markets, measured:** 28 to 61 s at 30 years and 46
to 100 s at 50, depending on CI's machine
([architecture review, 8](architecture-review.md#8-time)).

## Commits

- **AH. Standard mode in nominal dollars, results under the slider**
  (AH.1 to AH.5): written, uncommitted, untested; no issue yet (text in
  `temp/gh/new-nominal.md`).
- **Pull request `dev` into `main`, release `v1.0.0`**: #27, once AH is
  pushed, its checks pass and your page checks are done.

After the release:

- **AC. Leveraged minus plain DCA, market by market** (AC.1, AC.2), #29:
  signed off. AC.2's chart title and Outputs line come
  for your sign-off before its `/go`.
- **H. Merton inputs reach the engine** (H.1 to H.3, H.5), #18: signed
  off, H.3's copy included. Before J (J4-A: J's defaults are Merton
  inputs).
- **J. The market model's defaults and the jump overlay** (J.1 to
  J.4), #13: after H; signed off (J4-A, Wu's fitted jumps). J.3's
  wording for your sign-off comes first. Every number on the page
  moves with it.
- **D. Discretionary reserve** (D.1 to D.4), #12: signed off; after the
  release. #11 took its promise off the page; D puts it back.
- **I. DataFlow.md follows the review** (I.1, I.2): after the release.

## Awaiting sign-off

Nothing.

## Your steps

### Now

- Commit and push AH.
- Type `/gh`: AH's issue is opened (`temp/gh/new-nominal.md`); #27's text
  gets the lines closing it and #31 (`temp/gh/pr-release.md`); #30 and
  #31 get a correction (`temp/gh/30.md`, `temp/gh/31.md`).
- Wait for #27's two CI jobs. A failure is the next fix, before the
  release.
- In `.claude/agent-profile.json`, which only you may write, replace
  `commands` and `interpreters`, which the hooks no longer read, with
  `"checks": ["npm test"]`. A `/test` then runs the suite; today it has
  nothing to run.

Checks of what has landed, on the page (`npm run dev`), before the
release; tell me which fail:

- After AH: in Standard mode, nothing before or in the results says
  "real" or "today's purchasing power" of an amount; in Custom mode,
  Inflation at 3.5 brings those words back, and Standard mode removes
  them again. The outcome cards are under the slider, and the slider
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

### Release `v1.0.0`, after the page checks

- Merge #27 with a merge commit, once both its jobs pass. `main`'s Tests
  fail today (`GARCH_PARAMS_DEFAULTS is not defined`, run of 2026-12-21,
  the same failure as on 2026-11-09): #4's fix, on `dev`, reaches `main`
  with the merge. After the merge, check in Actions that "Deploy Jekyll
  …" ran after Tests on `main`, then tag `v1.0.0`. `package.json`
  already says 1.0.0.

### After the release

- Download the `performance-report` artifact of the release's pull
  request and copy its JSON files into `tests/perf/baseline/`. They
  land with the next commit. A difference of up to about 2 times against
  them can be the machine's alone ([gap audit](gap-audit.md), 3).
- After the deploy, `/tests/helpers/loadApp.js` and `/CLAUDE.md` on the
  live site answer 404 (#31: `_config.yml` leaves them out).
- `/go AC`, once its wording is signed off, then H, with `npm run asbuild` after each of the
  last two (AC changes `assembly/stats.ts`, H
  `assembly/math.ts`; the tests load the committed `build/`).

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| Count | The release keeps 200,000 markets per Calculate. | [x] | Your answer: keep it. You gave it on a figure of 35 s at 30 years; other CI runs of the same code took up to 61 s (above). Lowering it is one line of `config.js` (`SIMULATION_COUNT`); the wait scales with it. | |
| Scope | The release holds what is on `dev`; AC, H, J, D and I come after it. | [x] | Your instructions: only the critical path goes in a release. J.1's bug (crash risk counted twice) is in the live v0.3.0 too, so releasing without it makes nothing worse. | |
| Version | The release is `v1.0.0`, not `v0.4.0`. | [x] | The simulator now tests a different strategy (borrowing a share of each purchase, instead of holding the portfolio at a set LTV), so its results can't be compared with 0.x's. J, after the release, moves every number on the page again, so the release text keeps its Known limitation. | |
| AH.1 | Standard mode's inflation is 0%: deposits stay at the same dollar amount and results are nominal. | [x] | Your instruction. Custom mode keeps the input. | |
| AH.2 | One JS value, the inflation rate, picks the nominal or the real wording. | [x] | Your instruction: 0 gives nominal. | |
| AH.3 | The nominal wording of each line, as drafted in AH in full. | [x] | Your answer: approved, all four parts (cards and summary, charts, Outputs and inputs, methodology). Your sentences stay for an inflation rate above 0%. | |
| AH.4 | The outcome cards and the summary text go under the LTV slider. | [x] | Your instruction. Too small for an issue of its own, so it lands with AH. | |
| AH.5 | Tests and docs of AH. | [x] | Follows from AH.1 to AH.4. | |
| AC.1 | The results' impact line gives the median of each market's difference, leveraged minus plain DCA, instead of the difference of the two medians. | [x] | Your answer: build both. It is the one leverage figure on the page that isn't worked out market by market. The line says today that it compares two medians, so it isn't false and needn't hold the release. The wording is in AC in full. | |
| AC.2 | A chart of each market's difference, leveraged minus plain DCA, with $0 marked. | [x] | Your answer: build both. The histogram can't show which leveraged run goes with which plain DCA run; this chart shows only that. | |
| J.4 | Wu's fitted jumps as the Standard mode's Merton defaults (J4-A): λ 0.2029, μ −0.0560, σ 0.0886. | [x] | Your answer. H moves before J. | |
| J.1 | The growth and volatility inputs are the whole model's: with jumps on, the diffusion's drift and variance are reduced by the jumps' own. | [x] | Bug fix: the defaults are Wu's whole-model figures and the engine adds jumps on top uncompensated, counting crash risk twice (J in full). Wu's own eq. (1) compensates the drift this way. | |
| D.1 | The reserve input, % of the monthly budget, default 0%. | [x] | Your instruction. | |
| D.2 | The reserve is paid in at the margin call only, before anything is sold. | [x] | Your answer. | |
| D.3 | The reserve repays debt; unused, it isn't carried over. | [x] | Your answer. | |
| H.1 | Merton's jump intensity, mean and volatility reach the engine as config values. | [x] | Bug fix ([review](architecture-review.md), finding 5). | |
| H.2 | The engine draws jumps as Merton's model defines them. | [x] | The correct model (DEVELOPMENT.md, Finance and modelling questions). | |
| H.3 | Tests for H, and the page's jump copy. | [x] | Follows from H.1 and H.2. | |
| H.3.1 | `index.html:398`, the monthly jump trial, as drafted in H in full. | [x] | Your answer: approved. | |
| H.3.2 | `index.html:399`, the jump size, as drafted; your aside "(standard models would typically use a normal or log-normal distribution … too lazy …)" is cut. | [x] | Your answer: approved, the cut included. H makes the aside's premise false. | |
| H.3.3 | `index.html:453`, Black Swan Frequency, as drafted. | [x] | Your answer: approved. | |
| H.5 | Custom mode shows each model's inputs only when that model is selected. | [x] | Your comment on the review's finding 5. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |

## The items in full

### AH. Standard mode in nominal dollars, results under the slider (AH.1 to AH.5)

**Nothing crashes at 0%, read at `ed90ef5`, not run:** the deposits are
`budget × 1^(t/12)` (`scripts/simulationOrchestrator.js:91`), the
deflator is 1 (`assembly/stats.ts:73`), and the input check refuses only
blank and negative values (`scripts/calculatorHandler.js:573`). No
`assembly/` change, so no WASM rebuild. No existing test pins the 3.5
default: `modeToggle.test.js:47` and `pipeline.bench.js:68` read it from
`config.js`, the rest pass their own rate. What would break is the
wording, which would call nominal amounts real.

**The odds change, and not only the labels.** Today the $500 grows 3.5% a
year and results are deflated; at 0% it stays $500 and nothing is
deflated. The deposits shown stay $190,000.

- Ruin falls and survival rises: a run has to end above what went in, no
  longer above it plus 30 years of inflation. A run that keeps its
  dollars but loses purchasing power stops being Ruin.
- Wealth figures rise. In a market returning exactly 7% a year, plain
  DCA ends at about $661,000 nominal, where the page shows about
  $336,000 today (modelled; my arithmetic, $10,000 + $500 a month, 30
  years). The $661,000 is worth about $235,000 of today's dollars at
  3.5% inflation.
- The return, volatility and loan rate are nominal already, so the model
  is consistent at 0%.

**Diagram AH1, what picks the wording:**

```mermaid
flowchart LR
    M["setMode, or typing in<br/>the inflation input"] --> I["the input's rate"]
    I --> P["page text: Outputs, tooltips,<br/>methodology"]
    R["the finished run's rate<br/>(loanDetails.inflationRate)"] --> C["cards, summary, both charts"]
    P --> Q{"rate > 0?"}
    C --> Q
    Q -- no --> N["nominal wording"]
    Q -- yes --> E["real wording (today's sentences)"]
```

The results read the run's own rate, so typing a new one doesn't relabel
results already drawn.

- AH.1 `config.js:41`: `INFLATION_RATE: 0`.
- AH.2 `scripts/copywritingHelper.js`: one helper returns the nominal or
  the real set of texts for a rate; `getOutcomeDescription` and
  `getStrategySummaryNarrative` take the rate, nominal by default.
  `scripts/calculatorHandler.js`: `setMode` and an `input` listener on
  `inflationRate` fill the page text; `updateSummary`,
  `renderHistogram` and `renderSecuritiesDebtChart` read
  `loanDetails.inflationRate`. `index.html`: the lines below get ids.
- AH.3 The wording at 0%. Above 0%, each line reads as it does today.

  | Where | Before | At 0% |
  | --- | --- | --- |
  | Outputs, Survival (`index.html:77`) | "… strictly above total real deposits, shown beside plain DCA's. Deposits escalate with inflation (the monthly budget is entered in today's dollars), and all wealth values are expressed in today's purchasing power." | "… strictly above total deposits, shown beside plain DCA's. The monthly deposit stays the same for the whole period, and all amounts are nominal: not adjusted for inflation." |
  | Outputs, Wealth (`:78`) | "Final real wealth of every scenario, … with the same real monthly budget." | "Final wealth of every scenario, … with the same monthly budget." |
  | Budget label (`:212`) | "Inflation-Adjusted Monthly Budget ($)" | "Monthly Budget ($)" |
  | Budget tooltip (`:214`) | "Monthly investment budget, entered in today's purchasing power. The simulator automatically escalates …" | "Monthly investment budget. The simulator deposits the same amount every month." |
  | Initial Deposit tooltip (`:222`) | "Starting capital injected at the start, in today's purchasing power. …" | "Starting capital injected at the start. …" |
  | Method, Deposit (`:363`) | "… Deposits escalate with the inflation rate so that the real monthly contribution remains constant in today's dollars." | "… The deposit is the same amount every month." |
  | Step 4 heading (`:417`) | "Calculate Real Wealth (Inflation-Adjusted)" | "Calculate Final Wealth" |
  | Step 4 text (`:419`) | "For each scenario, final net worth (securities − debt) converts to inflation-adjusted dollars …" | "For each scenario, final wealth is the final net worth (securities − debt), in nominal dollars." |
  | Step 4 formula (`:423`) | "Real Wealth = Nominal Net Worth / (1 + Inflation Rate)^Years" | "Final Wealth = Securities − Debt" |
  | Step 4 comparison (`:427`) | "The monthly budget input represents a constant real contribution: … real wealth against these real deposits." | "Total deposits equal the initial equity plus the monthly budget multiplied by the number of months. All survival, ruin, and outperformance comparisons use final wealth against these deposits." |
  | Ruin card | "Ended with real net worth above zero but at or below total real deposits (lost money in real terms)." | "Ended with net worth above zero but at or below total deposits (lost money)." |
  | Sucker and Profit cards | "Ended above total real deposits, …" | "Ended above total deposits, …" |
  | Summary | "a median real wealth of" | "a median wealth of" |
  | Histogram title and axis | "Final Real Wealth …"; "Final Real Wealth (Today's Purchasing Power), …" | "Final Nominal Wealth …"; "Final Nominal Wealth (Not Adjusted for Inflation), …" |
  | Averages chart | "Real Deposits"; "Real value ($)" | "Deposits"; "Nominal value ($)" |

  Three lines get one text, true at any rate:

  | Where | Before | After |
  | --- | --- | --- |
  | Inflation tooltip (`:282`) | "Starting inflation assumption for the model. Deposits escalate with this rate each month so the real monthly contribution stays constant, and future models …" | "Starting inflation assumption for the model. At 0%, deposits stay the same and results are nominal. Above 0%, deposits escalate with this rate each month so the real monthly contribution stays constant, and results are in today's purchasing power. Future models may allow inflation to vary stochastically over time." |
  | Standard assumptions (`:452`) | "0% per year — Long-term U.S. average. Deposits grow with inflation …" (what it would say) | "0% per year — Deposits stay the same amount, and results are nominal." |
  | Real vs. Nominal (`:514`) | "… This calculator converts all results to current purchasing power using the specified inflation rate, and escalates deposits …" | "… Standard Mode shows nominal results. With an inflation rate above 0% in Custom Mode, this calculator converts all results to current purchasing power using that rate, and escalates deposits …" (the rest unchanged) |

  WBS (brandbook §1.3): the step is from a conversion the reader has to
  trust to amounts read as they are (§1.3.1); product page (§1.3.2);
  every claim is a definition or what the code does (§6.2, 1-D); no
  "you", no instruction (§5.3.4). "Nominal" is defined in Outputs, where
  it is first used (§5.3.5). The page is read through from the top when
  the lines are written.
- AH.4 `index.html:293`: `#dynamicSummary` moves to after
  `.slider-container` (`:295-309`), before the charts. No CSS change:
  both boxes share one rule (`styles.css:580-588`).
- AH.5 Tests, `tests/unit/copywritingHelpers.test.js`: at 0% no result
  text calls an amount real, above 0% it does; a rate typed after a run
  leaves its results' labels alone; Standard mode resets the page text;
  the summary sits between the slider and the charts. Docs:
  `docs/DataFlow.md` (Schedule Optimization, stats.wasm: the default is
  0%, where real and nominal are the same).

### AE. Why the defaults show no 💀 (evidence for the 💀 page check)

Scope: Standard mode at its defaults (`config.js`: margin call at 60%
LTV, highest purchasing LTV 40%, borrowing at 7% nominal, growth 12.64%,
volatility 13.75%, the 1/96 jump of −15% to −30%), checked at `ffd0172`.
Inflation plays no part in points 1 to 3; AH's flat $500 makes point 4's
deposits smaller in later years, not zero.

From the code:

1. 💀 is final net worth at or below zero (`assembly/stats.ts:137-142`).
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

### AC. Leveraged minus plain DCA, market by market (AC.1, AC.2)

What is compared market by market today: Sucker and Profit
(`assembly/stats.ts`, `outcomeOf`), each run against plain DCA in its own
market. One market gives one final figure per account, so there is nothing
to average within a market. What isn't: the impact line, which subtracts
plain DCA's median from the level's (`scripts/calculatorHandler.js:353-354`).
The two medians can come from different markets, and the median of the
differences is another number. For the mean the two ways agree exactly.

**Diagram AC1, what the results could show:**

```mermaid
flowchart LR
    R["every market, two final figures each:<br/>leveraged and plain DCA"] --> H["histogram (today): the two figures<br/>counted separately, the pairs lost"]
    R --> D["AC (recommended): leveraged − plain DCA<br/>in each market, then counted"]
    D --> L["AC.1: its median, in the impact line"]
    D --> C["AC.2: its chart, $0 marked"]
```

- AC.1 `assembly/stats.ts`: the median of each run's final wealth (real,
  or nominal at 0% inflation) minus plain DCA's in the same market. `scripts/simulationOrchestrator.js` reads it;
  `scripts/calculatorHandler.js` passes it on; `getStrategySummaryNarrative`
  (`scripts/copywritingHelper.js`) says it. Rebuild `build/` (your
  step). Tests: `tests/unit/assembly/stats.test.js`, on runs where the two
  ways differ; `tests/unit/copywritingHelpers.test.js`. The line, with
  example figures:
  - Before: "**The median wealth impact of leverage is +$23,000** compared
    to the non leveraged scenario of median of $52,000"
  - After: "**The median wealth impact of leverage is +$20,000** compared
    to plain DCA in the same simulated market: leverage adds more than that
    in half of the simulated markets, and less, or a loss, in the other
    half."
  - Your sentence's opening stays. Plain DCA's own median goes, because
    the level's median minus it no longer gives the figure in the line.
    WBS: the Sangha's step (§1.3.1) is from "the averages differ" to "this
    is what leverage did to the same investor in the same market"; product
    page (§1.3.2); the claim is the definition of a median (§6.2, 1-D),
    labelled simulated; a figure's definition takes no deniable side
    (§5.3.3). No "you", no instruction (§5.3.4). The page is read through
    from the top before the line is written.
- AC.2 `assembly/stats.ts`: the differences binned, with an edge at $0, as
  each outcome's share of all runs. `scripts/calculatorHandler.js`,
  `index.html`: the chart under the histogram, absent at 0%. Its title and
  the Outputs line that announces it come for sign-off before the `/go`.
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
  false by H.1 go: `index.html:179-180` ("Aspirational … still
  hardcoded") and `config.js:55-56`. The page's jump copy, signed off.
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
the GBM's own drift and volatility (`assembly/math.ts`) and applies
the jump factor on top (`sim_gbm_merton_const_const`). With the defaults 12.64% and
13.75% (`config.js`) the whole model's expected return is about
10.3% and its volatility about 16.6%, annual, nominal (modelled:
arithmetic on the code's parameters, not simulated).
Plain DCA's 94% survival, at 3.5% inflation, before AH, comes from these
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
counts crash risk twice, as the survival report found. `index.html:498`
paraphrases Wu §V.A but cites Hanson & Westman (2002), which holds
neither number (the survival report, section 0, read that PDF).
`index.html:253`, `:261`, `:408`, `:449`, `:450` and `:498`'s last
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
- J.3 Copy: `index.html:253`, `:261`, `:404`, `:408`, `:449`, `:450`,
  `:498` say what the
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
  (`index.html:412`, `:505-507`) follow in the same commit.
  Recommended: the simulator's question is about account mechanics, and
  every new oscillator multiplies the composites.
