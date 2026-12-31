/**
 * Runs one Calculate: splits the simulated markets into batches, hands them to one worker per
 * core, and returns every level's results together (docs/DataFlow.md, simulationOrchestrator.js).
 *
 * runSimulationWithAdapter, the entry point, goes through:
 * 1. buildRequest: the schedules, the levels and the seed every batch shares;
 * 2. compileModules: sim.wasm and stats.wasm, once;
 * 3. runRequest: the batch queue, then the statistics in one worker;
 * 4. readResults: stats.wasm's output as one object per level.
 */

// Dev-only performance tracing (no-op unless running on localhost, e.g. `npm run dev`).
// Guards every global lookup so this stays safe inside the vm sandbox used by
// tests/integration/orchestrator-worker-wasm.test.js, which does not define `location`.
const PERF_TRACE_ENABLED = (() => {
    try {
        const host = typeof location !== 'undefined' ? location.hostname : '';
        return host === 'localhost' || host === '127.0.0.1';
    } catch (e) {
        return false;
    }
})();

let perfEntries = [];

// Awaits a phase's promise and records how long it took, for the table perfPrintTable shows.
async function perfTimed(name, promise) {
    const startTime = performance.now();
    const result = await promise;
    perfEntries.push({ name, duration: performance.now() - startTime });
    return result;
}

function perfPrintTable() {
    if (!PERF_TRACE_ENABLED || perfEntries.length === 0) return;
    const rows = {};
    for (const entry of perfEntries) {
        rows[entry.name] = { 'duration (ms)': Number(entry.duration.toFixed(2)) };
    }
    console.table(rows);
}

/**
 * Check if WebAssembly is supported
 */
function isWasmAvailable() {
    return typeof WebAssembly !== 'undefined';
}

const LTV_STEP_INTERVALS = 20;
const MAX_PURCHASING_LTV_PERCENT = 99;

/**
 * The purchasing LTVs (%) of the levels, from 0% (plain DCA) to maxLTVPercent, spaced evenly in
 * leverage 1 / (1 − LTV) on a log scale: each step multiplies the leverage by the same ratio, so
 * 0% to 98% runs 1x to 50x in 20 steps. Even LTV steps would crowd the levels at low leverage and
 * leave one or two between 10x and 50x.
 */
function generateLTVSteps(maxLTVPercent) {
    const safeMax = Number.isFinite(maxLTVPercent)
        ? Math.min(Math.max(0, maxLTVPercent), MAX_PURCHASING_LTV_PERCENT)
        : 0;
    if (safeMax === 0) return [0];

    const maxLeverage = 100 / (100 - safeMax);
    const steps = [0];
    for (let i = 1; i < LTV_STEP_INTERVALS; i++) {
        const leverage = Math.pow(maxLeverage, i / LTV_STEP_INTERVALS);
        steps.push(Number((100 * (1 - 1 / leverage)).toFixed(6)));
    }
    steps.push(safeMax);
    return steps;
}

/**
 * What every batch shares: the inputs, the seed, and the schedules, computed once
 * (docs/DataFlow.md, Schedule Optimization). Deposits grow with inflation, so the real monthly
 * contribution stays constant.
 */
function buildRequest(uiInputs, targetLTVs, marketCount, seed) {
    const { marketsPerBatch: batchSize } = uiInputs;
    if (!Number.isInteger(marketCount) || marketCount < 1) {
        throw new Error(`The simulation count must be a positive whole number, not ${marketCount}`);
    }
    if (!Number.isInteger(batchSize) || batchSize < 1) {
        throw new Error(`The markets per batch must be a positive whole number, not ${batchSize}`);
    }
    const months = Math.round(uiInputs.years * 12);
    const deposits = new Float64Array(months + 1);
    for (let t = 0; t <= months; t++) {
        deposits[t] = uiInputs.monthlyBudget * Math.pow(1 + uiInputs.inflation, t / 12);
    }
    const ltvSchedules = new Float64Array(targetLTVs.length * (months + 1));
    targetLTVs.forEach((targetLTV, level) => {
        ltvSchedules.fill(targetLTV, level * (months + 1), (level + 1) * (months + 1));
    });
    return {
        initialEquity: uiInputs.initialEquity,
        primeRate: uiInputs.primeRate,
        spreadRate: uiInputs.spreadRate,
        volatility: uiInputs.volatility,
        growth: uiInputs.growth,
        inflation: uiInputs.inflation,
        marginCallLTV: uiInputs.marginCallLTV,
        minEquityToBorrow: uiInputs.minEquityToBorrow,
        jumpLambda: uiInputs.jumpLambda,
        jumpMu: uiInputs.jumpMu,
        jumpSigma: uiInputs.jumpSigma,
        providerId: uiInputs.providerId,
        statsConfig: uiInputs.statsConfig,
        seed,
        months,
        marketCount,
        batchSize,
        levelCount: targetLTVs.length,
        deposits,
        ltvSchedules,
        totalRealDeposits: uiInputs.initialEquity + uiInputs.monthlyBudget * months
    };
}

