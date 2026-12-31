# Plan

Goal: **release the market whose crashes cost something, then clean up.** The
page asks one question: given a margin account, a monthly budget and a horizon,
how do the odds of ruin and of beating DCA change as more of each purchase is
borrowed (`index.html:62-66`)? A **simulated market** is one made-up history of
monthly market moves over the whole period, 360 of them at 30 years.

State, checked 2026-12-31: `v1.0.0` is released, tagged (`b17f45d`) and
deployed. `dev` is at `4484bbf` (Standard mode's market, with crashes added on
top of crash-free figures), pushed, its CI tests passed (run 53035071854).
`origin/main` holds nothing `dev` lacks, and no pull request is open.
Uncommitted: AL and I, below.

## Commits

- **AL. A 💀 share too small for one decimal reads "<0.1%", not "0.0%"**
  (AL.1): written, uncommitted; its tests haven't run, CI runs them on the
  push. No issue. Message: `temp/commit-message-AL.txt`.
- **I. The docs follow the code** (I.1 to I.3): written, uncommitted, docs
  only. Message: `temp/commit-message.txt`.
- **The pull request** `dev` → `main`, the release after `v1.0.0`: next, once
  both have landed, CI passes and the page is checked (Your steps). It holds
  the comparison with plain DCA in the same market (`a636203`, `6773471`:
  #29), the crash inputs and the slider (`cd88e35`, `6773471`: #18, #35), the
  market (`d0a346b`, `4484bbf`: #13, #36), AL and I. It closes those issues.
- **AM. Clean up what nothing uses** (AM.1 to AM.4): after the release, since
  it changes no result and no text on the page. It needs an issue first, a
  `/gh`.

## Awaiting sign-off

Nothing.

## Your steps

### Now

- Commit AL, then I, and push.
- Close #12 (the dropped reserve) as not planned, on GitHub's web page,
  signed in as `vibqetowi`.

### Before the pull request, on the page (`npm run dev`)

- A level whose 💀 share is under 0.05% reads "<0.1%" on the 💀 card (AL).
- Standard mode at the defaults: Ruin at 0% and at 40% LTV, against the hand
  estimates of about 8% and 14% (modelled, not simulated, margin calls left
  out), and whether a 💀 card shows at 40%, with its share (AE says why it now
  can).
- At a leveraged level, the results show the histogram and the average wealth
  values, no chart between them; each card has no average, and the line on
  leverage's expected impact is under the cards.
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
| AL.1 | An outcome share above zero that rounds to 0.0% is shown as "<0.1%". | [x] | Bug fix (AL in full). Hiding the card instead would hide wipe-outs that happened in the run. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks what is Planned or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |
| I.3 | DEVELOPMENT.md names one commit message file, `temp/commit-message.txt`. | [x] | Your answer. It is the file the setup's end-of-turn check reads. | |
| AM.1 | The two market models' names lose the `_const` of the deposits. | [x] | Follows from I.2. | |
| AM.2 | The hidden GARCH and Heston inputs and their defaults are deleted. | [x] | Your answer. Neither model exists, and nothing reads the values. | |
| AM.3 | `index.protondoc` is deleted. | [x] | Your answer. It is empty and nothing refers to it. | |
| AM.4 | `resolveProviderId` stops refusing every ID but 0 and 1. | [x] | Follows from DataFlow.md, Future Extensibility: `PROVIDER_ID_MAP` already refuses an unknown pair, and `math.ts` an unknown ID. | |

## The items in full

### AL. A tiny 💀 share reads "<0.1%" (AL.1)

**What was reported** (2026-12-31): the 💀 card shows at an 18.2% purchasing
LTV and at higher levels, but reads 0.0% at every level tested, up to 60%.

**Why:** the card shows when the share is above zero (`hasSkullOutcomes`,
`scripts/calculatorHandler.js:373`), and printed it to one decimal. Of 200,000
runs, 1 to 99 are 💀 at such a level: above zero, but under 0.05%.

- AL.1 `scripts/copywritingHelper.js`: `getOutcomeShareHtml` formats an
  outcome's share, "<0.1%" when it is above zero and rounds to 0.0%, one
  decimal otherwise. `scripts/calculatorHandler.js:416` calls it for all four
  cards.
  - Tests, `tests/unit/copywritingHelpers.test.js`: the helper on both sides of
    the rounding, and the 💀 card of a level with 1 such run in 200,000.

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

### I. The docs follow the code (I.1 to I.3)

- I.1 `docs/DataFlow.md`: the provider ID is resolved in
  `calculatorHandler.js`; the state and memory sections describe what exists
  and point to `assembly/contracts.ts`; the schedules have `months + 1`
  entries; the dropped reserve (#12) is out of step 5. Two claims are cut:
  "near-zero survival" above the margin-call LTV, which no run supports, and
  "`sim.wasm` never changes", since `math.ts` is compiled into it.
  `docs/architecture-review.md` keeps only what still informs.
- I.2 `docs/DataFlow.md` says once that everything is implemented unless
  marked. `docs/long_term_plan.md`, project 6, holds the market models. The
  page's mentions of GARCH, Heston and Markov chains stay: that project now
  covers them.
- I.3 `docs/DEVELOPMENT.md`, Commits and messages.

### AM. Clean up what nothing uses (AM.1 to AM.4)

- AM.1 `assembly/math.ts:74-85`, `config.js:6-16` and `:33-37`:
  `sim_gbm_none_const` and `sim_gbm_merton_const`, their IDs in
  `SIMULATOR_IDS`, and no `depositModel`. You rebuild `build/`
  (`npm run asbuild`). `docs/DataFlow.md`, Strategy Mapping, loses its Planned
  mark.
- AM.2 `index.html:127-178`, `config.js:59-72` and the exports of both sets,
  `scripts/calculatorHandler.js:105-106` and `:816-823`. The two disabled
  dropdown options stay (long-term project 6).
  - Tests: `tests/unit/providerSelection.test.js:141` checks those inputs.
- AM.3 `index.protondoc`: you delete it, with `git rm`. The gap audit's row 1
  goes.
- AM.4 `scripts/calculatorHandler.js:319-321`. `docs/DataFlow.md`, Future
  Extensibility, loses step 4.
- With them, a test comment that cites a doc that no longer exists
  (`docs/bugs.md`, `tests/unit/copywritingHelpers.test.js:343`).
