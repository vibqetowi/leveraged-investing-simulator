/**
 * The page's crash inputs, to and from Merton's jump parameters.
 *
 *   getMertonParams({ crashFrequency: 4.9, crashFrequencyUnit: 'years', typicalCrash: 5.4, severeCrash: 15.6 })
 *   getCrashInputs(MERTON_PARAMS_DEFAULTS)
 *
 * The page asks how often a crash hits, how big a typical one is and how big a severe one is; the
 * engine (assembly/math.ts) takes λ, the jumps expected per year, and μ and σ, the mean and
 * standard deviation of a jump's log-return. The typical crash is the median one, at μ. The severe
 * crash is the size SEVERE_CRASH_SHARE of crashes reach or exceed.
 *
 * The keys of the crash inputs are the ids of their elements in index.html.
 */

// 1 crash in 10 is at least as big as the severe one.
const SEVERE_CRASH_SHARE = 0.1;
// The standard normal's 90th percentile: 1 draw in 10 is above it.
const SEVERE_CRASH_Z = 1.2815515655446004;

const UNITS_PER_YEAR = { years: 1, months: 12 };

function getMertonParams({ crashFrequency, crashFrequencyUnit, typicalCrash, severeCrash }) {
    const jumpMu = Math.log(1 - typicalCrash / 100);
    return {
        jumpLambda: UNITS_PER_YEAR[crashFrequencyUnit] / crashFrequency,
        jumpMu,
        jumpSigma: (jumpMu - Math.log(1 - severeCrash / 100)) / SEVERE_CRASH_Z
    };
}

// In years and in %, each rounded to the one decimal its input shows.
function getCrashInputs({ JUMP_LAMBDA, JUMP_MU, JUMP_SIGMA }) {
    const round = (value) => Number(value.toFixed(1));
    const getDropPercent = (logReturn) => (1 - Math.exp(logReturn)) * 100;
    return {
        crashFrequency: round(1 / JUMP_LAMBDA),
        crashFrequencyUnit: 'years',
        typicalCrash: round(getDropPercent(JUMP_MU)),
        severeCrash: round(getDropPercent(JUMP_MU - SEVERE_CRASH_Z * JUMP_SIGMA))
    };
}

// Make available globally
if (typeof window !== 'undefined') {
    window.SEVERE_CRASH_SHARE = SEVERE_CRASH_SHARE;
    window.getMertonParams = getMertonParams;
    window.getCrashInputs = getCrashInputs;
}
