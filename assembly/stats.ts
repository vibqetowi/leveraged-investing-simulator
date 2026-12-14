import {
    tensorIndex,
    statsStateOffset,
    STATS_HAS_DCA_TWIN,
    STATS_SCENARIOS,
    STATS_LAYOUT_SCENARIOS,
    STATS_RETAINED_PERCENTILE,
    STATS_MEDIAN_PERCENTILE,
    STATS_HIGH_PERCENTILE,
    STATS_HISTOGRAM_BINS,
    OUTCOME_RUIN,
    OUTCOME_SUCKER,
    OUTCOME_PROFIT,
    OUTCOME_SKULL,
    OUTCOME_COUNT
} from './contracts';

// The histogram's series: one per outcome, then the DCA twin's.
const HISTOGRAM_SERIES: i32 = OUTCOME_COUNT + 1;
const DCA_TWIN_SERIES: i32 = OUTCOME_COUNT;

// Stats consumes the raw real-state tensor emitted by sim.
// Input: [months, scenarios, equity, totalRealDeposits, inflation, hasDcaTwin,
//         retainedPercentile, medianPercentile, highPercentile, histogramBins, layoutScenarios,
//         securities[L*(M+1)], debt[L*(M+1)],
//         dcaTwin[L] (only when hasDcaTwin is 1: each scenario's final nominal DCA twin)]
// The tensor holds L = layoutScenarios scenarios, laid out scenario by scenario; stats
// summarises the first `scenarios` of them (S <= L), the paths a run of S with the same
// seed draws. So one copy serves the whole run and any prefix of it.
// totalRealDeposits is computed by the JS orchestrator from its own deposits schedule
// (see docs/DataFlow.md "Schedule Optimization") rather than reconstructed here,
// since the nominal monthly deposit is no longer a single constant.
// Output: [status, months, totalRealDeposits, survivalRate, median, p90,
//          expected, survivorCount,
//          ruinCount, suckerCount, profitCount, skullCount (OUTCOME_* order),
//          standardDeviation,
//          numBins, binMin, binMax,
//          ruinShares[numBins], suckerShares[numBins], profitShares[numBins],
//          skullShares[numBins] (OUTCOME_* order),
//          dcaTwinShares[numBins],
//          meanSecurities/debt/netWorth triples]
//
// Outcomes, mutually exclusive: 💀 at or below zero final net worth (securities − debt);
// Ruin above zero and at or below total real deposits; otherwise Profit when the scenario
// ends above its own DCA twin (plain DCA on the same market path, deflated the same
// way), else Sucker. Without a twin the strategy is plain DCA itself, which can't
// beat itself: its survivors are Sucker. Survival is neither 💀 nor Ruin.
//
// Histogram: numBins equal bins of final real wealth, from the lowest run to the
// retained percentile. Each outcome's share in a bin is that bin's runs of that
// outcome over all runs (not over that outcome's runs), so a chart stacks them as
// they are: an outcome's shares sum to its share of all runs when all its runs are
// retained. dcaTwinShares are the twins' final real wealth on the same bins, over all
// runs; a twin outside the bins counts nowhere; zeros without a twin.
let inputBuffer: StaticArray<f64> = new StaticArray<f64>(24000000);
let outputBuffer: StaticArray<f64> = new StaticArray<f64>(1000000);

export function getInputPtr(): usize { return changetype<usize>(inputBuffer); }
export function getOutputPtr(): usize { return changetype<usize>(outputBuffer); }

function sortScenarioIndices(indices: StaticArray<i32>, values: StaticArray<f64>, left: i32, right: i32): void {
    if (left >= right) return;
    const pivot = values[indices[(left + right) / 2]];
    let i = left;
    let j = right;
    while (i <= j) {
        while (values[indices[i]] < pivot) i++;
        while (values[indices[j]] > pivot) j--;
        if (i <= j) {
            const temp = indices[i];
            indices[i] = indices[j];
            indices[j] = temp;
            i++;
            j--;
        }
    }
    if (left < j) sortScenarioIndices(indices, values, left, j);
    if (i < right) sortScenarioIndices(indices, values, i, right);
}

// The bin of a value within [binMin, binMin + numBins * binWidth]: the top edge belongs to
// the last bin, and with no spread (binWidth 0) every value is in the first.
function binIndex(value: f64, binMin: f64, binWidth: f64, numBins: i32): i32 {
    if (binWidth <= 0.0) return 0;
    const index = i32((value - binMin) / binWidth);
    return index >= numBins ? numBins - 1 : index;
}

