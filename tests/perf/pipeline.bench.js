/**
 * How long a whole calculation takes, comparable from one release to the next.
 *
 *   npm run perf                              // every configuration (minutes)
 *   npm run perf -- -t 30-years-gbm-none      // one of them, by name
 *
 * Each configuration below runs the real orchestrator -> worker -> WASM pipeline
 * (tests/helpers/orchestratorHarness.js) with the page's Standard Mode inputs, read from
 * config.js, from one fixed seed, so every release measures the same work:
 *
 * - at the page's market count: the default period with each provider of PROVIDER_ID_MAP, and the
 *   longest period the page allows with the Standard Mode's provider;
 * - at 10,000 markets, what the page ran before every level shared one set of markets: the default
 *   and the longest periods, with the Standard Mode's provider.
 *
 * Vitest prints the times and writes them, in ms (mean, min, max ...), to
 * temp/test-results/benchmark/<name>.json. When tests/perf/baseline/<name>.json exists, the last
 * release's times are printed beside them. Baselines come from CI's artifact only: times from two
 * machines don't compare. No time fails the run; only a failed calculation does.
 *
 * `npm test` skips this file: Vitest runs *.bench.js under `vitest bench` alone.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'vitest';
import { loadConfig } from '../helpers/loadConfig.js';
import {
    buildSimulationInputs,
    createNodeWorkerConstructor,
    loadOrchestrator
} from '../helpers/orchestratorHarness.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const RESULTS_DIR = 'temp/test-results/benchmark';
const BASELINE_DIR = 'tests/perf/baseline';

const SEED = 0.5;
const SMALL_MARKET_COUNT = 10000;
// Timed runs, after 1 untimed. At the page's count a run can take minutes, so there are fewer.
// tinybench also runs until its times are reached, so both are 0.
const runOptions = (marketCount) => ({
    iterations: marketCount > SMALL_MARKET_COUNT ? 3 : 10,
    time: 0,
    warmupIterations: 1,
    warmupTime: 0
});
// Stops a hang; it is not a time budget.
const TIMEOUT_MS = 60 * 60 * 1000;

const {
    STANDARD_MODE_DEFAULTS, MERTON_PARAMS_DEFAULTS, DEFAULT_INPUTS, UI_CONSTANTS, PROVIDER_ID_MAP
} = loadConfig();

// The inputs the page sends in Standard Mode (getSimulationInputs, scripts/calculatorHandler.js).
function standardModeInputs(years, providerId, marketCount) {
    const percent = (value) => value / 100;
    const { retained, median } = UI_CONSTANTS.WEALTH_PERCENTILES;
    return buildSimulationInputs({
        years,
        providerId,
        initialEquity: DEFAULT_INPUTS.STARTING_DEPOSIT,
        monthlyBudget: DEFAULT_INPUTS.MONTHLY_BUDGET,
        minEquityToBorrow: DEFAULT_INPUTS.MIN_EQUITY_TO_BORROW,
        jumpLambda: MERTON_PARAMS_DEFAULTS.JUMP_LAMBDA,
        jumpMu: MERTON_PARAMS_DEFAULTS.JUMP_MU,
        jumpSigma: MERTON_PARAMS_DEFAULTS.JUMP_SIGMA,
        interestRate: percent(STANDARD_MODE_DEFAULTS.INTEREST_RATE),
        primeRate: percent(STANDARD_MODE_DEFAULTS.PRIME_RATE),
        spreadRate: percent(STANDARD_MODE_DEFAULTS.SPREAD_RATE),
        growth: percent(STANDARD_MODE_DEFAULTS.GROWTH_RATE),
        volatility: percent(STANDARD_MODE_DEFAULTS.VOLATILITY),
        inflation: percent(STANDARD_MODE_DEFAULTS.INFLATION_RATE),
        marginCallLTV: percent(STANDARD_MODE_DEFAULTS.MARGIN_CALL_LTV),
        maxLTV: percent(STANDARD_MODE_DEFAULTS.MAX_LTV),
        simulationCount: marketCount,
        marketsPerBatch: UI_CONSTANTS.MARKETS_PER_BATCH,
        statsConfig: {
            retainedPercentile: retained,
            medianPercentile: median,
            histogramBins: UI_CONSTANTS.HISTOGRAM_BINS,
            maxHistogramBins: UI_CONSTANTS.MAX_HISTOGRAM_BINS
        }
    });
}

// The name holds what sets the amount of work (the period, the provider and the market count), so
// a change to any of them starts a new baseline.
function configuration(years, providerKey, marketCount = UI_CONSTANTS.SIMULATION_COUNT) {
    return {
        name: `${years}-years-${providerKey.replace('+', '-')}-${marketCount}-runs`,
        inputs: standardModeInputs(years, PROVIDER_ID_MAP[providerKey], marketCount)
    };
}

const { oscillator, tailModel } = STANDARD_MODE_DEFAULTS.SIMULATOR;
const STANDARD_PROVIDER = `${oscillator}+${tailModel}`;
const CONFIGURATIONS = [
    configuration(DEFAULT_INPUTS.LOAN_PERIOD, STANDARD_PROVIDER, SMALL_MARKET_COUNT),
    configuration(DEFAULT_INPUTS.MAX_LOAN_PERIOD, STANDARD_PROVIDER, SMALL_MARKET_COUNT),
    ...Object.keys(PROVIDER_ID_MAP).map((key) => configuration(DEFAULT_INPUTS.LOAN_PERIOD, key)),
    configuration(DEFAULT_INPUTS.MAX_LOAN_PERIOD, STANDARD_PROVIDER)
];

for (const { name, inputs } of CONFIGURATIONS) {
    test(name, { timeout: TIMEOUT_MS }, async ({ bench }) => {
        const runSimulation = loadOrchestrator();
        const workers = [];
        const options = {
            writeResult: `${RESULTS_DIR}/${name}.json`,
            // Untimed: the last run's workers are gone before the next run starts.
            afterEach: async () => {
                await Promise.all(workers.splice(0).map((worker) => worker.terminate()));
            }
        };
        const current = bench('this version', options, async () => {
            const result = await runSimulation(inputs, {
                WorkerConstructor: createNodeWorkerConstructor(workers),
                seed: SEED
            });
            // The orchestrator logs a failure and returns null.
            if (!result) throw new Error(`${name}: the simulation failed; its error is logged above`);
        });

        const baseline = `${BASELINE_DIR}/${name}.json`;
        if (fs.existsSync(path.join(ROOT, baseline))) {
            await bench.compare(current, bench.from('last release', baseline), runOptions(inputs.simulationCount));
        } else {
            await current.run(runOptions(inputs.simulationCount));
        }
    });
}
