// The layouts sim.wasm (index.ts, math.ts), stats.wasm (stats.ts) and the worker
// (scripts/simulationWorker.js) share. Terms: docs/DataFlow.md. A market is one made-up history
// of monthly moves; a level is one purchasing LTV, level 0 being plain DCA.

// Sim config slots (getInputPtr in index.ts). The deposits and the purchasing LTVs are NOT here:
// they vary per month and come in the schedules (getDepositsPtr, getLtvSchedulesPtr).
// spread and prime_rate stay distinct so interest = (prime + spread) / 12 is computed in wasm.
// Growth and volatility are the whole market's, a year, jumps included.
export const CONFIG_EQUITY: i32 = 0;
export const CONFIG_SPREAD: i32 = 1;
export const CONFIG_PRIME_RATE: i32 = 2;
export const CONFIG_VOLATILITY: i32 = 3;
export const CONFIG_GROWTH: i32 = 4;
export const CONFIG_MARGIN_CALL_LTV: i32 = 5;
export const CONFIG_MONTHS: i32 = 6;
// One per Calculate; with the batch number, it decides every draw of the batch.
export const CONFIG_SEED: i32 = 7;
// How many markets this batch draws.
export const CONFIG_MARKET_COUNT: i32 = 8;
export const CONFIG_LEVEL_COUNT: i32 = 9;
// Nominal net worth (securities − debt) below which nothing new is borrowed, the initial loan included.
export const CONFIG_MIN_EQUITY_TO_BORROW: i32 = 10;
// Merton's jumps: how many are expected per year, and the mean and standard deviation of a jump's
// log-return.
export const CONFIG_JUMP_LAMBDA: i32 = 11;
export const CONFIG_JUMP_MU: i32 = 12;
export const CONFIG_JUMP_SIGMA: i32 = 13;
// Computed from the slots above by math.ts's prepareMarketModel, never by a caller: the mean and
// standard deviation of a month's log-return without its jump, and a month's chance of a jump.
export const CONFIG_DIFFUSION_MEAN: i32 = 14;
export const CONFIG_DIFFUSION_SD: i32 = 15;
export const CONFIG_JUMP_PROBABILITY: i32 = 16;
export const CONFIG_SIZE: i32 = 20;

// Stats header slots (getInputPtr in stats.ts).
export const STATS_MARKET_COUNT: i32 = 0; // over every batch
export const STATS_LEVEL_COUNT: i32 = 1;
export const STATS_MONTHS: i32 = 2;
export const STATS_TOTAL_REAL_DEPOSITS: i32 = 3;
export const STATS_INFLATION: i32 = 4;
export const STATS_RETAINED_PERCENTILE: i32 = 5;
export const STATS_MEDIAN_PERCENTILE: i32 = 6;
export const STATS_HISTOGRAM_BINS: i32 = 7; // across plain DCA's range, and each level's differences from it
export const STATS_MAX_HISTOGRAM_BINS: i32 = 8; // across every level's, and down to the lowest difference
export const STATS_BATCH_SIZE: i32 = 9; // the most markets a batch holds
export const STATS_HEADER_SIZE: i32 = 10;

// Outcome categories, in the order the stats output gives their counts and histogram shares.
// 💀 (OUTCOME_SKULL) is final net worth at or below zero; Ruin is the rest of "at or below
// total real deposits".
export const OUTCOME_RUIN: i32 = 0;
export const OUTCOME_SUCKER: i32 = 1;
export const OUTCOME_PROFIT: i32 = 2;
export const OUTCOME_SKULL: i32 = 3;
export const OUTCOME_COUNT: i32 = 4;

// A batch's output, which sim writes and stats reads: each run's final nominal net worth,
// market by market, then each level's monthly totals over the batch's markets.
export function finalNetWorthIndex(market: i32, level: i32, levelCount: i32): i32 {
    return market * levelCount + level;
}

// A month's total securities; its total debt is the next value.
export function monthlyTotalsIndex(level: i32, month: i32, marketCount: i32, levelCount: i32, months: i32): i32 {
    return marketCount * levelCount + 2 * (level * (months + 1) + month);
}

export function batchOutputSize(marketCount: i32, levelCount: i32, months: i32): i32 {
    return marketCount * levelCount + 2 * levelCount * (months + 1);
}
