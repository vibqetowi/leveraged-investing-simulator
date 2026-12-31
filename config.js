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
    INFLATION_RATE: 3.5,      // Long-term inflation expectation (%): deposits grow with it, results are in today's dollars
    PRIME_RATE: 6.0,          // Benchmark prime rate (%)
    SPREAD_RATE: 1.0,         // Lender spread above prime (%)
    INTEREST_RATE: 7.0,       // Effective borrowing rate = prime + spread (%)
    // The months without a crash: a jump-diffusion fit to daily returns of the US stock market, dividends
    // included, 1926 to 2014, reported in Zhang and Dang (2023, https://arxiv.org/abs/2309.05977, Table 7.2).
    // The fit is in real terms. Its reported drift, 8.17%, includes jumps; adding back the 1.75% they cost
    // gives 9.92%, and with 3.5% inflation the return is e^(0.0992 + ln 1.035) − 1 = 14.29%.
    GROWTH_RATE: 14.29,       // Expected annual return before crashes, nominal (%)
    VOLATILITY: 14.53,        // Annual volatility between crashes (%)
    MARGIN_CALL_LTV: 60.0,    // Conservative liquidation threshold (%)
    MAX_LTV: 40             // Max purchasing LTV, locked in Standard Mode (%)
};

function getEffectiveBorrowingRate(primeRate = STANDARD_MODE_DEFAULTS.PRIME_RATE, spreadRate = STANDARD_MODE_DEFAULTS.SPREAD_RATE) {
    return primeRate + spreadRate;
}

// Aspirational Config struct fields (see docs/DataFlow.md "Memory Layout"): math.ts has no GARCH
// and no Heston, so nothing reads these two sets.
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

// Merton's jumps (assembly/math.ts, prepare_gbm_merton): Standard Mode always runs with these;
// Custom Mode starts from them. From the same fit as GROWTH_RATE and VOLATILITY above, which leave
// them out.
const MERTON_PARAMS_DEFAULTS = {
    JUMP_LAMBDA: 0.3483, // expected jumps per year (about one every 3 years)
    JUMP_MU: -0.0700,    // mean of a jump's log-return (a typical drop of about 7%)
    JUMP_SIGMA: 0.1924   // standard deviation of a jump's log-return
};

// UI Constants. The market count can be changed at any time: the buffers are sized to the run,
// and every level, plain DCA's included, runs on the same SIMULATION_COUNT markets
// (docs/DataFlow.md).
const UI_CONSTANTS = {
    SIMULATION_COUNT: 200000,             // Simulated markets per Calculate, each run at every level
    MARKETS_PER_BATCH: 1000,              // How many of them a worker takes at a time
    NUM_STRATEGIES: 21,                   // Number of payment strategies to test
    WEALTH_PERCENTILES: {
        retained: 95,                     // Histogram plots outcomes through the 95th percentile
        median: 50                        // 50th percentile of all outcomes
    },
    HISTOGRAM_BINS: 100,                  // Histogram bins across plain DCA's range
    MAX_HISTOGRAM_BINS: 5000              // The most bins across every level's range; beyond it, all bins widen
};

// The longest Simulation Period offered, in years: the author's arbitrary choice.
const SIMULATION_YEARS_LIMIT = 50;

// Default Input Values
const DEFAULT_INPUTS = {
    LOAN_PERIOD: STANDARD_MODE_DEFAULTS.PERIOD_YEARS,
    MAX_LOAN_PERIOD: SIMULATION_YEARS_LIMIT, // Longest Simulation Period (years), at any market count
    MONTHLY_BUDGET: 500,       // Default monthly budget ($)
    STARTING_DEPOSIT: 10000,   // Default collateral value ($)
    STARTING_LTV: 40.0,        // Default max purchasing LTV (%)
    MIN_EQUITY_TO_BORROW: 5000, // Nominal net worth ($) below which nothing new is borrowed; the author's arbitrary choice, editable in both modes
    CUSTOM_MAX_LTV: 99.0       // Highest max purchasing LTV in Custom Mode (%): 100x leverage; the engine clamps at 0.99
};

// The page opens on the default period: it must be one the page allows.
if (DEFAULT_INPUTS.LOAN_PERIOD > DEFAULT_INPUTS.MAX_LOAN_PERIOD) {
    throw new Error(
        `The default Simulation Period (${DEFAULT_INPUTS.LOAN_PERIOD} years) is longer than the longest allowed, ` +
        `SIMULATION_YEARS_LIMIT (${SIMULATION_YEARS_LIMIT} years). Shorten the default or raise the limit.`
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
        MERTON_PARAMS_DEFAULTS
    };
}
