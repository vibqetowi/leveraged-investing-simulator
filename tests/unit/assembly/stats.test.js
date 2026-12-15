/**
 * The histogram, outcomes, median and survival stats.wasm returns (assembly/stats.ts,
 * docs/DataFlow.md "stats.wasm"), run through the committed build/stats.wasm on hand-made
 * tensors. All but the inflation test hold one month (month 0, no inflation), so each run's
 * final real wealth is its securities and every share below is worked out by hand.
 *
 * Ten runs, deposits 100, four bins, the lowest 80% retained: runs 1 to 8, so the bins span
 * 50 to 210, 40 wide: [50, 90), [90, 130), [130, 170), [170, 210].
 *
 *   wealth  twin   outcome  bin  twin's bin
 *       50    40   Ruin       0  none (below 50)
 *       60    90   Ruin       0  1 (90 is the second bin's lower edge)
 *      100   210   Ruin       1  3 (210, the top edge, is in the last bin)
 *      120   110   Profit     1  1
 *      130   140   Sucker     2  2 (130 is the third bin's lower edge)
 *      150   150   Sucker     2  2 (equal to its twin: not above it)
 *      170   100   Profit     3  1
 *      210   300   Sucker     3  none (above 210)
 *      500   400   Profit     -  none
 *      900  1000   Sucker     -  none
 *
 * 100 is Ruin: survival is above deposits, and equality is not survival.
 *
 * The 💀 test gives five runs a debt, deposits 100, four bins, the lowest 80% retained:
 * runs 1 to 4 of the sorted net worths, so the bins span −10 to 120, 32.5 wide.
 *
 *   securities  debt  net worth  twin  outcome  bin  twin's bin
 *          100   100          0   100  💀         0  3 (i32(110 / 32.5) = 3)
 *           50    60        −10    50  💀         0  1 (i32(60 / 32.5) = 1)
 *            1     0          1    30  Ruin       0  1 (i32(40 / 32.5) = 1)
 *          120     0        120   130  Sucker     3  none (above 120)
 *          200     0        200   150  Profit     -  none
 *
 * 0 is 💀 (at or below zero); 1, just above it, is Ruin. Survival: 2 of 5, 40%.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const STATS_INPUT_HEADER_SIZE = 10;
const OUTPUT_SURVIVAL_RATE = 3;
const OUTPUT_MEDIAN = 4;
const OUTPUT_RUIN_COUNT = 8; // then suckerCount, profitCount, skullCount (OUTCOME_* order)
const OUTPUT_HISTOGRAM_START = 13; // numBins, binMin, binMax, then the shares
const TIMEOUT_MS = 60000;

const WEALTH = [50, 60, 100, 120, 130, 150, 170, 210, 500, 900];
const TWINS = [40, 90, 210, 110, 140, 150, 100, 300, 400, 1000];

let stats = null;

beforeAll(async () => {
    const { instance } = await WebAssembly.instantiate(fs.readFileSync(path.join(ROOT, 'build/stats.wasm')), {
        env: { abort: () => {}, seed: () => 0.5 }
    });
    stats = instance.exports;
}, TIMEOUT_MS);

// The tensor holds every run of `wealth`, its final nominal securities (with a final `debt` or
// none), and stats summarises them all. Months before the last hold securities of 1,000, which
// no outcome may read.
function runStats({ wealth, debt, twins, months = 0, inflation = 0, totalRealDeposits = 100, retainedPercentile = 80, numBins = 4 }) {
    const { memory, getInputPtr, getOutputPtr } = stats;
    const scenarios = wealth.length;
    const points = months + 1;
    const input = new Float64Array(memory.buffer, getInputPtr(), STATS_INPUT_HEADER_SIZE + 2 * scenarios * points + scenarios);
    input.fill(0);
    input[0] = months;
    input[1] = scenarios;
    input[3] = totalRealDeposits;
    input[4] = inflation;
    input[5] = twins ? 1 : 0;
    input[6] = retainedPercentile;
    input[7] = 50;
    input[8] = 90;
    input[9] = numBins;
    // Securities, then debt (0 unless given), then the twins.
    const path = (final, before) => [...new Array(months).fill(before), final];
    input.set(wealth.flatMap((value) => path(value, 1000)), STATS_INPUT_HEADER_SIZE);
    if (debt) input.set(debt.flatMap((value) => path(value, 0)), STATS_INPUT_HEADER_SIZE + scenarios * points);
    if (twins) input.set(twins, STATS_INPUT_HEADER_SIZE + 2 * scenarios * points);

    const size = stats.runStats();
    const output = Array.from(new Float64Array(memory.buffer, getOutputPtr(), size));
    const series = (index) => output.slice(
        OUTPUT_HISTOGRAM_START + 3 + index * numBins,
        OUTPUT_HISTOGRAM_START + 3 + (index + 1) * numBins
    );
    return {
        survivalRate: output[OUTPUT_SURVIVAL_RATE],
        median: output[OUTPUT_MEDIAN],
        counts: {
            ruin: output[OUTPUT_RUIN_COUNT],
            sucker: output[OUTPUT_RUIN_COUNT + 1],
            profit: output[OUTPUT_RUIN_COUNT + 2],
            skull: output[OUTPUT_RUIN_COUNT + 3]
        },
        numBins: output[OUTPUT_HISTOGRAM_START],
        binMin: output[OUTPUT_HISTOGRAM_START + 1],
        binMax: output[OUTPUT_HISTOGRAM_START + 2],
        ruin: series(0),
        sucker: series(1),
        profit: series(2),
        skull: series(3),
        dca: series(4)
    };
}

const sum = (values) => values.reduce((total, value) => total + value, 0);

describe('stats.wasm histogram', { timeout: TIMEOUT_MS }, () => {
    it('gives each outcome\'s share of all runs per bin, on the retained runs\' edges', () => {
        const result = runStats({ wealth: WEALTH, twins: TWINS });
        expect(result.counts).toEqual({ ruin: 3, sucker: 4, profit: 3, skull: 0 });
        expect(result.numBins).toBe(4);
        expect(result.binMin).toBe(50);
        expect(result.binMax).toBe(210);
        expect(result.ruin).toEqual([0.2, 0.1, 0, 0]);
        expect(result.sucker).toEqual([0, 0, 0.2, 0.1]);
        expect(result.profit).toEqual([0, 0.1, 0, 0.1]);
        expect(result.skull).toEqual([0, 0, 0, 0]);
    });

    it('sums an outcome\'s shares to its share of all runs when all its runs are retained', () => {
        // Every Ruin run (50, 60, 100) is retained: 3 of 10. Profit's 500 and Sucker's 900 aren't.
        const result = runStats({ wealth: WEALTH, twins: TWINS });
        expect(sum(result.ruin)).toBeCloseTo(0.3, 12);
        // All bars together: the 8 retained runs of 10.
        expect(sum([...result.ruin, ...result.sucker, ...result.profit, ...result.skull])).toBeCloseTo(0.8, 12);
    });

    it('bins plain DCA\'s twins on the same edges, leaving out those outside them', () => {
        // 90, 110 and 100 in the second bin; 140 and 150 in the third; 210 in the last.
        // 40 is below the edges and 300, 400 and 1000 above: they count nowhere.
        const result = runStats({ wealth: WEALTH, twins: TWINS });
        expect(result.dca).toEqual([0, 0.3, 0.2, 0.1]);
    });

    it('calls every survivor Sucker and gives no DCA shares without a twin', () => {
        // The benchmark: 120 and 170 are Sucker now.
        const result = runStats({ wealth: WEALTH });
        expect(result.counts).toEqual({ ruin: 3, sucker: 7, profit: 0, skull: 0 });
        expect(result.ruin).toEqual([0.2, 0.1, 0, 0]);
        expect(result.sucker).toEqual([0, 0.1, 0.2, 0.2]);
        expect(result.profit).toEqual([0, 0, 0, 0]);
        expect(result.dca).toEqual([0, 0, 0, 0]);
    });

    it('calls net worth at or below zero 💀, out of Ruin, and bins its shares after Profit\'s', () => {
        const result = runStats({
            wealth: [100, 50, 1, 120, 200],
            debt: [100, 60, 0, 0, 0],
            twins: [100, 50, 30, 130, 150]
        });
        expect(result.counts).toEqual({ ruin: 1, sucker: 1, profit: 1, skull: 2 });
        // Survival is neither 💀 nor Ruin: 2 of 5.
        expect(result.survivalRate).toBe(40);
        expect(result.binMin).toBe(-10);
        expect(result.binMax).toBe(120);
        expect(result.skull).toEqual([0.4, 0, 0, 0]);
        expect(result.ruin).toEqual([0.2, 0, 0, 0]);
        expect(result.sucker).toEqual([0, 0, 0, 0.2]);
        expect(result.profit).toEqual([0, 0, 0, 0]);
        expect(result.dca).toEqual([0, 0.4, 0, 0.2]);
    });

    it('puts every run in the first bin when the retained runs have no spread', () => {
        // One run, 120 against deposits of 100, equal to its twin: Sucker, and the twin
        // equals the only edge, so it counts too.
        const result = runStats({ wealth: [120], twins: [120], retainedPercentile: 95 });
        expect(result.binMin).toBe(120);
        expect(result.binMax).toBe(120);
        expect(result.sucker).toEqual([1, 0, 0, 0]);
        expect(result.ruin).toEqual([0, 0, 0, 0]);
        expect(result.dca).toEqual([1, 0, 0, 0]);
    });
});

describe('stats.wasm outcomes and summary', { timeout: TIMEOUT_MS }, () => {
    it('deflates final wealth and the twins by inflation before judging them', () => {
        // Prices double over 12 months (100% inflation, so every division by 2 is exact), against
        // real deposits of 100:
        //   nominal  twin   real  real twin  outcome
        //       200   100    100         50  Ruin (equal to the deposits: not survival)
        //       202   200    101        100  Profit (a twin left nominal, 200, would make it Sucker)
        //       204   206    102        103  Sucker
        // Judged in nominal dollars, all three would survive.
        const result = runStats({
            wealth: [200, 202, 204],
            twins: [100, 200, 206],
            months: 12,
            inflation: 1,
            retainedPercentile: 100
        });
        expect(result.counts).toEqual({ ruin: 1, sucker: 1, profit: 1, skull: 0 });
        expect(result.survivalRate).toBeCloseTo(200 / 3, 9);
        // The median of three, and the histogram's edges, in real dollars.
        expect(result.median).toBe(101);
        expect(result.binMin).toBe(100);
        expect(result.binMax).toBe(102);
    });

    it('takes the median and the survival rate over every run, whatever their order', () => {
        // The ten runs, highest first. Sorted, index i32(10 × 50 / 100) = 5 is the sixth, 150.
        // 3 are Ruin: 7 of 10 survive. Over the retained 8 alone, the median would be 130
        // (index 4) and survival 5 of 8.
        const result = runStats({ wealth: [...WEALTH].reverse(), twins: [...TWINS].reverse() });
        expect(result.median).toBe(150);
        expect(result.survivalRate).toBeCloseTo(70, 9);
    });
});
