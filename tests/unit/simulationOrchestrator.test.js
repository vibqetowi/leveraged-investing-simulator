/**
 * How many strategy workers the orchestrator runs at once (runLimited,
 * scripts/simulationOrchestrator.js), with fake workers that finish only when a test says so.
 *
 * buildSimulationInputs' 50% maximum gives 21 strategies: plain DCA (0), which runs alone
 * first, then the 20 leveraged ones (1 to 20) under the limit.
 */
import { describe, expect, it } from 'vitest';
import { buildSimulationInputs, loadOrchestrator } from '../helpers/orchestratorHarness.js';

const strategiesUpTo = (last) => Array.from({ length: last + 1 }, (_, index) => index);

// Lets every promise callback already due run, so the orchestrator starts what it is going to.
const flush = () => new Promise((resolve) => setImmediate(resolve));

// One month-0 run in stats' output layout, no histogram bins. Its median is the strategy's
// index, so a test can tell whose result it reads.
function statsResults(strategyIndex) {
    const buffer = new Float64Array(16 + 3);
    buffer[4] = strategyIndex;
    return buffer;
}

function createFakeWorkers() {
    const started = []; // strategy indices, in the order they started
    const alive = new Map(); // strategy index -> its worker, from its start to its terminate()
    class FakeWorker {
        postMessage({ strategyIndex }) {
            this.strategyIndex = strategyIndex;
            started.push(strategyIndex);
            alive.set(strategyIndex, this);
        }

        terminate() {
            alive.delete(this.strategyIndex);
        }
    }
    const reply = async (strategyIndex, data) => {
        alive.get(strategyIndex).onmessage({ data });
        await flush();
    };
    return {
        FakeWorker,
        started,
        alive,
        finish: (strategyIndex) => reply(strategyIndex, {
            success: true,
            months: 0,
            scenarios: 1,
            statsResults: statsResults(strategyIndex)
        }),
        fail: (strategyIndex) => reply(strategyIndex, { success: false, error: 'out of memory' })
    };
}

// Starts a calculation and finishes plain DCA's run, so the leveraged strategies are under way.
// Returns the calculation's promise inside an object: returned bare, it would be awaited here.
async function startLeveraged(workers, options = {}) {
    const result = loadOrchestrator()(buildSimulationInputs(), {
        WorkerConstructor: workers.FakeWorker,
        ...options
    });
    await flush();
    expect(workers.started).toEqual([0]);
    await workers.finish(0);
    return { result };
}

describe('orchestrator worker limit', () => {
    it('runs 3 workers at once at a limit of 3, starts the next when one finishes, and keeps strategy order', async () => {
        const workers = createFakeWorkers();
        const { result } = await startLeveraged(workers, { maxWorkers: 3 });
        expect(workers.started).toEqual(strategiesUpTo(3));

        // The newest always finishes first, so 1 and 2 finish last, out of order. Strategies 4
        // to 20 each start when one finishes: 17 finishes with 3 alive after each.
        for (let newest = 3; newest < 20; newest++) {
            await workers.finish(newest);
            expect(workers.started).toEqual(strategiesUpTo(newest + 1));
            expect(workers.alive.size).toBe(3);
        }
        await workers.finish(20);
        await workers.finish(2);
        await workers.finish(1);

        const { strategies } = await result;
        expect(strategies.map((strategy) => strategy.medianWealth)).toEqual(strategiesUpTo(20));
    });

    it('starts all 20 at once when the limit is above 20', async () => {
        const workers = createFakeWorkers();
        const { result } = await startLeveraged(workers, { maxWorkers: 32 });
        expect(workers.started).toEqual(strategiesUpTo(20));

        for (const strategyIndex of strategiesUpTo(20).slice(1)) {
            await workers.finish(strategyIndex);
        }
        expect((await result).strategies).toHaveLength(21);
    });

    it('runs one worker per core when no limit is given', async () => {
        const workers = createFakeWorkers();
        const { result } = await startLeveraged(workers);
        expect(workers.alive.size).toBe(Math.min(navigator.hardwareConcurrency, 20));

        while (workers.alive.size > 0) {
            await workers.finish(workers.alive.keys().next().value);
        }
        expect((await result).strategies).toHaveLength(21);
    });

    it('starts no waiting worker after one fails', async () => {
        const workers = createFakeWorkers();
        const { result } = await startLeveraged(workers, { maxWorkers: 3 });

        await workers.fail(2);
        expect(await result).toBeNull();
        // 1 and 3 were already running: they end, and nothing takes their place.
        await workers.finish(1);
        await workers.finish(3);
        expect(workers.started).toEqual(strategiesUpTo(3));
        expect(workers.alive.size).toBe(0);
    });
});
