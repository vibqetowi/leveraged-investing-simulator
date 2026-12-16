# Plan

Goal: **release `v1.0.0`, the first version built on the new premise,
leveraged DCA, whose results keep the page's promise.** The order is the
shared markets (AD, then AE), then the removal of Claude's credit, then
the pull request. The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? The
code that answers it is on `dev`, with the backend's tests and the
benchmark you asked for before any pull request. Your instruction
(2026-12-16) comes next: draw one large set of simulated markets once, and
vary only the leverage over it. It carries the fix of the histogram defect
you found. Then the release, and the other commits after it. A
**simulated market** (one "path") is one made-up history of monthly market
moves over the whole period, 360 of them at 30 years. The page compares
each level with plain DCA and judges none (Rule 2,
[DEVELOPMENT.md, What the project is for](DEVELOPMENT.md#what-the-project-is-for));
the docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-16: `dev` at `c0c87a4`, pushed, 30 commits ahead of
`origin/main` and 0 behind. The release's pull request, #27, was opened
before the shared markets joined the release: it still says `v0.4.0`, and
nothing stops it from being merged early until it is a draft (Your steps).
Its tests and benchmark passed on `c0c87a4`.
Uncommitted: this plan, `docs/long_term_plan.md` and
`docs/architecture-review.md`. The issues on
`dev` close when the release reaches `main` (`temp/gh/pr-release.md`
lists them). The open work's issues: H #18, J #13, D #12; AE does #20
too, and has no issue of its own yet, nor has AC (drafts:
`temp/gh/new-AE.md`, `temp/gh/new-AC.md`).
`temp/histogram-looks-like-nonsense/` (your two screenshots) is AE.6's
evidence; `temp/survival-rate-report.md` (another session's study of the market
model) and `temp/wu-2003.pdf`, `temp/hanson-westman-2002.pdf` are J's
evidence.

## Commits

- **AD. The design describes one set of markets for every level** (AD.1,
  AD.2): next, waiting for `/go AD`. Docs only, first, as
  [DEVELOPMENT.md](DEVELOPMENT.md#design-docs-lead-the-code) asks of a
  feature.
- **AE. Every level runs on one set of 200,000 markets** (AE.0 to AE.7):
  after AD. Each market is drawn once and all 21 levels run through it;
  the histogram stops moving with leverage.
- **Remove Claude's credit from the history** (no commit of its own):
  after AE, since it needs nothing uncommitted. Claude-Code-Setup's tool
  for it is committed and pushed. Every commit's author is already
  `vibqetowi`; the 30 credited ones, from `81ef2ff` on, lose their
  `Co-Authored-By: Claude` line. Never with
  `git filter-branch`. `v0.1.0` to `v0.3.0` don't have the line, so they
  and their tags keep their hashes; `81ef2ff` is `main`'s tip, so `main`
  and `dev` are force-pushed together, and the site redeploys. Run in a
  fresh clone under `temp/`, checked before the push. Before the release,
  so that the release isn't rewritten too.
- **Pull request `dev` into `main`, release `v1.0.0`**: last, after the
  three above. It is #27, kept as a draft until then, because each push to
  `dev` runs the benchmark on it and AE needs those times. It is marked
  ready, then merged, once its checks pass on the rewritten commits and
  your page checks are done (Your steps).

After the release:

- **AC. Leveraged minus plain DCA, market by market** (AC.1, AC.2): first
  after the release; signed off. AC.2's chart title and Outputs line come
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

Nothing: AD and AE are signed off.

## Your steps

### Now

- Commit and push this plan, `docs/long_term_plan.md` and
  `docs/architecture-review.md` (`temp/commit-message-docs.txt`).
- Type `/go AD`. Diagrams AE1 and AE2 (AE in full) show the design it
  writes down.
- Type `/gh` to open the issues of AE and AC and correct #20
  (`temp/gh/`). AE's commit needs its issue's number; it closes #20 too.
- Make #27 a draft, signed in as `vibqetowi`: on its page, right sidebar,
  under "Reviewers", "Convert to draft"
  ([GitHub docs](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/changing-the-stage-of-a-pull-request),
  read 2026-12-16). A draft can't be merged; its checks still run.

### After AE's code is written

- Run `npm run asbuild` (AE changes `assembly/`, and the tests load the
  committed `build/`), then commit and push what that round names.
- Read the benchmark's times on #27 for 200,000 markets: today's version
  takes 7.2 s for 10,000 at 30 years, on CI's machine. Then time one
  Calculate on your phone. If the wait is too long, the count is one line
  of `config.js`.

### After AE is on `dev`

- With nothing uncommitted, type `/rm-claude-credit` in a session here,
  and run the force push of `main` and `dev` it gives.
- Then type `/gh`: the agent posts `temp/gh/landed.md` as a comment on the
  14 landed issues whose text names `v0.4.0`, a commit hash that an
  earlier rebase or this rewrite replaces, or a project that has left the
  long-term plan (#4, #5, #7 to #11, #14, #16, #22 to #26). It waits for
  the rewrite so that it is posted once.

Checks of what has landed, on the page (`npm run dev`), before the
release; tell me which fail:

- The chart width: reload, Calculate, and both charts are as wide as the
  boxes above them, before touching the slider or the window.
- The histogram (#19), at the defaults, at 0% and at a leveraged level:
  the red bars add up to about the Ruin card's share (all of it when
  every Ruin run is below the 95th percentile). After AE, the grey
  outline doesn't move or change height as the slider moves, and dragging
  the chart sideways shows what lies beyond it.
- 💀 (#16), in Custom mode at a high purchasing LTV and a low margin
  call: a level with 💀 runs shows a fourth, black card and a black bar;
  a level without shows three cards.
- The run count (#21, #26): the Simulation Period goes up to 50 years
  (51 is refused with a message), and methodology Step 3 reads "runs the
  same 200,000 randomized market scenarios" after AE (10,000 before it).
- The minimum equity (#17): the Minimum Equity to Borrow input shows
  5000 after Margin Call Threshold, editable in both modes; in Custom
  mode an Initial Deposit below it gives every level the same results
  as 0% until net worth reaches it.

### Release `v1.0.0`, after the page checks

- Replace #27's title with "Release `v1.0.0`: leveraged DCA, every level
  on the same simulated markets", and its text with
  `temp/gh/pr-release.md`, which lists the chart width fix and the shared
  markets, and doesn't credit Claude. The agent adds AE's issue number to
  that file once the issue exists. The agent's `gh` account only has READ
  on this repo, and you opened #27.
- Click "Ready for review" in #27's merge box, then merge it with a merge
  commit, once both its jobs pass on the rewritten commits. After the
  merge, check in Actions that "Deploy Jekyll …" ran after Tests on
  `main`, then tag `v1.0.0`. `package.json` already says 1.0.0.

### After the release

- Download the `performance-report` artifact of the release's pull
  request and copy its JSON files into `tests/perf/baseline/`: they are
  what the next release is compared with. They land with the next
  commit.
- `/go H`, then `npm run asbuild` after that round (H changes
  `assembly/math.ts`; the tests load the committed `build/`).

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| Scope | The release holds what is on `dev`, plus AD and AE; AC, H, J, D and I come after it. | [x] | Your instructions: only the critical path goes in a release (2026-12-14), and the shared markets go in now (2026-12-16). J.1's bug (crash risk counted twice) is in the live v0.3.0 too, so releasing without it makes nothing worse. | |
| Version | The release is `v1.0.0`, not `v0.4.0`. | [x] | Your suggestion (2026-12-16), and I agree: the simulator now tests a different strategy (borrowing a share of each purchase, instead of holding the portfolio at a set LTV), so its results can't be compared with 0.x's. One cost: J, after the release, moves every number on the page again, so the release text keeps its Known limitation. | |
| AD.1 | DataFlow.md describes the design of AE. | [x] | Follows from your instruction and DEVELOPMENT.md, Design docs lead the code. | |
| AD.2 | DEVELOPMENT.md's rule that every run's every month is kept becomes: every market can be rebuilt from the seed, and statistics read every month as it is computed. | [x] | Your answer: rebuild from the seed. Keeping the markets and computing the accounts back from them would work too, but takes 576 MB at 200,000 markets and 30 years; the seed is one number and gives the same markets. Storing every level's months would take about 24 GB (my arithmetic). | |
| AE.0 | The markets are split among workers, one per core, in batches of 1,000; a worker draws a market once and runs all 21 levels through it (diagrams AE1 and AE2). | [x] | Your answer: the workers are there to divide the markets among the cores. Batches instead of one equal share each, because cores run at different speeds: a fast one takes more batches, and the results are the same whatever the number of cores. | |
| AE.1 | The engine draws each market once and runs every level through it. | [x] | Your instruction. Plain DCA is then the 0% level in the same market, so the copy of it each level carries today goes. | |
| AE.2 | One statistics step for all levels, with one set of histogram bins sized from plain DCA; the figures nothing reads go. | [x] | The bins: bug fix, the cause of the moving outline. The unread figures are #20's, which was to land with this. | |
| AE.3 | Workers stay alive across batches, and the WASM is compiled once. | [x] | Follows: starting a worker per batch would cost more than the batch. Findings 1 and 2 of the [review](architecture-review.md). | |
| AE.4 | All levels' results show together, and the first failure stops every worker. | [x] | Follows from AE.0. The message shown while only plain DCA was ready has nothing left to say; its lines are in AE in full. | |
| AE.5 | 200,000 markets per Calculate, each run at all 21 levels. | [x] | Your answer, down from 300,000. | |
| AE.6 | The chart opens on plain DCA's range at every level, at one scale, and scrolls sideways to what lies beyond. | [x] | Your answer: the scaling stays the same and the graph only scrolls. | |
| AE.7 | The probability axis shows one decimal. | [x] | Bug fix: its marks are half a percent apart and rounded to whole percents, so your screenshots read "3%, 2%, 2%, 1%, 1%". | |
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
| H.3.1 | `index.html:398`, the monthly jump trial, as drafted in H in full. | [x] | Your answer (2026-12-14): approved. | |
| H.3.2 | `index.html:399`, the jump size, as drafted; your aside "(standard models would typically use a normal or log-normal distribution … too lazy …)" is cut. | [x] | Your answer: approved, the cut included. H makes the aside's premise false. | |
| H.3.3 | `index.html:453`, Black Swan Frequency, as drafted. | [x] | Your answer: approved. | |
| H.5 | Custom mode shows each model's inputs only when that model is selected. | [x] | Your comment on the review's finding 5. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |

## The items in full

### AD. The design describes one set of markets for every level (AD.1, AD.2)

- AD.1 `docs/DataFlow.md`: the data flow (batches of markets, not one job
  per level), the state vector (no `dca_twin`), the monthly step (the
  market's move is drawn once, the account steps run per level), the
  contracts of sim, stats, worker and orchestrator, the histogram, the
  longest run (50 years, no buffer arithmetic) and the invariants. A
  margin-call statistic, when the page shows one, is a counter per run,
  never a flag per month.
- AD.2 `docs/DEVELOPMENT.md`, Efficiency. Before: "**The raw paths are
  kept.** The simulation records every run's every month, for maths still
  to come; it is never cut down to the totals the page shows today."
  After: "**Every market can be rebuilt.** One seed gives every market
  exactly, and each worker goes through every month of every market at
  every level, so maths still to come is computed there. The months aren't
  stored once read."

### AE. Every level runs on one set of 200,000 markets (AE.0 to AE.7)

**Today**, checked at `c0c87a4`: 21 workers, one per level, each draw the
same 10,000 markets again from one seed
(`scripts/simulationOrchestrator.js:180-205`), so 210,000 draws for 10,000
markets. Each worker writes about 450 MB
([review](architecture-review.md), section 7). Measured on CI's machine
(run 49853974430, 10 runs each): 7.2 s at 30 years, 11.2 s at 50.

**Why it is split by market.** Workers can share memory only on a
"cross-origin isolated" page
([MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer),
read 2026-12-16), which takes two response headers. GitHub Pages has no
way to set them: the request for it is open since 2022
([discussion 13309](https://github.com/orgs/community/discussions/13309),
read 2026-12-16). When a worker runs every level of its own markets, it
has nothing to share.

**Diagram AE1, how the work is split:**

```mermaid
flowchart LR
    T["today: one worker per level"] --> TX["every worker draws all 10,000 markets again"]
    S["one shared copy of the markets"] --> SX["needs headers GitHub Pages can't set"]
    C["one worker draws, the others get copies"] --> CX["576 MB a copy at 200,000 markets, 30 years"]
    M["split by market (your answer)"] --> MX["each market drawn once, all 21 levels run on it;<br/>nothing shared or copied"]
```

**Diagram AE2, what calls what, and what each hands over:**

```mermaid
sequenceDiagram
    participant H as calculatorHandler
    participant O as orchestrator
    participant W as workers (one per core)
    participant S as statistics (in one worker)
    H->>O: inputs
    O->>W: sim.wasm and stats.wasm, compiled once
    loop 200 batches of 1,000 markets
        O->>W: batch number, seed, all 21 levels
        W->>W: draw a market, run 21 levels through it, next market
        W-->>O: final net worth per market and level, monthly totals per level
    end
    O->>S: every batch's results (moved, not copied)
    S->>S: outcomes against 0% in the same market, medians, one set of bins
    S-->>O: 21 levels' results
    O-->>H: all levels at once, or the first error
```

**Figures** (my arithmetic): the statistics hold 21 × 200,000 final values,
34 MB. A 6% share is known to ±0.05 points instead of ±0.24 (one standard
error). **The wait is unknown.** The draws stay about as many (210,000
today, 200,000 after), but the account steps grow 20 times. If each step
cost what a whole step costs today, a 30-year run would take about 2.4
minutes on CI's machine (20 × 7.2 s); it should cost less, since today's figure
includes the draws, the recording and the copies. By how much is
unmeasured. The benchmark settles it before the release (Your steps).

- AE.1 `assembly/index.ts`, `assembly/math.ts`, `assembly/contracts.ts`: a
  run takes a batch number and every level's LTV schedule. It seeds the
  generator from the run's seed and the batch number (`Math.seedRandom`,
  [AssemblyScript 0.27.37](https://raw.githubusercontent.com/AssemblyScript/assemblyscript/v0.27.37/std/assembly/math.ts)),
  so results don't depend on how many cores ran it. `PROVIDERS` holds the
  market models; the account step is one function. The twin and the
  per-month recording go. Output: final net worth per market and level,
  and the totals of securities and debt per month and level. Tests:
  `tests/unit/assembly/math.test.js`: the hand-worked monthly steps read
  the totals of one market; the twin's cases go; every level's result
  equals the same level run alone.
- AE.2 `assembly/stats.ts`: every level's outcomes, survival, median,
  averages and histogram in one pass, plain DCA being level 0 of the same
  market. The bins: plain DCA's range (its lowest run to its 95th
  percentile) over `histogramBins`, with an edge at total real deposits,
  continued as far as any level's 95th percentile; with no spread, the
  width is total real deposits over `histogramBins`. The p90, mean,
  standard deviation, survivor count and mean net worth go (#20). Buffers
  are sized to the run. Tests: `tests/unit/assembly/stats.test.js`, its
  hand-worked cases on the new layout; the same plain DCA outline at
  every level.
- AE.3 `scripts/simulationWorker.js`: two messages, run a batch and
  compute the statistics, on modules the orchestrator compiled. Tests:
  `tests/helpers/simulationWorkerNode.js`,
  `tests/helpers/orchestratorHarness.js`.
- AE.4 `scripts/simulationOrchestrator.js`: the batch queue, at most one
  worker per core, every worker stopped on the first failure. The batches
  are joined in batch order, whichever finishes first, so the sums are the
  same on any machine.
  `scripts/calculatorHandler.js`, `scripts/copywritingHelper.js`: the
  results shown while only plain DCA was ready go, with their lines
  "⏳ Background Processing:" and "DCA baseline calculated. Simulating
  remaining leveraged strategies in the background..."; the button says
  "Calculating..." as today. Tests:
  `tests/unit/simulationOrchestrator.test.js`,
  `tests/integration/orchestrator-worker-wasm.test.js` (the same results
  at 1 worker and at several), `tests/unit/copywritingHelpers.test.js`.
- AE.5 `config.js`: `SIMULATION_COUNT` 200,000 and the batch size, 1,000.
  The buffer arithmetic (`requiredBufferValues`,
  `deriveMaxSimulationYears`) goes: the longest period is 50 years at any
  count. Tests: `tests/unit/config.test.js`;
  `tests/perf/pipeline.bench.js` times 10,000 markets too, to compare with
  today, and takes fewer samples at 200,000: its 10 could run past its time
  limit. Docs: the README, `docs/architecture-review.md`.
- AE.6 and AE.7, the chart: below. Rebuild `build/` (your step).

#### The histogram (AE.6, AE.7)

Drawing the markets once doesn't by itself stop the outline from moving:
the levels already run on the same markets. The bins are the cause, and
AE.2 replaces them.

**The runs don't move.** One seed goes to every level
(`scripts/simulationOrchestrator.js:159`, `:197`), and each leveraged run
carries a plain DCA account fed the same month's market factors and
deposit (`assembly/math.ts:174-180`). `tests/unit/assembly/math.test.js`
checks that this account at 40% ends where the 0% run does.

**The bins do.** `assembly/stats.ts:200-202` cuts each level's own range,
from its lowest run to its 95th percentile, into 100 equal bins, and
counts plain DCA's runs in those (`:208-214`). More leverage stretches the
range, so each bin is wider in dollars and catches more of the same plain
DCA runs: the outline gets taller. The dollar axis stretches too, so the
peak slides left on the screen. Measured on your screenshots (read off
the pixels, simulated figures, today's dollars):

| Purchasing LTV | Axis ends at | Bin width | Grey peak, height | Grey peak, where |
| --- | --- | --- | --- | --- |
| 16.4% | $1.63M | $16,200 | 2.8% | $314,000 |
| 40% | $2.11M | $21,000 | 3.6% | $316,000 |

The bins are 1.30 times wider and the peak 1.29 times higher, at the same
dollar amount: the bins explain the whole change.

**Diagram AE3, where the bins come from (AE.2):**

```mermaid
flowchart LR
    A["today: each level's own range ÷ 100"] --> AX["the same plain DCA runs<br/>drawn differently at every level"]
    B["deposits ÷ a fixed number"] --> BX["same bins everywhere, but a 1-year run<br/>spreads over a handful of bins"]
    C["AE (your answer): plain DCA's range ÷ 100,<br/>continued as far as any level reaches"] --> CX["same bins at every level and period"]
```

- AE.6 `scripts/calculatorHandler.js` (`renderHistogram`): the chart opens
  on one view at every level, and dragging it sideways scrolls. The view
  runs from the lowest bin of any level, so no loss is ever out of view,
  to plain DCA's 95th percentile. The probability axis is fixed too, at
  the tallest bar or outline of any level. Two costs: a leveraged level's
  best outcomes start out of view (at 40%, those above plain DCA's 95th
  percentile), so the dollar axis's title says the chart scrolls; and in
  Custom mode, a level that piles most runs into a few bins flattens the
  others. Tests: `tests/unit/copywritingHelpers.test.js`, the same view
  and probability range at two levels whose own ranges differ, and
  sideways dragging on.

  ```mermaid
  flowchart LR
      F["fit each level (today)"] --> FX["the scale changes:<br/>the outline moves"]
      S["one axis that holds every level"] --> SX["the outline stays, but one long tail<br/>squeezes every chart"]
      W["AE (your answer): plain DCA's view,<br/>scroll for the rest"] --> WX["the outline stays, at full size;<br/>the best outcomes are a drag away"]
  ```
- AE.7 `scripts/calculatorHandler.js`: the probability axis's format goes
  from `.0%` to `.1%`. Tests: the same file.

### AC. Leveraged minus plain DCA, market by market (AC.1, AC.2)

What is compared market by market today: Sucker and Profit
(`assembly/stats.ts:168-175`), each run against plain DCA in its own
market. One market gives one final figure per account, so there is nothing
to average within a market. What isn't: the impact line, which subtracts
plain DCA's median from the level's (`scripts/calculatorHandler.js:369-370`).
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
  (`scripts/copywritingHelper.js:379-390`) says it. Rebuild `build/` (your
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
  `CONFIG_JUMP_SIGMA` (12 to 14, the next free indices: 11 is
  `CONFIG_MIN_EQUITY_TO_BORROW`);
  `scripts/simulationWorker.js` (`marshalInputs`) writes them;
  `scripts/calculatorHandler.js` reads the three inputs (Standard mode:
  `MERTON_PARAMS_DEFAULTS`, `config.js:70`);
  `scripts/simulationOrchestrator.js` passes them through.
- H.2 `assembly/math.ts:45`: `simulateMertonJumpFactor` (today a 1/96
  chance of a uniform −15% to −30% drop) takes λ (per year), μ and σ:
  each month a jump arrives with probability `1 − e^(−λ/12)`, its factor
  `exp(μ + σ·Z)`. Rebuild `build/` (your step).
- H.3 tests: `tests/unit/` (the request carries the three inputs);
  `tests/unit/assembly/math.test.js` (its test of the 1/96 jump is
  rewritten for H.2's model);
  `tests/integration/orchestrator-worker-wasm.test.js` (λ = 0 matches no
  jumps). Docs: DataFlow.md, math's Configuration. Code comments made
  false by H.1 go: `index.html:179-180` ("Aspirational … still
  hardcoded") and `config.js:55-56`. The page's jump copy, drafted
  2026-12-14 after reading the brandbook and the posts in full (no copy
  edits of yours uncommitted), signed off 2026-12-14.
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
the GBM's own drift and volatility (`assembly/math.ts:38`) and applies
the jump factor on top (`math.ts:44-49`). With the defaults 12.64% and
13.75% (`config.js:45-46`) the whole model's expected return is about
10.3% and its volatility about 16.6%, annual, nominal (modelled: the
other session's arithmetic, `temp/survival-rate-report.md`, section 2).
Plain DCA's 94% survival comes from these numbers (a modelled figure,
the page's own run).

**Where 12.64% and 13.75% come from, read 2026-12-11**
(`temp/wu-2003.pdf`: Liuren Wu, "Jumps and Dynamic Asset Allocation",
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
    A["J4-A (taken): Wu's fitted jumps<br/>λ 0.2029/yr (1.7%/month), log jump N(−5.6%, 8.86%)"] --> AX["diffusion 13.67% drift, 12.92% vol = Wu's own fit;<br/>one source for every default;<br/>needs H before the release"]
    B["J4-B: the page's crash<br/>1/96 a month, uniform −15% to −30%"] --> BX["diffusion 15.45% drift, 10.19% vol;<br/>bigger, rarer crashes than any fit;<br/>H stays after the release"]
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
  `:498` (line numbers of 2026-12-14; recheck at `/go`) say what the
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
  (`assembly/contracts.ts`; the next free index after H's 12 to 14).
  Tests: default and range.
- D.2 `assembly/math.ts`: before `applyMarginCall` sells, the reserve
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
        K3["same-path DCA twin: implemented"]
        K4["Merton parameters: H"]
        K5["schedules, providers by integer: implemented"]
    end
    subgraph Wish["Wishes with no commit (I.2: mark or move)"]
        W1["saga request IDs, state machine: the review says not needed"]
        W2["Heston, MS-GARCH regime state and config"]
        W3["stochastic prime, variable inflation"]
        W4["4-part names sim_osc_tail_deposit_ltv: one function per combination of four"]
        W5["lifecycle LTV schedule: long-term project 4"]
    end
```

- I.1 `docs/DataFlow.md`: the review's verdicts of sections 1 to 4, 6
  and 7.
- I.2 `docs/DataFlow.md`: each section and table row says Implemented,
  Planned (with its commit) or Long-term; `docs/long_term_plan.md` gets
  one project for the market models (GARCH first, since volatility
  clustering is what drives clustered margin calls, then stochastic
  prime), and the rest (Heston, MS-GARCH, the deposit-model dimension)
  is cut. The page's mentions of Heston and Markov regime-switching
  (`index.html:412`, `:505-507`) follow in the same commit.
  Recommended: the simulator's question is about account mechanics, and
  every new oscillator multiplies the composites.
