# Simulator Architecture & Module Contracts

## Data Flow: Fan-Out/Fan-In Saga

The simulation request is an orchestration saga. It is a coordinated set of independent, parallelizable work units, not one synchronous call chain or a distributed transaction.

- **Fan-out:** `simulationOrchestrator.js` creates one work item for each strategy, assigns a correlation ID, and starts one worker per item.
- **Participant execution:** each `simulationWorker.js` owns one strategy, runs the complete simulation, computes its statistics, and returns one result tagged with the correlation ID.
- **Fan-in:** the orchestrator accepts results as they complete, validates that each belongs to the current request, and joins them by strategy ID. Result order does not affect the aggregate.
- **Saga completion:** when every expected participant succeeds, the orchestrator publishes the complete strategy-result collection. If a participant fails or times out, the orchestrator cancels the remaining workers, discards incomplete results, and returns one terminal request failure. Since simulation work has no external business side effects, cancellation and result disposal are the saga's compensating actions.

```text
index.html
  -> calculatorHandler.js
    read and validate inputs
    build one immutable simulation request
  -> simulationOrchestrator.js  [saga coordinator]
    prepare shared schedules and provider IDs
    create requestId and one strategy job per strategy
    ┌─────────────────────────────────────────────────────────────┐
    │ FAN-OUT                                                     │
    │                                                             │
    │ strategy job A ──> simulationWorker.js ──> stats result A  │
    │ strategy job B ──> simulationWorker.js ──> stats result B  │
    │ strategy job C ──> simulationWorker.js ──> stats result C  │
    │                                                             │
    │ Each worker runs independently and keeps raw paths local.   │
    └─────────────────────────────────────────────────────────────┘
                │
                v
    FAN-IN: correlate, validate, and join successful results
    SAGA: complete, or cancel/clean up after failure or timeout
  -> calculatorHandler.js
    select the requested strategy result
    -> copywritingHelper.js (presentation text only)
  -> index.html
    render charts and summaries
```

The request lifecycle is:

1. **Prepare:** validate the request, resolve each `(oscillator, tailModel)` pair to a `providerId`, and pre-compute the deterministic deposit and LTV schedules once.
2. **Dispatch:** create a job record for every strategy. Each record contains the request ID, strategy ID, provider ID, schedules, and simulation configuration.
3. **Run:** start the worker participants in parallel, at most one per core (`navigator.hardwareConcurrency`); the next starts when one finishes, and none after a failure. A worker executes all scenarios and months for exactly one strategy, then passes its raw paths directly to `stats.wasm`.
4. **Join:** accept one terminal success or failure event per job. Store successful statistics by strategy ID; do not forward raw tensors to the orchestrator.
5. **Finalize or compensate:** publish the complete joined result only when all jobs succeed. On error or timeout, terminate outstanding workers, release their resources, ignore late messages, and fail the request as a unit.

Each worker owns one strategy run. A strategy run contains many independent scenarios (e.g., 10,000). Each scenario contains a complete path from month zero through the final month.

### Saga State and Message Contract

The orchestrator tracks one request-level state and one job-level state for every strategy:

```text
Request: CREATED -> DISPATCHED -> JOINING -> COMPLETED
                  \-> COMPENSATING -> FAILED

Job:     PENDING -> RUNNING -> SUCCEEDED
             \-> FAILED
             \-> TIMED_OUT
```

Every worker message carries `requestId` and `strategyId`. The orchestrator accepts a message only when both IDs match an active job. A job has exactly one terminal transition, so duplicate, late, or stale messages cannot alter a completed request. Fan-in is therefore a correlation and completeness operation, not an assumption that workers finish in launch order.

The worker boundary is the saga participant boundary. A worker's forward action is `run strategy -> calculate stats -> return result`; its compensation is `terminate worker -> release WASM resources -> discard any unjoined result`. No worker performs a compensating financial mutation because the simulation is computational and side-effect free.

## Composite Provider Pattern

