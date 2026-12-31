/**
 * The histogram, outcomes, medians, survival, monthly averages and differences stats.wasm returns
 * (assembly/stats.ts, docs/DataFlow.md "stats.wasm"), run through the committed build/stats.wasm
 * on hand-made batches. Most cases have no month after month 0 and no inflation, so each run's
 * final real wealth is its final net worth and every share below is worked out by hand.
 *
 * Ten markets, deposits 100, four bins, the lowest 80% retained. Level 0 is plain DCA:
 *
 *   plain DCA  40  60  80  100  110  120  150  200  400  900
 *   leveraged  -5  50  130  90  110  260  140  200  500  2000
 *
 * Plain DCA's range is 40 to 200 (its 8th lowest), so a bin is 160 / 4 = 40 wide, with an edge at
 * the deposits, 100. Bins hold their upper edge, not their lower one. The lowest run of either
 * level is -5; the highest retained one is 260, the leveraged level's 8th lowest
 * (-5, 50, 90, 110, 130, 140, 200, 260, 500, 2000). So the bins are:
 *
 *   bin        0          1         2          3           4           5           6
 *          (-20, 20]  (20, 60]  (60, 100]  (100, 140]  (140, 180]  (180, 220]  (220, 260]
 *
 *   plain DCA: 40, 60 in bin 1; 80, 100 in 2 (100 is Ruin: equality isn't survival);
 *     110, 120 in 3; 150 in 4; 200 in 5; 400 and 900 in none.
 *   leveraged, against plain DCA in the same market:
 *     -5 💀 bin 0; 50 Ruin 1; 130 > 80 Profit 3; 90 Ruin 2; 110 = 110 Sucker 3 (equal isn't
 *     above); 260 > 120 Profit 6; 140 < 150 Sucker 3; 200 = 200 Sucker 5; 500 > 400 and
 *     2000 > 900 Profit, in none.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PLAIN_DCA = [40, 60, 80, 100, 110, 120, 150, 200, 400, 900];
const LEVERAGED = [-5, 50, 130, 90, 110, 260, 140, 200, 500, 2000];
const OUTCOMES = ['ruin', 'sucker', 'profit', 'skull'];

let stats = null;

// An AssemblyScript error calls abort with a pointer to its message: UTF-16, its length in bytes
// just before it.
beforeAll(async () => {
    let memory = null;
    const abort = (message) => {
        const byteLength = new Uint32Array(memory.buffer, message - 4, 1)[0];
        throw new Error(String.fromCharCode(...new Uint16Array(memory.buffer, message, byteLength / 2)));
    };
    const { instance } = await WebAssembly.instantiate(fs.readFileSync(path.join(ROOT, 'build/stats.wasm')), {
        env: { abort, seed: () => 0.5 }
    });
    stats = instance.exports;
    memory = stats.memory;
});

// levels: each level's final nominal net worth per market. totals(level, month) gives the
// [securities, debt] each market holds that month, in nominal dollars. The markets are handed over
// `batchSize` at a time.
function runStats({
    levels, totals = () => [0, 0], months = 0, inflation = 0, totalRealDeposits = 100,
    retainedPercentile = 80, histogramBins = 4, maxHistogramBins = 1000, batchSize = levels[0].length
}) {
    const { memory } = stats;
    const markets = levels[0].length;
    new Float64Array(memory.buffer, stats.getInputPtr(), 10).set([
        markets, levels.length, months, totalRealDeposits, inflation,
        retainedPercentile, 50, histogramBins, maxHistogramBins, batchSize
    ]);
    stats.prepareStats();
    for (let first = 0; first < markets; first += batchSize) {
        const count = Math.min(batchSize, markets - first);
        const batch = [];
        for (let market = first; market < first + count; market++) batch.push(...levels.map((level) => level[market]));
        levels.forEach((_, level) => {
            for (let month = 0; month <= months; month++) batch.push(...totals(level, month).map((value) => value * count));
        });
        new Float64Array(memory.buffer, stats.getBatchPtr(), batch.length).set(batch);
        stats.addBatch(count);
    }

    const size = stats.runStats();
    const output = Array.from(new Float64Array(memory.buffer, stats.getOutputPtr(), size));
    let position = 0;
    const read = () => output[position++];
    const readArray = (length) => {
        position += length;
        return output.slice(position - length, position);
    };
    const numBins = read();
    const result = { numBins, binStart: read(), binWidth: read(), viewEnd: read(), tallestShare: read(), dca: readArray(numBins) };
    result.levels = levels.map(() => {
        const level = { survivalRate: read(), median: read(), counts: {}, shares: {} };
        OUTCOMES.forEach((name) => { level.counts[name] = read(); });
        OUTCOMES.forEach((name) => { level.shares[name] = readArray(numBins); });
        level.securities = readArray(months + 1);
        level.debt = readArray(months + 1);
        level.differences = { mean: read(), outcomeMeans: {}, shares: {} };
        OUTCOMES.forEach((name) => { level.differences.outcomeMeans[name] = read(); });
        Object.assign(level.differences, {
            numBins: read(), binStart: read(), binWidth: read(), viewStart: read(), viewEnd: read()
        });
        OUTCOMES.forEach((name) => { level.differences.shares[name] = readArray(level.differences.numBins); });
        return level;
    });
    // The whole output is read: no value without a name.
    expect(position).toBe(size);
    return result;
}

const sum = (values) => values.reduce((total, value) => total + value, 0);

describe('stats.wasm histogram', () => {
    it('cuts plain DCA\'s range into the bins every level is counted in, with an edge at the deposits', () => {
        const result = runStats({ levels: [PLAIN_DCA, LEVERAGED] });
        expect(result).toMatchObject({ numBins: 7, binStart: -20, binWidth: 40 });
        // The chart opens up to the end of the bin of plain DCA's retained percentile, 200.
        expect(result.viewEnd).toBe(220);
        // The leveraged level's bin 3 holds 130, 110 and 140: 3 of 10, more than any other bin.
        expect(result.tallestShare).toBe(0.3);
    });

    it('gives each outcome\'s share of all runs per bin', () => {
        const { levels: [plainDca, leveraged] } = runStats({ levels: [PLAIN_DCA, LEVERAGED] });
        const none = [0, 0, 0, 0, 0, 0, 0];
        // Plain DCA can't beat itself: its survivors are Sucker.
        expect(plainDca.counts).toEqual({ ruin: 4, sucker: 6, profit: 0, skull: 0 });
        expect(plainDca.shares).toEqual({
            ruin: [0, 0.2, 0.2, 0, 0, 0, 0],
            sucker: [0, 0, 0, 0.2, 0.1, 0.1, 0],
            profit: none,
            skull: none
        });
        expect(leveraged.counts).toEqual({ ruin: 2, sucker: 3, profit: 4, skull: 1 });
        expect(leveraged.shares).toEqual({
            ruin: [0, 0.1, 0.1, 0, 0, 0, 0],
            sucker: [0, 0, 0, 0.2, 0, 0.1, 0],
            profit: [0, 0, 0, 0.1, 0, 0, 0.1],
            skull: [0.1, 0, 0, 0, 0, 0, 0]
        });
        // All its Ruin runs are in the bins; of all its runs, 500 and 2000 are above them.
        expect(sum(leveraged.shares.ruin)).toBeCloseTo(0.2, 12);
        expect(sum(OUTCOMES.flatMap((name) => leveraged.shares[name]))).toBeCloseTo(0.8, 12);
    });

    it('draws plain DCA\'s outline the same whatever the other levels are', () => {
        const alone = runStats({ levels: [PLAIN_DCA] });
        // Alone, the bins start at plain DCA's lowest run, 40, in (20, 60], and end at 200's.
        expect(alone).toMatchObject({ numBins: 5, binStart: 20, binWidth: 40, viewEnd: 220 });
        expect(alone.dca).toEqual([0.2, 0.2, 0.2, 0.1, 0.1]);
        // Beside the leveraged level: the same shares in the same bins, one bin more on each side.
        expect(runStats({ levels: [PLAIN_DCA, LEVERAGED] }).dca).toEqual([0, 0.2, 0.2, 0.2, 0.1, 0.1, 0]);
    });

    it('takes the width from the deposits when plain DCA\'s runs have no spread', () => {
        // Deposits of 100 over 4 bins: 25 wide. 120 is in (100, 125], 160 in (150, 175].
        const result = runStats({ levels: [[120, 120], [160, 160]] });
        expect(result).toMatchObject({ numBins: 3, binStart: 100, binWidth: 25, viewEnd: 125, tallestShare: 1 });
        expect(result.dca).toEqual([1, 0, 0]);
        expect(result.levels[1].shares.profit).toEqual([0, 0, 1]);
    });

    it('widens every bin when a level reaches too far to draw', () => {
        // Plain DCA's bins would be 25 wide; from 120 to 2,120 that is 81 of them. With 10 at
        // most, the width is 2,000 / 10 = 200: 120 is in (100, 300], 2,120 in (2,100, 2,300].
        const result = runStats({ levels: [[120, 120], [2120, 2120]], maxHistogramBins: 10 });
        expect(result).toMatchObject({ numBins: 11, binStart: 100, binWidth: 200, viewEnd: 300 });
        expect(result.levels[1].shares.profit).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
    });
});

/*
 * Leveraged minus plain DCA, market by market, on the ten markets above:
 *
 *   -45 💀   -10 Ruin   50 Profit   -10 Ruin   0 Sucker   140 Profit   -10 Sucker   0 Sucker
 *   100 Profit   1100 Profit
 *
 * Sorted: -45 -10 -10 -10 0 0 50 100 140 1100. The retained 80% end at the 8th, 100; the mirror is
 * the 3rd, -10. That range, 110, over four bins is 27.5 a bin, with an edge at 0. The lowest run,
 * -45, is in (-55, -27.5], so the bins are:
 *
 *   bin          0              1          2           3           4            5
 *         (-55, -27.5]    (-27.5, 0]   (0, 27.5]  (27.5, 55]  (55, 82.5]  (82.5, 110]
 *
 *   -45 in bin 0; the three -10 and the two 0 in 1; 50 in 3; 100 in 5; 140 and 1100 in none.
 */
