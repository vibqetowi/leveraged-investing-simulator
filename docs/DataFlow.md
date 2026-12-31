# Simulator Architecture & Module Contracts

One Calculate draws one set of simulated markets and runs every purchasing
LTV through each of them. Four terms are used throughout:

- **Market:** one made-up history of monthly market moves over the whole
  period (360 of them at 30 years). A Calculate draws 200,000
  (`SIMULATION_COUNT`).
- **Level:** one purchasing LTV. There are 21, and level 0 is 0%, plain DCA.
- **Run:** one level's account taken through one market.
- **Batch:** 1,000 markets, the unit of work a worker takes.

## Data Flow: Batches of Markets

The work is split by market, not by level. A worker draws a market once and
runs all 21 levels through it, so no market is drawn twice, and workers have
nothing to share or copy between them.

```text
index.html
  -> calculatorHandler.js
    read and validate inputs
    build one immutable simulation request
  -> simulationOrchestrator.js
    prepare the shared schedules, the provider ID and the seed
    compile sim.wasm and stats.wasm once
    ┌──────────────────────────────────────────────────────────────┐
    │ BATCH QUEUE (one worker per core, alive until the run ends)  │
    │                                                              │
    │ batch 0 ──> worker A ──> final net worths, monthly totals    │
    │ batch 1 ──> worker B ──> final net worths, monthly totals    │
    │ batch 2 ──> worker A (free again) ──> ...                    │
    └──────────────────────────────────────────────────────────────┘
                │ every batch's results, in batch order
                v
    one worker ──> stats.wasm ──> all 21 levels' results
  -> calculatorHandler.js
    select the requested level's result
    -> copywritingHelper.js (presentation text only)
  -> index.html
    render charts and summaries
```

A request goes through five steps:

1. **Prepare:** validate the request, resolve the `(oscillator, tailModel)` pair to a `providerId`, pre-compute the deposit schedule and every level's LTV schedule once, and draw one seed.
2. **Start the workers:** at most one per core (`navigator.hardwareConcurrency`). The orchestrator compiles each WASM module once and hands it to them.
3. **Run the batches:** a worker that is free takes the next batch number, so a fast core takes more batches than a slow one. It draws each of the batch's markets and runs every level through it, month by month, and returns only the batch's results (sim.wasm, Output Shape). They are moved to the orchestrator, not copied.
4. **Compute the statistics:** when every batch is in, one worker gets them all, in batch order, and `stats.wasm` computes every level's results in one pass.
5. **Finish or fail:** all levels' results are published together. The first failure, or a batch past its time limit, stops every worker and fails the request as a whole; nothing partial is shown.

The results don't depend on how many cores ran them. Each batch seeds its own draws from the run's seed and the batch number, and the batches are joined in batch order whichever finishes first, so the sums add up in the same order on any machine.

No message carries a request ID, and no job has a state machine: a run can't overlap another, because Calculate is disabled until it ends. A batch is known by its number.

## Composite Provider Pattern

Each oscillator + tail/shock model combination (e.g. GBM paired with Merton jumps) is precompiled into its own market model inside math.ts, not assembled dynamically at runtime. A market model draws a month's move; it knows nothing of the accounts. No `WebAssembly.Table` or `call_indirect` crosses the JS/WASM boundary; selection is a single integer.

```text
index.html (Custom Mode)          orchestrator.js                  sim.wasm                     math (PROVIDERS array)
    |                                  |                                |                              |
    ├─ oscillator dropdown ──┐          |                                |                              |
    ├─ tail model dropdown ──┼─▶ read (oscillator, tailModel)            |                              |
    │                        |    ├─ look up providerId in flat map      |                              |
    │                        |    │   PROVIDER_ID_MAP["gbm+merton"] = 1  |                              |
    │                        |    ├─ build deposit schedule              |                              |
    │                        |    ├─ build every level's LTV schedule    |                              |
    │                        |    ├─ queue batches with providerId +     |                              |
    │                        |    │   schedules + config + seed          |                              |
    │                        |    │                                     |                              |
    │                        |    │   worker runs a batch ──────────────▶ runSimulation(providerId)      |
    │                        |    │                                     ├─ getSimulationMethod(providerId) ▶ PROVIDERS[providerId]
    │                        |    │                                     │   draws the month's move ─────▶ sim_gbm_merton_const_const
    │                        |    │                                     ├─ runs the account step, once per level
    │                        |    │                                     ◀──────── return the batch's results
```