Each oscillator + tail/shock model combination (e.g. GBM paired with Merton jumps) is precompiled into its own transition function inside math.ts, not assembled dynamically at runtime. No `WebAssembly.Table` or `call_indirect` crosses the JS/WASM boundary; selection is a single integer.

```text
index.html (Custom Mode)          orchestrator.js                  sim.wasm                     math (PROVIDERS array)
    |                                  |                                |                              |
    ├─ oscillator dropdown ──┐          |                                |                              |
    ├─ tail model dropdown ──┼─▶ read (oscillator, tailModel)            |                              |
    │                        |    ├─ look up providerId in flat map      |                              |
    │                        |    │   PROVIDER_ID_MAP["gbm+merton"] = 1  |                              |
    │                        |    ├─ build deposit schedule              |                              |
    │                        |    ├─ build LTV schedule                  |                              |
    │                        |    ├─ spin up worker with providerId +    |                              |
    │                        |    │   schedules + config                 |                              |
    │                        |    │                                     |                              |
    │                        |    │   worker instantiates sim ──────────▶ runSimulation(providerId)      |
    │                        |    │                                     ├─ getSimulationMethod(providerId) ▶ PROVIDERS[providerId]
    │                        |    │                                     │   invokes composite function ──▶ sim_gbm_merton_const_const
    │                        |    │                                     ◀──────── return raw state paths  |
```

New combos ship as new precompiled composite functions appended to `PROVIDERS`, plus a new entry in `PROVIDER_ID_MAP`. `sim.wasm` never changes.

## State Vector

The sim holds this struct in WASM memory. Math functions read and mutate it in place.

| Field | Type | Purpose | Model Usage |
|-------|------|---------|-------------|
| `drift` | f64 | Expected return μ | Initial condition. MS-GARCH overwrites when regime switches. |
| `vol` | f64 | Conditional variance σ² | Initial condition. GARCH/MS-GARCH overwrites every month. |
| `prev_return` | f64 | Lagged innovation ε_{t-1} | GARCH recursion. |
| `regime` | u32 | Latent regime index s_t | MS-GARCH transitions it. Single-regime models ignore. |
| `securities` | f64[] | Portfolio value path | All models write output here. |
| `debt` | f64[] | Loan balance path | All models write output here. |
| `dca_twin` | f64 | Plain DCA on the same market path: the month's oscillator and jump factors, then the whole deposit, no debt | All models. Not recorded per month; a leveraged strategy's output carries its final value per scenario, the benchmark's doesn't. |
| `target_ltv` | f64 | Purchasing LTV: the share of each month's purchase that is borrowed | Constant strategy ignores. Lifecycle updates it monthly. Any value from 0 to 0.99 (100x). |
| `prime_rate` | f64 | Current prime rate | Interest = prime + spread. Stochastic in future. |
| `inflation` | f64 | Current inflation rate | Inflation-adjusted deposits read this. |

The sim's position in the deposit and LTV schedule arrays is the month index. No separate month counter is needed.

## Schedule Optimization

The orchestrator pre-computes deterministic, path-independent schedules once before spawning any workers:

```javascript
// orchestrator.js
const deposits = new Float64Array(nMonths);
for (let t = 0; t < nMonths; t++) {
  deposits[t] = budget * Math.pow(1 + inflation, t / 12);
}

const ltvSchedule = new Float64Array(nMonths);
for (let t = 0; t < nMonths; t++) {
  ltvSchedule[t] = targetLTV; // or lifecycle decay
}
```

`ltvSchedule[t]` is the purchasing LTV of month `t`: the share of that
month's purchase that is borrowed. It is never a level the portfolio is
held at; the portfolio's own LTV drifts with the market. It may be any
value from 0 to 0.99 (100x), at or above the margin-call LTV included: such
a strategy's purchases are skipped whenever they can't be funded (Monthly
Step Order, step 6), and it shows as near-zero survival.

The strategies of a run are spaced evenly in leverage `1 / (1 − L)`, not
in LTV: from 1x to `1 / (1 − max)`, each the same multiple of the last,
with 0% (plain DCA) first.

