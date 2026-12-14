import { describe, expect, it } from 'vitest';
import {
    buildSimulationInputs,
    createNodeWorkerConstructor,
    loadOrchestrator
} from '../helpers/orchestratorHarness.js';

const sum = (values) => values.reduce((total, value) => total + value, 0);

describe('orchestrator to worker to WASM integration', () => {
    it('dispatches base case in priority tier and invokes onBaselineComplete before leveraged strategies', async () => {
        const workerInstances = [];
        const runSimulationWithAdapter = loadOrchestrator();
        let baselineCallbackFired = false;
        let baselineCallbackResult = null;

        const result = await runSimulationWithAdapter(buildSimulationInputs({ providerId: 0 }), {
            simulationCountOverride: 100,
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

        // Only the histogram is trimmed to the retained 90%: its bars hold 90 of the 100 runs,
        // while the outcome counts cover all 100. Each bar is a share of all runs.
        const { histogram } = result.benchmark;
        expect(histogram.numBins).toBe(100);
        [histogram.shares.ruin, histogram.shares.sucker, histogram.shares.profit, histogram.shares.skull, histogram.dcaShares]
            .forEach((bins) => expect(bins).toHaveLength(100));
        expect(sum([...histogram.shares.ruin, ...histogram.shares.sucker, ...histogram.shares.profit, ...histogram.shares.skull]))
            .toBeCloseTo(0.9, 12);
        // The benchmark is plain DCA: no twin, so no Profit and no DCA outline; no debt, so no 💀.
        expect(histogram.shares.profit.every((share) => share === 0)).toBe(true);
        expect(histogram.shares.skull.every((share) => share === 0)).toBe(true);
        expect(histogram.dcaShares.every((share) => share === 0)).toBe(true);
        const { ruinCount, suckerCount, profitCount, skullCount, totalSims } = result.benchmark.trinaryStats;
        expect(skullCount).toBe(0);
        expect(ruinCount + suckerCount + profitCount + skullCount).toBe(100);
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
            WorkerConstructor: createNodeWorkerConstructor(workerInstances)
        });

        // No market risk: every level's ruin equals plain DCA's, 0 of 10, beside which each is shown.
        expect(result.plainDca).toMatchObject({ survivalRate: 100, ruinPercent: 0, scenarios: 10 });
        result.strategies.forEach((strategy) => expect(strategy.plainDca).toEqual(result.plainDca));
        expect(result.benchmark.trinaryStats).toMatchObject({ ruinCount: 0, suckerCount: 10, profitCount: 0 });
        // Every path is the same, so the retained 9 of 10 runs have no spread and fill the
        // first bin: 0.9 of all runs, Sucker for plain DCA, Profit for every level.
        const firstBinOnly = (share) => [share, ...new Array(99).fill(0)];
        const zeros = new Array(100).fill(0);
        expect(result.benchmark.histogram.shares).toEqual({ ruin: zeros, sucker: firstBinOnly(0.9), profit: zeros, skull: zeros });
        result.strategies.slice(1).forEach((strategy) => {
            expect(strategy.trinaryStats).toMatchObject({ ruinCount: 0, suckerCount: 0, profitCount: 10, skullCount: 0 });
            expect(strategy.histogram.shares).toEqual({ ruin: zeros, sucker: zeros, profit: firstBinOnly(0.9), skull: zeros });
            // Each twin ends below its level, under the only edge: no DCA share is drawn.
            expect(strategy.histogram.dcaShares).toEqual(zeros);
        });

        await Promise.all(workerInstances.map((worker) => worker.terminate()));
    }, 60000);

    it('calls a wipe-out 💀, never at 0%', async () => {
        // No volatility, no jumps, growth −1,200% a year: every month the market falls to
        // e^−1 of itself (−63%). A margin-call LTV of 0 means no limit, so nothing is sold.
        // Plain DCA holds no debt: its net worth stays above zero, far below its 16,000 of
        // real deposits, so all 10 runs are Ruin. At 50% the 10,000 deposit, at or above the
        // 5,000 minimum equity to borrow, takes the 10,000 initial loan; after the first fall
        // net worth is about 7,358 − 9,557 < 0, below the minimum, so nothing more is borrowed
        // and each deposit repays debt: about 4,400 of debt is left against well under 1 of
        // securities (my arithmetic). Every run ends below zero.
        const workerInstances = [];
        const runSimulationWithAdapter = loadOrchestrator();
        const result = await runSimulationWithAdapter(
            buildSimulationInputs({ providerId: 0, volatility: 0, growth: -12, marginCallLTV: 0 }),
            {
                simulationCountOverride: 10,
                WorkerConstructor: createNodeWorkerConstructor(workerInstances)
            }
        );

        const zeros = new Array(100).fill(0);
        expect(result.benchmark.trinaryStats).toMatchObject({ ruinCount: 10, skullCount: 0, skullPercent: 0 });
        expect(result.benchmark.histogram.shares.skull).toEqual(zeros);
        const fifty = result.strategies.at(-1);
        expect(fifty.targetLTV).toBeCloseTo(0.5);
        expect(fifty.trinaryStats).toMatchObject({ ruinCount: 0, suckerCount: 0, profitCount: 0, skullCount: 10, skullPercent: 100 });
        // Wiped out runs survive no more than Ruin ones.
        expect(fifty.survivalRate).toBe(0);
        // Every path is the same: the retained 9 of 10 runs fill the first bin, all 💀.
        expect(fifty.histogram.shares.skull).toEqual([0.9, ...new Array(99).fill(0)]);
        expect(fifty.histogram.shares.ruin).toEqual(zeros);
        // Each level's four outcomes cover all its runs.
        result.strategies.forEach((strategy) => {
            const { ruinCount, suckerCount, profitCount, skullCount } = strategy.trinaryStats;
            expect(ruinCount + suckerCount + profitCount + skullCount).toBe(10);
        });

        await Promise.all(workerInstances.map((worker) => worker.terminate()));
    }, 60000);

    it('runs every strategy of one seed on the same market paths, and a new seed on new ones', async () => {
        const workerInstances = [];
        const runSimulationWithAdapter = loadOrchestrator();
        const run = (seed) => runSimulationWithAdapter(buildSimulationInputs({ providerId: 1 }), {
            simulationCountOverride: 20,
            seed,
            WorkerConstructor: createNodeWorkerConstructor(workerInstances)
        });

        const first = await run(0.25);
        const again = await run(0.25);
        const other = await run(0.75);

        // One worker per strategy, each a fresh WASM instance: the same seed draws the same
        // paths, so every strategy's histogram, edges and shares, repeats exactly.
        first.strategies.forEach((strategy, index) => {
            expect(again.strategies[index].histogram).toEqual(strategy.histogram);
        });
        expect(other.benchmark.histogram).not.toEqual(first.benchmark.histogram);

        await Promise.all(workerInstances.map((worker) => worker.terminate()));
    }, 120000);

    it('runs plain DCA on as many scenarios as every level, and compares them with its own figures', async () => {
        // One run count: the benchmark and every level run 20 scenarios from one seed, and the
        // figures each level is compared with (survival, Ruin, the median, the average securities
        // path) are the benchmark's own.
        const workerInstances = [];
        const runSimulationWithAdapter = loadOrchestrator();
        const result = await runSimulationWithAdapter(buildSimulationInputs({ providerId: 1, maxLTV: 0 }), {
            simulationCountOverride: 20,
            seed: 0.5,
            WorkerConstructor: createNodeWorkerConstructor(workerInstances)
        });

        expect(result.benchmark.scenarios).toBe(20);
        result.strategies.forEach((strategy) => expect(strategy.scenarios).toBe(20));
        expect(result.plainDca).toEqual({
            survivalRate: result.benchmark.survivalRate,
            ruinPercent: result.benchmark.trinaryStats.ruinPercent,
            medianWealth: result.benchmark.medianWealth,
            meanSecuritiesPath: result.benchmark.meanSecuritiesPath,
            scenarios: 20
        });

        await Promise.all(workerInstances.map((worker) => worker.terminate()));
    }, 60000);

    it('refuses a request with no minimum equity to borrow', async () => {
        // The worker raises rather than run the engine on a missing value; the orchestrator
        // reports the failure and returns no results.
        const workerInstances = [];
        const runSimulationWithAdapter = loadOrchestrator();
        const result = await runSimulationWithAdapter(buildSimulationInputs({ minEquityToBorrow: undefined }), {
            simulationCountOverride: 1,
            WorkerConstructor: createNodeWorkerConstructor(workerInstances)
        });

        expect(result).toBeNull();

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
            WorkerConstructor: createNodeWorkerConstructor(workerInstances)
        });

        // 0% to 50% in 20 steps of leverage: 21 strategies, one worker each.
        expect(workerInstances).toHaveLength(21);
        expect(result).not.toBeNull();
        expect(result.benchmark).not.toBeNull();
        expect(result.strategies).toHaveLength(21);
        expect(result.benchmark.months).toBe(12);
        expect(result.benchmark.scenarios).toBe(1);
        expect(Number.isFinite(result.benchmark.medianWealth)).toBe(true);
        expect(Number.isFinite(result.benchmark.expectedWealth)).toBe(true);
        result.strategies.forEach((strategy) => {
            expect(strategy.scenarios).toBe(1);
            // The one run is retained and fills the first bin: its outcome's share there is 1.
            const { shares } = strategy.histogram;
            expect(shares.ruin[0] + shares.sucker[0] + shares.profit[0] + shares.skull[0]).toBe(1);
            expect(sum([...shares.ruin.slice(1), ...shares.sucker.slice(1), ...shares.profit.slice(1), ...shares.skull.slice(1)])).toBe(0);
            expect(Number.isFinite(strategy.medianWealth)).toBe(true);
        });
        expect(result.strategies[0].targetLTV).toBe(0);
        expect(result.strategies[result.strategies.length - 1].targetLTV).toBeCloseTo(0.50);

        await Promise.all(workerInstances.map((worker) => worker.terminate()));
    }, 60000);
});
