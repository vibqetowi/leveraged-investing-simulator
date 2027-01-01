# Plan

Goal: **release the market whose crashes cost something, then clean up.** The
page asks one question: given a margin account, a monthly budget and a horizon,
how do the odds of ruin and of beating DCA change as more of each purchase is
borrowed (`index.html:62-66`)? A **simulated market** is one made-up history of
monthly market moves over the whole period, 360 of them at 30 years.

State, checked 2026-12-31: `v1.0.0` is released, tagged (`b17f45d`) and
deployed. `dev` is at `f775d70` (the results' median, marked on the chart),
pushed; its CI tests passed (run 53046895318). `origin/main` holds nothing
`dev` lacks. The release's pull request, #37, is open. Uncommitted: AQ, below.

## Commits

- **AQ. The results say "median"** (AQ.1): written, uncommitted; CI tests it on
  the push. No issue. Message: `temp/commit-message.txt`.
- **The pull request**, #37, `dev` → `main`, release `v1.1.0`: open. You merge
  it once AQ is pushed, its checks pass and the page is checked (Your steps).
  It closes #13, #18, #29, #35 and #36.

## Awaiting sign-off

Nothing.

## Your steps

### Now

- Commit AQ and push.
- Close #12 (the dropped reserve) as not planned, on GitHub's web page,
  signed in as `vibqetowi`.

### Before merging #37, on the page (`npm run dev`)

- Under the cards, both lines say "median", and the histogram's dashed line is
  at the wealth figure, its label readable and inside the chart (AQ).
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
| AQ.1 | Both result lines say "median"; the chart line's label explains it. | [x] | Your instruction: "the dashed line explains but the copy says median". | |

## The items in full

### AQ. The results say "median" (AQ.1)

- AQ.1 `scripts/copywritingHelper.js`, the two lines under the cards:
  - "Across these simulated outcomes, this allocation has a **median real
    wealth of $698,313 against $190,000 in deposits**." ("median wealth" when
    inflation is 0.) It is your earlier line, word for word.
  - "**The median wealth impact of leverage is +$84,637** against plain DCA in
    the same simulated market."
  - The chart line's label (`getMedianLineLabel`): "Median $698,313: half end
    above, half below".
  - Tests: `tests/unit/copywritingHelpers.test.js`.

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
