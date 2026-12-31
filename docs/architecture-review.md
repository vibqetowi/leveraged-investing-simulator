# Architecture review

[DataFlow.md](DataFlow.md) (the design aimed at) weighed against the code,
section by section, on 2026-12-31.

## Bottom line

The design is sound, and the code follows it: markets split into batches
among the cores, each drawn once and run at every level, market models
precompiled and picked by an integer, schedules computed once, and every
figure computed in WASM. No finding is open. What DataFlow.md aims at and the
code doesn't do yet is marked there, Planned or Long-term.

Two choices of the code are kept over the design's first version:

- **One owner for the layouts.** `assembly/contracts.ts` names every slot the
  WASM modules and the worker share, and holds none for models that don't
  exist.
- **The percentage-point difference from plain DCA is worked out in
  `copywritingHelper.js`** (`getPlainDcaComparison`), from the two shares as
  rounded for display, so the three figures shown agree.

## Memory

Figures are arithmetic from the buffers' sizes, not measured, at 200,000
markets, 21 levels and batches of 1,000:

| What | Values | 30 years | 50 years |
| --- | --- | --- | --- |
| One batch's output, per worker | 1,000 × 21, and 2 × 21 × (months + 1) | 0.3 MB | 0.4 MB |
| Every batch's output, in the orchestrator | 200 of them | 58 MB | 74 MB |
| The final net worths, in `stats.wasm` | 200,000 × 21 | 34 MB | 34 MB |

No run's months are stored, and no buffer has a fixed size, so neither the
market count nor the period is capped by one.

## Time

One Calculate at 200,000 markets and 21 levels, on the Standard mode's
inputs of that date: wall-clock time in the benchmark (`npm run perf`,
simulated workload), on CI's machines, 2026-12-21. The simulator's code was
the same in the three runs.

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
