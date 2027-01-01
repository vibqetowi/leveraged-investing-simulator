# Simulator Architecture & Module Contracts

One Calculate draws one set of simulated markets and runs every purchasing
LTV through each of them. Four terms are used throughout:

- **Market:** one made-up history of monthly market moves over the whole
  period (360 of them at 30 years). A Calculate draws 200,000
  (`SIMULATION_COUNT`).
- **Level:** one purchasing LTV. There are 21, and level 0 is 0%, plain DCA.
- **Run:** one level's account taken through one market.
- **Batch:** 1,000 markets, the unit of work a worker takes.

Everything here is implemented unless it is marked **Planned**, with its commit
in [plan.md](plan.md), or **Long-term**, with its project in
[long_term_plan.md](long_term_plan.md).

## Data Flow: Batches of Markets

The work is split by market, not by level. A worker draws a market once and
runs all 21 levels through it, so no market is drawn twice, and workers have
nothing to share or copy between them.

```text
index.html
  -> calculatorHandler.js
    read and validate inputs, resolve the provider ID
    build one immutable simulation request
  -> simulationOrchestrator.js
    prepare the levels, the shared schedules and the seed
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

1. **Prepare:** validate the inputs and resolve the `(oscillator, tailModel)` pair to a `providerId` (calculatorHandler.js), then pre-compute the deposit schedule and every level's LTV schedule once, and draw one seed (simulationOrchestrator.js).
2. **Start the workers:** at most one per core (`navigator.hardwareConcurrency`). The orchestrator compiles each WASM module once and hands it to them.
3. **Run the batches:** a worker that is free takes the next batch number, so a fast core takes more batches than a slow one. It draws each of the batch's markets and runs every level through it, month by month, and returns only the batch's results (sim.wasm, Output Shape). They are moved to the orchestrator, not copied.
4. **Compute the statistics:** when every batch is in, one worker gets them all, in batch order, and `stats.wasm` computes every level's results in one pass.
5. **Finish or fail:** all levels' results are published together. The first failure, or a batch past its time limit, stops every worker and fails the request as a whole; nothing partial is shown.

The results don't depend on how many cores ran them. Each batch seeds its own draws from the run's seed and the batch number, and the batches are joined in batch order whichever finishes first, so the sums add up in the same order on any machine.

No message carries a request ID, and no job has a state machine: a run can't overlap another, because Calculate is disabled until it ends. A batch is known by its number.

## Composite Provider Pattern

Each oscillator + tail/shock model combination (e.g. GBM paired with Merton jumps) is precompiled into its own market model inside math.ts, not assembled dynamically at runtime. A market model draws a month's move; it knows nothing of the accounts. No `WebAssembly.Table` or `call_indirect` crosses the JS/WASM boundary; selection is a single integer.

```mermaid
flowchart TD
    UI["index.html, Custom Mode:<br/>oscillator and tail model dropdowns"] --> H["calculatorHandler.js<br/>PROVIDER_ID_MAP['gbm+merton'] = 1 (config.js)"]
    H -- "inputs, providerId" --> O["simulationOrchestrator.js<br/>levels, schedules, seed, batch queue"]
    O -- "one batch" --> W["simulationWorker.js"]
    W --> S["sim.wasm: runSimulation(providerId, batch)"]
    S -- "once per market and month" --> M["PROVIDERS[providerId]<br/>draws the month's move"]
    M --> A["runAccountStep<br/>once per level"]
