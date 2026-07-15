import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';
import { indexedDB, IDBKeyRange } from '/tmp/macroflow-v15-test/node_modules/fake-indexeddb/build/esm/index.js';

const sourceHtml = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const quickAddSource = fs.readFileSync(new URL('./quick-add-v20.js', import.meta.url), 'utf8');
const quickAddCss = fs.readFileSync(new URL('./quick-add-v20.css', import.meta.url), 'utf8');
const serviceWorker = fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
const mainMarker = '<script>(() => {';
const mainStart = sourceHtml.indexOf(mainMarker);
const mainEnd = sourceHtml.indexOf('</script>', mainStart);
const mainSource = sourceHtml.slice(mainStart + '<script>'.length, mainEnd);
const html = sourceHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<script\b[^>]*\/>/gi, '');
const dom = new JSDOM(html, { url: 'https://macroflow.test/', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;

window.indexedDB = indexedDB;
window.IDBKeyRange = IDBKeyRange;
window.HTMLElement.prototype.scrollIntoView = () => {};
window.MACROFLOW_COMMON_FOODS = [
  { name: 'Poitrine de poulet', aliases: ['poulet', 'chicken'], values: { calories: 165, protein: 31, carbs: 0, fat: 3.6 } },
  { name: 'Riz blanc cuit', aliases: ['riz'], values: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3 } },
  { name: 'Yogourt grec 0 %', aliases: ['yogourt'], values: { calories: 59, protein: 10.3, carbs: 3.6, fat: 0.4 } },
];

const runtimeErrors = [];
window.addEventListener('error', (event) => runtimeErrors.push(event.error || event.message));
window.eval(quickAddSource);
await new Promise((resolve) => setTimeout(resolve, 25));

const api = window.MacroFlowQuickAddV20;
assert.equal(api.version, 'MacroFlow-QuickAdd-v20');
assert.equal(api.currentMealType({ getHours: () => 8 }), 'breakfast');
assert.equal(api.currentMealType({ getHours: () => 12 }), 'lunch');
assert.equal(api.currentMealType({ getHours: () => 18 }), 'dinner');
assert.equal(api.currentMealType({ getHours: () => 21 }), 'snack');

const historicalMeals = [
  { id: 'a1', mealGroupId: 'meal-a', name: 'Poulet', grams: 150, calories: 248, protein: 46.5, carbs: 0, fat: 5.4, mealType: 'dinner', createdAt: '2026-07-10T18:00:00' },
  { id: 'a2', mealGroupId: 'meal-a', name: 'Riz', grams: 180, calories: 234, protein: 4.9, carbs: 50.4, fat: 0.5, mealType: 'dinner', createdAt: '2026-07-10T18:00:00' },
  { id: 'b1', mealGroupId: 'meal-b', name: 'Poulet', grams: 160, calories: 264, protein: 49.6, carbs: 0, fat: 5.8, mealType: 'dinner', createdAt: '2026-07-12T18:00:00' },
  { id: 'b2', mealGroupId: 'meal-b', name: 'Riz', grams: 200, calories: 260, protein: 5.4, carbs: 56, fat: 0.6, mealType: 'dinner', createdAt: '2026-07-12T18:00:00' },
  { id: 'c1', name: 'Banane', grams: 118, calories: 105, protein: 1.3, carbs: 27, fat: 0.4, mealType: 'snack', createdAt: '2026-07-11T16:00:00' },
];
const history = api.buildHistoryOptions(historicalMeals);
assert.equal(history.length, 2, 'Deux repas identiques doivent devenir un raccourci fréquent et la banane un raccourci séparé.');
assert.equal(history[0].uses, 2);
assert.equal(history[0].items.length, 2);
assert.match(history[0].tag, /Fréquent/);
assert.equal(history[0].items[0].grams, 160, 'Le raccourci fréquent doit reprendre la portion la plus récente.');

const search = api.searchOptions('poulet', history, window.MACROFLOW_COMMON_FOODS);
assert.ok(search.some((option) => option.label === 'Poitrine de poulet'));
const poultry = search.find((option) => option.label === 'Poitrine de poulet');
const doubled = api.scaleOption(poultry, 2);
assert.equal(doubled[0].grams, 300);
assert.equal(doubled[0].calories, 495);

const $ = (id) => window.document.getElementById(id);
const expectedStarter = ['breakfast', 'snack'].includes(api.currentMealType()) ? 'Yogourt grec 0 %' : 'Poitrine de poulet';
assert.ok($('quickAddSuggestions').textContent.includes(expectedStarter), 'Les portions de départ adaptées au moment doivent être proposées sans historique.');
$('quickAddSearch').value = 'poul';
$('quickAddSearch').dispatchEvent(new window.Event('input', { bubbles: true }));
assert.ok($('quickAddSearchResults').textContent.includes('Poitrine de poulet'));
$('quickAddSearchResults').querySelector('[data-quick-option]').click();
assert.equal($('quickAddEditor').classList.contains('hidden'), false);
assert.equal($('quickAddGrams').value, '150');

$('quickAddGrams').value = '300';
$('quickAddGrams').dispatchEvent(new window.Event('change', { bubbles: true }));
assert.equal($('quickAddGrams').value, '300', 'La portion saisie doit rester affichée après recalcul.');
$('quickAddMealType').value = 'snack';
$('quickAddMealType').dispatchEvent(new window.Event('change', { bubbles: true }));

let confirmed = null;
window.addEventListener('macroflow:quick-add-confirm', (event) => { confirmed = event.detail; }, { once: true });
$('quickAddEditor').querySelector('[data-quick-confirm]').click();
assert.equal(confirmed.mealType, 'snack');
assert.equal(confirmed.items[0].grams, 300);
assert.equal(confirmed.items[0].calories, 495);

let manualRequested = false;
window.addEventListener('macroflow:open-manual-meal', () => { manualRequested = true; }, { once: true });
$('quickAddManualBtn').click();
assert.equal(manualRequested, true, 'Le formulaire manuel doit toujours rester accessible.');

assert.match(sourceHtml, /quick-add-v20\.css\?v=1/);
assert.match(sourceHtml, /quick-add-v20\.js\?v=1/);
assert.match(sourceHtml, /macroflow:quick-add-confirm/);
assert.match(sourceHtml, /data-repeat-meal/);
assert.match(quickAddCss, /\.quick-add-hub/);
assert.match(serviceWorker, /macroflow-experience-v35/);
assert.match(serviceWorker, /quick-add-v20\.js/);
assert.equal(runtimeErrors.length, 0, `Erreurs JavaScript: ${runtimeErrors.map(String).join(' | ')}`);

const appDom = new JSDOM(html, { url: 'https://macroflow-integration.test/', runScripts: 'dangerously', pretendToBeVisual: true });
const appWindow = appDom.window;
appWindow.indexedDB = indexedDB;
appWindow.IDBKeyRange = IDBKeyRange;
appWindow.scrollTo = () => {};
appWindow.HTMLElement.prototype.scrollIntoView = () => {};
const appErrors = [];
appWindow.addEventListener('error', (event) => appErrors.push(event.error || event.message));
appWindow.eval(mainSource);
appWindow.eval(quickAddSource);
await new Promise((resolve) => setTimeout(resolve, 70));

appWindow.dispatchEvent(new appWindow.CustomEvent('macroflow:quick-add-confirm', {
  detail: {
    items: [{ name: 'Poitrine de poulet', grams: 150, calories: 248, protein: 46.5, carbs: 0, fat: 5.4 }],
    mealType: 'dinner', optionId: 'integration:poulet',
  },
}));
await new Promise((resolve) => setTimeout(resolve, 25));
assert.equal(appWindow.document.getElementById('mealCount').textContent, '1 aliment');
assert.match(appWindow.document.getElementById('mealList').textContent, /Poitrine de poulet/);
assert.match(appWindow.document.getElementById('quickAddSuggestions').textContent, /Poitrine de poulet/);
assert.equal(appErrors.length, 0, `Erreurs d’intégration: ${appErrors.map(String).join(' | ')}`);

console.log('Ajout express v20 OK · récents · fréquents · recherche · portion · moment · saisie manuelle');