async function compileModule(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Failed to fetch ${path}: HTTP ${response.status}`);
    return WebAssembly.compile(await response.arrayBuffer());
}

async function compileModules() {
    const [simModule, statsModule] = await Promise.all([
        compileModule('build/sim.wasm'),
        compileModule('build/stats.wasm')
    ]);
    return { simModule, statsModule };
}

const JOB_TIMEOUT_MS = 600000;

/**
 * A worker that answers one job at a time: run(job) resolves to its answer, and rejects on a
 * failure or past the time limit.
 */
function createSimulationWorker(WorkerConstructor, index, start) {
    const worker = new WorkerConstructor('scripts/simulationWorker.js', { name: `simulation-${index}` });
    let timeout = null;
    worker.postMessage({ type: 'start', ...start });
    return {
        run(label, job, transfer = []) {
            return new Promise((resolve, reject) => {
                timeout = setTimeout(() => reject(new Error(`${label}: timed out`)), JOB_TIMEOUT_MS);
                worker.onmessage = ({ data }) => {
                    clearTimeout(timeout);
                    if (data.success) resolve(data);
                    else reject(new Error(`${label}: ${data.error || 'Unknown worker error'}`));
                };
                worker.onerror = (error) => {
                    clearTimeout(timeout);
                    reject(new Error(`${label}: ${error?.message ?? String(error)}`));
                };
                worker.postMessage(job, transfer);
            });
        },
        terminate() {
            clearTimeout(timeout);
            worker.terminate();
        }
    };
}

/**
 * Runs every batch, the next one on whichever worker is free, then the statistics on one worker.
 * The batches are joined in batch order whichever finishes first, so the sums add up in the same
 * order on any machine. The first failure stops every worker.
 */
async function runRequest(request, modules, WorkerConstructor, maxWorkers) {
    const { marketCount, batchSize } = request;
    const batchCount = Math.ceil(marketCount / batchSize);
    const outputs = new Array(batchCount);
    const workers = [];
    let nextBatch = 0;

    const runUntilEmpty = async (worker) => {
        while (nextBatch < batchCount) {
            const batch = nextBatch++;
            const { output } = await worker.run(`Batch ${batch}`, {
                type: 'batch',
                batch,
                marketCount: Math.min(batchSize, marketCount - batch * batchSize)
            });
            outputs[batch] = output;
        }
    };

    try {
        while (workers.length < Math.min(maxWorkers, batchCount)) {
            workers.push(createSimulationWorker(WorkerConstructor, workers.length, { ...modules, request }));
        }
        await perfTimed('batches', Promise.all(workers.map(runUntilEmpty)));
        const [statsWorker, ...others] = workers;
        others.forEach((worker) => worker.terminate());
        const { results } = await perfTimed('statistics', statsWorker.run(
            'Statistics',
            { type: 'stats', outputs },
            outputs.map((output) => output.buffer)
        ));
        return results;
    } finally {
        workers.forEach((worker) => worker.terminate());
    }
}

// stats.wasm's outcomes in the order of their counts and histogram shares
// (assembly/contracts.ts OUTCOME_*).
const OUTCOME_NAMES = ['ruin', 'sucker', 'profit', 'skull'];

/**
 * stats.wasm's output (its layout is at the top of assembly/stats.ts) as one object per level,
 * each beside plain DCA's figures, which are level 0's.
 */
function readResults(statsOutput, request, targetLTVs) {
    let position = 0;
    const read = () => statsOutput[position++];
    const readArray = (length) => {
        const values = Array.from(statsOutput.subarray(position, position + length));
        position += length;
        return values;
    };

    const numBins = read();
    const bins = { numBins, binStart: read(), binWidth: read(), viewEnd: read(), tallestShare: read() };
    const dcaShares = readArray(numBins);
    const percentOf = (count) => count / request.marketCount * 100;
    const readPerOutcome = (readOne) => Object.fromEntries(OUTCOME_NAMES.map((name) => [name, readOne()]));
    const readShares = (binCount) => readPerOutcome(() => readArray(binCount));

    const strategies = targetLTVs.map((targetLTV) => {
        const survivalRate = read();
        const medianWealth = read();
        const trinaryStats = {};
        OUTCOME_NAMES.forEach((name) => {
            const count = read();
            trinaryStats[`${name}Count`] = count;
            trinaryStats[`${name}Percent`] = percentOf(count);
        });
        const shares = readShares(numBins);
        const meanSecuritiesPath = readArray(request.months + 1);
        const meanDebtPath = readArray(request.months + 1);
        // Each run minus plain DCA's in the same market: the averages over all runs and over each
        // outcome's (0 for an outcome with no run), then the bins.
        const differences = {
            mean: read(),
            outcomeMeans: readPerOutcome(read),
            numBins: read(),
            binStart: read(),
            binWidth: read(),
            viewStart: read(),
            viewEnd: read()
        };
        differences.shares = readShares(differences.numBins);
        return {
            targetLTV,
            survivalRate,
            medianWealth,
            trinaryStats,
            histogram: { ...bins, shares, dcaShares },
            meanSecuritiesPath,
            meanDebtPath,
            differences,
            totalDeposits: request.totalRealDeposits,
            scenarios: request.marketCount
        };
    });

    const [benchmark] = strategies;
    const plainDca = {
        survivalRate: benchmark.survivalRate,
        ruinPercent: benchmark.trinaryStats.ruinPercent,
        meanSecuritiesPath: benchmark.meanSecuritiesPath,
        scenarios: benchmark.scenarios
    };
    strategies.forEach((strategy) => {
        strategy.plainDca = plainDca;
    });
    return { benchmark, plainDca, strategies };
}

/**
 * Run every level on one set of simulated markets. Resolves to all levels' results, or to null
 * after showing the first failure. For tests: options.seed fixes the seed, which each Calculate
 * otherwise draws; options.maxWorkers replaces one worker per core; options.simulationCountOverride
 * replaces the market count.
 */
async function runSimulationWithAdapter(uiInputs, options = {}) {
    console.log('[Integration] Inputs collected:', uiInputs);
    try {
        if (!isWasmAvailable()) throw new Error('WebAssembly is required');

        perfEntries = [];
        const startTime = performance.now();
        const targetLTVs = generateLTVSteps((uiInputs.maxLTV ?? 0) * 100).map((percent) => percent / 100);
        const request = buildRequest(
            uiInputs,
            targetLTVs,
            options.simulationCountOverride ?? uiInputs.simulationCount,
            options.seed ?? Math.random()
        );
        const modules = await perfTimed('compile', compileModules());
        const statsOutput = await runRequest(
            request,
            modules,
            options.WorkerConstructor ?? Worker,
            options.maxWorkers ?? navigator.hardwareConcurrency
        );
        const computeTime = performance.now() - startTime;
        console.log(`[Integration] ${request.marketCount} markets at ${targetLTVs.length} levels in ${computeTime.toFixed(2)}ms`);
        perfPrintTable();

        return {
            ...readResults(statsOutput, request, targetLTVs),
            loanDetails: {
                loanAmount: uiInputs.loanAmount,
                initialEquity: uiInputs.initialEquity,
                months: request.months,
                monthlyBudget: uiInputs.monthlyBudget,
                interestRate: uiInputs.interestRate,
                inflationRate: uiInputs.inflation,
                years: uiInputs.years
            },
            computeTime
        };
    } catch (error) {
        console.error('[Integration] Simulation failed:', error);
        alert(CopywritingHelpers.getSimulationErrorMessage(error.message));
        return null;
    }
}

// Export for use in calculatorhandler
if (typeof window !== 'undefined') {
    window.isWasmAvailable = isWasmAvailable;
    window.runSimulationWithAdapter = runSimulationWithAdapter;
}

if (typeof globalThis !== 'undefined') {
    globalThis.runSimulationWithAdapter = runSimulationWithAdapter;
}
