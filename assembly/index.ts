// sim.wasm: runs one batch of markets. Each market is drawn once, and every level's account goes
// through it (docs/DataFlow.md, sim.wasm).
//
// A caller, for each batch:
//   1. writes the config (getInputPtr, CONFIG_* in contracts.ts), then calls prepareRun(), which
//      sizes the buffers to it;
//   2. writes the deposits (getDepositsPtr: months + 1 values, month 0's unused) and the
//      purchasing LTVs (getLtvSchedulesPtr: months + 1 values per level, level after level);
//   3. calls runSimulation(providerId, batch), which returns how many values to read at
//      getOutputPtr (the layout is contracts.ts's).
// prepareRun and runSimulation can grow the memory: make the views after them.
import { getSimulationMethod, initialDebt, prepareMarketModel, runAccountStep } from './math';
import {
    CONFIG_EQUITY,
    CONFIG_MONTHS,
    CONFIG_SEED,
    CONFIG_MARKET_COUNT,
    CONFIG_LEVEL_COUNT,
    CONFIG_SIZE,
    finalNetWorthIndex,
    monthlyTotalsIndex,
    batchOutputSize
} from './contracts';

const inputBuffer: StaticArray<f64> = new StaticArray<f64>(CONFIG_SIZE);
let outputBuffer: StaticArray<f64> = new StaticArray<f64>(0);
let depositsBuffer: StaticArray<f64> = new StaticArray<f64>(0);
let ltvSchedulesBuffer: StaticArray<f64> = new StaticArray<f64>(0);
// The current market's accounts, one value per level. Debt below zero is cash.
let securities: StaticArray<f64> = new StaticArray<f64>(0);
let debts: StaticArray<f64> = new StaticArray<f64>(0);

export function getInputPtr(): usize { return changetype<usize>(inputBuffer); }
export function getOutputPtr(): usize { return changetype<usize>(outputBuffer); }
export function getDepositsPtr(): usize { return changetype<usize>(depositsBuffer); }
export function getLtvSchedulesPtr(): usize { return changetype<usize>(ltvSchedulesBuffer); }

function atLeast(buffer: StaticArray<f64>, size: i32): StaticArray<f64> {
    return buffer.length >= size ? buffer : new StaticArray<f64>(size);
}

export function prepareRun(): void {
    const months = i32(inputBuffer[CONFIG_MONTHS]);
    const marketCount = i32(inputBuffer[CONFIG_MARKET_COUNT]);
    const levelCount = i32(inputBuffer[CONFIG_LEVEL_COUNT]);
    if (months < 0 || marketCount < 1 || levelCount < 1) {
        throw new Error('A batch needs at least one market and one level, and no negative period');
    }
    outputBuffer = atLeast(outputBuffer, batchOutputSize(marketCount, levelCount, months));
    depositsBuffer = atLeast(depositsBuffer, months + 1);
    ltvSchedulesBuffer = atLeast(ltvSchedulesBuffer, levelCount * (months + 1));
    securities = atLeast(securities, levelCount);
    debts = atLeast(debts, levelCount);
}

// Adds every level's account to the month's totals.
function addToMonthlyTotals(month: i32, marketCount: i32, levelCount: i32, months: i32): void {
    for (let level = 0; level < levelCount; level++) {
        const index = monthlyTotalsIndex(level, month, marketCount, levelCount, months);
        outputBuffer[index] += securities[level];
        outputBuffer[index + 1] += debts[level];
    }
}

export function runSimulation(providerId: i32, batch: i32): i32 {
    const months = i32(inputBuffer[CONFIG_MONTHS]);
    const marketCount = i32(inputBuffer[CONFIG_MARKET_COUNT]);
    const levelCount = i32(inputBuffer[CONFIG_LEVEL_COUNT]);
    const equity = inputBuffer[CONFIG_EQUITY];
    const drawMonthlyFactor = getSimulationMethod(providerId);
    prepareMarketModel(providerId, inputBuffer);

    // seedRandom hashes its argument, so neighbouring batch numbers give unrelated draws.
    Math.seedRandom(reinterpret<i64>(inputBuffer[CONFIG_SEED]) + i64(batch));

    const size = batchOutputSize(marketCount, levelCount, months);
    for (let i = marketCount * levelCount; i < size; i++) outputBuffer[i] = 0.0;

    for (let market = 0; market < marketCount; market++) {
        for (let level = 0; level < levelCount; level++) {
            const debt = initialDebt(inputBuffer, ltvSchedulesBuffer[level * (months + 1)]);
            securities[level] = equity + debt;
            debts[level] = debt;
        }
        addToMonthlyTotals(0, marketCount, levelCount, months);

        for (let month = 1; month <= months; month++) {
            const marketFactor = drawMonthlyFactor(inputBuffer);
            const monthlyDeposit = depositsBuffer[month];
            for (let level = 0; level < levelCount; level++) {
                const purchasingLTV = ltvSchedulesBuffer[level * (months + 1) + month];
                runAccountStep(securities, debts, level, inputBuffer, marketFactor, monthlyDeposit, purchasingLTV);
            }
            addToMonthlyTotals(month, marketCount, levelCount, months);
        }

        for (let level = 0; level < levelCount; level++) {
            outputBuffer[finalNetWorthIndex(market, level, levelCount)] = securities[level] - debts[level];
        }
    }

    return size;
}
