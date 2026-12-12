/**
 * Test-only harness that runs the real orchestrator -> worker -> WASM pipeline in Node.
 * Used by tests/integration/orchestrator-worker-wasm.test.js and tests/perf/performanceBenchmark.js,
 * so both send the orchestrator the same inputs the page does.
 *
 *   const run = loadOrchestrator();                       // runSimulationWithAdapter
 *   const workers = [];
 *   await run(buildSimulationInputs({ providerId: 1 }), {
 *       WorkerConstructor: createNodeWorkerConstructor(workers)
 *   });
 *   await Promise.all(workers.map((worker) => worker.terminate()));
 *
 * - loadOrchestrator({ perfTracing }) evaluates scripts/simulationOrchestrator.js in a sandbox with
 *   the page's globals; perfTracing sets location.hostname to localhost, which turns on the
 *   orchestrator's dev-only perf trace (onPerfTrace).
 * - createNodeWorkerConstructor(instances) stands in for the browser Worker with a
 *   node:worker_threads Worker running tests/helpers/simulationWorkerNode.js, and records each
 *   worker in instances so the caller can terminate them.
 * - buildSimulationInputs(overrides) builds the inputs getSimulationInputs()
 *   (scripts/calculatorHandler.js) builds on the page, statsConfig included; deposits and
 *   totalRealDeposits follow the overridden years, budget, inflation and initial equity.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ORCHESTRATOR_PATH = path.join(ROOT, 'scripts/simulationOrchestrator.js');

const UI_CONSTANTS = {
    NUM_STRATEGIES: 21,
    WEALTH_PERCENTILES: { retained: 90, median: 50, high: 90 },
    HISTOGRAM_BINS: 100
};

export function loadOrchestrator({ perfTracing = false } = {}) {
    const context = {
        WebAssembly,
        Worker,
        Float64Array,
        Math,
        Number,
        Promise,
        performance,
        console,
        setTimeout,
        clearTimeout,
        UI_CONSTANTS,
        CopywritingHelpers: { getSimulationErrorMessage: (message) => message },
        alert: () => {}
    };
    if (perfTracing) {
        context.location = { hostname: 'localhost' };
    }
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
        }

        set onmessage(handler) {
            this.worker.on('message', (data) => handler({ data }));
        }

        set onerror(handler) {
            this.worker.on('error', handler);
        }

        postMessage(message) {
            this.worker.postMessage(message);
        }

        terminate() {
            return this.worker.terminate();
        }
    };
}

export function buildSimulationInputs(overrides = {}) {
    const base = {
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
        maxLTV: 0.50,
        simulationCount: 10000,
        baselineSimulationCount: 20000,
        providerId: 0,
        stateCount: 3,
        statsConfig: {
            retainedPercentile: UI_CONSTANTS.WEALTH_PERCENTILES.retained,
            medianPercentile: UI_CONSTANTS.WEALTH_PERCENTILES.median,
            highPercentile: UI_CONSTANTS.WEALTH_PERCENTILES.high,
            histogramBins: UI_CONSTANTS.HISTOGRAM_BINS
        },
        ...overrides
    };
    const months = base.years * 12;
    const deposits = new Float64Array(months + 1);
    for (let month = 0; month <= months; month++) {
        deposits[month] = base.monthlyBudget * Math.pow(1 + base.inflation, month / 12);
    }
    return {
        ...base,
        deposits,
        ltvSchedule: new Float64Array(months + 1).fill(0),
        totalRealDeposits: base.initialEquity + base.monthlyBudget * months
    };
}
