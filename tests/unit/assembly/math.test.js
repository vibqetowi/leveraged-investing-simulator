/**
 * The monthly step of leveraged DCA (assembly/math.ts, docs/DataFlow.md "Monthly Step Order"),
 * the markets it runs on and the batch's output, through the committed build/sim.wasm.
 *
 * sim.wasm gives each level's totals per month over the batch's markets: with one market, they are
 * that market's own path, month by month, which is what most tests read.
 *
 * - "leveraged DCA monthly step": one market with zero volatility and no jumps, so every
 *   month's market factor is exp(growth / 12) and every value below is worked out by hand.
 * - "markets": volatility or jumps, one market per batch. Each expected value comes from the
 *   model's formula, and its tolerance is 4 standard errors of the sample. The seed is fixed.
 * - "levels and batches": every level runs on the same markets, and a batch on its own.
 *
 * m is the margin-call LTV, S securities, D debt, B the month's deposit, L the purchasing LTV.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const GBM_WITHOUT_JUMPS = 0;
const GBM_WITH_MERTON_JUMPS = 1;

// One instance for every test, as a worker keeps one for every batch: runBatch writes every input
// it reads, and runSimulation seeds its own draws.
let sim = null;

beforeAll(async () => {
    sim = await instantiateSim();
});

// An AssemblyScript error calls abort with a pointer to its message: UTF-16, its length in bytes
// just before it. sim.wasm seeds itself from the config, so it never asks for a seed.
async function instantiateSim() {
    const simModule = await WebAssembly.compile(fs.readFileSync(path.join(ROOT, 'build/sim.wasm')));
    const seed = () => {
        throw new Error('sim.wasm drew before it was seeded');
    };
    let memory = null;
    const abort = (message) => {
        const byteLength = new Uint32Array(memory.buffer, message - 4, 1)[0];
        throw new Error(String.fromCharCode(...new Uint16Array(memory.buffer, message, byteLength / 2)));
    };
    const instance = await WebAssembly.instantiate(simModule, { env: { abort, seed } });
    memory = instance.exports.memory;
    return instance.exports;
}

// budget and each of ltvs (one per level) are one value for every month, or a function of the month.
function runBatch({
    equity, months = 12, budget, ltvs, marginCallLTV = 0.6, annualRate = 0, spread = 0, growth = 0, volatility = 0,
    minEquityToBorrow = 0, jumpLambda = 0.125, jumpMu = -0.225, jumpSigma = 0.075,
    markets = 1, providerId = GBM_WITHOUT_JUMPS, seed = 0.5, batch = 0
}) {
    const { memory } = sim;
    const levels = ltvs.length;

    const config = new Float64Array(memory.buffer, sim.getInputPtr(), 20);
    config.fill(0);
    config[0] = equity;
    config[1] = spread;
    config[2] = annualRate; // prime
    config[3] = volatility;
    config[4] = growth;
    config[5] = marginCallLTV;
    config[6] = months;
    config[7] = seed;
    config[8] = markets;
    config[9] = levels;
    config[10] = minEquityToBorrow; // x: below this net worth nothing new is borrowed
    config[11] = jumpLambda;
    config[12] = jumpMu;
    config[13] = jumpSigma;
    sim.prepareRun();

    const points = months + 1;
    const schedule = (value) => Array.from({ length: points }, (_, month) => (typeof value === 'function' ? value(month) : value));
    new Float64Array(memory.buffer, sim.getDepositsPtr(), points).set(schedule(budget));
    new Float64Array(memory.buffer, sim.getLtvSchedulesPtr(), levels * points).set(ltvs.flatMap(schedule));

    const size = sim.runSimulation(providerId, batch);
    // Copied out, so a later run on the same instance can't change it.
    const output = Array.from(new Float64Array(memory.buffer, sim.getOutputPtr(), size));
    // The final net worths, market by market, then (securities, debt) per level and month.
    const totals = (level, part) => Array.from({ length: points }, (_, month) => output[markets * levels + 2 * (level * points + month) + part]);
    return {
        size,
        levels: ltvs.map((_, level) => ({
            finals: Array.from({ length: markets }, (_, market) => output[market * levels + level]),
            securities: totals(level, 0),
            debt: totals(level, 1)
        }))
    };
}

// One market at one purchasing LTV.
function runOneScenario({ ltv, ...inputs }) {
    return runBatch({ ...inputs, ltvs: [ltv] }).levels[0];
}

const mean = (values) => values.reduce((total, value) => total + value, 0) / values.length;

function standardDeviation(values) {
    const average = mean(values);
    return Math.sqrt(mean(values.map((value) => (value - average) ** 2)));
}

// A normal sample's mean and standard deviation, each within 4 standard errors of the model's.
function expectNormalSample(values, expectedMean, expectedSd) {
    expect(Math.abs(mean(values) - expectedMean)).toBeLessThan(4 * expectedSd / Math.sqrt(values.length));
    expect(Math.abs(standardDeviation(values) - expectedSd)).toBeLessThan(4 * expectedSd / Math.sqrt(2 * values.length));
}

// Each month's market factor S(t) / S(t − 1), over one-market batches 0 to `batches` − 1: with no
// debt and no deposit, nothing else moves securities.
function drawMonthlyFactors(batches, inputs) {
    return Array.from({ length: batches }, (_, batch) => runOneScenario({ equity: 1000, budget: 0, ltv: 0, batch, ...inputs }))
        .flatMap(({ securities }) => securities.slice(1).map((value, index) => value / securities[index]));
}

describe('leveraged DCA monthly step', () => {
    it('buys B / (1 − L) on margin each month; at 0% interest in a flat market the LTV stays at L', async () => {
        // Month 0: 1,000 at 50% buys 2,000 with 1,000 borrowed. Each month B = 100 repays debt,
        // then C = 100 / 0.5 = 200 is bought on margin: S + 200, D + 100.
        const { securities, debt } = await runOneScenario({ equity: 1000, budget: 100, ltv: 0.5 });
        expect(securities[0]).toBeCloseTo(2000, 6);
        expect(debt[0]).toBeCloseTo(1000, 6);
        expect(securities[1]).toBeCloseTo(2200, 6);
        expect(debt[1]).toBeCloseTo(1100, 6);
        expect(securities[12]).toBeCloseTo(4400, 6);
        expect(debt[12]).toBeCloseTo(2200, 6);
        expect(debt[12] / securities[12]).toBeCloseTo(0.5, 9);
        // Nothing is ever sold: securities grow by 200 every month.
        securities.forEach((value, month) => expect(value).toBeCloseTo(2000 + 200 * month, 6));
    });

    it('lets the LTV climb with interest, since nothing is borrowed to restore it', async () => {
        // 12% a year is 1% a month. Month 1: D = 1,000 × 1.01 − 100 + 200 = 1,110, S = 2,200.
        // Month 2: D = 1,110 × 1.01 − 100 + 200 = 1,221.1, S = 2,400.
        const { securities, debt } = await runOneScenario({ equity: 1000, budget: 100, ltv: 0.5, annualRate: 0.12 });
        expect(securities[1]).toBeCloseTo(2200, 6);
        expect(debt[1]).toBeCloseTo(1110, 6);
        expect(securities[2]).toBeCloseTo(2400, 6);
        expect(debt[2]).toBeCloseTo(1221.1, 6);
        expect(debt[2] / securities[2]).toBeGreaterThan(debt[1] / securities[1]);
        expect(debt[1] / securities[1]).toBeGreaterThan(0.5);
    });

    it('is plain DCA at 0%: no debt and no interest, every deposit bought', async () => {
        const { securities, debt } = await runOneScenario({ equity: 1000, budget: 100, ltv: 0, annualRate: 0.12 });
        expect(securities[12]).toBeCloseTo(2200, 6);
        expect(debt.every((value) => value === 0)).toBe(true);
    });

    it('skips the buy when the buying power A / (1 − m) is below the purchase', async () => {
        // Month 0 at 67%: 33 buys S = 100 with D = 67. Month 1, L = 20%, B = 10: D = 57,
        // A = 0.6 × 100 − 57 = 3, buying power 3 / 0.4 = 7.5 < C = 10 / 0.8 = 12.5: skipped.
        // Month 2: D = 47, A = 13, buying power 32.5 ≥ 12.5: S = 112.5, D = 59.5.
        // LTV after month 1's deposit is 57% ≤ 60%: no sale, so S stays 100.
        const { securities, debt } = await runOneScenario({
            equity: 33,
            budget: 10,
            ltv: (month) => (month === 0 ? 0.67 : 0.2)
        });
        expect(securities[0]).toBeCloseTo(100, 6);
        expect(debt[0]).toBeCloseTo(67, 6);
        expect(securities[1]).toBeCloseTo(100, 6);
        expect(debt[1]).toBeCloseTo(57, 6);
        expect(securities[2]).toBeCloseTo(112.5, 6);
        expect(debt[2]).toBeCloseTo(59.5, 6);
    });

    it('buys nothing in a month with a margin call', async () => {
        // The market halves: S = 1,000, D = 1,000 − 100 = 900, LTV 90% > 60%.
        // The lender sells 1,000 − (1,000 − 900) / 0.4 = 750: S = 250, D = 150. No buy (S would be 450).
        const { securities, debt } = await runOneScenario({
            equity: 1000,
            budget: 100,
            ltv: 0.5,
            growth: 12 * Math.log(0.5)
        });
        expect(securities[1]).toBeCloseTo(250, 6);
        expect(debt[1]).toBeCloseTo(150, 6);
        expect(debt[1] / securities[1]).toBeCloseTo(0.6, 9);
    });

    it('avoids the sale when the deposit cures the call', async () => {
        // The market falls 20%: S = 1,600, D = 1,000 is above 0.6 × 1,600 = 960 before the deposit,
        // 900 after it: no call, so S stays 1,600. A = 60, buying power 150 < C = 200: the buy is skipped.
        const { securities, debt } = await runOneScenario({
            equity: 1000,
            budget: 100,
            ltv: 0.5,
            growth: 12 * Math.log(0.8)
        });
        expect(securities[1]).toBeCloseTo(1600, 6);
        expect(debt[1]).toBeCloseTo(900, 6);
    });

    it('recovers a wiped-out account: deposits repay the shortfall before any buy', async () => {
        // Month 0 at 90%: 100 buys S = 1,000, D = 900; then 0% (plain DCA) and the market halves monthly.
        // Month 1: S = 500, D = 800: the lender sells all 500, D = 300.
        // Months 2 to 4: deposits repay 300; month 4 ends at D = 0 with nothing to buy with.
        // Month 5: 100 of cash buys 100. Month 6: S = 50 + 100 = 150.
        const { securities, debt } = await runOneScenario({
            equity: 100,
            budget: 100,
            ltv: (month) => (month === 0 ? 0.9 : 0),
            growth: 12 * Math.log(0.5)
        });
        expect(securities[1]).toBeCloseTo(0, 6);
        expect(debt[1]).toBeCloseTo(300, 6);
        expect(securities[2]).toBeCloseTo(0, 6);
        expect(debt[2]).toBeCloseTo(200, 6);
        expect(debt[4]).toBeCloseTo(0, 6);
        expect(securities[4]).toBeCloseTo(0, 6);
        expect(securities[5]).toBeCloseTo(100, 6);
        expect(debt[5]).toBeCloseTo(0, 6);
        expect(securities[6]).toBeCloseTo(150, 6);
        expect(debt[6]).toBeCloseTo(0, 6);
    });

    it('never sells plain DCA, in a market that margin-calls a leveraged level', async () => {
        // The market halves every month. The 50% level's first margin call sells it down to
        // S = 250, D = 150, while plain DCA, with no debt, is never sold:
        // S(n) = 0.5 × S(n − 1) + 100 from 1,000: 600, 400, 300, 250, 225, 212.5, 206.25,
        // 203.125, 201.5625, 200.78125, 200.390625, 200.1953125.
        const { levels: [plainDca, fifty] } = runBatch({
            equity: 1000,
            budget: 100,
            ltvs: [0, 0.5],
            growth: 12 * Math.log(0.5)
        });
        expect(fifty.securities[1]).toBeCloseTo(250, 6);
        expect(fifty.debt[1]).toBeCloseTo(150, 6);
        expect(plainDca.debt[12]).toBe(0);
        expect(plainDca.finals[0]).toBeCloseTo(200.1953125, 6);
    });

    it('takes no initial loan below the minimum equity to borrow, and buys only with cash', async () => {
        // x = 5,000, equity 1,000 at 50%: no loan, S = 1,000, D = 0. Each month B = 100 lands
        // as cash (D = −100); net worth 1,100 and up stays below x, so the cash buys, unborrowed:
        // plain DCA, S = 1,000 + 100 × month, D = 0.
        const { securities, debt } = await runOneScenario({ equity: 1000, budget: 100, ltv: 0.5, minEquityToBorrow: 5000 });
        securities.forEach((value, month) => expect(value).toBeCloseTo(1000 + 100 * month, 6));
        expect(debt.every((value) => value === 0)).toBe(true);
    });

    it('takes the initial loan at exactly the minimum equity to borrow', async () => {
        // Equity 5,000 = x at 50%: S = 10,000, D = 5,000. Month 1: D = 4,900, net worth 5,100 ≥ x;
        // A = 0.6 × 10,000 − 4,900 = 1,100, buying power 2,750 ≥ C = 200: S = 10,200, D = 5,100.
        const { securities, debt } = await runOneScenario({ equity: 5000, budget: 100, ltv: 0.5, minEquityToBorrow: 5000 });
        expect(securities[0]).toBeCloseTo(10000, 6);
        expect(debt[0]).toBeCloseTo(5000, 6);
        expect(securities[1]).toBeCloseTo(10200, 6);
        expect(debt[1]).toBeCloseTo(5100, 6);
    });

    it('borrows again once net worth reaches the minimum equity to borrow', async () => {
        // Equity 4,999, just below x = 5,000: no loan, S = 4,999, D = 0. Month 1: D = −100,
        // net worth 5,099 ≥ x: A = 0.6 × 4,999 + 100 = 3,099.4, buying power 7,748.5 ≥ C = 200,
        // bought on margin, cash first: S = 5,199, D = 100.
        const { securities, debt } = await runOneScenario({ equity: 4999, budget: 100, ltv: 0.5, minEquityToBorrow: 5000 });
        expect(securities[0]).toBeCloseTo(4999, 6);
        expect(debt[0]).toBeCloseTo(0, 6);
        expect(securities[1]).toBeCloseTo(5199, 6);
        expect(debt[1]).toBeCloseTo(100, 6);
    });

    it('below the minimum equity to borrow, repays debt and sells nothing', async () => {
        // Equity 6,000 at 50%: S = 12,000, D = 6,000; the market falls 10% a month.
        // Month 1: S = 10,800, D = 5,900, LTV 54.6% ≤ 60%: no call. Net worth 4,900 < x = 5,000:
        // nothing is borrowed, and no cash is left to buy with: S stays 10,800.
        // Month 2: S = 9,720, D = 5,800, LTV 59.7%: no call, no buy.
        const below = await runOneScenario({
            equity: 6000,
            budget: 100,
            ltv: 0.5,
            growth: 12 * Math.log(0.9),
            minEquityToBorrow: 5000
        });
        expect(below.securities[1]).toBeCloseTo(10800, 6);
        expect(below.debt[1]).toBeCloseTo(5900, 6);
        expect(below.securities[2]).toBeCloseTo(9720, 6);
        expect(below.debt[2]).toBeCloseTo(5800, 6);

        // With no minimum, month 1 buys on margin: A = 6,480 − 5,900 = 580, buying power
        // 1,450 ≥ C = 200: S = 11,000, D = 6,100.
        const without = await runOneScenario({ equity: 6000, budget: 100, ltv: 0.5, growth: 12 * Math.log(0.9) });
        expect(without.securities[1]).toBeCloseTo(11000, 6);
        expect(without.debt[1]).toBeCloseTo(6100, 6);
    });

    it('below the minimum equity to borrow, buys with the cash the deposit leaves after repaying debt', async () => {
        // Equity 5,000 = x at 20%: S = 6,250, D = 1,250. No margin-call limit; the market halves
        // monthly. Month 1: S = 3,125, D = 1,250 − 1,000 = 250, net worth 2,875 < x: no buy.
        // Month 2: S = 1,562.5, D = 250 − 1,000 = −750: the 750 of cash buys, S = 2,312.5, D = 0.
        const { securities, debt } = await runOneScenario({
            equity: 5000,
            budget: 1000,
            ltv: 0.2,
            marginCallLTV: 0,
            growth: 12 * Math.log(0.5),
            minEquityToBorrow: 5000
        });
        expect(securities[0]).toBeCloseTo(6250, 6);
        expect(debt[0]).toBeCloseTo(1250, 6);
        expect(securities[1]).toBeCloseTo(3125, 6);
        expect(debt[1]).toBeCloseTo(250, 6);
        expect(securities[2]).toBeCloseTo(2312.5, 6);
        expect(debt[2]).toBeCloseTo(0, 6);
    });

    it('caps the purchasing LTV at 99%', async () => {
        // 99.5% is clamped to 99%: 10 buys 1,000 with 990 borrowed.
        const { securities, debt } = await runOneScenario({ equity: 10, budget: 0, ltv: 0.995, marginCallLTV: 0 });
        expect(securities[0]).toBeCloseTo(1000, 6);
        expect(debt[0]).toBeCloseTo(990, 6);
    });

    it('charges interest at prime plus the spread', async () => {
        // 5% prime + 1% spread is 0.5% a month: D = 1,000 × 1.005 = 1,005, then × 1.005 = 1,010.025.
        // S = 2,000, LTV about 50.5%: no margin call, and no deposit.
        const { securities, debt } = await runOneScenario({ equity: 1000, budget: 0, ltv: 0.5, annualRate: 0.05, spread: 0.01 });
        expect(debt[0]).toBeCloseTo(1000, 6);
        expect(debt[1]).toBeCloseTo(1005, 6);
        expect(debt[2]).toBeCloseTo(1010.025, 6);
        expect(securities[2]).toBeCloseTo(2000, 6);
    });

    it('deposits each month\'s own amount', async () => {
        // A flat market at 0%: 1,000, then + 100, + 200, + 300. Month 0's 999 is never deposited:
        // the equity is the first deposit.
        const { securities, finals } = await runOneScenario({
            equity: 1000,
            months: 3,
            budget: (month) => [999, 100, 200, 300][month],
            ltv: 0
        });
        expect(securities).toEqual([1000, 1100, 1300, 1600]);
        expect(finals).toEqual([1600]);
    });

    it.each([-1, 2])('refuses provider %i, just outside the two that exist', async (providerId) => {
        expect(() => runOneScenario({ equity: 1000, budget: 100, ltv: 0, providerId })).toThrow('Invalid simulation provider ID');
    });
});

describe('markets', () => {
    it('draws GBM months with the model\'s mean and spread', async () => {
        // Growth 10%, volatility 20%: a month's log factor is normal with mean
        // (0.10 − 0.20² / 2) / 12 = 0.08 / 12 and standard deviation 0.20 / √12.
        // 10,000 markets of 12 months are n = 120,000 independent draws. Each market is a batch of
        // its own, so this also checks that batches draw independently. The standard errors are
        // sd / √n = 0.000167 for the mean and sd / √(2n) = 0.000118 for the standard deviation.
        // 4 of the first is 0.00067, below the 0.00167 a missing −σ²/2 would shift the mean by.
        const logFactors = drawMonthlyFactors(10000, { growth: 0.10, volatility: 0.20 }).map(Math.log);
        expect(logFactors).toHaveLength(120000);
        expectNormalSample(logFactors, 0.08 / 12, 0.20 / Math.sqrt(12));
    });

    it('draws Merton\'s jumps: a month has one with probability 1 − e^(−λ/12), its log-return normal', () => {
        // λ = 6 a year: p = 1 − e^−0.5 = 0.3935, far from the 0.5 that λ / 12 would give. The share
        // of months with a jump has a standard error of √(p(1 − p) / n) = 0.0014.
        // Growth and volatility are chosen so that what the jumps leave the diffusion is a monthly
        // log-return of mean 0 and standard deviation 0.01:
        //   variance: p(μ² + σ²) − (pμ)² for the jumps, plus 0.01²;
        //   growth:   the log of the jumps' mean factor, 1 + p(e^(μ + σ²/2) − 1), plus 0.01² / 2.
        // So a month without a jump is within a few 0.01 of 0, and one with a jump is normal with
        // mean μ = −1 and standard deviation √(0.05² + 0.01²): −0.5 separates them.
        const p = 1 - Math.exp(-0.5);
        const jumpVariance = p * (1 + 0.05 ** 2) - p ** 2;
        const jumpGrowth = Math.log(1 + p * (Math.exp(-1 + 0.05 ** 2 / 2) - 1));
        const logFactors = drawMonthlyFactors(10000, {
            providerId: GBM_WITH_MERTON_JUMPS,
            growth: 12 * (jumpGrowth + 0.01 ** 2 / 2),
            volatility: Math.sqrt(12 * (jumpVariance + 0.01 ** 2)),
            jumpLambda: 6, jumpMu: -1, jumpSigma: 0.05
        }).map(Math.log);
        const n = 120000;
        expect(logFactors).toHaveLength(n);

        const jumps = logFactors.filter((value) => value < -0.5);
        expect(Math.abs(jumps.length / n - p)).toBeLessThan(4 * Math.sqrt(p * (1 - p) / n));
        expectNormalSample(jumps, -1, Math.sqrt(0.05 ** 2 + 0.01 ** 2));
        expectNormalSample(logFactors.filter((value) => value >= -0.5), 0, 0.01);
    });

    it('keeps the whole market at the growth and volatility inputs, jumps included', () => {
        // Standard Mode's market (Wu's fit): growth 12.64%, volatility 13.75%, λ 0.2029, μ −0.056,
        // σ 0.0886. A month's mean factor is e^(0.1264 / 12), and its log-return's standard
        // deviation s = 0.1375 / √12 = 0.0397, as without jumps.
        // Jumps added on top would take 0.00086 off the mean factor and add 0.0023 to s.
        // n = 120,000. 4 standard errors of the mean: 4s / √n = 0.00046. Of the standard deviation:
        // 2s√((e + 2) / n) = 0.00048, with e = 2.3 the excess kurtosis the jumps give
        // (p E[J⁴] / s⁴ = 0.01677 × 0.000342 / 0.00000248).
        const factors = drawMonthlyFactors(10000, {
            providerId: GBM_WITH_MERTON_JUMPS,
            growth: 0.1264, volatility: 0.1375, jumpLambda: 0.2029, jumpMu: -0.056, jumpSigma: 0.0886
        });
        expect(factors).toHaveLength(120000);
        expect(Math.abs(mean(factors) - Math.exp(0.1264 / 12))).toBeLessThan(0.00046);
        expect(Math.abs(standardDeviation(factors.map(Math.log)) - 0.1375 / Math.sqrt(12))).toBeLessThan(0.00048);
    });

    it('refuses a volatility at or below the jumps\' own', () => {
        // λ = 6, μ = −0.1, σ = 0.05: the jumps' own annual variance is
        // 12 × (p(0.01 + 0.0025) − (0.1p)²), with p = 1 − e^−0.5: a volatility of 20.1%.
        const p = 1 - Math.exp(-0.5);
        const jumpVolatility = Math.sqrt(12 * (p * 0.0125 - (0.1 * p) ** 2));
        const run = (volatility, providerId = GBM_WITH_MERTON_JUMPS) => () => runOneScenario({
            equity: 1000, budget: 0, ltv: 0, volatility, providerId, jumpLambda: 6, jumpMu: -0.1, jumpSigma: 0.05
        });
        expect(run(0)).toThrow('The volatility must be above the crashes\' own');
        expect(run(jumpVolatility * 0.999)).toThrow('The volatility must be above the crashes\' own');
        expect(run(jumpVolatility * 1.001)).not.toThrow();
        // Without the jumps, the same inputs are no error.
        expect(run(0, GBM_WITHOUT_JUMPS)).not.toThrow();
    });

    it('draws no jump at λ = 0', () => {
        const factors = drawMonthlyFactors(100, { providerId: GBM_WITH_MERTON_JUMPS, jumpLambda: 0 });
        expect(factors).toHaveLength(1200);
        expect(factors.every((factor) => factor === 1)).toBe(true);
    });

});

describe('levels and batches', () => {
    const INPUTS = {
        equity: 10000,
        months: 120,
        budget: 500,
        annualRate: 0.12,
        volatility: 0.30,
        providerId: GBM_WITH_MERTON_JUMPS
    };

    it('gives a level the same results alone as with the others, to the last bit', () => {
        // The account at 40% borrows, is margin-called and skips buys, and none of it may change
        // what the market draws, nor another level's account.
        const ltvs = [0, 0.2, 0.4];
        const together = runBatch({ ...INPUTS, markets: 100, ltvs }).levels;
        ltvs.forEach((ltv, level) => {
            expect(runBatch({ ...INPUTS, markets: 100, ltvs: [ltv] }).levels[0]).toEqual(together[level]);
        });
        // The check means something: the markets differ, and the levels do too.
        expect(new Set(together[0].finals).size).toBe(100);
        expect(together[2].finals).not.toEqual(together[0].finals);
        // And some account at 40% was sold down to the 60% margin-call LTV: one market at a time.
        const marginCalled = Array.from({ length: 100 }, (_, batch) => runOneScenario({ ...INPUTS, ltv: 0.4, batch }))
            .some(({ securities, debt }) => debt.some((value, month) => Math.abs(value / securities[month] - 0.6) < 1e-9));
        expect(marginCalled).toBe(true);
    });

    it('rebuilds a batch from the seed and its number, whatever ran before it', () => {
        const run = (seed, batch) => runBatch({ ...INPUTS, markets: 5, ltvs: [0, 0.4], seed, batch }).levels;
        const third = run(0.25, 2);
        const others = [run(0.25, 0), run(0.25, 1), run(0.75, 2)];
        expect(run(0.25, 2)).toEqual(third);
        others.forEach((other) => expect(other[0].finals).not.toEqual(third[0].finals));
    });

    it('gives each market\'s final net worth per level, then each level\'s totals over the markets', () => {
        const { size, levels } = runBatch({ ...INPUTS, months: 12, markets: 3, ltvs: [0, 0.4] });
        // 3 markets × 2 levels, then securities and debt × 2 levels × 13 months.
        expect(size).toBe(3 * 2 + 2 * 2 * 13);
        // Month 0: 3 × 10,000 at 0%; at 40%, 3 × 10,000 / 0.6 = 50,000 with 20,000 borrowed.
        expect([levels[0].securities[0], levels[0].debt[0]]).toEqual([30000, 0]);
        expect(levels[1].securities[0]).toBeCloseTo(50000, 6);
        expect(levels[1].debt[0]).toBeCloseTo(20000, 6);
        // The last month's totals are the final net worths' sum: securities less debt.
        levels.forEach(({ finals, securities, debt }) => {
            expect(finals.reduce((total, value) => total + value, 0)).toBeCloseTo(securities[12] - debt[12], 6);
        });
    });
});
