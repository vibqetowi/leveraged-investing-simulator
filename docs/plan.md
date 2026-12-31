# Plan

Goal: **release the market whose crashes cost something, then clean up.** The
page asks one question: given a margin account, a monthly budget and a horizon,
how do the odds of ruin and of beating DCA change as more of each purchase is
borrowed (`index.html:62-66`)? A **simulated market** is one made-up history of
monthly market moves over the whole period, 360 of them at 30 years.

State, checked 2026-12-31: `v1.0.0` is released, tagged (`b17f45d`) and
deployed. `dev` is at `3c27b12` (the design docs match the simulator), pushed,
its CI tests passed (run 53037489276). `origin/main` holds nothing `dev`
lacks, and no pull request is open. Uncommitted: AM and AN, below.

## Commits

- **AM. Clean up what nothing uses** (AM.1 to AM.4): written, uncommitted,
  `build/` rebuilt (`sim.wasm` unchanged); CI tests it on the push. No issue.
  Message: `temp/commit-message-AM.txt`.
- **AN. Caches go under `temp/`, and the old test reports go** (AN.1, AN.2):
  written, uncommitted; CI tests it on the push. No issue. Message:
  `temp/commit-message.txt`.
- **The pull request** `dev` → `main`, the release after `v1.0.0`: next, once
  both have landed, CI passes and the page is checked (Your steps). It holds
  the comparison with plain DCA in the same market (`a636203`, `6773471`:
  #29), the crash inputs and the slider (`cd88e35`, `6773471`: #18, #35), the
  market (`d0a346b`, `4484bbf`: #13, #36), the "<0.1%" share (`8927f22`), the
  docs (`3c27b12`), AM and AN. It closes those issues.

## Awaiting sign-off

Nothing.

## Your steps

### Now

- Commit AM, then AN, and push.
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
| AM.1 | The two market models' names lose the `_const` of the deposits. | [x] | Your answer: the deposit part of the names is cut. | |
| AM.2 | The hidden GARCH and Heston inputs and their defaults are deleted. | [x] | Your answer. Neither model exists, and nothing reads the values. | |
| AM.3 | `index.protondoc` is deleted. | [x] | Your answer. It is empty and nothing refers to it. | |
| AM.4 | `resolveProviderId` stops refusing every ID but 0 and 1. | [x] | `PROVIDER_ID_MAP` already refuses an unknown pair, and `math.ts` an unknown ID. | |
| AN.1 | Vitest and Vite write their caches under `temp/cache/`. | [x] | Your answer, "do now". development-shared.md, Generated files. | |
| AN.2 | `vitest-report.json` and `vitest-summary.json` are deleted, and a test guards against output outside `temp/`. | [x] | Your answer, "do now". Nothing writes or reads them. | |

## The items in full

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

### AM. Clean up what nothing uses (AM.1 to AM.4)

- AM.1 `assembly/math.ts`, `config.js`: `sim_gbm_none_const` and
  `sim_gbm_merton_const`, their IDs in `SIMULATOR_IDS`, and no
  `depositModel`. You rebuild `build/`. `docs/DataFlow.md` follows.
- AM.2 `index.html`, `config.js`, `scripts/calculatorHandler.js`: the inputs,
  their defaults and what filled and locked them. The two disabled dropdown
  options stay (long-term project 6). The test that they stay hidden goes.
- AM.3 `index.protondoc`: you delete it, with `git rm`. Its gap audit row is
  gone.
- AM.4 `scripts/calculatorHandler.js`, `resolveProviderId`.
  - Tests, `tests/unit/config.test.js`: the pairs' IDs, and Standard mode's
    own. An unknown pair and an unknown ID are already tested
    (`providerSelection.test.js:47`, `math.test.js:349`).
- With them, a test comment that cited a doc that no longer exists.

### AN. Generated files under `temp/` (AN.1, AN.2)

- AN.1 `vitest.config.js` and a new `vite.config.js`: `cacheDir`, a top-level
  option of Vite's, relative to the project root
  ([Vite](https://vite.dev/config/shared-options)), which Vitest uses too
  ([Vitest](https://vitest.dev/config/cache)); with both files there, Vitest
  reads only its own ([Vitest](https://vitest.dev/config/)). All read
  2026-12-31. Whether Vitest adds a folder of its own inside isn't documented;
  either way it is under `temp/`. `_config.yml` keeps the new file off the
  site.
- AN.2 You delete the two reports, with `git rm`, and the old
  `node_modules/.vite`. `tests/unit/generatedFiles.test.js` checks both
  settings and the tools' default places. Docs: DEVELOPMENT.md, Generated
  files, and the README's layout.
