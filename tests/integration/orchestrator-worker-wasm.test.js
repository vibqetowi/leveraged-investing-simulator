import { describe, expect, it } from 'vitest';
import {
    buildSimulationInputs,
    createNodeWorkerConstructor,
    loadOrchestrator
} from '../helpers/orchestratorHarness.js';

describe('orchestrator to worker to WASM integration', () => {
    it('dispatches base case in priority tier and invokes onBaselineComplete before leveraged strategies', async () => {
        const workerInstances = [];
        const runSimulationWithAdapter = loadOrchestrator();
        let baselineCallbackFired = false;
        let baselineCallbackResult = null;

        const result = await runSimulationWithAdapter(buildSimulationInputs({ providerId: 0 }), {
            simulationCountOverride: 100,
            baselineSimulationCountOverride: 100,
            WorkerConstructor: createNodeWorkerConstructor(workerInstances),
            onBaselineComplete: (partial) => {
                baselineCallbackFired = true;
                baselineCallbackResult = partial;
            }
        });

        expect(baselineCallbackFired).toBe(true);
        expect(baselineCallbackResult).not.toBeNull();
        expect(baselineCallbackResult.benchmark).not.toBeNull();
        expect(baselineCallbackResult.isPartial).toBe(true);

        // Only the histogram is trimmed to the retained 90%; the outcome counts cover all 100 runs.
        expect(result.benchmark.finalWealthArray).toHaveLength(90);
        expect(result.strategies[0].finalWealthArray).toHaveLength(90);
        expect(result.benchmark.histogramBins.numBins).toBe(100);
        const { ruinCount, suckerCount, profitCount, totalSims } = result.benchmark.trinaryStats;
        expect(ruinCount + suckerCount + profitCount).toBe(100);
        expect(totalSims).toBe(100);
        expect(result.benchmark.numSurvived).toBe(suckerCount + profitCount);

        await Promise.all(workerInstances.map((worker) => worker.terminate()));
    }, 60000);

    it('judges each leveraged scenario against plain DCA on its own market path', async () => {
        // No volatility, no jumps: every month grows by exp(10% / 12), above the 7% loan rate.
        // Over one year no strategy up to 50% meets a margin call or skips a buy (its LTV falls
        // from L as the market outgrows the debt), so each borrowed dollar earns 10% and costs 7%:
        // every leveraged scenario ends above its twin, and survives (real DCA wealth is about
        // 16,860 against 16,000 of real deposits). Plain DCA can't beat itself: no Profit.
        const workerInstances = [];
        const runSimulationWithAdapter = loadOrchestrator();
        const result = await runSimulationWithAdapter(buildSimulationInputs({ providerId: 0, volatility: 0 }), {
            simulationCountOverride: 10,
            baselineSimulationCountOverride: 10,
            WorkerConstructor: createNodeWorkerConstructor(workerInstances)
        });

        expect(result.benchmark.trinaryStats).toMatchObject({ ruinCount: 0, suckerCount: 10, profitCount: 0 });
        expect(result.benchmark.finalWealthCategories.every((category) => category === 'sucker')).toBe(true);
        result.strategies.slice(1).forEach((strategy) => {
            expect(strategy.trinaryStats).toMatchObject({ ruinCount: 0, suckerCount: 0, profitCount: 10 });
            expect(strategy.finalWealthCategories).toHaveLength(strategy.finalWealthArray.length);
            expect(strategy.finalWealthCategories.every((category) => category === 'profit')).toBe(true);
        });

        await Promise.all(workerInstances.map((worker) => worker.terminate()));
    }, 60000);

    it.each([
        [0, 'GBM without jumps'],
        [1, 'GBM with Merton jumps']
    ])('completes one LTV simulation for %s', async (providerId) => {
        const workerInstances = [];
        const runSimulationWithAdapter = loadOrchestrator();
        const result = await runSimulationWithAdapter(buildSimulationInputs({ providerId }), {
            simulationCountOverride: 1,
            baselineSimulationCountOverride: 1,
            WorkerConstructor: createNodeWorkerConstructor(workerInstances)
        });

        // 0% to 50% in 20 steps of leverage: 21 strategies, one worker each.
        expect(workerInstances).toHaveLength(21);
        expect(result).not.toBeNull();
        expect(result.benchmark).not.toBeNull();
        expect(result.strategies).toHaveLength(21);
        expect(result.benchmark.months).toBe(12);
        expect(result.benchmark.scenarios).toBe(1);
        expect(result.benchmark.finalWealthArray).toHaveLength(1);
        expect(Number.isFinite(result.benchmark.medianWealth)).toBe(true);
        expect(Number.isFinite(result.benchmark.expectedWealth)).toBe(true);
        result.strategies.forEach((strategy, index) => {
            expect(strategy.scenarios).toBe(1);
            expect(strategy.finalWealthArray).toHaveLength(1);
            expect(Number.isFinite(strategy.medianWealth)).toBe(true);
        });
        expect(result.strategies[0].targetLTV).toBe(0);
        expect(result.strategies[result.strategies.length - 1].targetLTV).toBeCloseTo(0.50);

        await Promise.all(workerInstances.map((worker) => worker.terminate()));
    }, 60000);
});