New combos ship as new precompiled market models appended to `PROVIDERS`, with their preparation in `PREPARATIONS`, plus a new entry in `PROVIDER_ID_MAP`. `sim.wasm` never changes.

## State Vector

The sim holds this state in WASM memory. Math functions read and mutate it in place. Market state exists once per market; account state exists once per level, and every level's account goes through the same market.

| Field | Type | Scope | Purpose | Model Usage |
|-------|------|-------|---------|-------------|
| `drift` | f64 | Market | Expected return μ | Initial condition. MS-GARCH overwrites when regime switches. |
| `vol` | f64 | Market | Conditional variance σ² | Initial condition. GARCH/MS-GARCH overwrites every month. |
| `prev_return` | f64 | Market | Lagged innovation ε_{t-1} | GARCH recursion. |
| `regime` | u32 | Market | Latent regime index s_t | MS-GARCH transitions it. Single-regime models ignore. |
| `prime_rate` | f64 | Market | Current prime rate | Interest = prime + spread. Stochastic in future. |
| `inflation` | f64 | Market | Current inflation rate | Inflation-adjusted deposits read this. |
| `securities` | f64 | Account | Portfolio value | The account step updates it every month. |
| `debt` | f64 | Account | Loan balance; below zero, cash | The account step updates it every month. |
| `target_ltv` | f64 | Account | Purchasing LTV: the share of each month's purchase that is borrowed | Constant strategy ignores. Lifecycle updates it monthly. Any value from 0 to 0.99 (100x). |

Plain DCA has no state of its own: it is level 0, run through the same market as the others.

The sim's position in the deposit and LTV schedule arrays is the month index. No separate month counter is needed.

## Schedule Optimization

The orchestrator pre-computes deterministic, path-independent schedules once before spawning any workers: one deposit schedule for every level, and one LTV schedule per level.

```javascript
// orchestrator.js
const deposits = new Float64Array(nMonths);
for (let t = 0; t < nMonths; t++) {
  deposits[t] = budget * Math.pow(1 + inflation, t / 12);
}

const ltvSchedule = new Float64Array(nMonths); // one per level
for (let t = 0; t < nMonths; t++) {
  ltvSchedule[t] = targetLTV; // or lifecycle decay
}
```

Inflation is 3.5% by default (`STANDARD_MODE_DEFAULTS.INFLATION_RATE`,
`config.js`), and Custom mode can change it. Above 0%, deposits grow with
it and results are in today's dollars. At 0% every deposit is the
budget and nothing is deflated, so "real" below and in stats.wasm is the
same as nominal, and the page calls its amounts nominal. The page's text
follows the inflation input; a run's results are labelled by the rate they
were run at.

`ltvSchedule[t]` is the purchasing LTV of month `t`: the share of that
month's purchase that is borrowed. It is never a level the portfolio is
held at; the portfolio's own LTV drifts with the market. It may be any
value from 0 to 0.99 (100x), at or above the margin-call LTV included: such
a strategy's purchases are skipped whenever they can't be funded (Monthly
Step Order, step 6), and it shows as near-zero survival.

The levels of a run are spaced evenly in leverage `1 / (1 − L)`, not
in LTV: from 1x to `1 / (1 − max)`, each the same multiple of the last,
with 0% (plain DCA) first.

## Monthly Step Order

