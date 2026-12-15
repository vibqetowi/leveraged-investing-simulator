# Architecture review

[DataFlow.md](DataFlow.md) (the design aimed at) weighed against the code,
section by section: what the doc says, what the code does, which is better,
and what to do. Checked on 2026-12-15 against the code and the design of
`70e8db8`. Until a point here is acted on,
[DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)
still holds for it.

## Bottom line

The design is sound, and the code follows it on the big things: one worker
per strategy, precompiled composite providers picked by an integer,
schedules computed once, stats kept out of the orchestrator. Five findings
matter:

| # | Finding                                                                                                                                                                                            | Cost of leaving it                                                                                                                                                                                                                  | Recommendation                                                                                                                                            | Plan                                                                                                                                                                                 |
| - | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1 | Every worker holds the full raw tensor (every scenario × every month × 2 states, securities and debt) three times: in `sim.wasm`'s 192 MB output buffer, in a JS copy, and in `stats.wasm`'s 192 MB input buffer. | About 450 MB written per strategy worker at 30 years, times one worker per core (3.6 GB on 8 cores, 9 GB on 20 or more; arithmetic: each module fills its whole buffers with zeros as it starts, however short the run; section 7); likely a large part of the 2–4 s `wasm-init` per worker in your log (unmeasured); and a hard cap on the simulation period once the run count grows. | Keep the paths ([DEVELOPMENT.md, Efficiency](DEVELOPMENT.md#efficiency)), but hold them once: compute the market paths once and share them across the levels (section 7). | [Long-term project 3](long_term_plan.md), benchmark first; the period is capped meanwhile at 50 years, or at what the buffers hold when a higher run count makes that shorter (`deriveMaxSimulationYears`, `config.js`)                                                                                                                                                   |
| 2 | Each worker fetches and compiles both WASM modules itself.                                                                         | Compile time paid 21 times.                                                                                                                                                                                   | Compile once in the orchestrator and hand the workers the modules.                                              | Long-term project 3                                                                                                                                                                                  |
| 3 | The 20 leveraged strategies wait for the whole DCA run before they start (~3 s of a ~13.6 s run in your log), though none of them needs it: each splits Sucker from Profit against its own same-path DCA twin (#10), and only the summary's median line and plain DCA's figures read the DCA run. | ~20% of the run spent waiting.                                                                                                                                                                                                      | Start all simulations together; the DCA run is joined with the rest when the results are aggregated.                                                                  | Long-term project 3                                                                                                                                                                                  |
| 4 | When a worker fails, the ones already running run on (up to their 10-minute timeout); no waiting one starts.                                                                  | Wasted CPU after a failure.                                                                                                                                                                                                         | Terminate the others on the first failure. The doc's request IDs and job state machine aren't needed while the Calculate button is disabled during a run. | Long-term project 3                                                                                                                                                                                  |
| 5 | Custom mode's Merton inputs (jump intensity, mean, volatility) are never read; the engine hard-codes its jumps (`math.ts:43-49`). Their groups also carry `is-hidden` and nothing shows them, so no reader sees them today.                                                   | Custom mode can't change the crash model.                                                                                                                                                                            | Pass them to the engine, as Merton's model defines them. A bug fix.                                                                                       | [Plan](plan.md), H (H.5 shows each model's inputs only when it is selected)   |

The rest are doc corrections (the code is better, or the doc contradicts
itself): [plan](plan.md), I.

## 1. Saga and fan-out

**Doc:** a saga. One request ID, one job per strategy, all dispatched at
once, a request/job state machine, messages accepted only when both IDs
match, and on any failure or timeout the other workers are cancelled.

**Code** (`scripts/simulationOrchestrator.js`):

- Two tiers, not one fan-out. The DCA benchmark runs alone first
  (line 214), and its results can be shown at once
  (`onBaselineComplete`). Then the 20 strategies run in parallel, at most
  one per core (`runLimited`, line 251). No strategy's stats read the DCA run: each splits
  Sucker from Profit against its own same-path DCA twin (#10).
- No request or job IDs: each worker is one promise, joined by
  `strategyIndex`.
- A 10-minute timeout per worker, from its own start; a failure stops
  the queue, but the workers already running aren't terminated.

**Verdict:** the tiers no longer serve a need: nothing in a strategy's
run waits on DCA's. The request IDs and state machine are machinery for a
problem the page doesn't have (a run can't overlap another: Calculate is
disabled until it ends). Cancelling on failure is right and cheap.

**Recommendation:** keep promises, no IDs. Don't hold the strategies back
for the DCA run, and terminate the rest on the first failure (both
long-term project 3).
The doc describes that (I).

```mermaid
flowchart TB
    subgraph Today["Today"]
        T1["DCA: sim + stats (~3 s)"] --> T2["20 strategies: sim + stats, as many at once as cores"]
    end
    subgraph Rec["Recommended (project 3)"]
        R1["all 21 sims and stats in one queue, as many at once as cores"] --> R2["results aggregated when all are in"]
    end
```

## 2. Composite providers

**Doc:** each (oscillator, tail model) pair is precompiled into its own
function in `math.ts`, registered in `PROVIDERS`, picked by one integer;
`PROVIDER_ID_MAP` maps the UI's pair to it. The doc puts the map in
`calculatorHandler.js` (UI Selection Mapping) and also says the
orchestrator resolves it (Module Contracts): it contradicts itself.

**Code:** matches the pattern (`PROVIDERS`, `math.ts:96`). `PROVIDER_ID_MAP` is in
`config.js`; `calculatorHandler.js` resolves it.

**Verdict:** the code is better: the map is configuration, and one module
resolves it.

**Recommendation:** the doc says so (I). A note for later performance work:
the composites pass the oscillator and jump as function values into
`runGenericSimulationTemplate`, and `index.ts` calls the provider through
`PROVIDERS` every month, so the hot loop makes indirect calls. Measure
before changing anything (`npm run perf`); not a plan row.

## 3. State vector and memory layout

**Doc:** a `SimState` struct (drift, vol, prev_return, regime, target LTV,
prime rate, inflation) and a `Config` struct with GARCH, Heston and Merton
fields, laid out in C.

**Code:** flat `f64` buffers indexed by named constants in
`assembly/contracts.ts`: config at `CONFIG_*` (12 fields), state at
`STATE_SECURITIES` and `STATE_DEBT`, recorded each month, and
`STATE_DCA_TWIN`, whose final value alone is output. Drift and volatility are
config, not state; no GARCH/Heston/regime fields exist, because no such
model exists yet.

**Verdict:** the code is better: one source of truth (`contracts.ts`),
shared by the WASM modules and the worker's marshalling, and nothing for
models that don't exist.

**Recommendation:** the doc points to `contracts.ts` instead of restating
a layout, and keeps the model state fields as
"added with the first stateful model (GARCH)" (I).

## 4. Schedules

**Doc:** deposits and the LTV schedule computed once by the orchestrator.

**Code:** matches (`simulationOrchestrator.js:173`, `:182`), with `months + 1`
entries (the doc's snippet has `nMonths`: off by one, I).

**Verdict and recommendation:** keep. The schedule holds the purchasing
LTV (#9); how it's built is the doc's.

## 5. Monthly step order

**Verdict and recommendation:** keep. `runGenericSimulationTemplate`
(`assembly/math.ts`) follows the doc's Monthly Step Order.

## 6. Module contracts

| Module                        | Doc                                                                                 | Code                                                                                                      | Verdict                                               |
| ----------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `sim.wasm`                  | returns raw state paths, `scenarios × (months + 1)` per state                    | matches, into a fixed 24M-value buffer (`index.ts:25`)                                                  | keep; the fixed buffers and copies cost: finding 1    |
| math                          | one composite per combination; configurable Merton, GARCH, seed                     | composites match; Merton hard-coded; one seed per Calculate, shared by every worker (#14)                 | Merton: finding 5. Seed: keep                         |
| `stats.wasm`                | mean, median, p90, survival, outcome categories summing to all scenarios, histogram | matches (all runs counted, histogram trimmed)                                                             | keep                                                  |
| `simulationWorker.js`       | raw tensors stay in the worker                                                      | they do, but copied through JS (`simulationWorker.js:184`, then into stats at `:158`)                                   | finding 1                                             |
| `simulationOrchestrator.js` | saga                                                                                | two tiers, one worker per core, no IDs, no cancel                                                                              | section 1                                             |
| `calculatorHandler.js`      | reads inputs, resolves the provider                                                 | matches; also writes to a `summaryCurrentLtv` element `index.html` doesn't have (line 341, dead) | dead code: [long-term project 2](long_term_plan.md)   |
| `math.wasm`                 | not in the doc                                                                      | built by `asbuild:math`, loaded by nothing                                                              | already parked: `docs/long_term_plan.md`, project 2 |

## 7. Required invariants

**Doc:** "Every scenario and every month appears in the raw output."

**Verdict:** keep. The paths are needed for maths still to come
([DEVELOPMENT.md, Efficiency](DEVELOPMENT.md#efficiency)). What costs is
how they are held: every worker draws the same market paths again, and
holds its account's paths three times.

**Recommendation:** compute the market paths once, share them, and vary
only the leverage over them (long-term project 3).

**R1, where the paths are held:**

```mermaid
flowchart TB
    subgraph Today["Today: the raw tensor"]
        A1["sim.wasm writes S × (M+1) × 2 values (58 MB at S = 10,000, M = 360)"] --> A2["JS copies them (58 MB)"] --> A3["stats.wasm input buffer (58 MB of 192 MB)"]
        A3 --> A4["stats sort S final wealths, sum per month"]
    end
    subgraph Rec["Recommended (project 3): market paths shared"]
        B1["market paths, computed once: S × M factors (29 MB at S = 10,000, M = 360)"] --> B2["each level runs its account over them"]
        B2 --> B3["stats read the level's paths where the simulation wrote them"]
    end
```

The figures are computed from the code's buffer sizes, not measured, at
10,000 scenarios and 2 states. The buffers' size, not the run's, sets
most of it: AssemblyScript fills every new buffer with zeros
(`build/sim.wat:4471`, `build/stats.wat:1681`), so each worker writes
192 MB in `sim.wasm` and 200 MB in `stats.wasm` before it simulates.

At most one worker per core runs at once:

| Period | Buffers | JS copy | Per worker | 8 cores | 20 cores or more |
| --- | --- | --- | --- | --- | --- |
| 30 years | 392 MB | 58 MB | 450 MB | 3.6 GB | 9.0 GB |
| 50 years | 392 MB | 96 MB | 488 MB | 3.9 GB | 9.8 GB |

The page offers at most 50 years (`SIMULATION_YEARS_LIMIT`, `config.js`).
The 24-million-value buffers shorten that when the run count grows: to 49
years at 20,000 runs.

**G1, what calls what after long-term project 3 (a large refactor, so diagrams before code):**

```mermaid
sequenceDiagram
    participant H as calculatorHandler
    participant O as orchestrator
    participant P as worker pool (≤ cores)
    participant W as worker
    H->>O: run(request)
    O->>O: compile sim.wasm and stats.wasm once; compute the market paths once
    O->>P: 21 jobs + compiled modules + the shared market paths
    P->>W: job
    W->>W: run the level's account over the shared paths
    W->>W: stats (outcome split against the same-path DCA twin)
    W-->>O: strategy result
    O-->>H: all 21 results (or the first error; the rest terminated)
```

## What this review doesn't settle

- Whether indirect calls in the hot loop cost anything measurable
  (section 2): `npm run perf` before and after project 3 answers it.
- The browser's actual memory use: the figures above are arithmetic. The
  tab's memory, watched during a run, would settle them: a step for the
  user, if wanted.
