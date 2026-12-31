# Plan

Goal: **give Standard mode a market whose crashes cost something (AK), then
release.** The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? A
**simulated market** is one made-up history of monthly market moves over the
whole period, 360 of them at 30 years.

State, checked 2026-12-31: `v1.0.0` is released, tagged (`b17f45d`) and
deployed. `dev` is at `6773471` (the crash inputs in plain words, the slider,
the difference chart gone: #35, #29), pushed, its CI tests passed (run
53033598784). `origin/main` holds nothing `dev` lacks, and no pull request is
open. Uncommitted: AK and this plan. Nothing has tested AK yet: `build/` is
still the old build, which its tests fail against until it is rebuilt.

## Commits

- **AK. Standard mode's market, with crashes added on top of crash-free
  figures** (AK.1 to AK.5, #36): written, uncommitted, untested until `build/`
  is rebuilt.
- **The pull request** `dev` → `main`, the release after `v1.0.0`: next, once
  AK has landed and CI passes (R.1). It holds the crash inputs (`cd88e35`,
  `6773471`), the market (`d0a346b`, AK), and the comparison with plain DCA in
  the same market (`a636203`, `6773471`).
- **I. DataFlow.md follows the review** (I.1, I.2): signed off; after the
  release. It also takes the dropped reserve (#12) out of DataFlow.md.

## Awaiting sign-off

Nothing.

## Your steps

### Now

- Rebuild `build/` (`npm run asbuild`), run `npm test`, and only if it passes
  commit AK, with its paths named and `temp/commit-message.txt`, and push.
- Close #12 (the dropped reserve) as not planned, on GitHub's web page,
  signed in as `vibqetowi`.

### After that commit, on the page

- Standard mode at the defaults: Ruin at 0% and at 40% LTV, against the hand
  estimates of about 8% and 14% (AK in full), and whether a 💀 card shows at
  40%, with its share (AE in full says why it now can).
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
| AK.1 | Each month rolls for a crash first. A crash month takes the crash's return and skips the ordinary draw; any other month is an ordinary draw. The return and volatility inputs describe the ordinary months, and nothing is adjusted for crashes. | [x] | Your instruction. It replaces the adjustment of `d0a346b` (#13). | |
| AK.2 | A return of 14.29% a year gives 14.29% a year: the engine compounded it to more. | [x] | Bug fix (AK in full). | |
| AK.3 | Standard mode runs on the fit to the whole US market, 1926 to 2014 (arXiv 2309.05977, Table 7.2): its ordinary months and its jumps together. | [x] | Your answer. Its numbers hold in the paper (AK in full). | |
| AK.4 | A test of Standard mode's 30 years against plain DCA's exact average and spread, worked out from the formula. | [x] | No test checked the results of a default run, so nothing flagged that Ruin had nearly vanished. | |
| AK.5 | The page's lines that cited the old fit, or said that the return and volatility include crashes, and one helper for the return with crashes included, about 11.9% a year (modelled, nominal). | [x] | Your answer, all three parts. | |
| R.1 | The release waits for AK. | [x] | It would otherwise be the first to show visitors leverage as nearly free of Ruin. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |

## The items in full

### AK. Standard mode's market (AK.1 to AK.5)

**What was reported:** at Standard mode's defaults, Ruin is very low for plain
DCA and only about 1% at 40% LTV, so more leverage looks better at no risk.

**Why** (2026-12-31): `d0a346b` raised the ordinary months' drift by what
crashes cost and took the crashes' variance out of their volatility, so adding
crashes no longer changed the whole market's return or volatility. The market
it kept was a kind one: the fit covered 1962 to 1997, which leaves out 1929,
2000 and 2008. And the yearly return was used as a continuous rate, so 12.64%
became 13.47%.

**The market now:**

```mermaid
flowchart LR
    B1{"crash this month?"} -- "yes, 1 in 35" --> B2["the crash's return,<br/>no ordinary draw"]
    B1 -- no --> B3["an ordinary draw, at the<br/>crash-free return and volatility"]
```

**The fit (AK.3):** [arXiv 2309.05977](https://arxiv.org/abs/2309.05977) (Zhang
and Dang, 2023), Table 7.2, read 2026-12-31: a Merton fit to CRSP's whole US
market, daily, 1926 to 2014, dividends included, deflated by CPI.

- Ordinary months: 14.53% volatility (reported) and a 9.92% real drift, which
  is derived: the reported 8.17% includes jumps, plus the 1.75% they cost. With
  3.5% inflation, e^(0.0992 + ln 1.035) − 1 = 14.29%.
- Jumps: λ 0.3483 (one every 2.9 years), μ −0.0700, σ 0.1924. About 36% of
  them are rises.
- The paper doesn't state that the parameters are annual; its yearly time step
  implies it. The table is reproduced from an earlier paper, not identified.
- With jumps, the market returns about 11.9% a year at 18.8% volatility
  (modelled, nominal), against 11.86% for the S&P 500 over 1928 to 2025
  (arithmetic average on
  [Damodaran's yearly returns](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/histretSP.html),
  fetched 2026-12-31).

**What to expect,** by hand, not simulated, margin calls (which add Ruin) left
out, 30 years, results in today's dollars:

| Market | Ruin, plain DCA | Ruin, 40% LTV |
| --- | --- | --- |
| `6773471`: 12.64% and 13.75%, crashes inside | 0.4% | 1.4% |
| AK: 14.29% and 14.53% without crashes, that fit's own jumps | 8% | 14% |

Plain DCA's exact average is about $829,000 and its spread about $757,000, on
$190,000 of deposits (modelled, today's dollars): AK.4's test holds the engine
to both.

**As written:**

- AK.1, AK.2 `assembly/math.ts`: the crash is rolled in
  `sim_gbm_merton_const_const`; `prepare_gbm_none` converts the yearly return
  with ln(1 + g); the adjustment is gone, and with it the error on too low a
  volatility. `assembly/contracts.ts`: comments.
- AK.3 `config.js`: the five figures and their source.
- AK.4 `tests/integration/orchestrator-worker-wasm.test.js`: 40,000 markets at
  0% through the whole pipeline. `buildStandardModeInputs`
  (`tests/helpers/orchestratorHarness.js`) was the benchmark's own function;
  both use it now.
- AK.5 `index.html`, `scripts/calculatorHandler.js`,
  `scripts/copywritingHelper.js` (`getReturnWithCrashes`).
- Tests changed: `math.test.js`, `copywritingHelpers.test.js`,
  `crashInputs.test.js`, `providerSelection.test.js`. Docs:
  `docs/DataFlow.md` (Monthly Step Order, math's Configuration, the crash
  inputs' defaults).

### AE. 💀 in Standard mode (evidence for the page check)

Scope: Standard mode's defaults (`config.js`: margin call at 60% LTV, highest
purchasing LTV 40%, borrowing at 7% nominal, AK's market).

1. 💀 is final net worth at or below zero (`assembly/stats.ts`, `outcomeOf`).
2. A margin call, checked once a month (`assembly/math.ts`,
   `runAccountStep`), sells only enough to bring the LTV back to 60%,
   which leaves net worth at 40% of securities.
3. So an account at the threshold is wiped out when securities fall 40% or
   more in one month: a log move of −0.511 against a crash's mean of −0.070 and
   standard deviation of 0.192, or 2.3 of them. That is 1.1% of crashes, about
   1 month in 3,200 (modelled; my arithmetic). With the old jumps it was about
   1 in 100 million.
4. From an LTV of 40% the fall needed is 60%: about 1 month in 7 million. So
   only accounts already near the threshold are exposed.
5. After a wipe-out, each deposit repays debt first. The run ends as Ruin once
   deposits have repaid the shortfall, and as 💀 when they haven't by the last
   month.

So 💀 can now show in Standard mode, where it practically couldn't before. Its
share isn't worked out: it depends on how many accounts sit near the threshold,
which only a run gives. The rule stays as it is, final month only
([DEVELOPMENT.md, Copy](DEVELOPMENT.md#copy)), so nothing here is to be built.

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
  It already has those of sections 1 and 7. The discretionary reserve, dropped
  (#12), leaves step 5 of the Monthly Step Order.
- I.2 `docs/DataFlow.md`: each section and table row says Implemented,
  Planned (with its commit) or Long-term; `docs/long_term_plan.md` gets
  one project for the market models (GARCH first, since volatility
  clustering is what drives clustered margin calls, then stochastic
  prime), and the rest (Heston, MS-GARCH, the deposit-model dimension)
  is cut. The page's mentions of Heston and Markov regime-switching
  (`index.html:421`, `:508-510`) follow in the same commit.
  Recommended: the simulator's question is about account mechanics, and
  every new oscillator multiplies the composites.
