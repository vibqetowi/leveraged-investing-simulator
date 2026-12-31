// stats.wasm: every level's results, from every batch sim.wasm ran (docs/DataFlow.md, stats.wasm).
//
// A caller:
//   1. writes the header (getInputPtr, STATS_* in contracts.ts), then calls prepareStats(), which
//      sizes the buffers to it and forgets any earlier run;
//   2. for each batch, in batch order, writes its output at getBatchPtr and calls
//      addBatch(its market count);
//   3. calls runStats(), which returns how many values to read at getOutputPtr.
// prepareStats and runStats can grow the memory: make the views after them.
//
// Output: [numBins, binStart, binWidth, viewEnd, tallestShare,
//          dcaShares[numBins],
//          then for each level:
//            survivalRate (%), median,
//            ruinCount, suckerCount, profitCount, skullCount (OUTCOME_* order),
//            ruinShares[numBins], suckerShares[numBins], profitShares[numBins],
//            skullShares[numBins] (OUTCOME_* order),
//            meanSecurities[months + 1], meanDebt[months + 1],
//            the differences from plain DCA: mean, ruinMean, suckerMean, profitMean, skullMean
//            (OUTCOME_* order), bins, binStart, binWidth, viewStart, viewEnd (DIFFERENCE_* order),
//            then ruinShares[bins], suckerShares[bins], profitShares[bins], skullShares[bins]
//            (OUTCOME_* order)]
// Money is in real dollars; shares are of all the level's runs. A level's size depends on its own
// number of difference bins: read the output in order.
//
// Outcomes, mutually exclusive: 💀 at or below zero final net worth; Ruin above zero and at or
// below total real deposits; otherwise Profit when the run ends above plain DCA's (level 0's) in
// the same market, else Sucker. Level 0 can't beat itself: its survivors are Sucker. Survival is
// neither 💀 nor Ruin.
//
// Histogram: one set of bins for every level, so plain DCA's outline (dcaShares) is the same at
// each. Bin k holds (D + k·w, D + (k + 1)·w], D being total real deposits: a run equal to the
// deposits is Ruin, so no bin mixes Ruin with survivors. The width w is plain DCA's range, from
// its lowest run to its retained percentile, over the bin count asked for. The bins run from the
// lowest run of any level to the highest retained percentile of any level; a run above them is
// counted in none. The chart opens on binStart to viewEnd, the end of the bin holding plain DCA's
// retained percentile; tallestShare is the tallest bar, all outcomes stacked, of any level.
//
// Differences: a run's final wealth minus plain DCA's (level 0's) in the same market. Each level
// has its own bins, since they spread with leverage. Bin k holds (k·w, (k + 1)·w], so $0 is an
// edge, no bin mixes Sucker with Profit, and a run equal to plain DCA's is not above $0. The chart
// opens on the runs between the retained percentile and its mirror (95th and 5th), and always on a
// bin on each side of $0; w is that range, $0 included, over the bin count asked for. The bins go
// on down to the lowest run; a run above the retained percentile's bin is counted in none.
// The means are over every run, those above the bins included: the level's, and each outcome's over
// its own runs, 0 for an outcome with none. So each outcome's share times its mean adds up to the
// level's mean.
import {
    STATS_MARKET_COUNT,
    STATS_LEVEL_COUNT,
    STATS_MONTHS,
    STATS_TOTAL_REAL_DEPOSITS,
    STATS_INFLATION,
    STATS_RETAINED_PERCENTILE,
    STATS_MEDIAN_PERCENTILE,
    STATS_HISTOGRAM_BINS,
    STATS_MAX_HISTOGRAM_BINS,
    STATS_BATCH_SIZE,
    STATS_HEADER_SIZE,
    OUTCOME_RUIN,
    OUTCOME_SUCKER,
    OUTCOME_PROFIT,
    OUTCOME_SKULL,
    OUTCOME_COUNT,
    finalNetWorthIndex,
    monthlyTotalsIndex,
    batchOutputSize
} from './contracts';

const OUTPUT_HEADER_SIZE: i32 = 5;
const LEVEL_FIGURES: i32 = 2 + OUTCOME_COUNT; // survivalRate, median, the counts

const DIFFERENCE_MEANS: i32 = 1 + OUTCOME_COUNT; // the level's mean difference, each outcome's

// The figures between a level's mean differences and its difference shares, in the output's order.
const DIFFERENCE_BINS: i32 = 0;
const DIFFERENCE_BIN_START: i32 = 1;
const DIFFERENCE_BIN_WIDTH: i32 = 2;
const DIFFERENCE_VIEW_START: i32 = 3;
const DIFFERENCE_VIEW_END: i32 = 4;
const DIFFERENCE_FIGURES: i32 = 5;