A month has two parts. The market's move is drawn once (steps 1 and 2), by the market model `providerId` selects: `sim_gbm_merton_const_const`, for example, binds `runOscillator_gbm` and `runJump_merton`. Then the account step (steps 3 to 6), one function shared by every market model, runs once per level on that same move. It doesn't know which model drew it.

Once per market:

1. **Oscillator:** Call the bound `runOscillator_*` mechanism for its multiplicative factor.
2. **Jump Overlay:** Call the bound `runJump_*` mechanism for its multiplicative factor.

Then for every level, after both factors are applied to its `securities`:

3. **Apply Interest:** `debt *= (1 + (prime_rate + spread) / 12)`, when `debt` is above zero.
4. **Deposit:** `deposits[month]` (the budget `B`) repays `debt`, as cash landing in a margin account does. What it leaves over is cash, held as `debt` below zero: it earns nothing, and it is the first part of the month's purchase. So at `L = 0` the deposit buys itself and no debt arises, and after a margin call that sold everything, deposits repay the shortfall before anything is bought.
5. **Margin Check:** With `m` the margin-call LTV, the available margin is `A = m × securities − debt`. If `A < 0`, the discretionary reserve is paid in first: only what the call needs, up to the reserve share of `B`, used to repay `debt`. If that's not enough, the lender sells just enough `securities` to repay `debt` down to `m`. An unused reserve is not carried to the next month.
6. **Recurring Investment:** Read the level's `ltv_schedule[month]` (the purchasing LTV `L`). The purchase is `C = B / (1 − L)`, drawn wholly on margin. It goes through if the buying power `A / (1 − m)` covers it (the same as "after the buy, LTV ≤ m"), adding `C` to both `securities` and `debt`; otherwise it is skipped this month. After a margin call `A` is 0, so the buy is skipped. Nothing is borrowed to bring the portfolio's LTV back to `L`. While nominal net worth (`securities − debt`, not indexed to inflation) is below the minimum equity to borrow `x`, nothing new is borrowed: the cash the deposit left after repaying `debt` (`debt` below zero) buys, and nothing else, so once the debt is gone the month is plain DCA. Being below `x` forces no sale. The same rule holds at month 0: an initial deposit below `x` takes no initial loan.

When the buy goes through, the month's net effect is `B` of the budget plus `B × L / (1 − L)` borrowed. A purchase made at `L` pulls the portfolio's LTV toward `L`. Interest is added to the debt (step 3), so whenever the market returns less than the loan rate the LTV climbs, even without a crash. At `L = 0` the step is plain DCA, which is the benchmark. The engine's one threshold `m` stands in for a broker's margin requirement per security.

After each month the sim adds every level's `securities` and `debt` to that month's totals. It keeps no run's months.

## Strategy Mapping

Merton is a jump-diffusion overlay on an oscillator, not a standalone oscillator, so combos are named `sim_{oscillator}_{tailModel}_{depositModel}_{targetLTV}`. The last two parts name the schedules the account step reads: the deposits, and the purchasing LTV (constant or lifecycle). The market model draws the same moves whatever they hold.

| Oscillator | Tail Model | Deposit | Target LTV | Function Name | Provider ID | State Var Changes | Status |
|------------|-----------|---------|------------|---------------|-------------|-------------------|--------|
| GBM | None | Constant | Constant | `sim_gbm_none_const_const` | 0 | drift/vol unchanged | Implemented |
| GBM | Merton | Constant | Constant | `sim_gbm_merton_const_const` | 1 | drift/vol unchanged | Implemented |

## Module Contracts

### sim.wasm

**Responsibilities:**

- Receive a batch number, its market count, the run's seed, providerId, config, the deposit schedule and every level's LTV schedule.
- Seed its random draws from the run's seed and the batch number.
- Iterate through the batch's markets and months: draw the month's move once, with the market model selected by `providerId`, then run the account step for every level.
- Return each run's final net worth and each level's monthly totals.