## Monthly Step Order

Each precompiled composite simulator binds one oscillator and one jump mechanism to the shared template. For example, `sim_gbm_merton_const_const` binds `runOscillator_gbm`, `runJump_merton`, constant deposits, and constant LTV. The template does not know the concrete mechanism names. Each month it executes:

1. **Oscillator:** Call the bound `runOscillator_*` mechanism and apply its multiplicative factor to `securities` and to `dca_twin`.
2. **Jump Overlay:** Call the bound `runJump_*` mechanism and apply its multiplicative factor to `securities` and to `dca_twin`, then add `deposits[month]` to `dca_twin`.
3. **Apply Interest:** `debt *= (1 + (prime_rate + spread) / 12)`, when `debt` is above zero.
4. **Deposit:** `deposits[month]` (the budget `B`) repays `debt`, as cash landing in a margin account does. What it leaves over is cash, held as `debt` below zero: it earns nothing, and it is the first part of the month's purchase. So at `L = 0` the deposit buys itself and no debt arises, and after a margin call that sold everything, deposits repay the shortfall before anything is bought.
5. **Margin Check:** With `m` the margin-call LTV, the available margin is `A = m × securities − debt`. If `A < 0`, the discretionary reserve is paid in first: only what the call needs, up to the reserve share of `B`, used to repay `debt`. If that's not enough, the lender sells just enough `securities` to repay `debt` down to `m`. An unused reserve is not carried to the next month.
6. **Recurring Investment:** Read `ltv_schedule[month]` (the purchasing LTV `L`). The purchase is `C = B / (1 − L)`, drawn wholly on margin. It goes through if the buying power `A / (1 − m)` covers it (the same as "after the buy, LTV ≤ m"), adding `C` to both `securities` and `debt`; otherwise it is skipped this month. After a margin call `A` is 0, so the buy is skipped. Nothing is borrowed to bring the portfolio's LTV back to `L`. While nominal net worth (`securities − debt`, not indexed to inflation) is below the minimum equity to borrow `x`, nothing new is borrowed: the cash the deposit left after repaying `debt` (`debt` below zero) buys, and nothing else, so once the debt is gone the month is plain DCA. Being below `x` forces no sale. The same rule holds at month 0: an initial deposit below `x` takes no initial loan.

When the buy goes through, the month's net effect is `B` of the budget plus `B × L / (1 − L)` borrowed. A purchase made at `L` pulls the portfolio's LTV toward `L`. Interest is added to the debt (step 3), so whenever the market returns less than the loan rate the LTV climbs, even without a crash. At `L = 0` the step is plain DCA, which is the benchmark. The engine's one threshold `m` stands in for a broker's margin requirement per security.

The sim calls `runSimulation(providerId)`, which dispatches to `PROVIDERS[providerId]` inside math.ts and invokes that composite function directly for `(state_ptr, config_ptr, deposits_ptr, ltv_schedule_ptr, month)` each step. The composite function handles all six steps internally, including any tail/shock overlay (e.g. Merton jumps). The sim records `securities` and `debt` after each step into the output arrays.

## Strategy Mapping

Merton is a jump-diffusion overlay on an oscillator, not a standalone oscillator, so combos are named `sim_{oscillator}_{tailModel}_{depositModel}_{targetLTV}`. The last part names the purchasing-LTV schedule (constant or lifecycle); one strategy of the spectrum is one purchasing LTV, from 0% (plain DCA) to the max purchasing LTV.

| Oscillator | Tail Model | Deposit | Target LTV | Function Name | Provider ID | State Var Changes | Status |
|------------|-----------|---------|------------|---------------|-------------|-------------------|--------|
| GBM | None | Constant | Constant | `sim_gbm_none_const_const` | 0 | drift/vol unchanged | Implemented |
| GBM | Merton | Constant | Constant | `sim_gbm_merton_const_const` | 1 | drift/vol unchanged | Implemented |

## Module Contracts

### sim.wasm

**Responsibilities:**

