/**
 * WASM bridge (docs/DataFlow.md, simulationWorker.js). Lives for a whole Calculate.
 *
 * Messages, each with a `type`:
 * - start: { simModule, statsModule, request }. The compiled modules and everything the batches
 *   share. Comes first, and isn't answered.
 * - batch: { batch, marketCount }. Runs the batch; answers { success, output }, moved, not copied.
 * - stats: { outputs }. Every batch's output, in batch order; answers { success, results }.
 * A failure answers { success: false, error }.
 *
 * The layouts are assembly/contracts.ts's; what each module is given, and in what order, is at the
 * top of assembly/index.ts and assembly/stats.ts.
 */
const CONFIG_SIZE = 20; // assembly/contracts.ts CONFIG_SIZE
const STATS_HEADER_SIZE = 10; // assembly/contracts.ts STATS_HEADER_SIZE

let start = null;
let sim = null;

// An AssemblyScript error calls abort with a pointer to its message: UTF-16, its length in bytes
// just before it.
async function instantiate(module) {
    let memory = null;
    const abort = (message) => {
        if (!memory || !message) throw new Error('The WebAssembly module stopped');
        const byteLength = new Uint32Array(memory.buffer, message - 4, 1)[0];
        throw new Error(String.fromCharCode(...new Uint16Array(memory.buffer, message, byteLength / 2)));
    };
    const seed = () => {
        throw new Error('A market was drawn before its batch was seeded');
    };
    const instance = await WebAssembly.instantiate(module, { env: { abort, seed } });
    memory = instance.exports.memory;
    return instance.exports;
}

function viewAt(exports, pointer, size) {
    return new Float64Array(exports.memory.buffer, pointer, size);
}

function requireNumber(value, name) {
    if (!Number.isFinite(value)) throw new Error(`The simulation request carries no ${name}`);
    return value;
}

function runBatch({ batch, marketCount }) {
    const { request } = start;
    if (!Number.isInteger(request.providerId) || request.providerId < 0) {
        throw new Error('Invalid simulation provider ID');
    }
    const config = viewAt(sim, sim.getInputPtr(), CONFIG_SIZE);
    config.fill(0);
    config.set([
        request.initialEquity,
        request.spreadRate,
        request.primeRate,
        request.volatility,
        request.growth,
        request.marginCallLTV,
        request.months,
        requireNumber(request.seed, 'seed'),
        marketCount,
        request.levelCount,
        requireNumber(request.minEquityToBorrow, 'minimum equity to borrow'),
        requireNumber(request.jumpLambda, 'jump intensity'),
        requireNumber(request.jumpMu, 'mean jump size'),
        requireNumber(request.jumpSigma, 'jump volatility')
    ]);
    sim.prepareRun();
    viewAt(sim, sim.getDepositsPtr(), request.deposits.length).set(request.deposits);
    viewAt(sim, sim.getLtvSchedulesPtr(), request.ltvSchedules.length).set(request.ltvSchedules);

    const size = sim.runSimulation(request.providerId, batch);
    return viewAt(sim, sim.getOutputPtr(), size).slice();
}

async function computeStats({ outputs }) {
    const { request, statsModule } = start;
    const { statsConfig } = request;
    const stats = await instantiate(statsModule);
    viewAt(stats, stats.getInputPtr(), STATS_HEADER_SIZE).set([
        request.marketCount,
        request.levelCount,
        request.months,
        request.totalRealDeposits,
        request.inflation,
        statsConfig.retainedPercentile,
        statsConfig.medianPercentile,
        statsConfig.histogramBins,
        statsConfig.maxHistogramBins,
        request.batchSize
    ]);
    stats.prepareStats();
    const monthlyTotals = 2 * request.levelCount * (request.months + 1);
    outputs.forEach((output) => {
        viewAt(stats, stats.getBatchPtr(), output.length).set(output);
        stats.addBatch((output.length - monthlyTotals) / request.levelCount);
    });
    const size = stats.runStats();
    return viewAt(stats, stats.getOutputPtr(), size).slice();
}

self.onmessage = async function (event) {
    const message = event.data;
    if (message.type === 'start') {
        start = message;
        return;
    }
    try {
        if (message.type === 'batch') {
            if (!sim) sim = await instantiate(start.simModule);
            const output = runBatch(message);
            self.postMessage({ success: true, output }, [output.buffer]);
        } else if (message.type === 'stats') {
            // The batches are done: their module's memory can go.
            sim = null;
            const results = await computeStats(message);
            self.postMessage({ success: true, results }, [results.buffer]);
        } else {
            throw new Error(`Unknown message: ${message.type}`);
        }
    } catch (error) {
        self.postMessage({ success: false, error: error?.message ?? String(error) });
    }
};
