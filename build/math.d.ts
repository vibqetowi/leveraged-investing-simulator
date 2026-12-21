/** Exported memory */
export declare const memory: WebAssembly.Memory;
/**
 * assembly/math/randn
 * @returns `f64`
 */
export declare function randn(): number;
/**
 * assembly/math/simulateGeometricBrownianMotionMonthlyGrowthFactor
 * @param growthRate `f64`
 * @param volatility `f64`
 * @returns `f64`
 */
export declare function simulateGeometricBrownianMotionMonthlyGrowthFactor(growthRate: number, volatility: number): number;
/**
 * assembly/math/simulateMertonJumpFactor
 * @returns `f64`
 */
export declare function simulateMertonJumpFactor(): number;
/**
 * assembly/math/runOscillator_gbm
 * @param config `~lib/staticarray/StaticArray<f64>`
 * @returns `f64`
 */
export declare function runOscillator_gbm(config: ArrayLike<number>): number;
/**
 * assembly/math/runJump_merton
 * @param config `~lib/staticarray/StaticArray<f64>`
 * @returns `f64`
 */
export declare function runJump_merton(config: ArrayLike<number>): number;
/**
 * assembly/math/sim_gbm_none_const_const
 * @param config `~lib/staticarray/StaticArray<f64>`
 * @returns `f64`
 */
export declare function sim_gbm_none_const_const(config: ArrayLike<number>): number;
/**
 * assembly/math/sim_gbm_merton_const_const
 * @param config `~lib/staticarray/StaticArray<f64>`
 * @returns `f64`
 */
export declare function sim_gbm_merton_const_const(config: ArrayLike<number>): number;
/**
 * assembly/math/getSimulationMethod
 * @param providerId `i32`
 * @returns `(~lib/staticarray/StaticArray<f64>) => f64`
 */
export declare function getSimulationMethod(providerId: number): __Internref6;
/**
 * assembly/math/initialDebt
 * @param config `~lib/staticarray/StaticArray<f64>`
 * @param purchasingLTV `f64`
 * @returns `f64`
 */
export declare function initialDebt(config: ArrayLike<number>, purchasingLTV: number): number;
/**
 * assembly/math/runAccountStep
 * @param securities `~lib/staticarray/StaticArray<f64>`
 * @param debts `~lib/staticarray/StaticArray<f64>`
 * @param level `i32`
 * @param config `~lib/staticarray/StaticArray<f64>`
 * @param marketFactor `f64`
 * @param monthlyDeposit `f64`
 * @param purchasingLTV `f64`
 */
export declare function runAccountStep(securities: ArrayLike<number>, debts: ArrayLike<number>, level: number, config: ArrayLike<number>, marketFactor: number, monthlyDeposit: number, purchasingLTV: number): void;
/** ~lib/function/Function<%28~lib/staticarray/StaticArray<f64>%29=>f64> */
declare class __Internref6 extends Number {
  private __nominal6: symbol;
  private __nominal0: symbol;
}