const inputBuffer: StaticArray<f64> = new StaticArray<f64>(STATS_HEADER_SIZE);
let batchBuffer: StaticArray<f64> = new StaticArray<f64>(0);
let outputBuffer: StaticArray<f64> = new StaticArray<f64>(0);
// Each run's final real net worth, level by level: level * marketCount + market.
let realWealth: StaticArray<f64> = new StaticArray<f64>(0);
// Every batch's monthly totals added up, laid out as one batch's (monthlyTotalsIndex, 0 markets).
let monthlyTotals: StaticArray<f64> = new StaticArray<f64>(0);
let marketsAdded: i32 = 0;

export function getInputPtr(): usize { return changetype<usize>(inputBuffer); }
export function getBatchPtr(): usize { return changetype<usize>(batchBuffer); }
export function getOutputPtr(): usize { return changetype<usize>(outputBuffer); }

// What turns a nominal amount of a month into real dollars.
function deflator(month: i32): f64 {
    return 1.0 / Math.pow(1.0 + inputBuffer[STATS_INFLATION], f64(month) / 12.0);
}

export function prepareStats(): void {
    const marketCount = i32(inputBuffer[STATS_MARKET_COUNT]);
    const levelCount = i32(inputBuffer[STATS_LEVEL_COUNT]);
    const months = i32(inputBuffer[STATS_MONTHS]);
    const batchSize = i32(inputBuffer[STATS_BATCH_SIZE]);
    if (months < 0 || marketCount < 1 || levelCount < 1 || batchSize < 1) {
        throw new Error('The statistics need at least one market and one level, and no negative period');
    }
    if (inputBuffer[STATS_HISTOGRAM_BINS] < 1.0 || inputBuffer[STATS_MAX_HISTOGRAM_BINS] < 1.0) {
        throw new Error('The histogram needs at least one bin');
    }
    batchBuffer = new StaticArray<f64>(batchOutputSize(batchSize, levelCount, months));
    realWealth = new StaticArray<f64>(levelCount * marketCount);
    monthlyTotals = new StaticArray<f64>(batchOutputSize(0, levelCount, months));
    marketsAdded = 0;
}

export function addBatch(batchMarkets: i32): void {
    const marketCount = i32(inputBuffer[STATS_MARKET_COUNT]);
    const levelCount = i32(inputBuffer[STATS_LEVEL_COUNT]);
    const months = i32(inputBuffer[STATS_MONTHS]);
    if (marketsAdded + batchMarkets > marketCount) throw new Error('The batches hold more markets than the run');

    const finalDeflator = deflator(months);
    for (let market = 0; market < batchMarkets; market++) {
        for (let level = 0; level < levelCount; level++) {
            realWealth[level * marketCount + marketsAdded + market] =
                batchBuffer[finalNetWorthIndex(market, level, levelCount)] * finalDeflator;
        }
    }
    const totalsStart = monthlyTotalsIndex(0, 0, batchMarkets, levelCount, months);
    for (let i = 0; i < monthlyTotals.length; i++) monthlyTotals[i] += batchBuffer[totalsStart + i];
    marketsAdded += batchMarkets;
}

// The value that would be at `index` if `values` were sorted (quickselect). Reorders `values`.
function selectValue(values: StaticArray<f64>, index: i32): f64 {
    let left = 0;
    let right = values.length - 1;
    while (left < right) {
        const pivot = values[(left + right) / 2];
        let i = left;
        let j = right;
        while (i <= j) {
            while (values[i] < pivot) i++;
            while (values[j] > pivot) j--;
            if (i <= j) {
                const swapped = values[i];
                values[i] = values[j];
                values[j] = swapped;
                i++;
                j--;
            }
        }
        if (index <= j) right = j;
        else if (index >= i) left = i;
        else break;
    }
    return values[index];
}

function outcomeOf(wealth: f64, plainDcaWealth: f64, totalRealDeposits: f64): i32 {
    // Real net worth is at or below zero exactly when nominal net worth is.
    if (wealth <= 0.0) return OUTCOME_SKULL;
    if (wealth <= totalRealDeposits) return OUTCOME_RUIN;
    return wealth > plainDcaWealth ? OUTCOME_PROFIT : OUTCOME_SUCKER;
}

// The k of the bin (edge + k·w, edge + (k + 1)·w] that holds a value.
function binOf(value: f64, edge: f64, binWidth: f64): i64 {
    return i64(Math.ceil((value - edge) / binWidth)) - 1;
}