describe('stats.wasm differences from plain DCA', () => {
    it('averages the differences over every run and over each outcome\'s, those above the bins included', () => {
        const { levels: [, { counts, differences: { mean, outcomeMeans } }] } = runStats({ levels: [PLAIN_DCA, LEVERAGED] });
        // 💀: -45. Ruin: (-10 - 10) / 2. Sucker: (0 - 10 + 0) / 3. Profit: (50 + 140 + 100 + 1100) / 4.
        expect(outcomeMeans.skull).toBe(-45);
        expect(outcomeMeans.ruin).toBe(-10);
        expect(outcomeMeans.sucker).toBeCloseTo(-10 / 3, 12);
        expect(outcomeMeans.profit).toBe(347.5);
        // (-45 - 20 - 10 + 1390) / 10, which is each outcome's share times its average, added up.
        expect(mean).toBe(131.5);
        expect(sum(OUTCOMES.map((name) => counts[name] / 10 * outcomeMeans[name]))).toBeCloseTo(131.5, 9);
    });

    it('bins each outcome\'s share of all runs with an edge at $0: no Profit at or below it, no Sucker above it', () => {
        const { levels: [, { differences }] } = runStats({ levels: [PLAIN_DCA, LEVERAGED] });
        // The chart opens from the bin holding -10 to the one holding 100.
        expect(differences).toMatchObject({ numBins: 6, binStart: -55, binWidth: 27.5, viewStart: -27.5, viewEnd: 110 });
        expect(differences.shares).toEqual({
            ruin: [0, 0.2, 0, 0, 0, 0],
            sucker: [0, 0.3, 0, 0, 0, 0],
            profit: [0, 0, 0, 0.1, 0, 0.1],
            skull: [0.1, 0, 0, 0, 0, 0]
        });
    });

    it('finds no difference between plain DCA and itself', () => {
        const { levels: [{ differences }] } = runStats({ levels: [PLAIN_DCA, LEVERAGED] });
        // All ten are 0, in the one bin (-1, 0]: 4 Ruin and 6 Sucker. Profit and 💀, with no run to
        // average, are 0 too.
        expect(differences).toEqual({
            mean: 0, outcomeMeans: { ruin: 0, sucker: 0, profit: 0, skull: 0 },
            numBins: 1, binStart: -1, binWidth: 1, viewStart: -1, viewEnd: 1,
            shares: { ruin: [0.4], sucker: [0.6], profit: [0], skull: [0] }
        });
    });

    it('keeps $0 in view when every run is on one side of it', () => {
        // Both runs end 40 above plain DCA's, and below the deposits of 100: Ruin above $0. From 0
        // to 40 over four bins is 10 a bin; 40 is in (30, 40]. The view has one bin below $0.
        const above = runStats({ levels: [[50, 50], [90, 90]] }).levels[1].differences;
        expect(above).toMatchObject({ mean: 40, numBins: 1, binStart: 30, binWidth: 10, viewStart: -10, viewEnd: 40 });
        expect(above.shares.ruin).toEqual([1]);
        // 40 below: in (-50, -40], and one bin above $0.
        const below = runStats({ levels: [[90, 90], [50, 50]] }).levels[1].differences;
        expect(below).toMatchObject({ mean: -40, numBins: 1, binStart: -50, binWidth: 10, viewStart: -50, viewEnd: 10 });
        expect(below.shares.ruin).toEqual([1]);
    });

    it('widens the bins when the lowest run is too far to draw', () => {
        // Four of five runs equal plain DCA's; the fifth ends 2,000 below it. The retained range is
        // 0 to 0, so the width is 2,000 over the 10 bins allowed: 200. -2,000 is in (-2,200, -2,000].
        const { differences } = runStats({
            levels: [[2100, 120, 120, 120, 120], [100, 120, 120, 120, 120]],
            maxHistogramBins: 10
        }).levels[1];
        // The mean is -2,000 / 5.
        expect(differences).toMatchObject({ mean: -400, numBins: 11, binStart: -2200, binWidth: 200, viewStart: -200, viewEnd: 200 });
        expect(differences.shares.ruin).toEqual([0.2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
        expect(differences.shares.sucker).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8]);
    });
});