- Receive initial state, providerId, config, and read-only schedules.
- Iterate through configured scenarios and months.
- Dispatch to the composite transition function selected by `providerId` for each step.
- Record the state returned by that behavior.
- Return raw state paths.

**Output Shape:** `scenarioCount * (monthCount + 1)` values for each recorded state, `securities` then `debt`, then, for a leveraged strategy, `scenarioCount` final `dca_twin` values. Nothing else is recorded per month: a margin call shows in the `securities` and `debt` it leaves.

**Longest run:** the longest Simulation Period (`MAX_LOAN_PERIOD`, `config.js`) is 50 years, an arbitrary choice (`SIMULATION_YEARS_LIMIT`), or fewer when the run count grows past what the buffers hold (`deriveMaxSimulationYears`): the longest whole number of years whose leveraged level's tensor and twins, plus stats' 10-value header, fit their 24,000,000 values. At 10,000 runs, 50 years need `10 + 2 × 10,000 × (50 × 12 + 1) + 10,000` = 12,030,010 values. A default period longer than that maximum stops the page at load.

### math

**Responsibilities:**

- Export one precompiled composite provider function per valid (oscillator, tailModel, deposit, targetLTV) combination, registered in a static `PROVIDERS` array indexed by `providerId`.
- Stochastic innovations and returns.
- Account or domain-state transitions.
- Model-specific state evolution (drift, vol, regime, prev_return).
- All six monthly steps (oscillator, jump overlay, interest, deposit, margin check, recurring investment), in the Monthly Step Order.

**Configuration:**

- Drift and volatility (initial conditions).
- GARCH parameters (ω, α, β).
- MS-GARCH regime transition matrix and per-regime parameters.
- Merton jump intensity and jump distribution.
- Spread (fixed; prime_rate is state).
- Inflation rate.
- Margin call LTV threshold.
- Minimum equity to borrow `x` (`CONFIG_MIN_EQUITY_TO_BORROW`), in nominal dollars: $5,000 by default (`DEFAULT_INPUTS.MIN_EQUITY_TO_BORROW`), editable in both modes.
- Random seed and random-state configuration: one seed per Calculate, drawn by the orchestrator and passed to every worker, so every level and the benchmark run on the same market paths, at one run count (`SIMULATION_COUNT`). AssemblyScript's `Math.random` calls the `seed` import once per instance and is deterministic from it, so the worker answers `seed` with the request's seed.

### stats.wasm

**Responsibilities:**

- Nominal-to-real conversion.
- Final real wealth for every scenario.
- Mean, median, p90, and standard deviation.
- Survival and ruin measures.
- Real-wealth histogram bins.
- Monthly DCA net worth.
- Monthly average leveraged net worth.
- Monthly average securities and debt.
- Benchmark comparisons.
- Mutually exclusive 💀, Ruin, Sucker, and Profit categories.
- Plain DCA's ruin and survival beside each level's, and the difference in percentage points.
- Strategy summaries and chart-ready arrays.

The stats input header carries the UI-configured retained, median, and high wealth
percentiles plus the histogram bin count. These values are defined in `config.js`,
copied into each strategy input by the calculator, and passed through the worker;
stats.wasm does not define distribution policy.

The header also carries the scenario count, which places each state's block and the
twins. The worker copies a run's tensor once, and stats summarises it once.