**Output Shape:** for a batch of `marketCount` markets, `marketCount × levelCount` final nominal net worths (`securities − debt`), then, for each level and each of `monthCount + 1` months, the nominal `securities` and `debt` summed over the batch's markets. No run's months are recorded. Maths that needs them is computed here, as the months go by, and leaves as a figure per run or a total per month: a margin-call statistic, when the page shows one, is a counter per run, never a flag per month.

**Longest run:** the longest Simulation Period (`MAX_LOAN_PERIOD`, `config.js`) is 50 years, an arbitrary choice (`SIMULATION_YEARS_LIMIT`), at any number of markets: the output grows with the months by two totals per level, and buffers are sized to the run.

### math

**Responsibilities:**

- Export one precompiled market model per valid (oscillator, tailModel) combination, registered in a static `PROVIDERS` array indexed by `providerId`, and its preparation, in `PREPARATIONS` at the same index: what every month shares, computed once per batch.
- Stochastic innovations and returns (steps 1 and 2 of the Monthly Step Order).
- Model-specific state evolution (drift, vol, regime, prev_return).
- The account step (steps 3 to 6: interest, deposit, margin check, recurring investment), one function for every market model and every level.

**Configuration:**

- Growth and volatility: the whole market's, a year, jumps included. Before a batch's first draw, `prepareMarketModel` works out what every month shares and writes it into the config's computed slots (`CONFIG_DIFFUSION_MEAN`, `CONFIG_DIFFUSION_SD`, `CONFIG_JUMP_PROBABILITY`). The diffusion, GBM's part of the month, gets what the jumps leave: its growth is the input's less the log of a month's mean jump factor, and its variance the input's less the variance of a month's jump log-return. So jumps change the shape of the paths, and the whole market keeps the mean and the volatility asked for. With no jumps the diffusion is the whole market. A volatility at or below the jumps' own is an error, shown on the page.
- GARCH parameters (ω, α, β).
- MS-GARCH regime transition matrix and per-regime parameters.
- Merton's jumps: λ, the expected number per year, and the mean μ and standard deviation σ of a jump's log-return (`CONFIG_JUMP_LAMBDA`, `CONFIG_JUMP_MU`, `CONFIG_JUMP_SIGMA`). A month has a jump with probability `1 − e^(−λ/12)`, one at most, and its factor is `e^(μ + σZ)`, Z standard normal. With `p` that probability and `κ = e^(μ + σ²/2) − 1`, a month's mean jump factor is `1 + pκ`, and its jump log-return's variance `p(μ² + σ²) − (pμ)²`. Standard Mode runs at `MERTON_PARAMS_DEFAULTS` (`config.js`), from the same fit as its growth and volatility.
- Spread (fixed; prime_rate is state).
- Inflation rate.
- Margin call LTV threshold.
- Minimum equity to borrow `x` (`CONFIG_MIN_EQUITY_TO_BORROW`), in nominal dollars: $5,000 by default (`DEFAULT_INPUTS.MIN_EQUITY_TO_BORROW`), editable in both modes.
- Random seed: one per Calculate, drawn by the orchestrator. A batch's draws depend only on it and the batch number, so any market can be rebuilt by running its batch again.

### stats.wasm

Computes every level's results in one pass over every batch's output.

**Responsibilities:**

- Nominal-to-real conversion (at 0% inflation, the two are the same).
- Final real wealth for every run.
- For each level: the median final real wealth, survival, the outcome counts, and the histogram's shares.
- For each level: its differences from plain DCA, market by market: their average, each outcome's average, and the binned shares (Differences, below).
- For each level and month: average real securities and debt.
- Plain DCA's figures, which are level 0's, beside each level's, and the difference in percentage points.
- Chart-ready arrays.

It returns no figure the page doesn't read.

The stats input header carries the UI-configured retained and median wealth
percentiles, the histogram bin count, and the market, level and month counts
that place each block. The percentiles and the bin count are defined in
`config.js`; stats.wasm does not define distribution policy.

