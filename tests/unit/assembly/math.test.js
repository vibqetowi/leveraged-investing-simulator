/**
 * The monthly step of leveraged DCA (assembly/math.ts, docs/DataFlow.md "Monthly Step Order"),
 * run through the committed build/sim.wasm on one scenario with zero volatility and no jumps,
 * so every month's market factor is exp(growth / 12) and every value below is worked out by hand.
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

// Each instance allocates sim.wasm's 24M-value output buffer (192 MB), so the file shares one:
// runSimulation resets the state at month 0, and runOneScenario writes every input it reads.
// The integration tests' timeout (TIMEOUT_MS): under the full suite their workers compete for the machine.
const TIMEOUT_MS = 60000;
let sim = null;

beforeAll(async () => {
    const { instance } = await WebAssembly.instantiate(fs.readFileSync(path.join(ROOT, 'build/sim.wasm')), {
        env: { abort: () => {}, seed: () => 0.5 }
    });
    sim = instance.exports;
}, TIMEOUT_MS);

function runOneScenario({ equity, months = 12, budget, ltv, marginCallLTV = 0.6, annualRate = 0, growth = 0, withDcaTwin = 0 }) {
    const { memory, getInputPtr, getDepositsPtr, getLtvSchedulePtr, getOutputPtr, runSimulation } = sim;

    const config = new Float64Array(memory.buffer, getInputPtr(), 20);
    config.fill(0);
    config[0] = equity;
    config[1] = 0; // spread
    config[2] = annualRate; // prime
    config[3] = 0; // volatility
    config[4] = growth;
    config[5] = marginCallLTV;
    config[6] = months / 12;
    config[7] = 0; // inflation
    config[8] = 1; // scenarios
    config[9] = 2; // states: securities, debt
    config[10] = withDcaTwin; // 1: the output ends with the scenario's final DCA twin value

    const ltvAt = typeof ltv === 'function' ? ltv : () => ltv;
    new Float64Array(memory.buffer, getDepositsPtr(), months + 1).fill(budget);
    new Float64Array(memory.buffer, getLtvSchedulePtr(), months + 1).set(
        Array.from({ length: months + 1 }, (_, month) => ltvAt(month))
    );

    const size = runSimulation(GBM_WITHOUT_JUMPS);
    const output = new Float64Array(memory.buffer, getOutputPtr(), size);
    // Copied out, so a later run on the shared instance can't change them.
    const state = (index) => Array.from(output.subarray(RAW_HEADER_SIZE + index * (months + 1), RAW_HEADER_SIZE + (index + 1) * (months + 1)));
    const tensorEnd = RAW_HEADER_SIZE + 2 * (months + 1);
    return {
        securities: state(0),
        debt: state(1),
        size,
        dcaTwin: size > tensorEnd ? output[tensorEnd] : undefined
    };
}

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

    it('caps the purchasing LTV at 99%', async () => {
        // 99.5% is clamped to 99%: 10 buys 1,000 with 990 borrowed.
        const { securities, debt } = await runOneScenario({ equity: 10, budget: 0, ltv: 0.995, marginCallLTV: 0 });
        expect(securities[0]).toBeCloseTo(1000, 6);
        expect(debt[0]).toBeCloseTo(990, 6);
    });
});
