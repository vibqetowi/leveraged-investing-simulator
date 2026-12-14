export const RAW_HEADER_SIZE: i32 = 9;
export const STATS_INPUT_HEADER_SIZE: i32 = 11;

// Stats input header slots for the scenario counts: slot 1 is how many scenarios to
// summarise (the first that many), STATS_LAYOUT_SCENARIOS how many the copied tensor
// holds, which sets where each state's block and the twins start.
export const STATS_SCENARIOS: i32 = 1;
export const STATS_LAYOUT_SCENARIOS: i32 = 10;

// Stats configuration values are supplied by the UI through the worker boundary.
export const STATS_RETAINED_PERCENTILE: i32 = 6;
export const STATS_MEDIAN_PERCENTILE: i32 = 7;
export const STATS_HIGH_PERCENTILE: i32 = 8;
export const STATS_HISTOGRAM_BINS: i32 = 9;

// Flat config buffer indices shared by index.ts, math.ts, and the JS worker marshalling code.
// Monthly budget and target LTV are NOT here: they vary per month and are supplied via the
// deposits/ltv_schedule arrays instead (see getDepositsPtr/getLtvSchedulePtr in index.ts).
// spread and prime_rate stay distinct so interest = (prime+spread)/12 is computed in wasm.
export const CONFIG_EQUITY: i32 = 0;
export const CONFIG_SPREAD: i32 = 1;
export const CONFIG_PRIME_RATE: i32 = 2;
export const CONFIG_VOLATILITY: i32 = 3;
export const CONFIG_GROWTH: i32 = 4;
export const CONFIG_MARGIN_CALL_LTV: i32 = 5;
export const CONFIG_YEARS: i32 = 6;
export const CONFIG_INFLATION: i32 = 7;
export const CONFIG_SCENARIO_COUNT: i32 = 8;
export const CONFIG_STATE_COUNT: i32 = 9;
// 1 when the output carries each scenario's final DCA twin value (leveraged strategies), 0 for the benchmark.
export const CONFIG_DCA_TWIN: i32 = 10;

// Flat per-step state buffer indices. The first CONFIG_STATE_COUNT are recorded into the
// output tensor each month; the DCA twin is not, only its final value (CONFIG_DCA_TWIN).
export const STATE_SECURITIES: i32 = 0;
export const STATE_DEBT: i32 = 1;
// Plain DCA on the same market path: the same factors and deposits, no debt.
export const STATE_DCA_TWIN: i32 = 2;
export const STATE_BUFFER_SIZE: i32 = 3;

// Stats input header slot: 1 when each scenario's final DCA twin follows the two state tensors.
export const STATS_HAS_DCA_TWIN: i32 = 5;

// Outcome categories, in the order the stats output gives their counts and histogram shares.
// 💀 (OUTCOME_SKULL) is final net worth at or below zero; Ruin is the rest of "at or below
// total real deposits".
export const OUTCOME_RUIN: i32 = 0;
export const OUTCOME_SUCKER: i32 = 1;
export const OUTCOME_PROFIT: i32 = 2;
export const OUTCOME_SKULL: i32 = 3;
export const OUTCOME_COUNT: i32 = 4;

// Oscillators and jumps return multiplicative factors. Stateful mechanisms may
// update internal model state before returning their factor. Account mechanics
// remain owned by the shared simulator template.

export function pointCount(scenarioCount: i32, months: i32): i32 {
    return scenarioCount * (months + 1);
}

export function tensorIndex(scenario: i32, month: i32, months: i32): i32 {
    return scenario * (months + 1) + month;
}

export function stateOffset(stateIndex: i32, scenarioCount: i32, months: i32): i32 {
    return RAW_HEADER_SIZE + stateIndex * pointCount(scenarioCount, months);
}

export function statsStateOffset(stateIndex: i32, scenarioCount: i32, months: i32): i32 {
    return STATS_INPUT_HEADER_SIZE + stateIndex * pointCount(scenarioCount, months);
}
