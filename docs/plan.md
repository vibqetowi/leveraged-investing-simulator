# Plan

Goal: **make the crash inputs readable and put the leverage slider back
(AJ), give Standard mode a market whose crashes cost something (AK), drop the
difference chart (AL), then release.** The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? A
**simulated market** is one made-up history of monthly market moves over the
whole period, 360 of them at 30 years.

State, checked 2026-12-31: `v1.0.0` is released, tagged (`b17f45d`) and
deployed. `dev` is at `d0a346b` (crash risk is counted once, #13), pushed, its
CI tests passed (run 53015294937). `origin/main` holds nothing `dev` lacks.
Uncommitted: AJ and AL together, and this plan. `npm test` passed on AJ alone
on 2026-12-31 (214 tests in 17 files); nothing has run since AL was written,
and `build/stats.*` is still the old build, which AL's code can't read.

## Commits

- **AJ. Crash inputs in plain words, and the max purchasing LTV slider**
  (AJ.1 to AJ.5, #35): written, uncommitted. Custom mode asks how often a
  crash hits, how big a typical one is and how big a severe one is, in place
  of Merton's λ, μ and σ; the max purchasing LTV is a slider again.
- **AL. The difference chart goes** (AL.1 to AL.3, #29): written, uncommitted,
  untested until `build/` is rebuilt. The results keep one line on leverage's
  expected impact, under the cards. It lands in one commit with AJ: they
  change the same files, and `git add` takes whole files.
- **AK. Standard mode's market, with crashes added on top of crash-free
  figures** (AK.1 to AK.5, #36): next, after that commit. All signed off,
  its lines on the page included; ready for `/go`.
- **The pull request** `dev` → `main`, the release after `v1.0.0`: once AJ,
  AK and AL have landed and CI passes (R.1). It holds the crash inputs
  (`cd88e35`, AJ), the market (`d0a346b`, AK) and the comparison with plain
  DCA in the same market (`a636203`, AL).
- **I. DataFlow.md follows the review** (I.1, I.2): signed off; after the
  release. It also takes the dropped reserve (#12) out of DataFlow.md.

## Awaiting sign-off

Nothing.

## Your steps

### Now

- Rebuild `build/` (`npm run asbuild`), then `/test`, or `npm test`.
- Once it passes, the one commit of AJ and AL, with its paths named and
  `temp/commit-message.txt`.
- Close #12 (the dropped reserve) as not planned, on GitHub's web page,
  signed in as `vibqetowi`.

### After that commit, on the page

- At a leveraged level, the results show the histogram and the average wealth
  values, no chart between them; each card has no average, and the line on
  leverage's expected impact is under the cards.

- Custom mode: the three crash inputs read 4.9 years, 5.4 and 15.6, and
  setting the dropdown to months keeps the number typed. A severe crash
  smaller than the typical one is refused with a message.
- The slider drags from 0% to 99% in Custom mode, and the text beside it
  follows ("98.0% / 50x leverage"). In Standard mode it sits at 40% and
  doesn't move, by mouse or keyboard, and its track stays visible. It sits at
  the right end there, since 40% is Standard mode's maximum.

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
| AJ.1 | How often a crash hits: "A Crash Hits Once Every", a number and a years or months dropdown. | [x] | Your instruction, and your word "crash". | |
| AJ.2 | Crash sizes in %: a typical crash, and a severe crash (black swan event) with a tooltip that explains it. | [x] | Your answer. The severe crash replaces σ: it is the size 1 crash in 10 reaches or exceeds. | |
| AJ.3 | Both model dropdowns get plain labels: "Everyday Market Moves" and "Crashes"; the return and volatility tooltips say "with crashes on". | [x] | Your answers. | |
| AJ.4 | The engine's message on too low a volatility names the new inputs. | [x] | Follows from AJ.1 and AJ.2: it tells the visitor to lower inputs that no longer exist. | |
| AJ.5 | The max purchasing LTV is a slider: Custom 0 to 99% by 0.1, Standard locked at 40%. | [x] | Bug fix: your instruction of 2026-11, built as a number box (AJ in full). | |
| AK.1 | Each month rolls for a crash first. A crash month takes the crash's return and skips the ordinary draw; any other month is an ordinary draw. The return and volatility inputs describe the ordinary months, and nothing is adjusted for crashes. | [x] | Your instruction. It replaces the adjustment of `d0a346b` (#13). | |
| AK.3 | Standard mode runs on the fit to the whole US market, 1926 to 2014 (arXiv 2309.05977, Table 7.2): its ordinary months and its jumps together. | [x] | Your answer. Its numbers hold in the paper (AK in full). | |
| AK.2 | A return of 12.64% a year gives 12.64% a year: today the engine compounds it to 13.47%. | [x] | Bug fix (AK in full). | |
| AK.4 | A test of Standard mode's 30 years against plain DCA's exact average and spread, worked out from the formula. | [x] | No test checks the results of a default run, so nothing flagged that Ruin had nearly vanished. | |
| AK.5 | The page's lines that cite the old fit, or say that the return and volatility include crashes, as drafted in AK in full: the input tooltips, the methodology lines, and the return with crashes included. | [x] | Your answer, all three parts. AK.1 to AK.3 make each line false. One helper gives the market's return with crashes included, about 11.9% a year (modelled, nominal), because the line on the spread over the borrowing rate would otherwise subtract 7% from the crash-free 14.29%. | |
| AL.1 | The chart "Leveraged Minus Plain DCA" goes, with its bins in `stats.wasm`. | [x] | Your instruction. | |
| AL.2 | The average on each outcome card goes; the expected impact line stays under the cards. | [x] | Your answer: "just have the expected line below the cards like before". | |
| AL.3 | The "Difference from plain DCA" line leaves Outputs (`index.html:80`). | [x] | Follows from your answer: it describes the chart. | |
| R.1 | The release waits for AJ, AK and AL. | [x] | Your answer for AJ. AK: the release would be the first to show visitors leverage as nearly free of Ruin. AL: it would publish a chart you want gone. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |

## The items in full

### AJ. Crash inputs in plain words, and the slider (AJ.1 to AJ.5)

**What went wrong with the slider.** It was a slider
(`<input type="range">`) up to `27f0d12` (v0.2.0) and became a number box in
`ba0f512` (v0.3.0). The user asked for it back; the plan of `f262dc7`
(2026-11-13) held `type="range"`. The plan's rewrite in `1dbe878` dropped
those words, and `6f599da` built the 0 to 99% range on the number box. No test
checks the type.

**From the inputs to the engine.** The engine keeps Merton's λ, μ and σ.
Only the page changes:

```mermaid
flowchart LR
    subgraph Page["Custom mode asks"]
        A["once every N years or months"]
        B["typical crash T%"]
        C["severe crash S%<br/>1 in 10 is at least this big"]
    end
    subgraph Helper["scripts/crashInputs.js"]
        L["λ = 1 / N in years<br/>= 12 / N in months"]
        M["μ = ln(1 − T)"]
        G["σ = (ln(1 − T) − ln(1 − S)) / 1.2816"]
    end
    A --> L
    B --> M
    B & C --> G
    L & M & G --> E["sim.wasm, as today"]
    W["Standard mode: Wu's λ, μ, σ<br/>(config.js), exact"] --> E
```

1.2816 is the standard normal's 90th percentile. At Wu's figures the three
inputs are 1 / 0.2029 = 4.9 years, 1 − e^−0.056 = 5.4% and
1 − e^(−0.056 − 1.2816 × 0.0886) = 15.6%. Rounded so, they give back
λ 0.2041, μ −0.0555 and σ 0.0890. Standard mode reads `config.js` and not the
inputs, so it stays exactly on the fit the page cites.

What the user should know:

- **Some "crashes" are rises.** Sizes are drawn around the typical one, and at
  the defaults about 26% of them are above zero (the share of a normal with
  mean −0.056 and standard deviation 0.0886). The tooltip says it.
- **A frequency in months is approximate.** The engine draws one crash a
  month at most: "once every 6 months" gives one about every 6.5, "every
  1 month" one about every 1.6. In years the difference is under 1% from
  5 years up.
- **"No crash" is the Crashes dropdown at None**, no longer λ = 0.

**The copy, before and after** (`index.html`; `[n]` is a figure filled from
`config.js`):

| Where | Before | After |
| --- | --- | --- |
| `:107` label | Market Oscillator | Everyday Market Moves |
| `:108` tooltip | Selects the routine-return generator. Combined with the Tail/Shock Model below to pick a precompiled simulation provider. | How the market moves in an ordinary month. |
| `:111` option | Geometric Brownian Motion (GBM) | Random walk (Geometric Brownian Motion) |
| `:118` label | Tail/Shock Model | Crashes |
| `:119` tooltip | Selects the crash/jump overlay applied on top of the chosen oscillator. "None" runs the oscillator alone. | Whether crashes hit on top of the everyday moves. "None" leaves the everyday moves alone. |
| `:123` option | Merton Jump-Diffusion | Random crashes (Merton Jump-Diffusion) |
| `:183` label | Merton Jump Lambda | A Crash Hits Once Every |
| `:184` tooltip | Expected number of jumps per year. | How often a crash hits, on average. Each one comes at random: two can land close together, and a decade can pass without any. The methodology below calls them jumps. The default is a fit to the S&P 500, 1962 to 1997 (Wu, 2003). |
| `:190` label | Merton Jump Mu | Typical Crash Size (%) |
| `:191` tooltip | Mean jump size (log-return). | What the market loses in the middle crash: half are bigger, half are smaller. |
| `:197` label | Merton Jump Sigma | Severe Crash Size: Black Swan Event (%) |
| `:198` tooltip | Jump size volatility. | A black swan is an event that is rare, extreme, and obvious only in hindsight. Here it is the size that 1 crash in 10 reaches or exceeds. At the defaults, one of [15.6%] or more comes about every [49] years, according to the model. The further it is from the typical crash, the more crashes differ in size, and some are even sudden rises: about 1 in 4 at the defaults. |

49 years is 1 / (0.2029 × 0.1). It agrees with the methodology's "15% or more
every 43 years".

Brandbook: §1.3.1, from "this calculator isn't for me" to setting a crash
without knowing Merton. §1.3.2, product page, a micro-manual. §1.3.3, three
numbers a person can picture replace three Greek letters. §1.3.4, the figures
above, deduced from Wu's fit; the black swan's definition is Taleb's (*The
Black Swan*, 2007, Prologue: "rarity, extreme impact, and retrospective (though
not prospective) predictability", read 2026-12-31 in the
[excerpt at St Andrews](https://mathshistory.st-andrews.ac.uk/Extras/Taleb_black_swan/)). §1.3.5, §3.1.1 carries every line; §3.1.2 is "a decade can pass
without any"; §3.1.3 is "obvious only in hindsight". §1.3.6, no "you", no
instruction (§5.3.4), and each term defined where it first appears (§5.3.5).

**The work, as written:** beyond the plan, one style rule, since the lock's
background hid the locked slider's track (`styles.css`,
`.strategy-slider.input-readonly`).

- AJ.1, AJ.2 `scripts/crashInputs.js`, new: two pure functions, the inputs to
  λ, μ, σ and back, loaded by `index.html` and `tests/helpers/loadApp.js`.
  `scripts/calculatorHandler.js`: `getJumpParams` reads the inputs while the
  page shows them, else `MERTON_PARAMS_DEFAULTS`; `getCrashInputsError`
  refuses a frequency of 0 or under a month, a size of 100% or more, and a
  severe crash smaller than the typical one, each with its message. No input
  is negative any more, so `canBeNegative` is gone. `index.html`: the inputs
  `crashFrequency`, `crashFrequencyUnit`, `typicalCrash` and `severeCrash`.
  - Tests: `tests/unit/crashInputs.test.js`, new;
    `tests/unit/providerSelection.test.js`,
    `tests/unit/inputValidation.test.js`,
    `tests/unit/copywritingHelpers.test.js`.
- AJ.3 `index.html`, as in the table.
- AJ.4 `assembly/math.ts`: "The volatility must be above the crashes' own:
  raise it, or make crashes rarer or smaller". `build/` is rebuilt by the user.
  - Tests: `tests/unit/assembly/math.test.js`,
    `tests/integration/orchestrator-worker-wasm.test.js`.
- AJ.5 `index.html`, `ltvSlider`: `type="range"`, the same `strategy-slider`
  class as the results' slider, its value and leverage beside it as in v0.2.0.
  `setInputLocked` (`scripts/calculatorHandler.js:74`) disables a slider as it
  does a dropdown: `readOnly` has no effect on one. The three
  `strategy-slider--danger`, `--warning` and `--default` styles are gone:
  nothing set them. The old colours don't come back: they judged the visitor's choice (§5.3.8).
  - Tests: `tests/unit/modeToggle.test.js`: it is a slider, 0 to 99 by 0.1 in
    Custom mode, disabled at 40 in Standard mode.
- Docs: `docs/DataFlow.md` (math, Configuration): the inputs and their
  conversion.
- Helpers and patterns: `scripts/crashInputs.js` keeps the conversion in one
  place; the slider reuses the results slider's class and the lock
  `setInputLocked` has for dropdowns. No GoF pattern applies.

### AK. Standard mode's market (AK.1 to AK.5)

**What was reported:** at Standard mode's defaults, Ruin is very low for plain
DCA and only about 1% at 40% LTV, so more leverage looks better at no risk.

**What the review found** (2026-12-31):

1. **`d0a346b` made Ruin collapse.** It raises the ordinary months' drift by
   what crashes cost and takes the crashes' variance out of their volatility
   (`assembly/math.ts:44-81`), so adding crashes no longer changes the whole
   market's return or volatility. It also replaced a typical 20% crash every 8
   years by a 5% one every 5 years (`config.js:75-79`).
2. **The adjustment's arithmetic is right for inputs that include crashes.**
   It gives the ordinary months 12.93% volatility, against the 12.92% in Wu's
   Table II (as recorded when the paper was read for #13; not reread, the PDF
   refused the fetch), and `math.test.js` ("keeps the whole market at the
   growth and volatility inputs") checks mean and spread over 120,000 months.
3. **What it preserves is a kind market.** 1962 to 1997 leaves out 1929, 2000
   and 2008. Over those years the S&P 500 returned 12.57% a year on average,
   dividends and crashes included, inflation averaged 4.8% and prime 8.5%;
   the page pairs that return with 3.5% and 6%.
4. **The market earns more a year than the page says (AK.2).** `math.ts:52` uses
   growth / 12 as a continuous rate: 12.64% becomes e^0.1264 − 1 = 13.47% a
   year. The page calls it the expected return per year.
5. **The rest of the account step is right as read:** interest, deposit,
   margin sale, buying power, minimum equity, the deflator and the outcomes.

Estimates of Ruin after 30 years, nominal inputs, results in today's dollars.
They are hand arithmetic, not simulated: plain DCA's final wealth is taken as
log-normal with its own mean and variance, and margin calls, which add Ruin,
are left out.

| Market | Plain DCA | 40% LTV |
| --- | --- | --- |
| Before `d0a346b`: 10.1% return, 16.1% volatility, crashes on top | 6.6% | 14% |
| Today: 12.64% and 13.75%, crashes inside | 0.4% | 1.4% |
| Today's figures, compounded correctly | 0.7% | 2.6% |
| Wu's crashes on top of 12.64% and 13.75% | 1.4% | 4.2% |
| S&P 500, 1928 to 2025: 11.86% and 18.2%, crashes inside | 7% | 13% |
| Not taken: Wu's 13.67% and 12.92% without crashes, a 15% crash every 8 years | 2.5% | 7% |
| **Chosen (AK.3):** 14.29% and 14.53% without crashes, that fit's own jumps | 8% | 14% |

Sources, fetched 2026-12-31:
[Damodaran's yearly returns](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/histretSP.html),
[CPI](https://www.usinflationcalculator.com/inflation/consumer-price-index-and-annual-percent-changes-from-1913-to-2008/),
[prime rate](https://fred.stlouisfed.org/data/MPRIME). The averages are
arithmetic on them. 18.2% is the volatility at which the 11.86% average and
the 10.02% compounded return agree.

**The fit chosen (AK.3),** found 2026-12-31:
[arXiv 2309.05977](https://arxiv.org/abs/2309.05977), Table 7.2, a Merton fit
to CRSP's whole US market, 1926 to 2014, dividends included, in real terms.

- Ordinary months: 14.53% volatility (reported) and a 9.92% real drift, which
  is derived: the reported 8.17% includes jumps, plus the 1.75% they cost.
- Jumps: one every 2.9 years, −7.0% on average (log), with a spread of 19.2%.
  About 36% of them are rises.
- Its figures are real: the page's 3.5% inflation is added to run it.
- Read in the paper 2026-12-31 (Zhang and Dang, 2023): the table's values, eq.
  (2.2), which subtracts λκ from μ, and section 7.1 (CRSP, daily, dividends
  included, deflated by CPI). The paper doesn't state that the parameters are
  annual; its yearly time step implies it. The table is reproduced from an
  earlier paper, not identified.

`config.js` then holds growth 14.29 (0.0992 + ln 1.035 = 0.1336, and
e^0.1336 − 1), volatility 14.53, λ 0.3483, μ −0.0700, σ 0.1924. The crash
inputs open on 2.9 years, 6.8% and 27.1%. With AK.1's rule the whole market
returns about 11.9% a year at 18.8% volatility (arithmetic, nominal), against
11.86% for the S&P 500 over 1928 to 2025. Ruin, by the same hand estimate, is
about 8% for plain DCA and 14% at 40% LTV. Skipping the ordinary draw in a
crash month, which the paper doesn't do, costs about 0.4% a year of that
return.

It holds the crashes of 1929, 1987, 2000 and 2008, and its return, volatility
and jumps come from one fit, so nothing is counted twice. Its typical jump is
about 7%, not 15%.

**The choice made (AK.1):**

```mermaid
flowchart LR
    subgraph Now["Today: inputs include crashes"]
        A1["return, volatility<br/>of the whole market"] --> A2["take the crashes' share out"] --> A3["add crashes back"] --> A4["whole market = inputs"]
    end
    subgraph Next["AK.1, chosen: roll the crash first"]
        B1{"crash this month?"} -- "yes, 1 in 35" --> B2["the crash's return,<br/>no ordinary draw"]
        B1 -- no --> B3["an ordinary draw, at the<br/>crash-free return and volatility"]
    end
```

The risk: with figures that already include crashes, AK.1 counts them twice.
So the figures must exclude them, as AK.3's do.

**What each version drew:** up to `d0a346b`, every month had an ordinary draw,
and a crash month was multiplied by the crash as well; no version skipped the
draw. The crash was 15% to 30%, evenly spread, 1 month in 96, from `27f0d12`
(v0.2.0) to `cd88e35`, which made it a typical 20% at the same frequency.

**The research:** finished; notes in
`temp/research_notes/Jump diffusion excluding crashes/`. The one alternative,
offered and not taken: crash and ordinary months counted from the US market's
monthly record since 1926 (11 months fell 15% or more, 20% on average).

**The work:**

- AK.1 `assembly/math.ts`: `sim_gbm_merton_const_const` rolls the crash and
  returns its factor, else the ordinary draw. The preparation stops taking out
  the crashes' share, and the error on too low a volatility goes with it.
  Tests: `math.test.js`, a crash month's return is the crash's alone, and the
  other months keep the inputs; `orchestrator-worker-wasm.test.js`, the error's
  test goes.
- AK.2 `assembly/math.ts`: the yearly return is converted with ln(1 + g).
  Tests: `math.test.js`; the integration test's "exp(10% / 12)" figures.
- AK.3 `config.js`: the five figures and their source. Tests:
  `copywritingHelpers.test.js`, `providerSelection.test.js`,
  `crashInputs.test.js`, `math.test.js`.
- AK.4 `tests/integration/orchestrator-worker-wasm.test.js`.
- AK.5 `index.html`, the lines below; `scripts/copywritingHelper.js`: a helper
  for the return with crashes included, and `getSpreadText` uses it, to one
  decimal. As written it subtracts 12.64 − 7 unrounded, which by floating-point
  arithmetic should print 5.640000000000001% (not seen on the page).
- Docs: `docs/DataFlow.md` (math, Configuration, and the inputs' defaults).
  `build/` is rebuilt by the user.
- Helpers and patterns: that one helper; the rest is code removed.

**The copy, before and after (AK.5)** (`index.html`; `[n]` is a figure filled
from `config.js`):

| Where | Before | After |
| --- | --- | --- |
| `:184` crash frequency, last sentence | The default is a fit to the S&P 500, 1962 to 1997 (Wu, 2003). | The default comes from a fit to the US stock market, 1926 to 2014 (reported in Zhang and Dang, 2023). |
| severe crash, last words | about 1 in 4 at the defaults. | more than 1 in 3 at the defaults. |
| `:261` return | The market's expected return per year, crashes included. With crashes on, the simulator raises the routine months' drift by what the jumps cost on average, so the whole keeps this return. [12.64%] is a fit to the S&P 500, 1962 to 1997 (Wu, 2003). | The market's expected return per year, before crashes. With crashes on, the market returns less: in Standard Mode, [14.29%] before crashes is about [11.9%] with them, according to the model. The default comes from the same fit as the crashes, with inflation added. |
| `:269` volatility, from the second sentence | It includes the jumps: with crashes on, the simulator takes their share out of the routine months. [13.75%] reflects a typical S&P 500 baseline. | It describes the months without a crash: with crashes on, the market swings more. [14.53%] comes from the same fit as the return. |
| `:394` GBM's μ | where μ is the annual expected return of the diffusion component, | where μ is the expected return per year before crashes, as a continuous rate (the logarithm of 1 + the return), |
| `:408` jump, first words | When one arrives, securities are multiplied by | When one arrives, it is the month's whole move: securities are multiplied by |
| `:409` no jump | Without a jump, the month proceeds with the oscillator alone. | unchanged |
| `:413` Standard Mode's jumps | Standard Mode's jumps are a fit to the S&P 500, 1962 to 1997 (Wu, 2003). Most are mild: according to the model, one that costs [15%] or more comes about every [43] years. Deeper falls build up over several bad months. | Standard Mode's jumps come from a fit to the US stock market, 1926 to 2014 (reported in Zhang and Dang, 2023). Most are mild: according to the model, one that costs [15%] or more comes about every [9] years. The deepest falls build up over several bad months. |
| `:417` Important | the expected return and volatility inputs describe the whole market, crashes included. Jumps cost money on average and add swings of their own, so the simulator raises the oscillator's drift and lowers its volatility to make room for them. Jumps added on top of those inputs would count crash risk twice. | the expected return and volatility inputs describe the months without a crash. Jumps cost money on average and add swings of their own, on top of those inputs. Figures that already include crashes would count crash risk twice. |
| `:452` Market Growth | [12.64%] per year — Expected return of the S&P 500, crashes included, from a jump-diffusion fit to 1962 to 1997. See the jump-diffusion calibration reference below. | [14.29%] per year — Expected return of the US stock market before crashes, from a jump-diffusion fit to 1926 to 2014. With crashes, about [11.9%]. See the jump-diffusion calibration reference below. |
| `:453` Volatility | [13.75%] per year — From the same fit, jumps included. Annual returns distribute around the mean with this volatility, capturing observed market cycle behavior. | [14.53%] per year — From the same fit, jumps excluded. In years without a jump, returns distribute around the mean with this volatility, capturing observed market cycle behavior. |
| `:460` | calibrations of the S&P 500 | calibrations of the US stock market |
| `:485` spread | borrowing at [7%] to invest at [12.64%] captures the [5.64%] spread | borrowing at [7%] to invest at [11.9%], crashes included, captures the [4.9%] spread |
| `:501` reference, now linked to arXiv 2309.05977 | S&P 500 Jump-Diffusion Calibration: Standard Mode's return, volatility and jumps come from Liuren Wu's fit to daily S&P 500 returns, 1962 to 1997 (Jumps and Dynamic Asset Allocation, 2003). The [12.64%] return includes the jumps, and [13.75%] is the volatility of routine months and jumps together. | US Stock Market Jump-Diffusion Calibration: Standard Mode's return, volatility and jumps come from one fit to daily returns of the US stock market, dividends included, 1926 to 2014, reported in Zhang and Dang (2023, Table 7.2). The fit is in real terms: the [14.29%] return is its drift between jumps plus [3.5%] inflation, and [14.53%] is the volatility between jumps. |

The figures, by hand from the five in `config.js` (modelled, nominal): a month
has a crash with probability 1 − e^(−0.3483 / 12) = 2.86%, whose mean factor is
e^(−0.07 + 0.1924² / 2) = 0.9498; an ordinary month's is 1.1429^(1/12) =
1.0112. The mean month is 1.00944, or 11.9% a year. A 15% drop is a log-return
of −0.1625, 0.481 standard deviations below the mean: 31.5% of jumps, one every
9 years. Above zero: 35.8%.

Brandbook: §1.3.1, from "this return already has the crashes in it" to seeing
what crashes cost. §1.3.2, product page, a micro-manual. §1.3.3, one fit gives
the return, the swings and the crashes, and the page shows the return before
and after them. §1.3.4, the figures above, deduced from the fit; the fit is
cited as reported, since the paper takes its table from an earlier one. §1.3.5,
§3.1.1 carries every line; no new scene or joke, since each line replaces one
that became false. §1.3.6, no "you", no instruction (§5.3.4), no mention of the
old fit (§5.3.7).

### AL. The difference chart goes (AL.1 to AL.3)

As written:

- AL.1 The chart's div, its drawing, its title and axis texts, and the
  difference bins of `assembly/stats.ts` are gone. The histogram's bars are
  drawn in `renderHistogram` again: the helper both charts shared had one
  caller left.
- AL.2 The cards' averages are gone, with their style and the per-outcome
  averages of `assembly/stats.ts`. Each level keeps one figure,
  `meanDifference`: the average over all markets, which the impact line shows.
  `stats.wasm`'s output has it after the median, so the page needs the rebuilt
  `build/stats.wasm`.
- AL.3 The line left Outputs; no line replaces it.
- Tests: `stats.test.js` (the average on ten markets, 131.5, where the medians
  differ by 20; a negative one; in real dollars), `copywritingHelpers.test.js`,
  `chartContainer.test.js`, `simulationOrchestrator.test.js`,
  `orchestrator-worker-wasm.test.js`. Docs: `docs/DataFlow.md`, stats.wasm,
  Difference.

### AE. Why the defaults show almost no 💀 (evidence for the 💀 page check)

Scope: Standard mode's defaults (`config.js`: margin call at 60%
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
  (`index.html:416`, `:503-505`) follow in the same commit.
  Recommended: the simulator's question is about account mechanics, and
  every new oscillator multiplies the composites.