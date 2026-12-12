/**
 * WASM bridge for one strategy. The simulator returns raw tensors; the stats
 * module consumes that tensor and returns chart-ready aggregates.
 *
 * Every request carries the run's seed. AssemblyScript's Math.random asks the `seed`
 * import once per instance and is deterministic from it, so each request runs on a
 * fresh sim.wasm instance that answers `seed` with the request's: every strategy of a
 * run then draws the same market paths (docs/DataFlow.md, math's Configuration).
 * With sharedScenarioCount, the response also carries the stats of the first that many
 * scenarios: the benchmark's figures on the paths every leveraged strategy ran.
 */
const RAW_HEADER_SIZE = 9; // assembly/contracts.ts RAW_HEADER_SIZE
let simModule = null;
let simInstance = null;
let statsInstance = null;
let simMemory = null;
let statsMemory = null;
let requestSeed = null;

// Dev-only performance tracing (no-op unless the worker's own origin is localhost,
// e.g. `npm run dev`). Workers get their own timeline track in DevTools Performance.
const PERF_TRACE_ENABLED = (() => {
    try {
        const host = typeof location !== 'undefined' ? location.hostname : '';
        return host === 'localhost' || host === '127.0.0.1';
    } catch (e) {
        return false;
    }
})();

let perfEntries = [];

function perfMark(name) {
    if (!PERF_TRACE_ENABLED) return;
    try { performance.mark(name); } catch (e) { /* ignore */ }
}

function perfMeasure(label, startMark, endMark) {
    if (!PERF_TRACE_ENABLED) return;
    try {
        const entry = performance.measure(label, startMark, endMark);
        perfEntries.push({ name: label, duration: entry ? entry.duration : 0 });
    } catch (e) { /* ignore */ }
}

