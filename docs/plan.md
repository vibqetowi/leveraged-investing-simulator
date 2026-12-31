# Plan

Goal: **release the market whose crashes cost something, then clean up.** The
page asks one question: given a margin account, a monthly budget and a horizon,
how do the odds of ruin and of beating DCA change as more of each purchase is
borrowed (`index.html:62-66`)? A **simulated market** is one made-up history of
monthly market moves over the whole period, 360 of them at 30 years.

State, checked 2026-12-31: `v1.0.0` is released, tagged (`b17f45d`) and
deployed. `dev` is at `6f257db` (CI is the test run), pushed; its CI tests
passed (run 53040089501). `origin/main` holds nothing `dev` lacks, and no pull
request is open. Uncommitted: AP, below.

## Commits

- **AP. The results say what half the outcomes reach, and mark it on the
  chart** (AP.1 to AP.3): written, uncommitted; `build/` is to be rebuilt with
  it, and CI tests it on the push. No issue. Message:
  `temp/commit-message.txt`.
- **The pull request** `dev` → `main`, the release after `v1.0.0`: next, once
  AP has landed and the page is checked (Your steps). It holds AP,
  the comparison with plain DCA in the same market (`a636203`, `6773471`:
  #29), the crash inputs and the slider (`cd88e35`, `6773471`: #18, #35), the
  market (`d0a346b`, `4484bbf`: #13, #36), the "<0.1%" share (`8927f22`), the
  docs (`3c27b12`), and the cleanups (`d9c274c`, `bf02a96`). It closes those
  issues.

## Awaiting sign-off

Nothing.

## Your steps

### Now

- Rebuild `build/` (`npm run asbuild`), commit AP and push.
- Close #12 (the dropped reserve) as not planned, on GitHub's web page,
  signed in as `vibqetowi`.

### Before the pull request, on the page (`npm run dev`)

- Under the cards, both lines say what half the outcomes reach, and the
  histogram marks the same wealth figure (AP).
- A level whose 💀 share is under 0.05% reads "<0.1%" on the 💀 card (AL).
- Standard mode at the defaults: Ruin at 0% and at 40% LTV, against the hand
  estimates of about 8% and 14% (modelled, not simulated, margin calls left
  out), and whether a 💀 card shows at 40%, with its share (AE says why it now
  can).
- At a leveraged level, the results show the histogram and the average wealth
  values, no chart between them; each card has no average, and the line on
  leverage's impact is under the cards.
- Custom mode: the three crash inputs read 2.9 years, 6.8 and 27.1, and
  setting the dropdown to months keeps the number typed. A severe crash
  smaller than the typical one is refused with a message.
- The slider drags from 0% to 99% in Custom mode, and the text beside it
  follows ("98.0% / 50x leverage"). In Standard mode it sits at 40% and
  doesn't move, by mouse or keyboard, and its track stays visible. It sits at
  the right end there, since 40% is Standard mode's maximum.
- "Leverage & The Spread", near the bottom: borrowing at 7% to invest at
  11.9%, crashes included, captures the 4.9% spread.

### Checks of what was released, on the live page; tell me which fail

- Today's dollars (#33): in Standard mode, Inflation reads 3.5 and
  the results say "real"; in Custom mode, Inflation at 0 gives nominal
  wording, and Standard mode brings 3.5 back. The outcome cards are under the
  slider, and the slider doesn't jump as it moves.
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
  LTV at 90% and the Simulation Period at 1 year: a level with 💀 runs shows a
  fourth, black card and a black bar; a level without shows three cards.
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
| AP.1 | Both result lines give one figure each, the outcome an investor would reasonably expect: the median, said as "half end above, half below", with no term to define. | [x] | Your answer: "show only what youd actually expect to get", in the common meaning. You found "typical" beside "most common" confusing. | |
| AP.2 | `stats.wasm` computes the median difference from plain DCA in place of the average. | [x] | Follows from AP.1. Nothing else reads the average difference. | |
| AP.3 | The histogram marks that figure with a vertical line, whose label explains it in place of a tooltip. | [x] | Your answer asked for the line and for an explanation; the label and the sentence give it without a hover. | |

## The items in full

### AP. What half the outcomes reach (AP.1 to AP.3)

The three lines under the cards, in order; the second and third change:

1. "The selected strategy buys at a **purchasing LTV of 18.2%** while the
   portfolio evolves through monthly market movements and deposits."
2. Before: "Across these simulated outcomes, this allocation has a **median
   real wealth of $725,155 against $190,000 in deposits**."
   After: "Across these simulated outcomes, **half end above a real wealth of
   $725,155, against $190,000 in deposits**, and half below." ("a wealth of"
   when inflation is 0.)
3. Before: "**The expected wealth impact of leverage is $Y**: the average
   difference from plain DCA across all simulated markets."
   After: "Against plain DCA in the same market, **leverage makes a difference
   of more than $Z in half of the simulated markets**, and less in the other
   half."

The chart line's label: "$725,155: half end above, half below".

Why, from the research (notes in `temp/research_notes/Lognormal wealth and
leverage difference/`, report in `temp/reports/`, both untracked):

- Final wealth is a sum of monthly deposits' lognormals, with crashes and
  margin calls, so it isn't lognormal, and leveraged minus plain isn't either:
  it can be negative. The average of the 200,000 runs is the unbiased estimate
  of a mathematical expected value, whatever the distribution.
- What an investor would reasonably expect is the middle outcome: as likely to
  do better as worse. The average is pulled up by a few huge outcomes that few
  investors get, and the peak is only the most common bar.
- In a lognormal, mode < median < average. A peak read by eye at $500,000 and
  a median of $725,155 put the average near $870,000 (estimate, taking wealth
  as lognormal), so the average would sit furthest from the peak.
- No name for the figure: "expected" means the average in finance, and
  "typical" reads as "most common", which is the peak.
- Known costs: the two figures don't subtract to plain DCA's median wealth, so
  line 3 says "in the same market"; and no paper found
  headlines the median of the difference (they use the mean, the ratio or the
  share won, which the Profit card gives).

```mermaid
flowchart TD
    Q["What would an investor reasonably expect?"] --> A["Average: subtracts,<br/>but few huge outcomes set it"]
    Q --> B["Peak: only the most common bar"]
    Q --> C["Median: as likely to do better as worse<br/>(chosen, both lines)"]
```

- §1.3.1: from a number that looks wrong beside the chart to one marked on it.
  §1.3.2: product page, two results lines and a chart label.
- §1.3.3: one figure per line, both meaning the same thing.
- §1.3.4: medians of simulated outcomes, labelled "simulated". Z can be
  negative at a level where the average is positive.
- §1.3.5: the lines above. §1.3.6: figures and their definitions; no advice.

- AP.1 `scripts/copywritingHelper.js`: `AMOUNT_TEXTS` says "(real)
  wealth", and `getStrategySummaryNarrative` takes `medianDifference`;
  `scripts/calculatorHandler.js`, `updateSummary`, passes it.
- AP.2 `assembly/stats.ts`: each level's differences, market by market, go
  through `selectValue` at the median index in place of the sum;
  `scripts/simulationOrchestrator.js` reads `medianDifference`. The output
  keeps its layout. You rebuild `build/` before the commit.
  - Tests: `tests/unit/assembly/stats.test.js` (a case where the median of the
    differences is neither their average nor the medians' difference),
    `copywritingHelpers.test.js`, `simulationOrchestrator.test.js`, and the
    integration test's one-market case.
  - Docs: `docs/DataFlow.md:192`, `:216`.
- AP.3 `scripts/calculatorHandler.js:851`, `renderHistogram`: a vertical line
  at `medianWealth` with its label, redrawn with the slider.
  - Tests: `copywritingHelpers.test.js`, the line's position at two levels.

### AE. 💀 in Standard mode (evidence for the page check)

Scope: Standard mode's defaults (`config.js`: margin call at 60% LTV, highest
purchasing LTV 40%, borrowing at 7% nominal, jumps at `MERTON_PARAMS_DEFAULTS`).

1. 💀 is final net worth at or below zero (`assembly/stats.ts`, `outcomeOf`).
2. A margin call, checked once a month (`assembly/math.ts`,
   `runAccountStep`), sells only enough to bring the LTV back to 60%,
   which leaves net worth at 40% of securities.
3. So an account at the threshold is wiped out when securities fall 40% or
   more in one month: a log move of −0.511 against a crash's mean of −0.070 and
   standard deviation of 0.192, or 2.3 of them. That is 1.1% of crashes, about
   1 month in 3,200 (modelled; my arithmetic).
4. From an LTV of 40% the fall needed is 60%: about 1 month in 7 million. So
   only accounts already near the threshold are exposed.
5. After a wipe-out, each deposit repays debt first. The run ends as Ruin once
   deposits have repaid the shortfall, and as 💀 when they haven't by the last
   month.

Its share isn't worked out: it depends on how many accounts sit near the
threshold, which only a run gives. The rule stays as it is, final month only
([DEVELOPMENT.md, Copy](DEVELOPMENT.md#copy)), so nothing here is to be built.