**Outcome Categories:** Defined from final real wealth. 💀 is final net worth (securities − debt) at or below zero, drawn in black; the page's Outputs doesn't announce it, so it first appears in the results ([DEVELOPMENT.md, Copy](DEVELOPMENT.md#copy)). Ruin is final real wealth above zero and at or below total real deposits. A survivor is Profit when it ends above its own `dca_twin`, plain DCA on the same market path deflated the same way, else Sucker: beating DCA means ending richer than plain DCA would have in the same market, not above DCA's mean over other paths. The benchmark has no twin and can't beat itself: its survivors are Sucker. Counts must be mutually exclusive and sum to the scenario count. Survival is final real wealth greater than total real deposits. Equality is not survival.

**Histogram:** stats bins final real wealth from the lowest run to the retained percentile, and returns, per bin, each outcome's share of all runs (not of that outcome's runs), and the `dca_twin`'s share on the same bins. The chart stacks the outcomes' shares as they are and draws the twin's as an outline; it neither bins nor classifies.

### simulationWorker.js

**Responsibilities:**

1. Instantiate sim.wasm afresh for each request, answering its `seed` import with the request's seed, and pass the resolved providerId.
2. Supply strategy configuration and schedules to sim.
3. Run the complete simulation (all scenarios, all months).
4. Receive the complete raw scenario tensor.
5. Copy the tensor into stats.wasm once, and run stats on it.
6. Return the stats results and strategy dimensions to the orchestrator.

Raw tensors remain inside the worker. The orchestrator never sees raw paths.

### simulationOrchestrator.js

**Responsibilities:**

- Receive validated simulation configuration from calculatorHandler.
- Pre-compute deposit and LTV schedules (see Schedule Optimization).
- Resolve the UI's (oscillator, tailModel) selection to a `providerId` via `PROVIDER_ID_MAP`.
- Create strategy jobs (one per strategy).
- Draw one seed per Calculate and give it to every job.
- Spawn workers with the resolved providerId, schedules, seed, and config, at most one per core at once: each holds its buffers from start to end.
- Give every strategy result plain DCA's figures (the benchmark's stats: one seed and one run count, `SIMULATION_COUNT`, so the levels' paths): its survival, Ruin share, median final real wealth and average securities path. Every comparison of a level with plain DCA reads these.
- Handle worker completion, errors, and timeouts.
- Collect stats results from all workers.
- Return the collection of strategy results.

### calculatorHandler.js

**Responsibilities:**

- Read and validate UI inputs, including the Custom Mode oscillator and tail model selectors.
- Construct simulation configuration.
- Request simulations through the orchestrator.
- Select a returned strategy result.
- Pass returned stats to the renderer.
- Use copywritingHelper.js for presentation text.

Charts consume arrays returned by stats.wasm directly.

#### UI Selection Mapping

Custom Mode exposes two independent selectors instead of a single hardcoded model:

- **Market Oscillator:** GBM (implemented); GARCH, MS-GARCH shown disabled as future options.
- **Tail/Shock Model:** None (implemented), Merton (implemented); other jump/tail models future.

calculatorHandler.js combines the two selections into a single `providerId` using a flat lookup table, e.g.:

```javascript
const PROVIDER_ID_MAP = {
  "gbm+none": 0,
  "gbm+merton": 1,
  // future: "garch+none": 4, "garch+merton": 5, ...
};
```

Only combos present in `PROVIDER_ID_MAP` are selectable; unimplemented combos remain disabled in the dropdowns until their composite provider ships in math.ts.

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
  u32 provider_id;                 // ID of a complete precompiled simulator, see Strategy Mapping
};
```

Arrays (`securities[]`, `debt[]`, `deposits[]`, `ltv_schedule[]`) are passed as pointers + lengths. No embedded arrays in structs.

## Future Extensibility

Adding a new oscillator, tail model, or combo requires no changes to sim.wasm or the dispatch mechanism:

1. Write the new composite transition function in math.ts.
2. Append it to the `PROVIDERS` array with the next `providerId`.
3. Add the corresponding entry to `PROVIDER_ID_MAP` and enable the dropdown option(s) in Custom Mode.

| Feature | State Var | Config Item | Notes |
|---------|-----------|-------------|-------|
| Stochastic Prime | `prime_rate` (f64) | spread (f64) | Prime evolves via Vasicek/Hull-White. Spread fixed. |
| Variable Inflation | `inflation` (f64) | : | Inflation autoregression. Current: constant. |
| Regime Transition Matrix | none (stored in config) | P[K][K] | 2x2 for now, expandable. |

## Required Invariants

- Every scenario and every month appears in the raw output.
- No module silently changes the meaning or units of an array.
- Serialization layouts, dimensions, and units are documented and shared by all modules.