async function compileModule(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Failed to fetch ${path}: HTTP ${response.status}`);
    return WebAssembly.compile(await response.arrayBuffer());
}

function instantiate(module) {
    return WebAssembly.instantiate(module, {
        env: {
            abort: () => {},
            seed: () => {
                if (requestSeed === null) throw new Error('The simulation request carries no seed');
                return requestSeed;
            }
        }
    });
}

// sim.wasm is instantiated afresh for each request, so its Math.random seeds from that
// request; stats.wasm draws nothing and stays loaded.
async function initWasm() {
    if (!simModule) simModule = await compileModule('../build/sim.wasm');
    simInstance = await instantiate(simModule);
    simMemory = simInstance.exports.memory;
    if (!statsInstance) {
        statsInstance = await instantiate(await compileModule('../build/stats.wasm'));
        statsMemory = statsInstance.exports.memory;
    }
}

function marshalInputs(inputs) {
    const view = new Float64Array(simMemory.buffer, simInstance.exports.getInputPtr(), 20);
    view.fill(0);
    view[0] = inputs.initialEquity;
    view[1] = inputs.spreadRate;
    view[2] = inputs.primeRate;
    view[3] = inputs.volatility;
    view[4] = inputs.growth;
    view[5] = inputs.marginCallLTV;
    view[6] = inputs.years;
    view[7] = inputs.inflation;
    view[8] = inputs.simulationCount;
    view[9] = inputs.stateCount || 3;
    view[10] = inputs.withDcaTwin ? 1 : 0;

    const months = Math.round(inputs.years * 12);
    const depositsView = new Float64Array(simMemory.buffer, simInstance.exports.getDepositsPtr(), months + 1);
    const ltvView = new Float64Array(simMemory.buffer, simInstance.exports.getLtvSchedulePtr(), months + 1);
    depositsView.set(inputs.deposits.subarray(0, months + 1));
    ltvView.set(inputs.ltvSchedule.subarray(0, months + 1));
}

function copyOutput(instance, memory, size) {
    return new Float64Array(new Float64Array(memory.buffer, instance.exports.getOutputPtr(), size));
}

function expectedPointCount(scenarios, months) {
    return scenarios * (months + 1);
}

// The raw output is the header, the state tensors, then, for a leveraged strategy
// (withDcaTwin), each scenario's final DCA twin value.
function validateRawResults(rawResults, withDcaTwin) {
    const headerSize = RAW_HEADER_SIZE;
    const months = Math.floor(rawResults[1]);
    const scenarios = Math.floor(rawResults[2]);
    const stateCount = Math.floor(rawResults[8]);
    const points = expectedPointCount(scenarios, months);

    if (months < 0 || scenarios < 1 || stateCount < 1) {
        throw new Error('Invalid raw tensor header');
    }

    const twinCount = withDcaTwin ? scenarios : 0;
    const expectedSize = headerSize + stateCount * points + twinCount;
    if (rawResults.length !== expectedSize) {
        throw new Error(`Invalid raw tensor length: expected ${expectedSize}, received ${rawResults.length}`);
    }

    return { months, scenarios, stateCount, points, twinCount };
}

// Stats of the run's first scenarioCount scenarios (all of them, or a prefix). Each state's
// block, and the twins, are laid out scenario by scenario, so a prefix of each is those
// scenarios: the same paths a run of scenarioCount with the same seed draws.
function runStats(rawResults, tensor, scenarioCount, totalRealDeposits, statsConfig) {
    const { months, scenarios, stateCount, points, twinCount } = tensor;
    if (stateCount !== 3) {
        throw new Error(`Unsupported state count: ${stateCount}`);
    }
    if (!Number.isInteger(scenarioCount) || scenarioCount < 1 || scenarioCount > scenarios) {
        throw new Error(`Invalid stats scenario count: ${scenarioCount} of ${scenarios}`);
    }

    const statsHeaderSize = 10;
    const blockSize = scenarioCount * (months + 1);
    const statsTwinCount = twinCount > 0 ? scenarioCount : 0;
    const inputSize = statsHeaderSize + blockSize * stateCount + statsTwinCount;
    const view = new Float64Array(statsMemory.buffer, statsInstance.exports.getInputPtr(), inputSize);
    view.fill(0);
    view[0] = months;
    view[1] = scenarioCount;
    view[2] = rawResults[3]; // equity, informational
    view[3] = totalRealDeposits;
    view[4] = rawResults[4]; // inflation
    view[5] = statsTwinCount > 0 ? 1 : 0; // hasDcaTwin
    view[6] = statsConfig.retainedPercentile;
    view[7] = statsConfig.medianPercentile;
    view[8] = statsConfig.highPercentile;
    view[9] = statsConfig.histogramBins;
    // Securities, debt, liquidation, then the DCA twins: the raw layout after its header.
    for (let state = 0; state < stateCount; state++) {
        const from = RAW_HEADER_SIZE + state * points;
        view.set(rawResults.subarray(from, from + blockSize), statsHeaderSize + state * blockSize);
    }
    if (statsTwinCount > 0) {
        const from = RAW_HEADER_SIZE + stateCount * points;
        view.set(rawResults.subarray(from, from + statsTwinCount), statsHeaderSize + stateCount * blockSize);
    }
    return copyOutput(statsInstance, statsMemory, statsInstance.exports.runStats());
}

self.onmessage = async function (event) {
    const { id, inputs, strategyIndex } = event.data;
    const workerStart = performance.now();
    perfEntries = [];
    try {
        if (!Number.isFinite(inputs.seed)) throw new Error('The simulation request carries no seed');
        requestSeed = inputs.seed;
        const wasWasmCold = !simModule || !statsInstance;
        perfMark('wasm-init-start');
        await initWasm();
        perfMark('wasm-init-end');
        if (wasWasmCold) perfMeasure('wasm-init', 'wasm-init-start', 'wasm-init-end');

        perfMark('marshal-start');
        marshalInputs(inputs);
        perfMark('marshal-end');
        perfMeasure('marshal', 'marshal-start', 'marshal-end');

        if (!Number.isInteger(inputs.providerId) || inputs.providerId < 0) {
            throw new Error('Invalid simulation provider ID');
        }
        perfMark('run-simulation-start');
        const rawSize = simInstance.exports.runSimulation(inputs.providerId);
        const rawResults = copyOutput(simInstance, simMemory, rawSize);
        perfMark('run-simulation-end');
        perfMeasure('run-simulation', 'run-simulation-start', 'run-simulation-end');

        const withDcaTwin = Boolean(inputs.withDcaTwin);
        const tensor = validateRawResults(rawResults, withDcaTwin);

        perfMark('run-stats-start');
        const statsResults = runStats(
            rawResults,
            tensor,
            tensor.scenarios,
            inputs.totalRealDeposits,
            inputs.statsConfig
        );
        const sharedScenarioCount = inputs.sharedScenarioCount ?? tensor.scenarios;
        const sharedStatsResults = sharedScenarioCount === tensor.scenarios
            ? statsResults
            : runStats(rawResults, tensor, sharedScenarioCount, inputs.totalRealDeposits, inputs.statsConfig);
        perfMark('run-stats-end');
        perfMeasure('run-stats', 'run-stats-start', 'run-stats-end');

        self.postMessage({
            id,
            success: true,
            strategyIndex,
            months: tensor.months,
            scenarios: tensor.scenarios,
            statsResults,
            sharedStatsResults,
            computeTime: performance.now() - workerStart,
            timings: PERF_TRACE_ENABLED ? perfEntries : undefined,
            targetLTV: inputs.targetLTV ?? 0
        });
    } catch (error) {
        self.postMessage({ id, success: false, strategyIndex, error: String(error) });
    }
};