describe('stats.wasm outcomes and summary', () => {
    it('calls net worth at or below zero 💀, and just above it Ruin', () => {
        const { levels: [, leveraged] } = runStats({ levels: [[90, 90, 90, 120, 150], [0, -10, 1, 110, 200]] });
        // 110 < 120 is Sucker; 200 > 150 is Profit. Survival is neither 💀 nor Ruin: 2 of 5.
        expect(leveraged.counts).toEqual({ ruin: 1, sucker: 1, profit: 1, skull: 2 });
        expect(leveraged.survivalRate).toBe(40);
    });

    it('deflates final wealth by inflation before judging it', () => {
        // Prices double over 12 months (100% inflation, so every division by 2 is exact), against
        // real deposits of 100:
        //   nominal  plain DCA   real  real plain DCA  outcome
        //       200        100    100              50  Ruin (equal to the deposits: not survival)
        //       202        200    101             100  Profit
        //       204        206    102             103  Sucker
        // Judged in nominal dollars, all three would survive.
        const { levels: [, leveraged] } = runStats({
            levels: [[100, 200, 206], [200, 202, 204]],
            months: 12,
            inflation: 1,
            retainedPercentile: 100
        });
        expect(leveraged.counts).toEqual({ ruin: 1, sucker: 1, profit: 1, skull: 0 });
        expect(leveraged.survivalRate).toBeCloseTo(200 / 3, 9);
        expect(leveraged.median).toBe(101);
        // The differences are 50, 1 and -1 in real dollars, twice that in nominal ones. A Ruin run
        // can beat plain DCA in its market: its average is above $0.
        expect(leveraged.differences.outcomeMeans).toEqual({ ruin: 50, sucker: -1, profit: 1, skull: 0 });
        expect(leveraged.differences.mean).toBeCloseTo(50 / 3, 9);
    });

    it('takes each level\'s median and survival over every run, whatever their order', () => {
        // Index i32(10 × 50 / 100) = 5 of the sorted runs is the sixth: 120 and 140.
        const inOrder = runStats({ levels: [PLAIN_DCA, LEVERAGED] }).levels;
        const reversed = runStats({ levels: [[...PLAIN_DCA].reverse(), [...LEVERAGED].reverse()] }).levels;
        [inOrder, reversed].forEach((levels) => {
            expect(levels.map(({ median }) => median)).toEqual([120, 140]);
            // Plain DCA: 4 Ruin of 10. Leveraged: 2 Ruin and 1 💀.
            expect(levels[0].survivalRate).toBeCloseTo(60, 9);
            expect(levels[1].survivalRate).toBeCloseTo(70, 9);
        });
    });

    it('averages each level\'s securities and debt over every market, in real dollars', () => {
        // Prices double in 12 months. Level 1 holds 300 and owes 60 in month 0, 400 and 100 in
        // month 12: 200 and 50 in real dollars. Level 0 holds 100, then 220: 110.
        const held = { 0: { 0: [100, 0], 12: [220, 0] }, 1: { 0: [300, 60], 12: [400, 100] } };
        const { levels } = runStats({
            levels: [[220, 220, 220], [300, 300, 300]],
            totals: (level, month) => held[level][month] ?? [0, 0],
            months: 12,
            inflation: 1,
            batchSize: 2
        });
        expect(levels[0].securities[0]).toBeCloseTo(100, 9);
        expect(levels[0].securities[12]).toBeCloseTo(110, 9);
        expect(levels[1].securities[0]).toBeCloseTo(300, 9);
        expect(levels[1].debt[0]).toBeCloseTo(60, 9);
        expect(levels[1].securities[12]).toBeCloseTo(200, 9);
        expect(levels[1].debt[12]).toBeCloseTo(50, 9);
    });

    it('gives the same results in one batch or in several, the last one smaller', () => {
        const levels = [PLAIN_DCA, LEVERAGED];
        expect(runStats({ levels, batchSize: 4 })).toEqual(runStats({ levels }));
    });

    it('refuses to summarise before every batch is in', () => {
        new Float64Array(stats.memory.buffer, stats.getInputPtr(), 10).set([2, 1, 0, 100, 0, 80, 50, 4, 1000, 1]);
        stats.prepareStats();
        stats.addBatch(1);
        expect(() => stats.runStats()).toThrow('The statistics are missing batches');
    });
});
