/**
 * Test-only harness that runs the real orchestrator -> worker -> WASM pipeline in Node.
 * Used by tests/integration/orchestrator-worker-wasm.test.js and tests/perf/pipeline.bench.js,
 * so both send the orchestrator the same inputs the page does.
 *
 *   const run = loadOrchestrator();                       // runSimulationWithAdapter
 *   const workers = [];
 *   await run(buildSimulationInputs({ providerId: 1 }), {
 *       WorkerConstructor: createNodeWorkerConstructor(workers)
 *   });
 *   await Promise.all(workers.map((worker) => worker.terminate()));
 *
 * - loadOrchestrator(overrides) evaluates scripts/simulationOrchestrator.js in a sandbox with the
 *   page's globals; overrides replaces some of them. Its navigator is Node's, so as many workers
 *   run at once as on the page: one per core. Its fetch reads the repo's files.
 * - createNodeWorkerConstructor(instances) stands in for the browser Worker with a
 *   node:worker_threads Worker running tests/helpers/simulationWorkerNode.js, and records each
 *   worker in instances so the caller can terminate them.
 * - buildSimulationInputs(overrides) builds the inputs getSimulationInputs()
 *   (scripts/calculatorHandler.js) builds on the page, statsConfig included.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ORCHESTRATOR_PATH = path.join(ROOT, 'scripts/simulationOrchestrator.js');

async function fetchFromRepo(requestPath) {
    const file = fs.readFileSync(path.join(ROOT, requestPath));
    return {
        ok: true,
        status: 200,
        arrayBuffer: async () => file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)
    };
}

export function loadOrchestrator(overrides = {}) {
    const context = {
        WebAssembly,
        Worker,
        Float64Array,
        Math,
        Number,
        Promise,
        performance,
        navigator,
        console,
        setTimeout,
        clearTimeout,
        fetch: fetchFromRepo,
        CopywritingHelpers: { getSimulationErrorMessage: (message) => message },
        alert: () => {},
        ...overrides
    };
    context.globalThis = context;
    vm.runInNewContext(fs.readFileSync(ORCHESTRATOR_PATH, 'utf8'), context, {
        filename: ORCHESTRATOR_PATH
    });
    return context.runSimulationWithAdapter;
}

export function createNodeWorkerConstructor(instances) {
    return class NodeWorker {
        constructor(_browserScript, options = {}) {
            const worker = new Worker(new URL('./simulationWorkerNode.js', import.meta.url), {
                type: 'module',
                name: options.name
            });
            instances.push(worker);
            this.worker = worker;
            // As in a browser, onmessage and onerror hold one handler each: the last one set.
            worker.on('message', (data) => this.onmessage?.({ data }));
            worker.on('error', (error) => this.onerror?.(error));
        }

        postMessage(message, transfer) {
            this.worker.postMessage(message, transfer);
        }

        terminate() {
            return this.worker.terminate();
        }
    };
}

export function buildSimulationInputs(overrides = {}) {
    return {
        initialEquity: 10000,
        loanAmount: 0,
        years: 1,
        monthlyBudget: 500,
        interestRate: 0.07,
        primeRate: 0.06,
        spreadRate: 0.01,
        growth: 0.10,
        volatility: 0.165,
        inflation: 0.035,
        marginCallLTV: 0.60,
        minEquityToBorrow: 5000,
        jumpLambda: 0.125,
        jumpMu: -0.225,
        jumpSigma: 0.075,
        maxLTV: 0.50,
        simulationCount: 10000,
        marketsPerBatch: 1000,
        providerId: 0,
        statsConfig: {
            retainedPercentile: 90,
            medianPercentile: 50,
            histogramBins: 100,
            maxHistogramBins: 5000
        },
        ...overrides
    };
}
