/**
 * Configuration Management for Leveraged Investing Simulator
 * Contains all assumption constants and UI defaults for testing lump sum vs DCA strategies
 */

// IDs for complete precompiled simulator compositions.
const SIMULATOR_IDS = {
    GBM_NONE_CONST_CONST: 0,
    GBM_MERTON_CONST_CONST: 1
};

// Custom Mode resolves its two visible mechanism selectors to one compiled simulator.
const PROVIDER_ID_MAP = {
    'gbm+none': SIMULATOR_IDS.GBM_NONE_CONST_CONST,
    'gbm+merton': SIMULATOR_IDS.GBM_MERTON_CONST_CONST
};

// UI-facing option lists for the Custom Mode oscillator/tail model selectors
const OSCILLATORS = {
    GBM: { id: 'gbm', label: 'Geometric Brownian Motion (GBM)', implemented: true },
    GARCH: { id: 'garch', label: 'GARCH', implemented: false },
    MSGARCH: { id: 'msgarch', label: 'MS-GARCH', implemented: false }
};

const TAIL_MODELS = {
    NONE: { id: 'none', label: 'None', implemented: true },
    MERTON: { id: 'merton', label: 'Merton Jump-Diffusion', implemented: true }
};

// Standard Mode Default Values (Research-backed assumptions)
const STANDARD_MODE_DEFAULTS = {
    SIMULATOR: {
        id: SIMULATOR_IDS.GBM_MERTON_CONST_CONST,
        name: 'sim_gbm_merton_const_const',
        oscillator: 'gbm',
        tailModel: 'merton',
        depositModel: 'constant',
        ltvModel: 'constant'
    },
    PERIOD_YEARS: 30,
    INFLATION_RATE: 3.5,      // Hardcoded: Long-term inflation expectation (%)
    PRIME_RATE: 6.0,          // Benchmark prime rate (%)
    SPREAD_RATE: 1.0,         // Lender spread above prime (%)
    INTEREST_RATE: 7.0,       // Effective borrowing rate = prime + spread (%)
    GROWTH_RATE: 12.64,         // Historical S&P 500 return (%)
    VOLATILITY: 13.75,         // Standard deviation of annual returns (%)
    MARGIN_CALL_LTV: 60.0,    // Conservative liquidation threshold (%)
    MAX_LTV: 40             // Max purchasing LTV, locked in Standard Mode (%)
};

function getEffectiveBorrowingRate(primeRate = STANDARD_MODE_DEFAULTS.PRIME_RATE, spreadRate = STANDARD_MODE_DEFAULTS.SPREAD_RATE) {
    return primeRate + spreadRate;
}

// Aspirational Config struct fields (see docs/DataFlow.md "Memory Layout").
// Not yet wired to wasm; math.ts still uses a fixed Merton jump distribution and no GARCH/Heston.
const GARCH_PARAMS_DEFAULTS = {
    OMEGA: 0.00001,   // long-run variance constant
    ALPHA: 0.08,      // weight on the most recent squared shock
    BETA: 0.90        // weight on prior conditional variance (persistence)
};

const HESTON_PARAMS_DEFAULTS = {
    KAPPA: 2.0,       // speed of mean reversion of variance
    THETA: 0.04,      // long-run variance level
    SIGMA_V: 0.3,     // volatility of variance ("vol of vol")
    RHO: -0.7         // correlation between asset and variance shocks
};

const MERTON_PARAMS_DEFAULTS = {
    JUMP_LAMBDA: 0.125, // expected jumps per year (~once per 8 years, matches current hardcoded p=1/96 monthly)
    JUMP_MU: -0.225,    // mean jump size (log-return), midpoint of current -15% to -30% range
    JUMP_SIGMA: 0.075   // jump size volatility
};

// UI Constants. The run count can be changed at any time: the longest Simulation Period
// follows it (deriveMaxSimulationYears), and every level, plain DCA's included, runs the
// same SIMULATION_COUNT paths (docs/DataFlow.md, math's Configuration).
const UI_CONSTANTS = {
    SIMULATION_COUNT: 10000,              // Monte Carlo scenarios per level, the 0% DCA baseline included
    NUM_STRATEGIES: 21,                   // Number of payment strategies to test
    WEALTH_PERCENTILES: {
        retained: 95,                     // Histogram plots outcomes through the 95th percentile
        median: 50,                       // 50th percentile of all outcomes
        high: 90                          // 90th percentile of all outcomes
    },
    HISTOGRAM_BINS: 100                    // Number of bins for histogram visualization
};

// The WASM buffers one strategy's run fills, in f64 values: sim's output
// (assembly/index.ts outputBuffer) and stats' input (assembly/stats.ts inputBuffer).
// Each holds a header, then the recorded states (securities, debt) per scenario and month,
// then, for a leveraged strategy, one final DCA twin per scenario (assembly/contracts.ts).
const WASM_BUFFER_VALUES = 24000000;
const RAW_HEADER_SIZE = 9;            // assembly/contracts.ts RAW_HEADER_SIZE
const STATS_INPUT_HEADER_SIZE = 10;   // assembly/contracts.ts STATS_INPUT_HEADER_SIZE
const RECORDED_STATE_COUNT = 2;       // assembly/contracts.ts STATE_SECURITIES, STATE_DEBT

/**
 * The largest buffer one worker fills for a Simulation Period of `years` at a run count:
 * the larger header (stats') plus a leveraged level's tensor, its states and its DCA twins
 * (the benchmark's has no twins, so it is never the larger).
 */
