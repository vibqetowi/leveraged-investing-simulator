/** Exported memory */
export declare const memory: WebAssembly.Memory;
/**
 * assembly/stats/getInputPtr
 * @returns `usize`
 */
export declare function getInputPtr(): number;
/**
 * assembly/stats/getBatchPtr
 * @returns `usize`
 */
export declare function getBatchPtr(): number;
/**
 * assembly/stats/getOutputPtr
 * @returns `usize`
 */
export declare function getOutputPtr(): number;
/**
 * assembly/stats/prepareStats
 */
export declare function prepareStats(): void;
/**
 * assembly/stats/addBatch
 * @param batchMarkets `i32`
 */
export declare function addBatch(batchMarkets: number): void;
/**
 * assembly/stats/runStats
 * @returns `i32`
 */
export declare function runStats(): number;
