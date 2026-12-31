import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { vi } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

const APP_SCRIPTS = ['config.js', 'scripts/crashInputs.js', 'scripts/copywritingHelper.js', 'scripts/calculatorHandler.js'];

function extractBody(html) {
    const match = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    return match ? match[1] : html;
}

// Loads index.html + real app scripts into a fresh jsdom Document, exactly like a browser would,
// without spawning the real simulation Workers/wasm (runSimulationWithAdapter is stubbed).
// A brand-new JSDOM instance is created per call so listeners registered on `document` in one test
// (e.g. calculatorHandler.js's DOMContentLoaded handler) never leak into the next test.
//
// NOTE: jsdom fires its own real 'DOMContentLoaded' once parsing completes, which can be before the
// JSDOM constructor returns. The stubs and the scripts therefore go in beforeParse, which runs before
// any parsing, so the app's handler never misses the event. We must NOT dispatch a second synthetic
// one - the app's init code (which resets state to defaults) would then run twice and clobber
// whatever the test set up in between.
export async function loadApp() {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const bodyHtml = extractBody(html);

    const runSimulationWithAdapter = vi.fn().mockResolvedValue(null);
    const alertSpy = vi.fn();
    let scrollIntoViewSpy;

    function installApp(window) {
        window.runSimulationWithAdapter = runSimulationWithAdapter;
        window.alert = alertSpy;

        // jsdom does not implement scrollIntoView.
        window.HTMLElement.prototype.scrollIntoView = window.HTMLElement.prototype.scrollIntoView || (() => {});
        scrollIntoViewSpy = vi.spyOn(window.HTMLElement.prototype, 'scrollIntoView').mockImplementation(() => {});

        for (const relPath of APP_SCRIPTS) {
            const source = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
            window.eval(source);
        }
    }

    let dom;
    // An error thrown in here, by a script included, rejects the promise and fails the test.
    await new Promise((resolve) => {
        dom = new JSDOM(`<!doctype html><html><body>${bodyHtml}</body></html>`, {
            url: 'http://localhost/',
            runScripts: 'outside-only',
            pretendToBeVisual: true,
            beforeParse(window) {
                installApp(window);
                // Added after the app's own handler, so it runs once the app has initialized.
                window.document.addEventListener('DOMContentLoaded', resolve, { once: true });
            }
        });
    });
    const { window } = dom;
    const { document } = window;

    // Expose as ambient globals so tests can keep using bare `document`/`window`/`Event`.
    globalThis.window = window;
    globalThis.document = document;
    globalThis.Event = window.Event;

    return { document, window, runSimulationWithAdapter, alertSpy, scrollIntoViewSpy };
}