export function runStats(): i32 {
    const months = i32(inputBuffer[0]);
    const scenarios = i32(inputBuffer[STATS_SCENARIOS]);
    const layoutScenarios = i32(inputBuffer[STATS_LAYOUT_SCENARIOS]);
    // inputBuffer[2] (equity) is informational only; totalRealDeposits already includes it.
    const totalRealDeposits = inputBuffer[3];
    const inflation = inputBuffer[4];
    const hasDcaTwin = inputBuffer[STATS_HAS_DCA_TWIN] > 0.0;
    const retainedPercentile = inputBuffer[STATS_RETAINED_PERCENTILE];
    const medianPercentile = inputBuffer[STATS_MEDIAN_PERCENTILE];
    const highPercentile = inputBuffer[STATS_HIGH_PERCENTILE];
    const numBins = max(1, i32(inputBuffer[STATS_HISTOGRAM_BINS]));
    const securitiesOffset = statsStateOffset(0, layoutScenarios, months);
    const debtOffset = statsStateOffset(1, layoutScenarios, months);
    const dcaTwinOffset = statsStateOffset(2, layoutScenarios, months);

    // A prefix longer than the tensor would read past it: the worker checks this first.
    if (scenarios > layoutScenarios) throw new Error('Stats asked for more scenarios than the tensor holds');

    if (scenarios <= 0) {
        let outputIdx = 0;
        outputBuffer[outputIdx++] = 0.0;
        outputBuffer[outputIdx++] = f64(months);
        outputBuffer[outputIdx++] = totalRealDeposits;
        outputBuffer[outputIdx++] = 0.0; // survivalRate
        outputBuffer[outputIdx++] = 0.0; // median
        outputBuffer[outputIdx++] = 0.0; // p90
        outputBuffer[outputIdx++] = 0.0; // expected
        outputBuffer[outputIdx++] = 0.0; // survivors
        outputBuffer[outputIdx++] = 0.0; // ruinCount
        outputBuffer[outputIdx++] = 0.0; // suckerCount
        outputBuffer[outputIdx++] = 0.0; // profitCount
        outputBuffer[outputIdx++] = 0.0; // skullCount
        outputBuffer[outputIdx++] = 0.0; // standardDeviation
        outputBuffer[outputIdx++] = f64(numBins);
        outputBuffer[outputIdx++] = 0.0; // binMin
        outputBuffer[outputIdx++] = 0.0; // binMax
        for (let b = 0; b < HISTOGRAM_SERIES * numBins; b++) outputBuffer[outputIdx++] = 0.0;
        for (let month = 0; month <= months; month++) {
            outputBuffer[outputIdx++] = 0.0;
            outputBuffer[outputIdx++] = 0.0;
            outputBuffer[outputIdx++] = 0.0;
        }
        return outputIdx;
    }

    // 1. Compute raw nominal terminal wealth (earliest step)
    const nominalTerminalWealth = new StaticArray<f64>(scenarios);
    const scenarioIndices = new StaticArray<i32>(scenarios);
    for (let scenario = 0; scenario < scenarios; scenario++) {
        const point = tensorIndex(scenario, months, months);
        nominalTerminalWealth[scenario] = inputBuffer[securitiesOffset + point] - inputBuffer[debtOffset + point];
        scenarioIndices[scenario] = scenario;
    }

    // 2. Sort scenario indices ascending by nominal terminal wealth
    sortScenarioIndices(scenarioIndices, nominalTerminalWealth, 0, scenarios - 1);

    // 3. Single deflator calculation for terminal real wealth
    const finalDeflator = Math.pow(1.0 + inflation, f64(months) / 12.0);
    const invFinalDeflator = 1.0 / finalDeflator;

    // 4. Statistics over every scenario. Sorted ascending, so realWealth is too.
    const realWealth = new StaticArray<f64>(scenarios);
    const outcomes = new StaticArray<i32>(scenarios);
    let survivors = 0;
    let ruinCount = 0;
    let suckerCount = 0;
    let profitCount = 0;
    let skullCount = 0;
    let expected = 0.0;

    for (let i = 0; i < scenarios; i++) {
        const scenario = scenarioIndices[i];
        const wealth = nominalTerminalWealth[scenario] * invFinalDeflator;
        realWealth[i] = wealth;

        // Real wealth is at or below zero exactly when nominal net worth is.
        if (wealth <= 0.0) {
            skullCount++;
            outcomes[i] = OUTCOME_SKULL;
        } else if (wealth <= totalRealDeposits) {
            ruinCount++;
            outcomes[i] = OUTCOME_RUIN;
        } else {
            survivors++;
            const twinWealth = hasDcaTwin ? inputBuffer[dcaTwinOffset + scenario] * invFinalDeflator : wealth;
            if (wealth > twinWealth) {
                profitCount++;
                outcomes[i] = OUTCOME_PROFIT;
            } else {
                suckerCount++;
                outcomes[i] = OUTCOME_SUCKER;
            }
        }
        expected += wealth;
    }

    const nScenariosF64 = f64(scenarios);
    expected /= nScenariosF64;

    const medianIndex = min(scenarios - 1, i32(nScenariosF64 * medianPercentile / 100.0));
    const highIndex = min(scenarios - 1, i32(nScenariosF64 * highPercentile / 100.0));
    const median = realWealth[medianIndex];
    const p90 = realWealth[highIndex];

    let standardDeviation = 0.0;
    for (let i = 0; i < scenarios; i++) {
        const diff = realWealth[i] - expected;
        standardDeviation += diff * diff;
    }
    standardDeviation = Math.sqrt(standardDeviation / nScenariosF64);

    // 5. The histogram alone is trimmed to the configured lower part of the
    // distribution, so its long right tail doesn't flatten the bins. Each series'
    // runs are counted per bin (series s, bin b at s * numBins + b), and written out
    // as shares of all runs.
    const filteredCount = max(1, i32(nScenariosF64 * retainedPercentile / 100.0));
    const binMin = realWealth[0];
    const binMax = realWealth[filteredCount - 1];
    const binWidth = (binMax - binMin) / f64(numBins);
    const binCounts = new StaticArray<i32>(HISTOGRAM_SERIES * numBins);

    for (let i = 0; i < filteredCount; i++) {
        binCounts[outcomes[i] * numBins + binIndex(realWealth[i], binMin, binWidth, numBins)]++;
    }
    if (hasDcaTwin) {
        for (let scenario = 0; scenario < scenarios; scenario++) {
            const twinWealth = inputBuffer[dcaTwinOffset + scenario] * invFinalDeflator;
            if (twinWealth < binMin || twinWealth > binMax) continue;
            binCounts[DCA_TWIN_SERIES * numBins + binIndex(twinWealth, binMin, binWidth, numBins)]++;
        }
    }

    // 6. Output buffer serialization
    let outputIdx = 0;
    outputBuffer[outputIdx++] = 0.0;
    outputBuffer[outputIdx++] = f64(months);
    outputBuffer[outputIdx++] = totalRealDeposits;
    outputBuffer[outputIdx++] = (f64(survivors) / nScenariosF64) * 100.0;
    outputBuffer[outputIdx++] = median;
    outputBuffer[outputIdx++] = p90;
    outputBuffer[outputIdx++] = expected;
    outputBuffer[outputIdx++] = f64(survivors);
    outputBuffer[outputIdx++] = f64(ruinCount);
    outputBuffer[outputIdx++] = f64(suckerCount);
    outputBuffer[outputIdx++] = f64(profitCount);
    outputBuffer[outputIdx++] = f64(skullCount);
    outputBuffer[outputIdx++] = standardDeviation;

    // Bin edges, then each series' shares
    outputBuffer[outputIdx++] = f64(numBins);
    outputBuffer[outputIdx++] = binMin;
    outputBuffer[outputIdx++] = binMax;
    for (let b = 0; b < HISTOGRAM_SERIES * numBins; b++) {
        outputBuffer[outputIdx++] = f64(binCounts[b]) / nScenariosF64;
    }

    // Monthly path averages over every scenario.
    // Deflators depend only on month, not scenario, so precompute the whole schedule once.
    const invDeflators = new StaticArray<f64>(months + 1);
    for (let month = 0; month <= months; month++) {
        invDeflators[month] = 1.0 / Math.pow(1.0 + inflation, f64(month) / 12.0);
    }

    for (let month = 0; month <= months; month++) {
        let securitiesSum = 0.0;
        let debtSum = 0.0;
        const invDeflator = invDeflators[month];
        for (let scenario = 0; scenario < scenarios; scenario++) {
            const point = tensorIndex(scenario, month, months);
            securitiesSum += inputBuffer[securitiesOffset + point] * invDeflator;
            debtSum += inputBuffer[debtOffset + point] * invDeflator;
        }
        outputBuffer[outputIdx++] = securitiesSum / nScenariosF64;
        outputBuffer[outputIdx++] = debtSum / nScenariosF64;
        outputBuffer[outputIdx++] = (securitiesSum - debtSum) / nScenariosF64;
    }

    return outputIdx;
}
