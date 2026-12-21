import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parentPort } from 'node:worker_threads';

// Test-only Node bridge: gives scripts/simulationWorker.js the browser Worker's `self`, so the
// real unmodified worker script runs inside a node:worker_threads Worker, without a browser.
const scriptsDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../scripts');

globalThis.self = {
    postMessage(message, transfer) {
        parentPort.postMessage(message, transfer);
    }
};

await import(pathToFileURL(path.join(scriptsDirectory, 'simulationWorker.js')));

parentPort.on('message', (message) => {
    globalThis.self.onmessage({ data: message });
});
