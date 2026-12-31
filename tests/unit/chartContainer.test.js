/**
 * The chart divs with the page's stylesheet loaded. Plotly measures a div before it draws
 * in it: a div that is hidden while empty has no width, and the chart falls back to 700px.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { loadApp } from '../helpers/loadApp.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STYLESHEET_PATH = path.resolve(__dirname, '../../styles.css');

describe('chart containers', () => {
    it.each(['histogramChart', 'securitiesDebtChart'])('displays #%s while it is still empty, once the results show', async (id) => {
        const { window, document } = await loadApp();
        const style = document.createElement('style');
        style.textContent = fs.readFileSync(STYLESHEET_PATH, 'utf8');
        document.head.appendChild(style);
        const display = (elementId) => window.getComputedStyle(document.getElementById(elementId)).display;

        // Before a run the stylesheet hides the whole results block, charts included.
        expect(display('results')).toBe('none');

        document.getElementById('results').classList.add('is-visible');

        expect(display('results')).toBe('block');
        expect(document.getElementById(id).childNodes).toHaveLength(0);
        expect(display(id)).toBe('block');
    });

    // The stylesheet's .chart-container must not override the hidden attribute.
    it('displays #differenceChart only when it isn\'t hidden, as at 0%', async () => {
        const { window, document } = await loadApp();
        const style = document.createElement('style');
        style.textContent = fs.readFileSync(STYLESHEET_PATH, 'utf8');
        document.head.appendChild(style);
        document.getElementById('results').classList.add('is-visible');
        const chart = document.getElementById('differenceChart');
        const display = () => window.getComputedStyle(chart).display;

        expect(display()).toBe('none');
        chart.hidden = false;
        expect(display()).toBe('block');
    });
});
