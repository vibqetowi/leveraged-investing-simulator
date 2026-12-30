# Plan

Goal: **release `v1.0.0`, the first version built on the new premise,
leveraged DCA, whose results keep the page's promise.** What the release
needs is on `dev`; what is left is GitHub's text, your page checks and
the merge. The page asks one question: given a margin account, a monthly
budget and a horizon, how do the odds of ruin and of beating DCA change
as more of each purchase is borrowed (`index.html:61-65`)? A **simulated
market** is one made-up history of monthly market moves over the whole
period, 360 of them at 30 years.

State, checked 2026-12-30: `dev` at `ffd0172`, pushed (equal to
`origin/dev`), 36 commits ahead of `origin/main` and 0 behind. The
release's pull request, #27, now says `v1.0.0`; both its jobs, `test`
and `performance`, passed. Uncommitted: AD, written (`package.json`,
`package-lock.json`, `.npmrc`, `tests/helpers/loadApp.js`, docs), the docs
review (README, `docs/`) and `CLAUDE.md` as the setup wrote it; message in
`temp/commit-message.txt`. AD's test fix hasn't been run. J's three
source files (the survival report, Wu's and Hanson & Westman's PDFs) are no
longer in `temp/`; what J uses of them is written out in J.

**The wait at 200,000 markets, measured:** 28 to 61 s at 30 years and 46
to 100 s at 50, depending on CI's machine
([architecture review, 8](architecture-review.md#8-time)).

## Commits

- **AD. Pin the dev dependencies to exact, audited versions** (AD.1 to
  AD.6), #32: written, uncommitted; `npm audit` finds nothing. CI's run on
  the push is the first test of AD.6.
- **AF. Fill in the borrowing rate in the page's assumptions** (AF.1,
  AF.2), #30: next, before the release; signed off; waiting for
  `/go AF`. The line reads "Prime rate  plus lender spread  equals
  annual cost", without its three figures.
- **Pull request `dev` into `main`, release `v1.0.0`**: #27, once its
  text is replaced, its checks pass and your page checks are done.

After the release:

- **AG. Remove dead code and trim the deployed site** (AG.1 to AG.3),
  #31: first after the release; signed off.
- **AC. Leveraged minus plain DCA, market by market** (AC.1, AC.2), #29:
  after AG; signed off. AC.2's chart title and Outputs line come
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

- Commit and push AD, the docs review with it. CI runs the tests.
- Type `/go AF`. If CI fails on AD, its fix comes first.
- Type `/gh` once AF has landed: #27's text gets the lines closing #32
  (written in `temp/gh/pr-release.md`) and #30.
- In `.claude/agent-profile.json`, which only you may write, replace
  `commands` and `interpreters`, which the hooks no longer read, with
  `"checks": ["npm test"]`. A `/test` then runs the suite; today it has
  nothing to run.

Checks of what has landed, on the page (`npm run dev`), before the
release; tell me which fail:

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
- `/go AG`, then AC, then H, with `npm run asbuild` after each of the
  last two (AC changes `assembly/stats.ts`, H
  `assembly/math.ts`; the tests load the committed `build/`).

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| Count | The release keeps 200,000 markets per Calculate. | [x] | Your answer: keep it. You gave it on a figure of 35 s at 30 years; other CI runs of the same code took up to 61 s (above). Lowering it is one line of `config.js` (`SIMULATION_COUNT`); the wait scales with it. | |
| Scope | The release holds what is on `dev`; AC, H, J, D and I come after it. | [x] | Your instructions: only the critical path goes in a release. J.1's bug (crash risk counted twice) is in the live v0.3.0 too, so releasing without it makes nothing worse. | |
| Version | The release is `v1.0.0`, not `v0.4.0`. | [x] | The simulator now tests a different strategy (borrowing a share of each purchase, instead of holding the portfolio at a set LTV), so its results can't be compared with 0.x's. J, after the release, moves every number on the page again, so the release text keeps its Known limitation. | |
| AD.1 | `package.json` names each dev dependency's exact version: the one `npm audit fix` installed, and for `jsdom` AD.6's. | [x] | Your instruction. | |
| AD.2 | `package-lock.json`'s root entry names the same exact versions. | [x] | Follows from AD.1: `npm ci` refuses a lock whose root disagrees with `package.json`. | |
| AD.3 | `.npmrc` with `save-exact=true`, so a later `npm install <pkg>` saves an exact version. | [x] | Your answer. Without it the next install writes a `^` range again. | |
| AD.4 | No `overrides` block; `package-lock.json` alone pins the transitive packages. | [x] | Your answer. `npm ci` installs the lock exactly; overrides would be a second copy. | |
| AD.5 | AD lands before the release. | [x] | Your instruction ("you must"). The lock change is already on `dev`'s worktree, and the release's pull request takes whatever `dev` holds; its check is the same `npm test`. | |
| AD.6 | `jsdom` goes from 25.0.1 to 31.3.0, which clears the 2 high-severity findings left. | [x] | Your answer, "run npm audit fix": only its `--force` form fixes them, and it installs this version. | |
| AF.1 | The Standard Mode "Borrowing Rate" line shows its prime rate, spread and total. | [x] | Bug fix (AF in full). | |
| AF.2 | AF lands before the release. | [x] | Your answer. The live page has had the blanks since v0.2.0; the fix is small and rebuilds no WASM. | |
| AG | Dead code goes, and tests, tools and `CLAUDE.md` leave the deployed site, right after the release. | [x] | Your answer. Before H, which rebuilds `build/`: without `math.*` there is less to rebuild. No number on the page changes. | |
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

### AD. Pin the dev dependencies to exact, audited versions (AD.1 to AD.6)

**Result of the install** (your runs of 2026-12-30, 16:16): `npm audit`
finds 0 vulnerabilities; `npm test` on `jsdom` 31.3.0, before AD.6, failed
59 of 135 tests, all in the unit tests that load the page (AD.6 below).

**What `npm audit` found before it:** 2 high-severity findings, one cause. `jsdom` 25.0.1 brings in `parse5`
7.3.0, which throws on two consecutive low surrogates; patched in 8.1.1
(https://github.com/advisories/GHSA-wp8c-jm64-5g84, read 2026-12-30). Only
the unit tests use it, on this repo's own `index.html`
(`tests/helpers/loadApp.js`), so nothing outside can trigger it here.

`jsdom` 31.3.0 asks for `parse5` `^8.1.1` and Node `^22.22.2 || ^24.15.0
|| >=26.0.0` (https://registry.npmjs.org/jsdom/31.3.0, read 2026-12-30);
this machine and CI run 26.

What `npm audit fix` changed in the lock, before the `jsdom` install:

| Package | Before | After | Pulled in by |
| --- | --- | --- | --- |
| `vite` | 8.3.6 | 8.4.5 | `package.json` (dev server) |
| `rolldown` and its 15 platform bindings | 1.2.16 | 1.5.1 | `vite` (`~1.5.1`) |
| `@rolldown/binding-wasm32-wasi` (new, optional) | none | 1.5.1 | `rolldown` |
| `@oxc-project/types` | 0.156.0 | 0.163.0 | `rolldown` |
| `@rolldown/pluginutils` | 1.0.1 | 1.1.2 | `rolldown` |
| `postcss` | 8.5.32 | 8.5.35 | `vite` |
| `source-map-js` | 1.2.2 | 1.3.0 | `postcss` |
| `napi-windows-process-start-time` (new, optional, Windows) | none | 0.1.0 | `vite` |
| `ws` | 8.21.3 | 8.23.4 | `jsdom` (tests) |

Unchanged: `assemblyscript` 0.27.37, `vitest` 5.1.0. `jsdom` 31.3.0 (AD.6)
no longer depends on `ws`.

**Downstream, checked against the lock:** `vitest` and `@vitest/mocker`
accept `vite` `^8.0.0`; `vitest` accepts any `jsdom`; `vite` 8.4.5 asks for
Node `^20.19.0 || >=22.12.0`, as 8.3.6 did. The repo has no
`vite.config.js`.
None of these packages reaches the live site: the Pages deploy runs
`npm ci` but uses only `asc` (`assemblyscript`, unchanged), and serves
static files. Untested until your run, and CI's on the push.

**Diagram AD-pin, where each version is fixed:**

```mermaid
flowchart LR
    P["package.json: exact direct versions (AD.1)"] --> L["package-lock.json: every version, transitive included"]
    L --> C["npm ci (CI, Pages, README): installs the lock exactly"]
    N[".npmrc save-exact (AD.3, recommended)"] --> P
    O["overrides (AD.4, not recommended):<br/>a second copy of the lock's transitive versions"] -.-> L
```

- AD.1 `package.json`: `devDependencies` become `"assemblyscript":
  "0.27.37"`, `"jsdom": "31.3.0"`, `"vite": "8.4.5"`, `"vitest": "5.1.0"`: your
  install writes them.
- AD.2 `package-lock.json`: `packages[""].devDependencies`, the same four
  strings, and `jsdom`'s new packages: the same install.
- AD.3 `.npmrc`: `save-exact=true`.
- AD.4 No `overrides` block.
- AD.5 Docs: `docs/DEVELOPMENT.md`, Environments, Dependencies: the exact
  versions, that `package.json` pins the direct ones and the lock every
  other, and that a version moves only in a commit that changes both.
  README, Requirements: the tests' Node minimum becomes `jsdom`'s.
  #27's text gets a line closing #32.
- AD.6 `tests/helpers/loadApp.js`: the stubs and the app's scripts load in
  `beforeParse`, which `jsdom` runs before it parses the page
  (https://raw.githubusercontent.com/jsdom/jsdom/main/lib/api.js, read
  2026-12-30). Loaded after the constructor, they missed
  `DOMContentLoaded`: every failure shows a page whose start-up code
  never ran (`loanPeriod` blank, buttons without listeners). Unverified
  until a run: that `window.eval` works inside `beforeParse`; the docs
  don't say.

### AF. Fill in the borrowing rate in the page's assumptions (AF.1, AF.2)

`index.html:448` reuses the ids `prime-rate-tooltip`,
`spread-rate-tooltip` and `interest-rate-tooltip` of the input tooltips
(`index.html:238`, `:245`). The page fills each id with `getElementById`
(`scripts/calculatorHandler.js:600-610`), which returns the first element
only, so the three figures at `:448` stay empty. Found by reading the
code; not looked at in a browser.

- AF.1 `index.html:448`: the ids become `prime-rate-assumptions`,
  `spread-rate-assumptions` and `interest-rate-assumptions`, as the lines
  below it are named; `scripts/calculatorHandler.js`: three entries fill
  them. No wording changes. Tests: `tests/unit/copywritingHelpers.test.js`:
  no id appears twice in the page, and the three figures are filled in
  from the defaults (6, 1 and 7%).

### AG. Remove dead code and trim the deployed site (AG.1 to AG.3)

- AG.1 Delete `scripts/simulationWorkerNode.js`: the tests use
  `tests/helpers/simulationWorkerNode.js`, which has diverged from it.
  Delete the `summaryCurrentLtv` lines of `updateSummary`
  (`scripts/calculatorHandler.js:325`), whose element `index.html`
  doesn't have. Tests: `tests/unit/copywritingHelpers.test.js` loses its
  `expectedWealth` values and 20,000-scenario comments, which describe
  nothing in `scripts/` any more.
- AG.2 Delete `asbuild:math` (`package.json`) and `build/math.*`, which
  nothing loads. Docs: the README's Production step 4, `build/README.md`
  and `docs/architecture-review.md`, section 6.
- AG.3 `_config.yml`: exclude `tools/`, `tests/`, `CLAUDE.md`,
  `vitest.config.js` and the two root `vitest-*.json` reports.

### AE. Why the defaults show no 💀 (evidence for the 💀 page check)

Scope: Standard mode at its defaults (`config.js`: margin call at 60%
LTV, highest purchasing LTV 40%, borrowing at 7% nominal, inflation
3.5%, growth 12.64%, volatility 13.75%, the 1/96 jump of −15% to −30%),
checked at `ffd0172`, against your screenshot of the 40% level
(`temp/weird-results.png`).

**The Sucker block ends sharply at about $340,000. This is the
break-even market, not a bug.** Leverage beats plain DCA in a market
whose return is above the 7% interest on the loan, and loses to it in
one whose return is below. At break-even, the leveraged run and plain
DCA end with the same wealth. A market returning exactly 7% nominal
(about 3.4% real) gives plain DCA about $336,000 in today's dollars
after 30 years: $500 a month plus the $10,000 deposit (modelled; my
arithmetic). So a leveraged run that ends below that was in a market
too weak for the loan, and is Sucker. One that ends above it was in a
market strong enough, and is Profit. The stacked height of the bars is
smooth across both edges, so the level's runs form one distribution,
and the colours only split it. The thin Sucker tail out to $800,000 is
markets where the path hurt the leveraged run: a margin call sold at
the low, or buys were skipped while the LTV sat at the threshold
(`assembly/math.ts:112-113`, `:157-160`).

**Why there is no 💀 at the defaults, from the code:**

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
4. After a wipe-out, each $500 deposit repays debt first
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

- AC.1 `assembly/stats.ts`: the median of each run's real final wealth
  minus plain DCA's in the same market. `scripts/simulationOrchestrator.js` reads it;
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
Plain DCA's 94% survival comes from these numbers (a modelled figure,
the page's own run).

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