**Outcome Categories:** Defined from final real wealth. 💀 is final net worth (securities − debt) at or below zero, drawn in black; the page's Outputs doesn't announce it, so it first appears in the results ([DEVELOPMENT.md, Copy](DEVELOPMENT.md#copy)). Ruin is final real wealth above zero and at or below total real deposits. A survivor is Profit when it ends above level 0's run in the same market, else Sucker: beating DCA means ending richer than plain DCA would have in the same market, not above DCA's mean over other markets. Level 0 can't beat itself: its survivors are Sucker. Counts must be mutually exclusive and sum to the market count. Survival is final real wealth greater than total real deposits. Equality is not survival.

**Histogram:** every level is counted in one set of bins, so plain DCA's outline is the same at every level.

- **Width:** plain DCA's range, from its lowest run to its retained percentile, over the bin count. When that range is zero, total real deposits over the bin count. When a level reaches so far that all levels' range would need more than `MAX_HISTOGRAM_BINS` (5,000, `config.js`) at that width, as when volatility is close to zero, every bin widens until it doesn't.
- **Edges:** one edge is at total real deposits, and a bin holds its upper edge, so no bin mixes Ruin with survivors.
- **Extent:** the bins continue at that width down to the lowest run of any level, and up to the highest retained percentile of any level. A run above the last bin is counted in none.
- **Values:** per level and bin, each outcome's share of all the level's runs (not of that outcome's runs). Plain DCA's outline is level 0's shares, added up over its outcomes.

The chart stacks the shares as they are; it neither bins nor classifies. It opens on the same view at every level: from the lowest bin to the one holding plain DCA's retained percentile, with a probability axis that fits the tallest bar or outline of any level. Dragging it sideways scrolls to what lies beyond.

**Differences:** a run's final real wealth minus level 0's in the same market, so what leverage did to the same investor in the same market. Each outcome card gives the average over its outcome's runs, and the line under the cards the average over all of them. The chart under the histogram draws their distribution, with $0 marked; it is absent at level 0, whose differences are all $0.

- **Averages:** over every run, those the chart leaves out included, so each outcome's share times its average adds up to the level's average. An outcome with no run has none, and its card no line. Ruin's can be above $0: a run can beat plain DCA in its market and still end at or below its deposits. Sucker's never is, and Profit's always is.
- **Bins:** each level has its own, since the differences spread with leverage. One edge is at $0 and a bin holds its upper edge, so no bin mixes Sucker with Profit, and a run equal to plain DCA's is not above $0.
- **View:** the chart opens on the runs from the retained percentile's mirror (the 5th, for the 95th) to the retained percentile, and always on at least one bin on each side of $0.
- **Width:** that range, $0 included, over the bin count; wider when reaching the lowest run would need more than `MAX_HISTOGRAM_BINS`.
- **Extent:** down to the level's lowest run, which dragging the chart reaches. A run above the retained percentile's bin is counted in none.
- **Values:** per bin, each outcome's share of all the level's runs.

### simulationWorker.js

Lives for a whole Calculate. Its first message hands it the modules the orchestrator compiled and what every batch shares (inputs, seed, schedules); then it answers two messages.

**Run a batch:**

1. Supply the batch number, its market count, the seed, config and schedules to sim.wasm.
2. Run the batch: all its markets, all months, all levels.
3. Return the batch's output, moved rather than copied.

**Compute the statistics** (one worker, once every batch is in):

1. Place every batch's output in stats.wasm, in batch order, one at a time: it keeps the final net worths and adds up the monthly totals.
2. Run stats and return all levels' results.

### simulationOrchestrator.js

**Responsibilities:**

- Receive validated simulation configuration from calculatorHandler.
- Pre-compute the deposit schedule and every level's LTV schedule (see Schedule Optimization).
- Resolve the UI's (oscillator, tailModel) selection to a `providerId` via `PROVIDER_ID_MAP`.
- Draw one seed per Calculate and give it to every batch.
- Compile sim.wasm and stats.wasm once, and start at most one worker per core with them.
- Hand out the batches, the next one to whichever worker is free.
- Give every batch's output to one worker for the statistics.
- Stop every worker on the first error or timeout, and at the end of the run.
- Return every level's results together, each beside plain DCA's figures (level 0's): its survival, Ruin share and average securities path.

It never sees a run's months, and computes no result itself.

### calculatorHandler.js

**Responsibilities:**

- Read and validate UI inputs, including the Custom Mode oscillator and tail model selectors.
- Construct simulation configuration.
- Request simulations through the orchestrator.
- Select a returned level's result.
- Pass returned stats to the renderer.
- Use copywritingHelper.js for presentation text.

Charts consume arrays returned by stats.wasm directly.

#### UI Selection Mapping

Custom Mode exposes two independent selectors instead of a single hardcoded model:

- **Market Oscillator:** GBM (implemented); GARCH, MS-GARCH shown disabled as future options.
- **Tail/Shock Model:** None (implemented), Merton (implemented); other jump/tail models future.

A model's own inputs show only in Custom Mode, and only while that model is selected. Hidden, they go back to their defaults, so no run uses a value the page doesn't show.

calculatorHandler.js combines the two selections into a single `providerId` using a flat lookup table, e.g.:

```javascript
const PROVIDER_ID_MAP = {
  "gbm+none": 0,
  "gbm+merton": 1,
  // future: "garch+none": 4, "garch+merton": 5, ...
};
```

Only combos present in `PROVIDER_ID_MAP` are selectable; unimplemented combos remain disabled in the dropdowns until their market model ships in math.ts.

### copywritingHelper.js

**Responsibilities:**

- Format configuration and statistics already produced by the pipeline.
- Choose wording and formatting.

### index.html

Defines structure, labels, controls, and chart containers.

## Memory Layout

```c
struct SimState {
  f64 drift;           // 0
  f64 vol;             // 8
  f64 prev_return;     // 16
  f64 target_ltv;      // 24
  f64 prime_rate;      // 32
  f64 inflation;       // 40
  u32 regime;          // 48
};

struct Config {
  f64 omega, alpha, beta;         // GARCH params
  f64 kappa, theta, sigma_v, rho;  // Heston params (future)
  f64 jump_lambda, jump_mu, jump_sigma; // Merton params
  f64 spread;                      // prime + spread; spread is config, prime is state
  u32 provider_id;                 // ID of a precompiled market model, see Strategy Mapping
};
```

Arrays (`securities[]` and `debt[]`, one value per level; `deposits[]`; `ltv_schedule[]`, one schedule per level) are passed as pointers + lengths. No embedded arrays in structs.

## Future Extensibility

Adding a new oscillator, tail model, or combo requires no changes to sim.wasm, the account step or the dispatch mechanism:

1. Write the new market model and its preparation in math.ts.
2. Append them to the `PROVIDERS` and `PREPARATIONS` arrays, both at the next `providerId`.
3. Add the corresponding entry to `PROVIDER_ID_MAP` and enable the dropdown option(s) in Custom Mode.

| Feature | State Var | Config Item | Notes |
|---------|-----------|-------------|-------|
| Stochastic Prime | `prime_rate` (f64) | spread (f64) | Prime evolves via Vasicek/Hull-White. Spread fixed. |
| Variable Inflation | `inflation` (f64) | : | Inflation autoregression. Current: constant. |
| Regime Transition Matrix | none (stored in config) | P[K][K] | 2x2 for now, expandable. |

## Required Invariants

- A Calculate draws each market once, and every level runs through every month of it.
- A level's results are the same run alone or with the others, and at any number of workers.
- The run's seed and a batch number rebuild that batch's markets exactly.
- No module silently changes the meaning or units of an array.
- Serialization layouts, dimensions, and units are documented and shared by all modules.
