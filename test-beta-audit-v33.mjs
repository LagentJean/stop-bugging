import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';

const root = process.cwd();
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const html = read('index.html');
const training = read('training.js');
const scanner = read('smart-scanner.js');
const progress = read('progress-v14.js');
const sw = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));
const dom = new JSDOM(html);
const { document } = dom.window;

// Correct version wiring and nutrition engine must execute globally, not inside the AI prompt template.
assert.match(html, /const APP_VERSION = 'MacroFlow-PWA-v35-Experience'/);
assert.match(sw, /const CACHE_NAME = 'macroflow-experience-v35'/);
assert.match(html, /nutrition-engine-v30\.js\?v=34/);
assert.match(html, /smart-scanner\.js\?v=34/);
assert.match(html, /phase4-v31\.css\?v=34/);
assert.match(html, /phase4-v31\.js\?v=34/);
assert.match(html, /<iframe id="aiEngine"[^>]+data-src="ai-engine\.html"/);
assert.doesNotMatch(html, /aiEngineSource/);
assert.ok(fs.existsSync(path.join(root, 'ai-engine.html')), 'Le moteur IA externe différé doit être présent.');
assert.ok(fs.statSync(path.join(root, 'index.html')).size < 500_000, 'index.html doit rester léger.');

// French decimal comma and imperial height notation are accepted explicitly.
const feet = document.getElementById('profileHeightFeet');
const inches = document.getElementById('profileHeightInches');
assert.equal(feet?.getAttribute('type'), 'text');
assert.equal(feet?.getAttribute('inputmode'), 'decimal');
assert.match(feet?.getAttribute('placeholder') || '', /6,1/);
assert.equal(inches?.getAttribute('inputmode'), 'decimal');
assert.match(document.getElementById('imperialHeightHelp')?.textContent || '', /6,1/);
assert.match(training, /function localizedNumber\(value\)/);
assert.match(training, /function imperialHeightInches\(\)/);
assert.match(training, /function measurementValues\(\)/);
assert.match(training, /compact\.match/);

// All decimal-sensitive fields use text + decimal keyboard so comma is not rejected by browsers.
for (const id of ['profileWeightLb', 'profileHeight', 'profileWeight', 'foodGrams', 'foodCalories', 'foodProtein', 'foodCarbs', 'foodFat', 'goalCalories', 'goalProtein', 'goalCarbs', 'goalFat', 'weightValue']) {
  const input = document.getElementById(id);
  assert.ok(input, `Champ manquant: ${id}`);
  assert.equal(input.getAttribute('type'), 'text', `${id} doit accepter la virgule décimale.`);
  assert.equal(input.getAttribute('inputmode'), 'decimal', `${id} doit ouvrir le clavier décimal.`);
}
assert.match(training, /inputLoadFromKg/);
assert.match(training, /loadToKg/);
assert.match(progress, /displayedLoad/);

// Buttons cannot submit an enclosing form accidentally.
for (const button of document.querySelectorAll('button')) {
  assert.equal(button.getAttribute('type'), 'button', `Bouton sans type=button: ${button.id || button.textContent.trim().slice(0, 30)}`);
}

// No duplicate IDs and every explicit label points to a valid control; wrapped controls are also valid.
const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
assert.equal(new Set(ids).size, ids.length, 'Des IDs HTML sont dupliqués.');
for (const label of document.querySelectorAll('label')) {
  const target = label.getAttribute('for');
  const wrapped = label.querySelector('input, select, textarea');
  assert.ok((target && document.getElementById(target)) || wrapped, `Label non associé: ${label.textContent.trim().slice(0, 50)}`);
}

// PWA, export and IndexedDB lifecycle safeguards.
assert.equal(document.querySelector('meta[name="mobile-web-app-capable"]')?.getAttribute('content'), 'yes');
assert.ok(manifest.name && manifest.icons?.length >= 2);
assert.match(html, /document\.body\.appendChild\(a\);/);
assert.match(html, /a\.remove\(\);/);
assert.ok((training.match(/db\.close\(\)/g) || []).length >= 2, 'Training IndexedDB connections must close.');
assert.ok((scanner.match(/db\.close\(\)/g) || []).length >= 5, 'Scanner IndexedDB connections must close.');

// Every service-worker precache path must exist in the package.
const swFiles = [...sw.matchAll(/'\.\/(.*?)'/g)].map((match) => match[1]).filter(Boolean);
for (const item of swFiles) {
  assert.ok(fs.existsSync(path.join(root, item)), `Fichier du cache PWA absent: ${item}`);
}

// All local linked scripts/styles/images that are simple static paths must exist.
const localRefs = [];
for (const element of document.querySelectorAll('script[src], link[href], img[src]')) {
  const value = element.getAttribute('src') || element.getAttribute('href');
  if (!value || value.startsWith('data:') || value.startsWith('http:') || value.startsWith('https:') || value.startsWith('#')) continue;
  localRefs.push(value.split('?')[0]);
}
for (const ref of localRefs) {
  assert.ok(fs.existsSync(path.join(root, ref)), `Ressource locale absente: ${ref}`);
}

dom.window.close();
console.log('Stabilisation v34 OK · unités · virgule décimale · taille 6,1 · accessibilité · PWA · export · IndexedDB · ressources');
