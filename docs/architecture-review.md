# Architecture review

[DataFlow.md](DataFlow.md) (the design aimed at) weighed against the code,
section by section: what the doc says, what the code does, which is better,
and what to do. Checked on 2026-12-16, with every level run on one set of
simulated markets (#28). Until a point here is acted on,
[DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)
still holds for it.

## Bottom line

The design is sound, and the code follows it: markets split into batches
among the cores, each drawn once and run at every level, market models
precompiled and picked by an integer, schedules computed once, and every
figure computed in WASM. One finding is open:

| # | Finding | Cost of leaving it | Recommendation | Plan |
| --- | --- | --- | --- | --- |
| 5 | Custom mode's Merton inputs (jump intensity, mean, volatility) are never read; the engine hard-codes its jumps (`simulateMertonJumpFactor`, `assembly/math.ts`). Their groups also carry `is-hidden` and nothing shows them, so no reader sees them today. | Custom mode can't change the crash model. | Pass them to the engine, as Merton's model defines them. A bug fix. | [Plan](plan.md), H (H.5 shows each model's inputs only when it is selected) |

The rest are doc corrections (the code is better, or the doc contradicts
itself): [plan](plan.md), I.

## 1. Batches and workers

**Verdict and recommendation:** keep. `scripts/simulationOrchestrator.js`
follows [DataFlow.md](DataFlow.md#data-flow-batches-of-markets): one queue,
at most one worker per core, modules compiled once, every worker stopped on
the first failure.

## 2. Composite providers

**Doc:** each (oscillator, tail model) pair is precompiled into its own
function in `math.ts`, registered in `PROVIDERS`, picked by one integer;
`PROVIDER_ID_MAP` maps the UI's pair to it. The doc puts the map in
`calculatorHandler.js` (UI Selection Mapping) and also says the
orchestrator resolves it (Module Contracts): it contradicts itself.

**Code:** matches the pattern (`PROVIDERS`, `assembly/math.ts`).
`PROVIDER_ID_MAP` is in `config.js`; `calculatorHandler.js` resolves it.

**Verdict:** the code is better: the map is configuration, and one module
resolves it.

**Recommendation:** the doc says so (I).

## 3. State vector and memory layout

**Doc:** a `SimState` struct (drift, vol, prev_return, regime, target LTV,
prime rate, inflation) and a `Config` struct with GARCH, Heston and Merton
fields, laid out in C.

**Code:** flat `f64` buffers indexed by named constants in
`assembly/contracts.ts`: the config at `CONFIG_*` (11 fields), and one
array each for the accounts' securities and debts, a value per level. Drift
and volatility are config, not state; no GARCH/Heston/regime fields exist,
because no such model exists yet.

**Verdict:** the code is better: one source of truth (`contracts.ts`),
shared by the WASM modules and the worker, and nothing for models that
don't exist.

**Recommendation:** the doc points to `contracts.ts` instead of restating
a layout, and keeps the model state fields as
"added with the first stateful model (GARCH)" (I).

## 4. Schedules

**Doc:** deposits and the LTV schedules computed once by the orchestrator.

**Code:** matches (`buildRequest`, `scripts/simulationOrchestrator.js`),
with `months + 1` entries (the doc's snippet has `nMonths`: off by one, I).

**Verdict and recommendation:** keep. The schedule holds the purchasing
LTV (#9); how it's built is the doc's.

## 5. Monthly step order

**Verdict and recommendation:** keep. The market models and
`runAccountStep` (`assembly/math.ts`) follow the doc's Monthly Step Order.

## 6. Module contracts

| Module | Code against the doc | Verdict |
| --- | --- | --- |
| `sim.wasm` | matches | keep |
| math | matches, but Merton is hard-coded | finding 5 |
| `stats.wasm` | matches, but for the percentage-point difference beside plain DCA, which `copywritingHelper.js` works out (`getPlainDcaComparison`) | the code is better: it subtracts the two shares as rounded for display, so the three figures shown agree (I) |
| `simulationWorker.js` | matches | keep |
| `simulationOrchestrator.js` | matches | keep |
| `calculatorHandler.js` | matches; also writes to a `summaryCurrentLtv` element `index.html` doesn't have (dead) | dead code: [plan](plan.md), AG |
| `math.wasm` | not in the doc; built by `asbuild:math`, loaded by nothing | [plan](plan.md), AG |

## 7. Memory

Figures are arithmetic from the buffers' sizes, not measured, at 200,000
markets, 21 levels and batches of 1,000:

| What | Values | 30 years | 50 years |
| --- | --- | --- | --- |
| One batch's output, per worker | 1,000 × 21, and 2 × 21 × (months + 1) | 0.3 MB | 0.4 MB |
| Every batch's output, in the orchestrator | 200 of them | 58 MB | 74 MB |
| The final net worths, in `stats.wasm` | 200,000 × 21 | 34 MB | 34 MB |

No run's months are stored, and no buffer has a fixed size, so neither the
market count nor the period is capped by one.

## 8. Time

One Calculate at 200,000 markets and 21 levels, on the Standard mode's
inputs: wall-clock time in the benchmark (`npm run perf`, simulated
workload), on CI's machines, 2026-12-21. The simulator's code was the same
in the three runs.

| CI run | 30 years | 50 years |
| --- | --- | --- |
| 50833068673 (fastest) | 28 s | 46 s |
| 50833065263 | 36 s | 61 s |
| 50844413768 (slowest) | 61 s | 100 s |

The spread is the machines', so one run's time is no measure of the code
([gap audit](gap-audit.md), 3).

## What this review doesn't settle

- The time on a visitor's own machine: not measured.
- The browser's actual memory use. The tab's memory, watched during a run,
  would settle it: a step for the user, if wanted.
