/** Exported memory */
export declare const memory: WebAssembly.Memory;
/**
 * assembly/index/getInputPtr
 * @returns `usize`
 */
export declare function getInputPtr(): number;
/**
 * assembly/index/getOutputPtr
 * @returns `usize`
 */
export declare function getOutputPtr(): number;
/**
 * assembly/index/getDepositsPtr
 * @returns `usize`
 */
export declare function getDepositsPtr(): number;
/**
 * assembly/index/getLtvSchedulesPtr
 * @returns `usize`
 */
export declare function getLtvSchedulesPtr(): number;
/**
 * assembly/index/prepareRun
 */
export declare function prepareRun(): void;
/**
 * assembly/index/runSimulation
 * @param providerId `i32`
 * @param batch `i32`
 * @returns `i32`
 */
export declare function runSimulation(providerId: number, batch: number): number;