function requiredBufferValues(years, simulationCount = UI_CONSTANTS.SIMULATION_COUNT) {
    const points = years * 12 + 1;
    return Math.max(RAW_HEADER_SIZE, STATS_INPUT_HEADER_SIZE)
        + RECORDED_STATE_COUNT * simulationCount * points + simulationCount;
}

// The longest Simulation Period offered, in years: the author's arbitrary choice.
const SIMULATION_YEARS_LIMIT = 50;

/**
 * The longest whole Simulation Period, in years, at a run count: SIMULATION_YEARS_LIMIT, or
 * fewer when the run wouldn't fit the buffers. At 10,000 runs, 50 years need
 * 10 + 2 × 10,000 × (50 × 12 + 1) + 10,000 = 12,030,010 of the 24,000,000 values.
 */
function deriveMaxSimulationYears(simulationCount = UI_CONSTANTS.SIMULATION_COUNT) {
    if (!Number.isInteger(simulationCount) || simulationCount < 1) {
        throw new Error(`The simulation count must be a positive whole number, not ${simulationCount}`);
    }
    let years = 0;
    while (years < SIMULATION_YEARS_LIMIT
        && requiredBufferValues(years + 1, simulationCount) <= WASM_BUFFER_VALUES) years++;
    return years;
}

// Default Input Values
const DEFAULT_INPUTS = {
    LOAN_PERIOD: STANDARD_MODE_DEFAULTS.PERIOD_YEARS,
    MAX_LOAN_PERIOD: deriveMaxSimulationYears(), // Longest Simulation Period (years) at the run count
    MONTHLY_BUDGET: 500,       // Default monthly budget ($)
    STARTING_DEPOSIT: 10000,   // Default collateral value ($)
    STARTING_LTV: 40.0,        // Default max purchasing LTV (%)
    MIN_EQUITY_TO_BORROW: 5000, // Nominal net worth ($) below which nothing new is borrowed; the author's arbitrary choice, editable in both modes
    CUSTOM_MAX_LTV: 99.0       // Highest max purchasing LTV in Custom Mode (%): 100x leverage; the engine clamps at 0.99
};

// The page opens on the default period: it must be one the page allows.
if (DEFAULT_INPUTS.LOAN_PERIOD > DEFAULT_INPUTS.MAX_LOAN_PERIOD) {
    throw new Error(
        `The default Simulation Period (${DEFAULT_INPUTS.LOAN_PERIOD} years) is longer than the longest allowed ` +
        `at ${UI_CONSTANTS.SIMULATION_COUNT} runs, ${DEFAULT_INPUTS.MAX_LOAN_PERIOD} years: the lower of ` +
        `SIMULATION_YEARS_LIMIT (${SIMULATION_YEARS_LIMIT}) and what the WASM buffers hold. Shorten the default, ` +
        `raise the limit, reduce the run count, or enlarge the AssemblyScript buffers and rebuild.`
    );
}

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.STANDARD_MODE_DEFAULTS = STANDARD_MODE_DEFAULTS;
    window.DEFAULT_INPUTS = DEFAULT_INPUTS;
    window.UI_CONSTANTS = UI_CONSTANTS;
    window.PROVIDER_ID_MAP = PROVIDER_ID_MAP;
    window.OSCILLATORS = OSCILLATORS;
    window.TAIL_MODELS = TAIL_MODELS;
    window.GARCH_PARAMS_DEFAULTS = GARCH_PARAMS_DEFAULTS;
    window.HESTON_PARAMS_DEFAULTS = HESTON_PARAMS_DEFAULTS;
    window.MERTON_PARAMS_DEFAULTS = MERTON_PARAMS_DEFAULTS;
    window.config = {
        STANDARD_MODE_DEFAULTS,
        DEFAULT_INPUTS,
        UI_CONSTANTS,
        PROVIDER_ID_MAP,
        OSCILLATORS,
        TAIL_MODELS,
        GARCH_PARAMS_DEFAULTS,
        HESTON_PARAMS_DEFAULTS,
        MERTON_PARAMS_DEFAULTS
    };
}

if (typeof globalThis !== 'undefined') {
    globalThis.STANDARD_MODE_DEFAULTS = STANDARD_MODE_DEFAULTS;
    globalThis.DEFAULT_INPUTS = DEFAULT_INPUTS;
    globalThis.UI_CONSTANTS = UI_CONSTANTS;
    globalThis.PROVIDER_ID_MAP = PROVIDER_ID_MAP;
    globalThis.OSCILLATORS = OSCILLATORS;
    globalThis.TAIL_MODELS = TAIL_MODELS;
    globalThis.GARCH_PARAMS_DEFAULTS = GARCH_PARAMS_DEFAULTS;
    globalThis.HESTON_PARAMS_DEFAULTS = HESTON_PARAMS_DEFAULTS;
    globalThis.MERTON_PARAMS_DEFAULTS = MERTON_PARAMS_DEFAULTS;
    globalThis.config = globalThis.config || {
        STANDARD_MODE_DEFAULTS,
        DEFAULT_INPUTS,
        UI_CONSTANTS,
        PROVIDER_ID_MAP,
        OSCILLATORS,
        TAIL_MODELS,
        GARCH_PARAMS_DEFAULTS,
        HESTON_PARAMS_DEFAULTS,
        MERTON_PARAMS_DEFAULTS
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { 
        STANDARD_MODE_DEFAULTS, 
        UI_CONSTANTS, 
        DEFAULT_INPUTS,
        PROVIDER_ID_MAP,
        OSCILLATORS,
        TAIL_MODELS,
        GARCH_PARAMS_DEFAULTS,
        HESTON_PARAMS_DEFAULTS,
        MERTON_PARAMS_DEFAULTS,
        requiredBufferValues,
        deriveMaxSimulationYears
    };
}
