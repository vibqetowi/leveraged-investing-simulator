/**
 * How the orchestrator (scripts/simulationOrchestrator.js) shares the batches among its workers,
 * with fake workers that finish only when a test says so.
 *
 * 10 markets in batches of 3 are 4 batches: 3, 3, 3 and 1 markets. A fake batch's output is its
 * own number; maxLTV 0 leaves one level, plain DCA.
 */
import { describe, expect, it, vi } from 'vitest';
import { buildSimulationInputs, loadOrchestrator } from '../helpers/orchestratorHarness.js';

// Lets every promise callback already due run, so the orchestrator starts what it is going to.
const flush = () => new Promise((resolve) => setImmediate(resolve));

// One level over month 0 only, one histogram bin, in stats.wasm's output layout: numBins, binStart,
// binWidth, viewEnd, tallestShare, plain DCA's share; survival, median, the 4 counts, the 4 shares,
// the average securities and debt; the differences from plain DCA: mean, the 4 outcomes' means, bins,
// binStart, binWidth, viewStart, viewEnd, and the 4 shares.
const STATS_OUTPUT = new Float64Array([
    1, 0, 100, 100, 1, 1, 70, 42, 3, 7, 0, 0, 0.3, 0.7, 0, 0, 10, 0,
    5, -9, 11, 12, -13, 1, -2, 2, -4, 6, 0.3, 0.7, 0, 0
]);

function startRun(options = {}) {
    const workers = [];
    class FakeWorker {
        constructor() {
            this.messages = [];
            this.alive = true;
            workers.push(this);
        }

        postMessage(message) {
            this.messages.push(message);
        }

        terminate() {
            this.alive = false;
        }

        get job() {
            return this.messages.at(-1);
        }

        async reply(data) {
            this.onmessage({ data });
            await flush();
        }

        finishBatch() {
            return this.reply({ success: true, output: new Float64Array([this.job.batch]) });
        }
    }
    const alert = vi.fn();
    const compile = vi.fn(async () => ({}));
    const run = loadOrchestrator({ alert, WebAssembly: { compile } });
    const result = run(
        buildSimulationInputs({ years: 0, maxLTV: 0, simulationCount: 10, marketsPerBatch: 3, ...options.inputs }),
        { WorkerConstructor: FakeWorker, maxWorkers: options.maxWorkers }
    );
    return { workers, alert, compile, result };
}

const batchesOf = (workers) => workers.map(({ job }) => job.batch);

describe('orchestrator batch queue', () => {
    it('gives the next batch to whichever worker is free, and the statistics every batch in order', async () => {
        const { workers, compile, result } = startRun({ maxWorkers: 2 });
        await flush();
        // sim.wasm and stats.wasm, compiled once each, handed to both workers before any batch.
        expect(compile).toHaveBeenCalledTimes(2);
        expect(workers).toHaveLength(2);
        workers.forEach(({ messages }) => expect(messages.map(({ type }) => type)).toEqual(['start', 'batch']));
        // The request every batch shares carries Merton's jump inputs.
        workers.forEach(({ messages: [{ request }] }) => {
            expect(request).toMatchObject({ jumpLambda: 0.125, jumpMu: -0.225, jumpSigma: 0.075 });
        });
        expect(batchesOf(workers)).toEqual([0, 1]);

        // The second worker is the fast one: it takes batches 2 and 3 while batch 0 runs.
        await workers[1].finishBatch();
        expect(workers[1].job).toMatchObject({ type: 'batch', batch: 2, marketCount: 3 });
        await workers[1].finishBatch();
        // The last batch holds the market left over: 10 − 3 × 3.
        expect(workers[1].job).toMatchObject({ type: 'batch', batch: 3, marketCount: 1 });
        await workers[1].finishBatch();
        expect(batchesOf(workers)[0]).toBe(0);
        await workers[0].finishBatch();

        // One worker computes the statistics; the other is gone.
        expect(workers.map(({ alive }) => alive)).toEqual([true, false]);
        expect(workers[0].job.type).toBe('stats');
        expect(workers[0].job.outputs.map(([batch]) => batch)).toEqual([0, 1, 2, 3]);
        await workers[0].reply({ success: true, results: STATS_OUTPUT });

        const { strategies, plainDca, benchmark } = await result;
        expect(strategies).toHaveLength(1);
        expect(strategies[0]).toMatchObject({
            targetLTV: 0,
            survivalRate: 70,
            medianWealth: 42,
            trinaryStats: { ruinCount: 3, ruinPercent: 30, suckerCount: 7, suckerPercent: 70, profitCount: 0, skullCount: 0 },
            meanSecuritiesPath: [10],
            meanDebtPath: [0],
            scenarios: 10
        });
        expect(strategies[0].histogram).toMatchObject({
            numBins: 1, binStart: 0, binWidth: 100, viewEnd: 100, tallestShare: 1, dcaShares: [1]
        });
        expect(strategies[0].differences).toEqual({
            mean: 5, outcomeMeans: { ruin: -9, sucker: 11, profit: 12, skull: -13 },
            numBins: 1, binStart: -2, binWidth: 2, viewStart: -4, viewEnd: 6,
            shares: { ruin: [0.3], sucker: [0.7], profit: [0], skull: [0] }
        });
        expect(benchmark).toBe(strategies[0]);
        expect(plainDca).toMatchObject({ survivalRate: 70, ruinPercent: 30 });
        expect(workers.every(({ alive }) => !alive)).toBe(true);
    });

    it('starts one worker per core when no limit is given, and no more than there are batches', async () => {
        const cores = navigator.hardwareConcurrency;
        const many = startRun({ inputs: { simulationCount: cores + 5, marketsPerBatch: 1 } });
        const few = startRun({ maxWorkers: 32 });
        await flush();
        expect(many.workers).toHaveLength(cores);
        expect(few.workers).toHaveLength(4);

        // Ends both runs, so no time limit outlives the test.
        for (const { workers, result } of [many, few]) {
            await workers[0].reply({ success: false, error: 'stopped by the test' });
            expect(await result).toBeNull();
        }
    });

    it('stops every worker on the first failure, and says what failed', async () => {
        const { workers, alert, result } = startRun({ maxWorkers: 3 });
        await flush();
        await workers[1].reply({ success: false, error: 'out of memory' });

        expect(await result).toBeNull();
        expect(workers.every(({ alive }) => !alive)).toBe(true);
        // No batch was handed out after the failure.
        expect(batchesOf(workers)).toEqual([0, 1, 2]);
        expect(alert).toHaveBeenCalledExactlyOnceWith('Batch 1: out of memory');
    });

    it.each([0, 2.5])('refuses %s markets', async (simulationCount) => {
        const { workers, alert, result } = startRun({ inputs: { simulationCount } });
        expect(await result).toBeNull();
        expect(workers).toHaveLength(0);
        expect(alert).toHaveBeenCalledWith(`The simulation count must be a positive whole number, not ${simulationCount}`);
    });
});
