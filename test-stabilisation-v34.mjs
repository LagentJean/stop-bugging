import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';

const root = process.cwd();
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const html = read('index.html');
const phase4 = read('phase4-v31.js');
const scanner = read('smart-scanner.js');
const stabilisation = read('stabilisation-v34.js');
const sw = read('sw.js');
const dom = new JSDOM(html);
const { document } = dom.window;

assert.match(html, /MacroFlow-PWA-v35-Experience/);
assert.match(html, /data-src="ai-engine\.html"/);
assert.doesNotMatch(html, /<template id="aiEngineSource">/);
assert.ok(fs.statSync(path.join(root, 'index.html')).size < 500_000);
assert.ok(fs.statSync(path.join(root, 'ai-engine.html')).size > 5_000_000);
assert.match(html, /function ensureAiEngine\(\)/);
assert.match(html, /if \(name === 'scan'\) ensureAiEngine/);
assert.match(html, /macroflow:view-change/);
assert.match(phase4, /macroflow:view-change/);
assert.match(phase4, /const VERSION = 34/);

assert.match(sw, /macroflow-experience-v35/);
assert.doesNotMatch(sw, /'\.\/food-model\.tflite'/, 'Le modèle lourd ne doit pas être préchargé au premier lancement.');
assert.match(sw, /stabilisation-v34\.js/);
assert.match(sw, /stabilisation-v34\.css/);

assert.ok(document.getElementById('scannerValidationTitle'));
assert.ok(document.getElementById('scannerBenchmarkCount'));
assert.ok(document.getElementById('exportScannerBenchmarkBtn'));
assert.match(scanner, /macroflow-scanner-benchmark-v34/);
assert.match(scanner, /recordScannerBenchmark/);
assert.match(scanner, /scanEstimatedGrams/);
assert.match(stabilisation, /benchmarkSummary/);
assert.match(stabilisation, /MacroFlow-validation-scanner/);

for (const [file, expected] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  const buffer = fs.readFileSync(path.join(root, file));
  assert.equal(buffer.toString('ascii', 1, 4), 'PNG');
  assert.equal(buffer.readUInt32BE(16), expected, `${file} largeur incorrecte`);
  assert.equal(buffer.readUInt32BE(20), expected, `${file} hauteur incorrecte`);
}

assert.equal(document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href'), 'apple-touch-icon.png?v=35');
dom.window.close();
console.log('v34 OK · icônes · navigation synchronisée · démarrage léger · IA différée · benchmark scanner');
