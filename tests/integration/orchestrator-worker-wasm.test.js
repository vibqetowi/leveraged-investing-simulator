import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    buildSimulationInputs,
    buildStandardModeInputs,
    createNodeWorkerConstructor,
    loadOrchestrator
} from '../helpers/orchestratorHarness.js';

const OUTCOMES = ['ruin', 'sucker', 'profit', 'skull'];
const sum = (values) => values.reduce((total, value) => total + value, 0);
const countedRuns = ({ trinaryStats }) => sum(OUTCOMES.map((name) => trinaryStats[`${name}Count`]));

describe('orchestrator to worker to WASM integration', () => {
    const workerInstances = [];
    const run = (inputs, options = {}) => loadOrchestrator(options.globals)(buildSimulationInputs(inputs), {
        WorkerConstructor: createNodeWorkerConstructor(workerInstances),
        ...options
    });

    afterEach(async () => {
        await Promise.all(workerInstances.splice(0).map((worker) => worker.terminate()));
    });

    it('covers every run in the outcome counts, and plain DCA\'s retained ones in its bins', async () => {
        const result = await run({ providerId: 0, simulationCount: 100 });

        // 0% to 50% in 20 steps of leverage: 21 levels.
        expect(result.strategies).toHaveLength(21);
        expect(result.strategies[0].targetLTV).toBe(0);
        expect(result.strategies.at(-1).targetLTV).toBeCloseTo(0.50);
        result.strategies.forEach((strategy) => {
            expect(countedRuns(strategy)).toBe(100);
            expect(strategy.scenarios).toBe(100);
            // A year: month 0 and 12 months.
            expect(strategy.meanSecuritiesPath).toHaveLength(13);
            expect(strategy.meanDebtPath).toHaveLength(13);
        });

        // Plain DCA can't beat itself, so no Profit; it holds no debt, so no 💀. The retained 90%
        // of its runs are in the bins, with any above that another level's range takes in.
        const { benchmark } = result;
        expect(benchmark.trinaryStats).toMatchObject({ profitCount: 0, skullCount: 0 });
        expect(benchmark.survivalRate).toBeCloseTo(benchmark.trinaryStats.suckerPercent, 9);
        expect(sum(benchmark.histogram.dcaShares)).toBeGreaterThanOrEqual(0.9 - 1e-12);
        expect(benchmark.meanDebtPath.every((debt) => debt === 0)).toBe(true);
    });

    it('draws plain DCA\'s outline, the bins, the view and the scale the same at every level', async () => {
        const { strategies: [plainDca, ...leveraged] } = await run({ providerId: 1, simulationCount: 200 });
        const { shares, ...shared } = plainDca.histogram;
        // Plain DCA's outline is its own bars, stacked.
        shared.dcaShares.forEach((share, bin) => {
            expect(share).toBeCloseTo(sum(OUTCOMES.map((name) => shares[name][bin])), 12);
        });
        leveraged.forEach(({ histogram: { shares: own, ...others } }) => {
            expect(others).toEqual(shared);
            OUTCOMES.forEach((name) => expect(own[name]).toHaveLength(shared.numBins));
        });
    });

    it('judges each leveraged run against plain DCA in its own market', async () => {
        // No volatility, no jumps: every month grows by 1.1^(1/12), 10% a year, above the 7% loan
        // rate. Over one year no level up to 50% meets a margin call or skips a buy (its LTV falls
        // from L as the market outgrows the debt), so each borrowed dollar earns 10% and costs 7%:
        // every leveraged run ends above plain DCA's, and survives (real DCA wealth is about
        // 16,800 against 16,000 of real deposits). Plain DCA can't beat itself: no Profit.
        const result = await run({ providerId: 0, volatility: 0, simulationCount: 10 });

        // No market risk: every level's ruin equals plain DCA's, 0 of 10, beside which each is shown.
        expect(result.plainDca).toMatchObject({ survivalRate: 100, ruinPercent: 0, scenarios: 10 });
        result.strategies.forEach((strategy) => expect(strategy.plainDca).toBe(result.plainDca));
        expect(result.benchmark.trinaryStats).toMatchObject({ ruinCount: 0, suckerCount: 10, profitCount: 0 });
        // Every market is the same, so each level's runs share one bin: Sucker for plain DCA,
        // Profit for every level. Plain DCA's outline is in its own bin, not the level's.
        const oneBin = (shares) => {
            expect(shares.filter((share) => share !== 0)).toEqual([1]);
            return shares.indexOf(1);
        };
        const dcaBin = oneBin(result.benchmark.histogram.dcaShares);
        expect(oneBin(result.benchmark.histogram.shares.sucker)).toBe(dcaBin);
        result.strategies.slice(1).forEach((strategy) => {
            expect(strategy.trinaryStats).toMatchObject({ ruinCount: 0, suckerCount: 0, profitCount: 10, skullCount: 0 });
            expect(oneBin(strategy.histogram.shares.profit)).toBeGreaterThanOrEqual(dcaBin);
            // One market's difference is every market's, so their median is here the two medians'
            // difference.
            expect(strategy.medianDifference).toBeGreaterThan(0);
            expect(strategy.medianDifference).toBeCloseTo(strategy.medianWealth - result.benchmark.medianWealth, 6);
        });
    });

    it('calls a wipe-out 💀, never at 0%', async () => {
        // No volatility, no jumps, and a year that leaves e^−12 of the market: every month it falls
        // to e^−1 of itself (−63%). A margin-call LTV of 0 means no limit, so nothing is sold.
        // Plain DCA holds no debt: its net worth stays above zero, far below its 16,000 of
        // real deposits, so all 10 runs are Ruin. At 50% the 10,000 deposit, at or above the
        // 5,000 minimum equity to borrow, takes the 10,000 initial loan; after the first fall
        // net worth is about 7,358 − 9,557 < 0, below the minimum, so nothing more is borrowed
        // and each deposit repays debt: about 4,400 of debt is left against well under 1 of
        // securities (my arithmetic). Every run ends below zero.
        const result = await run({ providerId: 0, volatility: 0, growth: Math.exp(-12) - 1, marginCallLTV: 0, simulationCount: 10 });

        expect(result.benchmark.trinaryStats).toMatchObject({ ruinCount: 10, skullCount: 0, skullPercent: 0 });
        expect(sum(result.benchmark.histogram.shares.skull)).toBe(0);
        const fifty = result.strategies.at(-1);
        expect(fifty.targetLTV).toBeCloseTo(0.5);
        expect(fifty.trinaryStats).toMatchObject({ ruinCount: 0, suckerCount: 0, profitCount: 0, skullCount: 10, skullPercent: 100 });
        // Wiped out runs survive no more than Ruin ones.
        expect(fifty.survivalRate).toBe(0);
        expect(sum(fifty.histogram.shares.skull)).toBe(1);
        expect(sum(fifty.histogram.shares.ruin)).toBe(0);
    });

    it('gives the same results at one worker and at several, and others from another seed', async () => {
        // 50 markets in batches of 8: 7 batches, the last of 2.
        const results = async (options) => {
            const { computeTime, ...rest } = await run({ providerId: 1, simulationCount: 50, marketsPerBatch: 8 }, options);
            return rest;
        };
        const one = await results({ seed: 0.25, maxWorkers: 1 });
        const several = await results({ seed: 0.25, maxWorkers: 4 });
        expect(workerInstances).toHaveLength(1 + 4);
        expect(several).toEqual(one);

        const other = await results({ seed: 0.75, maxWorkers: 4 });
        expect(other.benchmark.medianWealth).not.toBe(one.benchmark.medianWealth);
    });

    it('runs Merton\'s jumps from the inputs, each in place of an ordinary month', async () => {
        const finals = async (inputs) => {
            const { strategies } = await run({ simulationCount: 5, ...inputs }, { seed: 0.25 });
            return strategies.map(({ medianWealth }) => medianWealth);
        };
        // With no volatility, λ = 0 leaves the market of the model without jumps.
        const withoutJumps = await finals({ providerId: 0, volatility: 0 });
        expect(withoutJumps).toHaveLength(21);
        expect(await finals({ providerId: 1, volatility: 0, jumpLambda: 0 })).toEqual(withoutJumps);

        // λ = 1,200 a year puts a jump in every month (1 − e^−100 rounds to 1), and σ = 0 makes each
        // e^−0.01 exactly. No month is ordinary, so neither the 10% growth nor the volatility counts:
        // it is the market without jumps that returns e^−0.12 − 1 a year.
        const jumping = await finals({ providerId: 1, jumpLambda: 1200, jumpMu: -0.01, jumpSigma: 0 });
        const falling = await finals({ providerId: 0, volatility: 0, growth: Math.exp(-0.12) - 1 });
        jumping.forEach((wealth, level) => expect(wealth).toBeCloseTo(falling[level], 6));

        // On the same draws, each of the three inputs changes the results. At λ = 6 about 4 months
        // in 10 have a jump (1 − e^−0.5), and at λ = 1 about 1 in 12, so 5 markets of a year show it.
        const base = await finals({ providerId: 1, jumpLambda: 6 });
        for (const change of [{ jumpLambda: 1 }, { jumpMu: -0.1 }, { jumpSigma: 0.05 }]) {
            expect(await finals({ providerId: 1, jumpLambda: 6, ...change })).not.toEqual(base);
        }
    });

    it('ends Standard Mode\'s 30 years at plain DCA\'s exact average and spread', async () => {
        // The page's defaults, from config.js, at 0% alone: a level's results are the same alone as
        // with the others (math.test.js). The final net worths are read as the statistics get them.
        const inputs = buildStandardModeInputs({ maxLTV: 0, simulationCount: 40000 });
        let finals = null;
        const NodeWorker = createNodeWorkerConstructor(workerInstances);
        class RecordingWorker extends NodeWorker {
            postMessage(message, transfer) {
                if (message.type === 'stats') {
                    finals = message.outputs.flatMap((output) => Array.from(output.subarray(0, inputs.marketsPerBatch)));
                }
                super.postMessage(message, transfer);
            }
        }
        const runStandardMode = loadOrchestrator();
        expect(await runStandardMode(inputs, { WorkerConstructor: RecordingWorker, seed: 0.5 })).not.toBeNull();
        expect(finals).toHaveLength(40000);

        // A month's factor F: with probability p = 1 − e^(−λ/12) the crash's, e^(μ + σZ), else an
        // ordinary month's, of mean (1 + g)^(1/12) and log-variance v²/12. By hand, at 14.29%,
        // 14.53%, λ 0.3483, μ −0.07 and σ 0.1924: E[F] = 1.009437 (11.9% a year), E[F²] = 1.021790.
        const { growth, volatility, inflation, jumpLambda, jumpMu, jumpSigma, initialEquity, monthlyBudget, years } = inputs;
        const p = 1 - Math.exp(-jumpLambda / 12);
        const mean = p * Math.exp(jumpMu + jumpSigma ** 2 / 2) + (1 - p) * (1 + growth) ** (1 / 12);
        const meanSquare = p * Math.exp(2 * jumpMu + 2 * jumpSigma ** 2)
            + (1 - p) * (1 + growth) ** (1 / 6) * Math.exp(volatility ** 2 / 12);
        expect(mean).toBeCloseTo(1.009437, 6);
        expect(meanSquare).toBeCloseTo(1.021790, 6);

        // In today's dollars a month multiplies wealth W by R = F / (1 + i)^(1/12) and adds the
        // budget B, so E[W] becomes E[R] E[W] + B, and E[W²] becomes E[R²] E[W²] + 2B E[R] E[W] + B².
        const monthlyInflation = (1 + inflation) ** (1 / 12);
        const realMean = mean / monthlyInflation;
        const realMeanSquare = meanSquare / monthlyInflation ** 2;
        let average = initialEquity;
        let averageSquare = initialEquity ** 2;
        for (let month = 1; month <= years * 12; month++) {
            averageSquare = realMeanSquare * averageSquare + 2 * monthlyBudget * realMean * average + monthlyBudget ** 2;
            average = realMean * average + monthlyBudget;
        }
        const spread = Math.sqrt(averageSquare - average ** 2);
        // By hand, from the sums' closed forms: about $829,000 and $757,000.
        expect(average / 1000).toBeCloseTo(829, -1);
        expect(spread / 1000).toBeCloseTo(757, -1);

        // Within 4 standard errors: spread / √n for the average, and spread × √((k − 1) / 4n) for the
        // spread, with k = 31, the kurtosis of a log-normal with this average and spread.
        const n = finals.length;
        const realFinals = finals.map((value) => value / (1 + inflation) ** years);
        const sampleAverage = sum(realFinals) / n;
        const sampleSpread = Math.sqrt(sum(realFinals.map((value) => (value - sampleAverage) ** 2)) / n);
        expect(Math.abs(sampleAverage - average)).toBeLessThan(4 * spread / Math.sqrt(n));
        expect(Math.abs(sampleSpread - spread)).toBeLessThan(4 * spread * Math.sqrt(30 / (4 * n)));
    });

    // The worker raises rather than run the engine on a missing value; the orchestrator reports
    // the failure and returns no results.
    it.each([
        ['minEquityToBorrow', 'minimum equity to borrow'],
        ['jumpLambda', 'jump intensity'],
        ['jumpMu', 'mean jump size'],
        ['jumpSigma', 'jump volatility']
    ])('refuses a request with no %s', async (input, name) => {
        const alert = vi.fn();
        const result = await run({ [input]: undefined, simulationCount: 1 }, { globals: { alert } });
        expect(result).toBeNull();
        expect(alert).toHaveBeenCalledWith(`Batch 0: The simulation request carries no ${name}`);
    });

    it.each([
        [0, 'GBM without jumps'],
        [1, 'GBM with Merton jumps']
    ])('completes a run of one market with provider %s, %s', async (providerId) => {
        const result = await run({ providerId, simulationCount: 1 });

        expect(workerInstances).toHaveLength(1);
        expect(result.loanDetails.months).toBe(12);
        expect(result.strategies).toHaveLength(21);
        result.strategies.forEach((strategy) => {
            expect(strategy.scenarios).toBe(1);
            expect(Number.isFinite(strategy.medianWealth)).toBe(true);
            // The one run is the retained one: it is in a bin, and its outcome's share there is 1.
            expect(sum(OUTCOMES.flatMap((name) => strategy.histogram.shares[name]))).toBe(1);
        });
    });
});
