/**
 * The monthly step of leveraged DCA (assembly/math.ts, docs/DataFlow.md "Monthly Step Order"),
 * and the market paths it runs on, through the committed build/sim.wasm.
 *
 * - "leveraged DCA monthly step": one scenario with zero volatility and no jumps, so every
 *   month's market factor is exp(growth / 12) and every value below is worked out by hand.
 * - "market paths": many scenarios with volatility or jumps. Each expected value comes from the
 *   model's formula, and its tolerance is 4 standard errors of the sample. Each run has its own
 *   instance and a fixed seed, so its draws don't depend on the tests before it.
 *
 * m is the margin-call LTV, S securities, D debt, B the month's deposit, L the purchasing LTV.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const RAW_HEADER_SIZE = 9;
const GBM_WITHOUT_JUMPS = 0;
const GBM_WITH_MERTON_JUMPS = 1;

// Each instance allocates sim.wasm's 24M-value output buffer (192 MB), so the monthly-step tests
// share one: runSimulation resets the state at month 0, and runScenarios writes every input it reads.
// The integration tests' timeout (TIMEOUT_MS): under the full suite their workers compete for the machine.
const TIMEOUT_MS = 60000;
let simModule = null;
let sim = null;

beforeAll(async () => {
    simModule = await WebAssembly.compile(fs.readFileSync(path.join(ROOT, 'build/sim.wasm')));
    sim = await instantiateSim();
}, TIMEOUT_MS);

// A fresh sim.wasm, its Math.random seeded with 0.5. An AssemblyScript error calls abort with a
// pointer to its message: UTF-16, its length in bytes just before it.
async function instantiateSim() {
    let memory = null;
    const abort = (message) => {
        const byteLength = new Uint32Array(memory.buffer, message - 4, 1)[0];
        throw new Error(String.fromCharCode(...new Uint16Array(memory.buffer, message, byteLength / 2)));
    };
    const instance = await WebAssembly.instantiate(simModule, { env: { abort, seed: () => 0.5 } });
    memory = instance.exports.memory;
    return instance.exports;
}

// budget and ltv are one value for every month, or a function of the month.
function runScenarios(exports, {
    equity, months = 12, budget, ltv, marginCallLTV = 0.6, annualRate = 0, spread = 0, growth = 0, volatility = 0,
    withDcaTwin = 0, minEquityToBorrow = 0, scenarios = 1, providerId = GBM_WITHOUT_JUMPS
}) {
    const { memory, getInputPtr, getDepositsPtr, getLtvSchedulePtr, getOutputPtr, runSimulation } = exports;

    const config = new Float64Array(memory.buffer, getInputPtr(), 20);
    config.fill(0);
    config[0] = equity;
    config[1] = spread;
    config[2] = annualRate; // prime
    config[3] = volatility;
    config[4] = growth;
    config[5] = marginCallLTV;
    config[6] = months / 12;
    config[7] = 0; // inflation
    config[8] = scenarios;
    config[9] = 2; // states: securities, debt
    config[10] = withDcaTwin; // 1: the output ends with each scenario's final DCA twin value
    config[11] = minEquityToBorrow; // x: below this net worth nothing new is borrowed

    const points = months + 1;
    const schedule = (value) => Array.from({ length: points }, (_, month) => (typeof value === 'function' ? value(month) : value));
    new Float64Array(memory.buffer, getDepositsPtr(), points).set(schedule(budget));
    new Float64Array(memory.buffer, getLtvSchedulePtr(), points).set(schedule(ltv));

    const size = runSimulation(providerId);
    const output = new Float64Array(memory.buffer, getOutputPtr(), size);
    const tensorEnd = RAW_HEADER_SIZE + 2 * scenarios * points;
    // Copied out, so a later run on the same instance can't change them.
    const path = (state, scenario) => {
        const start = RAW_HEADER_SIZE + (state * scenarios + scenario) * points;
        return Array.from(output.subarray(start, start + points));
    };
    return {
        size,
        runs: Array.from({ length: scenarios }, (_, scenario) => ({
            securities: path(0, scenario),
            debt: path(1, scenario),
            dcaTwin: size > tensorEnd ? output[tensorEnd + scenario] : undefined
        }))
    };
}

function runOneScenario(inputs) {
    const { size, runs } = runScenarios(sim, inputs);
    return { size, ...runs[0] };
}

const mean = (values) => values.reduce((total, value) => total + value, 0) / values.length;

// Each month's market factor S(t) / S(t − 1), over every run: with no debt and no deposit,
// nothing else moves securities.
const monthlyFactors = (runs) => runs.flatMap(({ securities }) => securities.slice(1).map((value, index) => value / securities[index]));

describe('leveraged DCA monthly step', { timeout: TIMEOUT_MS }, () => {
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

    it('ends with the DCA twin only when asked for it', async () => {
        // 12 months, one scenario: 9 header values and 2 × 13 state values (securities, debt),
        // then one twin value.
        const without = await runOneScenario({ equity: 1000, budget: 100, ltv: 0.5 });
        expect(without.size).toBe(9 + 2 * 13);
        const withTwin = await runOneScenario({ equity: 1000, budget: 100, ltv: 0.5, withDcaTwin: 1 });
        expect(withTwin.size).toBe(9 + 2 * 13 + 1);
    });

    it('runs the DCA twin as plain DCA on the same market path, whatever the leverage', async () => {
        // Flat market: the twin starts at the 1,000 deposit and adds 100 a month: 2,200 after 12.
        const flat = await runOneScenario({ equity: 1000, budget: 100, ltv: 0.5, withDcaTwin: 1 });
        expect(flat.dcaTwin).toBeCloseTo(2200, 6);

        // The market halves every month. The 50% strategy's first margin call sells it down to
        // S = 250, D = 150 (net 100), while the twin, with no debt, is never sold:
        // T(n) = 0.5 × T(n − 1) + 100 from 1,000: 600, 400, 300, 250, 225, 212.5, 206.25,
        // 203.125, 201.5625, 200.78125, 200.390625, 200.1953125.
        const crash = await runOneScenario({
            equity: 1000,
            budget: 100,
            ltv: 0.5,
            growth: 12 * Math.log(0.5),
            withDcaTwin: 1
        });
        expect(crash.securities[1]).toBeCloseTo(250, 6);
        expect(crash.debt[1]).toBeCloseTo(150, 6);
        expect(crash.dcaTwin).toBeCloseTo(200.1953125, 6);
    });

    it('makes the twin equal the strategy at 0%, to the last bit', async () => {
        // 1% a month growth: both apply the same factor, then the same deposit, in the same order.
        const { securities, debt, dcaTwin } = await runOneScenario({
            equity: 1000,
            budget: 100,
            ltv: 0,
            growth: 12 * Math.log(1.01),
            withDcaTwin: 1
        });
        expect(debt[12]).toBe(0);
        expect(securities[12] - debt[12]).toBe(dcaTwin);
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

    it('deposits each month\'s own amount, in the account and in the DCA twin', async () => {
        // A flat market at 0%: 1,000, then + 100, + 200, + 300. Month 0's 999 is never deposited:
        // the equity is the first deposit.
        const { securities, dcaTwin } = await runOneScenario({
            equity: 1000,
            months: 3,
            budget: (month) => [999, 100, 200, 300][month],
            ltv: 0,
            withDcaTwin: 1
        });
        expect(securities).toEqual([1000, 1100, 1300, 1600]);
        expect(dcaTwin).toBe(1600);
    });

    it.each([-1, 2])('refuses provider %i, just outside the two that exist', async (providerId) => {
        expect(() => runOneScenario({ equity: 1000, budget: 100, ltv: 0, providerId })).toThrow('Invalid simulation provider ID');
    });
});

describe('market paths', { timeout: TIMEOUT_MS }, () => {
    const UNLEVERAGED = { equity: 1000, budget: 0, ltv: 0, scenarios: 10000 };

    it('draws GBM months with the model\'s mean and spread', async () => {
        // Growth 10%, volatility 20%: a month's log factor is normal with mean
        // (0.10 − 0.20² / 2) / 12 = 0.08 / 12 and standard deviation 0.20 / √12.
        // 10,000 runs of 12 months are n = 120,000 independent draws. The standard errors are
        // sd / √n = 0.000167 for the mean and sd / √(2n) = 0.000118 for the standard deviation.
        // 4 of the first is 0.00067, below the 0.00167 a missing −σ²/2 would shift the mean by.
        const { runs } = runScenarios(await instantiateSim(), { ...UNLEVERAGED, growth: 0.10, volatility: 0.20 });
        const logFactors = monthlyFactors(runs).map(Math.log);
        const n = 120000;
        expect(logFactors).toHaveLength(n);

        const expectedSd = 0.20 / Math.sqrt(12);
        const sampleMean = mean(logFactors);
        const sampleSd = Math.sqrt(mean(logFactors.map((value) => (value - sampleMean) ** 2)));
        expect(Math.abs(sampleMean - 0.08 / 12)).toBeLessThan(4 * expectedSd / Math.sqrt(n));
        expect(Math.abs(sampleSd - expectedSd)).toBeLessThan(4 * expectedSd / Math.sqrt(2 * n));
    });

    it('draws a jump in 1 month of 96, each a uniform 15% to 30% drop', async () => {
        // No growth and no volatility: a month without a jump has a factor of exactly 1.
        // The share of months with a jump is p = 1/96, standard error √(p(1 − p) / n).
        // A jump's factor is uniform on [0.70, 0.85]: mean 0.775, standard deviation 0.15 / √12.
        const { runs } = runScenarios(await instantiateSim(), { ...UNLEVERAGED, providerId: GBM_WITH_MERTON_JUMPS });
        const factors = monthlyFactors(runs);
        const n = 120000;
        expect(factors).toHaveLength(n);

        const jumps = factors.filter((factor) => factor !== 1);
        const p = 1 / 96;
        expect(Math.abs(jumps.length / n - p)).toBeLessThan(4 * Math.sqrt(p * (1 - p) / n));
        // 1e-12: S(t) / S(t − 1) is the factor up to rounding.
        expect(Math.min(...jumps)).toBeGreaterThan(0.70 - 1e-12);
        expect(Math.max(...jumps)).toBeLessThan(0.85 + 1e-12);
        expect(Math.abs(mean(jumps) - 0.775)).toBeLessThan(4 * (0.15 / Math.sqrt(12)) / Math.sqrt(jumps.length));
    });

    it('runs every level on plain DCA\'s own market paths', async () => {
        // One seed, two instances, as two workers of a run: the account at 40% borrows, is
        // margin-called and skips buys, and none of it may change what the market draws. So run
        // by run, its DCA twin ends where the 0% level, plain DCA itself, ends: to the last bit,
        // since both apply the same factors and deposits in the same order.
        const inputs = {
            equity: 10000,
            months: 120,
            budget: 500,
            annualRate: 0.12,
            volatility: 0.30,
            scenarios: 100,
            providerId: GBM_WITH_MERTON_JUMPS
        };
        const plainDca = runScenarios(await instantiateSim(), { ...inputs, ltv: 0 }).runs;
        const leveraged = runScenarios(await instantiateSim(), { ...inputs, ltv: 0.4, withDcaTwin: 1 }).runs;

        const finals = plainDca.map(({ securities }) => securities.at(-1));
        expect(leveraged.map(({ dcaTwin }) => dcaTwin)).toEqual(finals);
        // The check means something: the runs are different markets, and some account was sold
        // down to the 60% margin-call LTV.
        expect(new Set(finals).size).toBe(100);
        const marginCalled = leveraged.some(({ securities, debt }) => debt.some((value, month) => Math.abs(value / securities[month] - 0.6) < 1e-9));
        expect(marginCalled).toBe(true);
    });
});
