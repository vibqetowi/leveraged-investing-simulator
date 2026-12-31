/**
 * The market models and the account step of leveraged DCA (docs/DataFlow.md, math).
 *
 * - A market model is picked by its provider ID. prepareMarketModel (PREPARATIONS) works out once
 *   per batch what every month shares; the model (PROVIDERS) then draws one month's move: the
 *   factor every account's securities are multiplied by. It knows nothing of the accounts.
 * - The growth and volatility inputs describe the ordinary months, those without a jump. A month
 *   with a jump takes the jump's factor alone, so growth and volatility figures that already
 *   include crashes would count crash risk twice.
 * - initialDebt and runAccountStep are the account's side, one function for every market model
 *   and every level (docs/DataFlow.md, Monthly Step Order).
 */
import {
    CONFIG_EQUITY,
    CONFIG_SPREAD,
    CONFIG_PRIME_RATE,
    CONFIG_VOLATILITY,
    CONFIG_GROWTH,
    CONFIG_MARGIN_CALL_LTV,
    CONFIG_MIN_EQUITY_TO_BORROW,
    CONFIG_JUMP_LAMBDA,
    CONFIG_JUMP_MU,
    CONFIG_JUMP_SIGMA,
    CONFIG_DIFFUSION_MEAN,
    CONFIG_DIFFUSION_SD,
    CONFIG_JUMP_PROBABILITY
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

// An ordinary month. Growth g is a yearly return, so twelve months' mean factors make 1 + g: each
// is e^(ln(1 + g) / 12), and the month's mean log-return is ln(1 + g) / 12 − variance / 2, as for
// any log-normal factor.
export function prepare_gbm_none(config: StaticArray<f64>): void {
    const volatility = config[CONFIG_VOLATILITY];
    const variance = volatility * volatility / 12.0;
    config[CONFIG_DIFFUSION_MEAN] = Math.log(1.0 + config[CONFIG_GROWTH]) / 12.0 - 0.5 * variance;
    config[CONFIG_DIFFUSION_SD] = Math.sqrt(variance);
}

// Merton's jumps, one a month at most: jumps come at λ a year, so a month has one with probability
// 1 − e^(−λ/12).
export function prepare_gbm_merton(config: StaticArray<f64>): void {
    prepare_gbm_none(config);
    config[CONFIG_JUMP_PROBABILITY] = 1.0 - Math.exp(-config[CONFIG_JUMP_LAMBDA] / 12.0);
}

// Geometric Brownian motion: the factor of an ordinary month.
export function runOscillator_gbm(config: StaticArray<f64>): f64 {
    return Math.exp(config[CONFIG_DIFFUSION_MEAN] + config[CONFIG_DIFFUSION_SD] * randn());
}

// The factor of a month with a jump: its log-return is normal with mean μ and standard deviation σ.
export function runJump_merton(config: StaticArray<f64>): f64 {
    return Math.exp(config[CONFIG_JUMP_MU] + config[CONFIG_JUMP_SIGMA] * randn());
}

// A market model: draws a month's move from the prepared config and returns its factor.
type SimulationMethod = (config: StaticArray<f64>) => f64;
// Writes what every month of a model shares into the config's computed slots.
type MarketPreparation = (config: StaticArray<f64>) => void;

export function sim_gbm_none_const_const(config: StaticArray<f64>): f64 {
    return runOscillator_gbm(config);
}

// Rolls for the jump first: a month with one is the jump's alone, any other an ordinary month.
export function sim_gbm_merton_const_const(config: StaticArray<f64>): f64 {
    const hasJump = Math.random() < config[CONFIG_JUMP_PROBABILITY];
    return hasJump ? runJump_merton(config) : runOscillator_gbm(config);
}

// Both by provider ID.
const PROVIDERS: SimulationMethod[] = [sim_gbm_none_const_const, sim_gbm_merton_const_const];
const PREPARATIONS: MarketPreparation[] = [prepare_gbm_none, prepare_gbm_merton];

export function getSimulationMethod(providerId: i32): SimulationMethod {
    if (providerId < 0 || providerId >= PROVIDERS.length) {
        throw new Error('Invalid simulation provider ID');
    }
    return PROVIDERS[providerId];
}

// Call it once the config is written and before the first draw. providerId is one
// getSimulationMethod accepts.
export function prepareMarketModel(providerId: i32, config: StaticArray<f64>): void {
    const prepare = PREPARATIONS[providerId];
    prepare(config);
}

function clampPurchasingLTV(purchasingLTV: f64): f64 {
    return purchasingLTV < 0.0 ? 0.0 : (purchasingLTV > 0.99 ? 0.99 : purchasingLTV);
}

// The initial loan. Below the minimum equity to borrow it is not taken: the deposit buys alone.
export function initialDebt(config: StaticArray<f64>, purchasingLTV: f64): f64 {
    const equity = config[CONFIG_EQUITY];
    if (equity < config[CONFIG_MIN_EQUITY_TO_BORROW]) return 0.0;
    const clampedLTV = clampPurchasingLTV(purchasingLTV);
    return equity * clampedLTV / (1.0 - clampedLTV);
}

// One month of one level's account, securities[level] and debts[level], after the market moved by
// marketFactor. Debt below zero is cash in the account: a deposit the month's buy didn't use.
export function runAccountStep(
    securities: StaticArray<f64>,
    debts: StaticArray<f64>,
    level: i32,
    config: StaticArray<f64>,
    marketFactor: f64,
    monthlyDeposit: f64,
    purchasingLTV: f64
): void {
    const marginCallLTV = config[CONFIG_MARGIN_CALL_LTV];
    const monthlyRate = (config[CONFIG_PRIME_RATE] + config[CONFIG_SPREAD]) / 12.0;
    const held = securities[level] * marketFactor;
    // The deposit repays debt, as cash landing in a margin account does; what is left is cash.
    const owed = accrueDebtInterest(debts[level], monthlyRate) - monthlyDeposit;

    // A month with a margin call sells and buys nothing.
    const traded = isMarginCalled(held, owed, marginCallLTV)
        ? -marginCallSale(held, owed, marginCallLTV)
        : recurringPurchase(
            held,
            owed,
            monthlyDeposit,
            clampPurchasingLTV(purchasingLTV),
            marginCallLTV,
            config[CONFIG_MIN_EQUITY_TO_BORROW]
        );
    securities[level] = held + traded;
    debts[level] = owed + traded;
}

// Cash (debt below zero) earns nothing.
function accrueDebtInterest(debt: f64, monthlyRate: f64): f64 {
    return debt > 0.0 ? debt * (1.0 + monthlyRate) : debt;
}

// A margin-call LTV of 0 means no limit.
function isMarginCalled(held: f64, owed: f64, marginCallLTV: f64): bool {
    return held > 0.0 && marginCallLTV > 0.0 && owed / held > marginCallLTV;
}

// Exactly enough to restore the LTV; capped at holdings when equity is already gone.
function marginCallSale(held: f64, owed: f64, marginCallLTV: f64): f64 {
    return Math.min(held, held - (held - owed) / (1.0 - marginCallLTV));
}

// What the month buys: C = budget / (1 − L), drawn wholly on margin (cash first), only when the
// buying power A / (1 − m), with A = m·S − D, covers it: after the buy, LTV ≤ m. Otherwise the
// buy is skipped this month. A margin-call LTV of 0 means no limit, as in isMarginCalled. While
// net worth S − D is below the minimum equity to borrow, nothing is borrowed: the cash the
// deposit left (debt below zero) buys, and nothing else; being below it forces no sale.
function recurringPurchase(
    held: f64,
    owed: f64,
    monthlyBudget: f64,
    purchasingLTV: f64,
    marginCallLTV: f64,
    minEquityToBorrow: f64
): f64 {
    const purchase = monthlyBudget / (1.0 - purchasingLTV);
    if (purchase <= 0.0) return 0.0;
    if (held - owed < minEquityToBorrow) return owed < 0.0 ? -owed : 0.0;
    if (marginCallLTV > 0.0) {
        const availableMargin = marginCallLTV * held - owed;
        if (availableMargin / (1.0 - marginCallLTV) < purchase) return 0.0;
    }
    return purchase;
}
