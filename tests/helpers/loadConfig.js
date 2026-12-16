/**
 * Loads config.js outside the browser, for the tests and the benchmark.
 *
 *   const { DEFAULT_INPUTS, UI_CONSTANTS, deriveMaxSimulationYears } = loadConfig();
 *
 * config.js is a classic browser script, so it runs in a fresh vm context, where its function
 * declarations and the constants it exports on globalThis become properties of the returned object.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const CONFIG_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../config.js');

export function loadConfig() {
    const context = {};
    vm.runInNewContext(fs.readFileSync(CONFIG_PATH, 'utf8'), context, { filename: CONFIG_PATH });
    return context;
}
