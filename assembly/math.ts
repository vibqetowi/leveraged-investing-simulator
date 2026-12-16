/**
 * Math utilities for Monte Carlo simulation
 * AssemblyScript implementation
 */
import {
    CONFIG_EQUITY,
    CONFIG_SPREAD,
    CONFIG_PRIME_RATE,
    CONFIG_VOLATILITY,
    CONFIG_GROWTH,
    CONFIG_MARGIN_CALL_LTV,
    CONFIG_MIN_EQUITY_TO_BORROW,
    STATE_SECURITIES,
    STATE_DEBT,
    STATE_DCA_TWIN
} from './contracts';

// Box-Muller transform for generating normal random variables
// Returns a standard normal random variable (mean=0, stddev=1)
export function randn(): f64 {
    let u: f64 = 0.0;
    let v: f64 = 0.0;
    
    // Ensure we don't get exactly 0 (would cause log(0) = -infinity)
    while (u === 0.0) u = Math.random();
    while (v === 0.0) v = Math.random();
    
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// Simulate geometric Brownian motion for one month
// Returns the multiplicative return factor
export function simulateGeometricBrownianMotionMonthlyGrowthFactor(
    growthRate: f64,
    volatility: f64
): f64 {
    const dt = 1.0 / 12.0; // Monthly time step
    const drift = (growthRate - 0.5 * volatility * volatility) * dt;
    const diffusion = volatility * Math.sqrt(dt) * randn();
    
    return Math.exp(drift + diffusion);
}

// Poisson trial (p=1/96, ~once per 8 years) with a uniform -15% to -30% jump
export function simulateMertonJumpFactor(): f64 {
    if (Math.random() < (1.0 / 96.0)) {
        return 1.0 - (0.15 + 0.15 * Math.random());
    }
    return 1.0;
}

type OscillatorMethod = (
    state: StaticArray<f64>,
    config: StaticArray<f64>,
    month: i32
) => f64;

type JumpMethod = (
    state: StaticArray<f64>,
    config: StaticArray<f64>,
    month: i32
) => f64;

type SimulationMethod = (
    state: StaticArray<f64>,
    config: StaticArray<f64>,
    monthlyDeposit: f64,
    targetLTV: f64,
    month: i32
) => void;

export function runOscillator_gbm(
    state: StaticArray<f64>,
    config: StaticArray<f64>,
    month: i32
): f64 {
    return simulateGeometricBrownianMotionMonthlyGrowthFactor(config[CONFIG_GROWTH], config[CONFIG_VOLATILITY]);
}

export function runJump_none(
    state: StaticArray<f64>,
    config: StaticArray<f64>,
    month: i32
): f64 {
    return 1.0;
}

export function runJump_merton(
    state: StaticArray<f64>,
    config: StaticArray<f64>,
    month: i32
): f64 {
    return simulateMertonJumpFactor();
}

const PROVIDERS: SimulationMethod[] = [sim_gbm_none_const_const, sim_gbm_merton_const_const];

export function getSimulationMethod(providerId: i32): SimulationMethod {
    if (providerId < 0 || providerId >= PROVIDERS.length) {
        throw new Error('Invalid simulation provider ID');
    }
    return PROVIDERS[providerId];
}

// Below the minimum equity to borrow, the initial loan is not taken: the deposit buys alone.
export function initializeLeveragedDCAState(
    state: StaticArray<f64>,
    config: StaticArray<f64>,
    targetLTV: f64
): void {
    const equity = config[CONFIG_EQUITY];
    const clampedLTV = equity < config[CONFIG_MIN_EQUITY_TO_BORROW] ? 0.0 : clampTargetLTV(targetLTV);
    const debt = equity * clampedLTV / (1.0 - clampedLTV);
    state[STATE_SECURITIES] = equity + debt;
    state[STATE_DEBT] = debt;
    state[STATE_DCA_TWIN] = equity;
}

export function sim_gbm_none_const_const(
    state: StaticArray<f64>,
    config: StaticArray<f64>,
    monthlyDeposit: f64,
    targetLTV: f64,
    month: i32
): void {
    runGenericSimulationTemplate(
        state,
        config,
        monthlyDeposit,
        targetLTV,
        month,
        runOscillator_gbm,
        runJump_none
    );
}

export function sim_gbm_merton_const_const(
    state: StaticArray<f64>,
    config: StaticArray<f64>,
    monthlyDeposit: f64,
    targetLTV: f64,
    month: i32
): void {
    runGenericSimulationTemplate(
        state,
        config,
        monthlyDeposit,
        targetLTV,
        month,
        runOscillator_gbm,
        runJump_merton
    );
}

function runGenericSimulationTemplate(
    state: StaticArray<f64>,
    config: StaticArray<f64>,
    monthlyDeposit: f64,
    targetLTV: f64,
    month: i32,
    oscillator: OscillatorMethod,
    jump: JumpMethod
): void {
    if (month <= 0) {
        initializeLeveragedDCAState(state, config, targetLTV);
        return;
    }

    // The monthly step of leveraged DCA (docs/DataFlow.md, Monthly Step Order).
    // Debt below zero is cash in the account: a deposit the month's buy didn't use.
    // The DCA twin is plain DCA on the same market path: the same factors, applied in
    // the same order, then the whole deposit. At a purchasing LTV of 0 it equals securities.
    const marginCallLTV = config[CONFIG_MARGIN_CALL_LTV];
    const marketFactor = oscillator(state, config, month);
    const jumpFactor = jump(state, config, month);
    state[STATE_SECURITIES] *= marketFactor;
    state[STATE_SECURITIES] *= jumpFactor;
    state[STATE_DCA_TWIN] *= marketFactor;
    state[STATE_DCA_TWIN] *= jumpFactor;
    state[STATE_DCA_TWIN] += monthlyDeposit;
    const monthlyRate = (config[CONFIG_PRIME_RATE] + config[CONFIG_SPREAD]) / 12.0;
    state[STATE_DEBT] = accrueDebtInterest(state[STATE_DEBT], monthlyRate);
    deposit(state, monthlyDeposit);
    // A month with a margin call sells and buys nothing.
    if (!applyMarginCall(state, marginCallLTV)) {
        recurringBuy(state, monthlyDeposit, clampTargetLTV(targetLTV), marginCallLTV, config[CONFIG_MIN_EQUITY_TO_BORROW]);
    }
}

function clampTargetLTV(targetLTV: f64): f64 {
    return targetLTV < 0.0 ? 0.0 : (targetLTV > 0.99 ? 0.99 : targetLTV);
}

// Cash (debt below zero) earns nothing.
function accrueDebtInterest(debt: f64, monthlyRate: f64): f64 {
    return debt > 0.0 ? debt * (1.0 + monthlyRate) : debt;
}

// Returns true when the lender sold.
function applyMarginCall(state: StaticArray<f64>, marginCallLTV: f64): bool {
    const securities = state[STATE_SECURITIES];
    const debt = state[STATE_DEBT];
    if (securities <= 0.0 || marginCallLTV <= 0.0 || debt / securities <= marginCallLTV) return false;

    // Sell exactly enough to restore LTV; capped at holdings when equity is already gone
    const sale = Math.min(securities, securities - (securities - debt) / (1.0 - marginCallLTV));

    state[STATE_SECURITIES] = securities - sale;
    state[STATE_DEBT] = debt - sale;
    return true;
}

// Cash landing in a margin account repays debt; what is left is cash (debt below zero).
function deposit(state: StaticArray<f64>, monthlyBudget: f64): void {
    state[STATE_DEBT] -= monthlyBudget;
}

// Buys C = budget / (1 − L), drawn wholly on margin (cash first), only when the
// buying power A / (1 − m), with A = m·S − D, covers it: after the buy, LTV ≤ m.
// Otherwise the buy is skipped this month. A margin-call LTV of 0 means no limit,
// as in applyMarginCall. While net worth S − D is below the minimum equity to
// borrow, nothing is borrowed: the cash the deposit left (debt below zero) buys,
// and nothing else; being below it forces no sale.
function recurringBuy(
    state: StaticArray<f64>,
    monthlyBudget: f64,
    purchasingLTV: f64,
    marginCallLTV: f64,
    minEquityToBorrow: f64
): void {
    const purchase = monthlyBudget / (1.0 - purchasingLTV);
    if (purchase <= 0.0) return;
    if (state[STATE_SECURITIES] - state[STATE_DEBT] < minEquityToBorrow) {
        buyWithCash(state);
        return;
    }
    if (marginCallLTV > 0.0) {
        const availableMargin = marginCallLTV * state[STATE_SECURITIES] - state[STATE_DEBT];
        if (availableMargin / (1.0 - marginCallLTV) < purchase) return;
    }
    state[STATE_SECURITIES] += purchase;
    state[STATE_DEBT] += purchase;
}

// Spends the account's cash (debt below zero) on securities, borrowing nothing.
function buyWithCash(state: StaticArray<f64>): void {
    const cash = -state[STATE_DEBT];
    if (cash <= 0.0) return;
    state[STATE_SECURITIES] += cash;
    state[STATE_DEBT] = 0.0;
}