```

New combos ship as new precompiled market models in `assembly/math.ts` ([Future Extensibility](#future-extensibility)). It is compiled into `sim.wasm`, whose own loop (`assembly/index.ts`) never changes.

## State Vector

What changes from month to month is the account's state, one value per level in each of two arrays. Every level's account goes through the same market.

| Field | Type | Purpose |
|-------|------|---------|
| `securities[level]` | f64 | Portfolio value |
| `debts[level]` | f64 | Loan balance; below zero, cash |

The account step updates both every month. The market has no state: growth, volatility, the prime rate and the spread are config, the same every month of a run, and the purchasing LTVs and deposits come from the schedules.

**Long-term** (project 6): the first stateful market model, GARCH, adds the state it carries from month to month, once per market: its conditional variance and its last innovation. A stochastic prime rate would move from config to state the same way.

Plain DCA has no state of its own: it is level 0, run through the same market as the others.

The sim's position in the deposit and LTV schedule arrays is the month index. No separate month counter is needed.

## Schedule Optimization

The orchestrator pre-computes deterministic, path-independent schedules once before spawning any workers: one deposit schedule for every level, and one LTV schedule per level.

Each has `months + 1` entries, month 0 being the start (`buildRequest`, `scripts/simulationOrchestrator.js`):

- **Deposits:** month `t`'s is `budget × (1 + inflation)^(t / 12)`. Month 0's isn't used: the initial deposit is an input of its own.
- **LTV, one schedule per level:** the level's purchasing LTV, the same every month; month 0's sets the initial loan. **Long-term** (project 4): a lifecycle schedule, which falls to 0 over the period.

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
Step Order, step 6).

The levels of a run are spaced by leverage `1 / (1 − L)`, not by LTV: from
1x to `1 / (1 − max)`, each the same multiple of the last, with 0% (plain
DCA) first.

## Monthly Step Order

A month has two parts. The market's move is drawn once (steps 1 and 2), by the market model `providerId` selects: `sim_gbm_merton_const`, for example, binds `runOscillator_gbm` and `runJump_merton`. Then the account step (steps 3 to 6), one function shared by every market model, runs once per level on that same move. It doesn't know which model drew it.

Once per market:

1. **Jump:** with a tail model, roll for a jump first. In a month with one, the bound `runJump_*` mechanism's factor is the month's whole move.
2. **Oscillator:** in any other month, call the bound `runOscillator_*` mechanism for its multiplicative factor.

Then for every level, after the month's factor is applied to its `securities`:

3. **Apply Interest:** `debt *= (1 + (prime_rate + spread) / 12)`, when `debt` is above zero.
4. **Deposit:** `deposits[month]` (the budget `B`) repays `debt`, as cash landing in a margin account does. What it leaves over is cash, held as `debt` below zero: it earns nothing, and it is the first part of the month's purchase. So at `L = 0` the deposit buys itself and no debt arises, and after a margin call that sold everything, deposits repay the shortfall before anything is bought.
5. **Margin Check:** With `m` the margin-call LTV, the available margin is `A = m × securities − debt`. If `A < 0`, the lender sells just enough `securities` to repay `debt` down to `m`, or all of them when that isn't enough, and the month buys nothing. An `m` of 0 means no limit, here and in step 6.
6. **Recurring Investment:** Read the level's `ltv_schedule[month]` (the purchasing LTV `L`). The purchase is `C = B / (1 − L)`, drawn wholly on margin. It goes through if the buying power `A / (1 − m)` covers it (the same as "after the buy, LTV ≤ m"), adding `C` to both `securities` and `debt`; otherwise it is skipped this month. Nothing is borrowed to bring the portfolio's LTV back to `L`. While nominal net worth (`securities − debt`, not indexed to inflation) is below the minimum equity to borrow `x`, nothing new is borrowed: the cash the deposit left after repaying `debt` (`debt` below zero) buys, and nothing else, so once the debt is gone the month is plain DCA. Being below `x` forces no sale. The same rule holds at month 0: an initial deposit below `x` takes no initial loan.

When the buy goes through, the month's net effect is `B` of the budget plus `B × L / (1 − L)` borrowed. A purchase made at `L` pulls the portfolio's LTV toward `L`. Interest is added to the debt (step 3), so whenever the market returns less than the loan rate the LTV climbs, even without a crash. At `L = 0` the step is plain DCA, which is the benchmark. The engine's one threshold `m` stands in for a broker's margin requirement per security.

After each month the sim adds every level's `securities` and `debt` to that month's totals. It keeps no run's months.

## Strategy Mapping

Merton is a jump-diffusion overlay on an oscillator, not a standalone oscillator, so combos are named `sim_{oscillator}_{tailModel}_{targetLTV}`. The last part names the purchasing LTV's schedule, which the account step reads; the market model draws the same moves whatever it holds.

| Oscillator | Tail Model | Target LTV | Function Name | Provider ID | Status |
|------------|-----------|------------|---------------|-------------|--------|
| GBM | None | Constant | `sim_gbm_none_const` | 0 | Implemented |
| GBM | Merton | Constant | `sim_gbm_merton_const` | 1 | Implemented |
| GARCH, MS-GARCH, Heston | None or Merton | Constant | none | none | Long-term (project 6) |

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
- The account step (steps 3 to 6: interest, deposit, margin check, recurring investment), one function for every market model and every level.

**Configuration:**

- Growth `g` and volatility `v`: a year's, for the ordinary months, those without a jump. Before a batch's first draw, `prepareMarketModel` works out what every month shares and writes it into the config's computed slots (`CONFIG_DIFFUSION_MEAN`, `CONFIG_DIFFUSION_SD`, `CONFIG_JUMP_PROBABILITY`). An ordinary month's log-return is normal with mean `ln(1 + g)/12 − v²/24` and standard deviation `v/√12`, so twelve of them return `g` on average. Nothing is adjusted for jumps: with them on, the whole market returns less and swings more than the inputs, and figures that already include crashes would count crash risk twice. Standard Mode's 14.29% and 14.53% leave them out; with its jumps the market returns about 11.9% a year (modelled, nominal).
- Merton's jumps: λ, the expected number per year, and the mean μ and standard deviation σ of a jump's log-return (`CONFIG_JUMP_LAMBDA`, `CONFIG_JUMP_MU`, `CONFIG_JUMP_SIGMA`). A month has a jump with probability `1 − e^(−λ/12)`, one at most, and that month's factor is the jump's alone, `e^(μ + σZ)`, Z standard normal. Standard Mode runs at `MERTON_PARAMS_DEFAULTS` (`config.js`), from the same fit as its growth and volatility. Custom Mode asks for them as three crash inputs (calculatorHandler.js, below).
- Prime rate and spread, two fields: a month's interest is their sum over 12.
- Margin call LTV threshold.
- Minimum equity to borrow `x` (`CONFIG_MIN_EQUITY_TO_BORROW`), in nominal dollars: $5,000 by default (`DEFAULT_INPUTS.MIN_EQUITY_TO_BORROW`), editable in both modes.
- Random seed: one per Calculate, drawn by the orchestrator. A batch's draws depend only on it and the batch number, so any market can be rebuilt by running its batch again.

### stats.wasm

Computes every level's results in one pass over every batch's output.

**Responsibilities:**

- Nominal-to-real conversion (at 0% inflation, the two are the same).
- Final real wealth for every run.
- For each level: the median final real wealth, survival, the outcome counts, and the histogram's shares.
- For each level: its median difference from plain DCA, market by market (Difference, below).
- For each level and month: average real securities and debt.
- Chart-ready arrays.

Plain DCA's figures are level 0's.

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

The chart stacks the shares as they are; it neither bins nor classifies. It opens on the same view at every level: from the lowest bin to the one holding plain DCA's retained percentile, with a probability axis that fits the tallest bar or outline of any level. Dragging it sideways scrolls to what lies beyond. A dashed vertical line marks the level's median final wealth, the figure the line under the outcome cards gives.

**Difference:** a run's final real wealth minus level 0's in the same market, so what leverage did to the same investor in the same market. The line under the outcome cards gives its median over every run of the level, those the histogram leaves out included; at level 0, whose difference is $0, the page shows no such line. It is the median, like the final wealth above it, because final wealth is skewed: a few very large runs pull an average up, while half the runs end above the median and half below. The median of the differences isn't the difference of the two medians, which can come from different markets.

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
- Space the levels from 0% to the max purchasing LTV, and pre-compute the deposit schedule and every level's LTV schedule (see Schedule Optimization).
- Draw one seed per Calculate and give it to every batch.
- Compile sim.wasm and stats.wasm once, and start at most one worker per core with them.
- Hand out the batches, the next one to whichever worker is free.
- Give every batch's output to one worker for the statistics.
- Stop every worker on the first error or timeout, and at the end of the run.
- Return every level's results together, each beside plain DCA's figures (level 0's): its survival, Ruin share and average securities path.

It never sees a run's months, and computes no result itself, beyond giving each outcome's count as a share of the runs.

### calculatorHandler.js

**Responsibilities:**

- Read and validate UI inputs, including the Custom Mode oscillator and tail model selectors.
- Resolve the two selectors to a `providerId` through `PROVIDER_ID_MAP` (`config.js`).
- Construct simulation configuration.
- Request simulations through the orchestrator.
- Select a returned level's result.
- Pass returned stats to the renderer.
- Use copywritingHelper.js for presentation text.

Charts consume arrays returned by stats.wasm directly.

#### UI Selection Mapping

Custom Mode exposes two independent selectors instead of a single hardcoded model:

- **Oscillator**, "Everyday Market Moves" on the page: GBM; GARCH and MS-GARCH are shown disabled (**Long-term**, project 6).
- **Tail model**, "Crashes" on the page: None or Merton.

A model's own inputs show only in Custom Mode, and only while that model is selected. Hidden, they go back to their defaults, so no run uses a value typed earlier.

Merton's are asked as crashes a person can picture, and `scripts/crashInputs.js` converts them to the engine's λ, μ and σ, and the defaults back:

| Input | Meaning | Engine |
|-------|---------|--------|
| A crash hits once every `N` years or months | the average time between two crashes, 1 month or more | `λ = 1 / N` in years, `12 / N` in months |
| Typical crash size `T` | the median crash | `μ = ln(1 − T)` |
| Severe crash size `S`, at least `T` | the size 1 crash in 10 reaches or exceeds | `σ = (ln(1 − T) − ln(1 − S)) / 1.2816`, the standard normal's 90th percentile |

The inputs open on the defaults rounded to one decimal (2.9 years, 6.8% and 27.1%), so Custom Mode left untouched runs at λ 0.3448, μ −0.0704 and σ 0.1917. Standard Mode, which doesn't show them, runs at `MERTON_PARAMS_DEFAULTS` exactly.

The two selections make one key of `PROVIDER_ID_MAP`, `"gbm+none"` or `"gbm+merton"`, whose value is the `providerId`. A pair it lacks is an error; an oscillator with no market model in math.ts stays disabled in its dropdown.

### copywritingHelper.js

**Responsibilities:**

- Format configuration and statistics already produced by the pipeline.
- Choose wording and formatting. An outcome's share above zero that rounds to 0.0% reads "<0.1%".
- Give the Ruin share's difference from plain DCA's in percentage points, from the two shares as rounded for display, so the three figures shown agree.

### index.html

Defines structure, labels, controls, and chart containers.

## Memory Layout

Every buffer is a flat array of `f64`. `assembly/contracts.ts` owns the layouts the modules share: the config's slots (`CONFIG_*`), the statistics' header (`STATS_*`), the outcomes' order (`OUTCOME_*`) and a batch's output. `simulationWorker.js` fills the config and the header in that order. The statistics' output is described at the top of `assembly/stats.ts`, and `readResults` (`simulationOrchestrator.js`) reads it.

## Future Extensibility

Adding a new oscillator, tail model, or combo changes neither the loop of `assembly/index.ts`, the account step nor the dispatch:

1. Write the new market model and its preparation in math.ts. Parameters of its own get their slots in `assembly/contracts.ts`, and go through the request and the worker as Merton's do.
2. Append them to the `PROVIDERS` and `PREPARATIONS` arrays, both at the next `providerId`.
3. Add its entries to `SIMULATOR_IDS` and `PROVIDER_ID_MAP` (`config.js`), and enable the dropdown option(s) in `index.html`.

The other oscillators, a stochastic prime rate and variable inflation are **Long-term** (project 6).

## Required Invariants

- A Calculate draws each market once, and every level runs through every month of it.
- A level's results are the same run alone or with the others, and at any number of workers.
- The run's seed and a batch number rebuild that batch's markets exactly.
- No module silently changes the meaning or units of an array.
- Serialization layouts, dimensions, and units are documented and shared by all modules.