// A run's final real wealth minus plain DCA's in the same market.
function differenceOf(level: i32, market: i32, marketCount: i32): f64 {
    return realWealth[level * marketCount + market] - realWealth[market];
}

// Writes counts as shares of all the runs, from `position` on; returns the position after them.
function writeShares(counts: StaticArray<i32>, runs: f64, position: i32): i32 {
    for (let i = 0; i < counts.length; i++) outputBuffer[position + i] = f64(counts[i]) / runs;
    return position + counts.length;
}

export function runStats(): i32 {
    const marketCount = i32(inputBuffer[STATS_MARKET_COUNT]);
    const levelCount = i32(inputBuffer[STATS_LEVEL_COUNT]);
    const months = i32(inputBuffer[STATS_MONTHS]);
    const totalRealDeposits = inputBuffer[STATS_TOTAL_REAL_DEPOSITS];
    const histogramBins = inputBuffer[STATS_HISTOGRAM_BINS];
    if (marketsAdded != marketCount) throw new Error('The statistics are missing batches');

    const runs = f64(marketCount);
    const medianIndex = min(marketCount - 1, i32(runs * inputBuffer[STATS_MEDIAN_PERCENTILE] / 100.0));
    const retainedIndex = min(marketCount, max(1, i32(runs * inputBuffer[STATS_RETAINED_PERCENTILE] / 100.0))) - 1;

    // 1. Each level's median, and the range its histogram covers.
    const medians = new StaticArray<f64>(levelCount);
    const reordered = new StaticArray<f64>(marketCount);
    let lowest = Infinity;
    let highestRetained = -Infinity;
    let plainDcaLowest = 0.0;
    let plainDcaRetained = 0.0;
    for (let level = 0; level < levelCount; level++) {
        let levelLowest = Infinity;
        for (let market = 0; market < marketCount; market++) {
            const wealth = realWealth[level * marketCount + market];
            reordered[market] = wealth;
            if (wealth < levelLowest) levelLowest = wealth;
        }
        medians[level] = selectValue(reordered, medianIndex);
        const retained = selectValue(reordered, retainedIndex);
        if (level == 0) {
            plainDcaLowest = levelLowest;
            plainDcaRetained = retained;
        }
        lowest = Math.min(lowest, levelLowest);
        highestRetained = Math.max(highestRetained, retained);
    }

    // 2. The bins. With no spread in plain DCA's runs the width comes from the deposits, and with
    // no deposits either any width does. A level that reaches very far beyond plain DCA would need
    // too many bins to draw: the width then grows, for every level, to the most that can be drawn.
    let binWidth = (plainDcaRetained - plainDcaLowest) / histogramBins;
    if (binWidth <= 0.0) binWidth = totalRealDeposits / histogramBins;
    if (binWidth <= 0.0) binWidth = 1.0;
    binWidth = Math.max(binWidth, (highestRetained - lowest) / inputBuffer[STATS_MAX_HISTOGRAM_BINS]);
    const firstBin = binOf(lowest, totalRealDeposits, binWidth);
    const lastBin = binOf(highestRetained, totalRealDeposits, binWidth);
    const numBins = i32(lastBin - firstBin) + 1;
    const viewBins = binOf(plainDcaRetained, totalRealDeposits, binWidth) - firstBin + 1;
    const binStart = totalRealDeposits + f64(firstBin) * binWidth;

    // 3. Each level's differences from plain DCA: their bins and opening view.
    const differenceFigures = new StaticArray<f64>(levelCount * DIFFERENCE_FIGURES);
    const differenceFirstBins = new StaticArray<i64>(levelCount);
    let differenceBinsTotal = 0;
    for (let level = 0; level < levelCount; level++) {
        let lowestDifference = Infinity;
        for (let market = 0; market < marketCount; market++) {
            const difference = differenceOf(level, market, marketCount);
            reordered[market] = difference;
            if (difference < lowestDifference) lowestDifference = difference;
        }
        const low = selectValue(reordered, marketCount - 1 - retainedIndex);
        const high = selectValue(reordered, retainedIndex);

        // The width grows, as in 2, when the lowest run is too far to draw. Plain DCA's own
        // differences are all $0: any width does.
        let width = (Math.max(high, 0.0) - Math.min(low, 0.0)) / histogramBins;
        width = Math.max(width, (high - lowestDifference) / inputBuffer[STATS_MAX_HISTOGRAM_BINS]);
        if (width <= 0.0) width = 1.0;
        const first = binOf(lowestDifference, 0.0, width);
        const last = binOf(high, 0.0, width);
        const bins = i32(last - first) + 1;

        const figures = level * DIFFERENCE_FIGURES;
        differenceFigures[figures + DIFFERENCE_BINS] = f64(bins);
        differenceFigures[figures + DIFFERENCE_BIN_START] = f64(first) * width;
        differenceFigures[figures + DIFFERENCE_BIN_WIDTH] = width;
        differenceFigures[figures + DIFFERENCE_VIEW_START] = Math.min(f64(binOf(low, 0.0, width)) * width, -width);
        differenceFigures[figures + DIFFERENCE_VIEW_END] = Math.max(f64(last + 1) * width, width);
        differenceFirstBins[level] = first;
        differenceBinsTotal += bins;
    }

    // 4. Outcomes, bins and averages, level by level.
    const points = months + 1;
    const levelSize = LEVEL_FIGURES + OUTCOME_COUNT * numBins + 2 * points + DIFFERENCE_MEANS + DIFFERENCE_FIGURES;
    const size = OUTPUT_HEADER_SIZE + numBins + levelCount * levelSize + OUTCOME_COUNT * differenceBinsTotal;
    outputBuffer = new StaticArray<f64>(size);
    let tallestCount = 0;
    let position = OUTPUT_HEADER_SIZE + numBins;

    for (let level = 0; level < levelCount; level++) {
        const figures = level * DIFFERENCE_FIGURES;
        const differenceBins = i32(differenceFigures[figures + DIFFERENCE_BINS]);
        const differenceWidth = differenceFigures[figures + DIFFERENCE_BIN_WIDTH];
        const differenceFirstBin = differenceFirstBins[level];
        const outcomeCounts = new StaticArray<i32>(OUTCOME_COUNT);
        const binCounts = new StaticArray<i32>(OUTCOME_COUNT * numBins);
        const differenceCounts = new StaticArray<i32>(OUTCOME_COUNT * differenceBins);
        const differenceSums = new StaticArray<f64>(OUTCOME_COUNT);
        for (let market = 0; market < marketCount; market++) {
            const wealth = realWealth[level * marketCount + market];
            const outcome = outcomeOf(wealth, realWealth[market], totalRealDeposits);
            outcomeCounts[outcome]++;
            const bin = binOf(wealth, totalRealDeposits, binWidth) - firstBin;
            if (bin < i64(numBins)) binCounts[outcome * numBins + i32(bin)]++;
            const difference = differenceOf(level, market, marketCount);
            differenceSums[outcome] += difference;
            const differenceBin = binOf(difference, 0.0, differenceWidth) - differenceFirstBin;
            if (differenceBin < i64(differenceBins)) differenceCounts[outcome * differenceBins + i32(differenceBin)]++;
        }

        const survivors = outcomeCounts[OUTCOME_SUCKER] + outcomeCounts[OUTCOME_PROFIT];
        outputBuffer[position++] = f64(survivors) / runs * 100.0;
        outputBuffer[position++] = medians[level];
        for (let outcome = 0; outcome < OUTCOME_COUNT; outcome++) outputBuffer[position++] = f64(outcomeCounts[outcome]);
        position = writeShares(binCounts, runs, position);

        for (let bin = 0; bin < numBins; bin++) {
            let count = 0;
            for (let outcome = 0; outcome < OUTCOME_COUNT; outcome++) count += binCounts[outcome * numBins + bin];
            tallestCount = max(tallestCount, count);
            if (level == 0) outputBuffer[OUTPUT_HEADER_SIZE + bin] = f64(count) / runs;
        }

        for (let month = 0; month < points; month++) {
            const perRun = deflator(month) / runs;
            const totals = monthlyTotalsIndex(level, month, 0, levelCount, months);
            outputBuffer[position + month] = monthlyTotals[totals] * perRun;
            outputBuffer[position + points + month] = monthlyTotals[totals + 1] * perRun;
        }
        position += 2 * points;

        let differenceSum = 0.0;
        for (let outcome = 0; outcome < OUTCOME_COUNT; outcome++) differenceSum += differenceSums[outcome];
        outputBuffer[position++] = differenceSum / runs;
        for (let outcome = 0; outcome < OUTCOME_COUNT; outcome++) {
            const count = outcomeCounts[outcome];
            outputBuffer[position++] = count > 0 ? differenceSums[outcome] / f64(count) : 0.0;
        }
        for (let i = 0; i < DIFFERENCE_FIGURES; i++) outputBuffer[position++] = differenceFigures[figures + i];
        position = writeShares(differenceCounts, runs, position);
    }

    outputBuffer[0] = f64(numBins);
    outputBuffer[1] = binStart;
    outputBuffer[2] = binWidth;
    outputBuffer[3] = binStart + f64(viewBins) * binWidth;
    outputBuffer[4] = f64(tallestCount) / runs;
    return size;
}
