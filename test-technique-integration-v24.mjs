import fs from 'node:fs';
import assert from 'node:assert/strict';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';
import { indexedDB, IDBKeyRange } from '/tmp/macroflow-v15-test/node_modules/fake-indexeddb/build/esm/index.js';

const sourceHtml = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const trainingSource = fs.readFileSync(new URL('./training.js', import.meta.url), 'utf8');
const techniqueSource = fs.readFileSync(new URL('./exercise-technique-v24.js', import.meta.url), 'utf8');
const html = sourceHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<script\b[^>]*\/>/gi, '');
const dom = new JSDOM(html, { url: 'https://macroflow.test/', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;
window.indexedDB = indexedDB;
window.IDBKeyRange = IDBKeyRange;
window.structuredClone = globalThis.structuredClone;
window.crypto.randomUUID = globalThis.crypto.randomUUID.bind(globalThis.crypto);
window.scrollTo = () => {};
window.HTMLElement.prototype.scrollIntoView = () => {};
window.MacroFlowDelight = { haptic() {}, pulse() {} };

const profile = {
  name: 'Technique test', age: 24, ageGroup: 'adult', sex: 'male', heightCm: 178, weightKg: 76,
  experienceMonths: 4, consistency: 'steady2', technique: 'learning', level: 'beginner', goal: 'hypertrophy', bodyGoal: 'recomp',
  days: 1, maxMinutes: 75, maxConsecutive: 1, availableDays: [2], equipment: ['dumbbells', 'bench'], style: 'mixed', variety: 'stable',
  likes: [], dislikes: [], movementFocus: [], priorities: [], avoidPatterns: [], recovery: 'normal', sleep: '7to9', stress: 'normal', activityLoad: 'none', activityTypes: [], loadIncrement: 2.5,
};
const bench = { id: 'dbBench', name: 'Développé couché haltères', pattern: 'horizontalPush', muscle: 'chest', secondary: ['arms', 'shoulders'], compound: true, requires: ['dumbbells', 'bench'], style: 'free', increment: 2, sets: 2, minRep: 6, maxRep: 10, restSeconds: 90, targetRir: 2, order: 0 };
const initialState = {
  localProfile: { name: profile.name, ageGroup: 'adult', createdAt: new Date().toISOString() }, profile,
  program: { id: 'program-technique', split: 'fullbody', createdAt: new Date().toISOString(), rationales: [], evidenceVersion: 'ACSM-2026-Training-v5', days: [{ id: 'day-technique', name: 'Technique', order: 0, weekday: 2, exercises: [bench] }] },
  nutritionPlan: null, draftProfile: null, onboardingStep: 0, sessions: [], activeSession: null, sessionSummaryId: null, trainingReviews: [], trainingAdjustments: [], activeAdaptation: null, dailyCoachDecisions: [],
};

await new Promise((resolve, reject) => {
  const request = indexedDB.open('macroflow-training', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('training-state');
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
    const write = request.result.transaction('training-state', 'readwrite').objectStore('training-state').put(initialState, 'main');
    write.onsuccess = resolve;
    write.onerror = () => reject(write.error);
  };
});

const runtimeErrors = [];
window.addEventListener('error', (event) => runtimeErrors.push(event.error || event.message));
window.eval(trainingSource);
window.eval(techniqueSource);
await new Promise((resolve) => setTimeout(resolve, 55));

const click = (selector) => {
  const element = window.document.querySelector(selector);
  assert.ok(element, `Élément introuvable: ${selector}`);
  element.click();
  return element;
};
const setValue = (selector, value) => {
  const element = window.document.querySelector(selector);
  assert.ok(element, `Champ introuvable: ${selector}`);
  element.value = String(value);
  element.dispatchEvent(new window.Event('input', { bubbles: true }));
  element.dispatchEvent(new window.Event('change', { bubbles: true }));
};

click('[data-start-day="day-technique"]');
await new Promise((resolve) => setTimeout(resolve, 25));
click('.technique-guide-button');
assert.equal(window.document.getElementById('exerciseTechniqueModal').classList.contains('hidden'), false);
assert.match(window.document.getElementById('exerciseTechniqueContent').textContent, /Développé couché haltères/);
click('#exerciseTechniqueReadyBtn');

setValue('.set-weight', 24);
setValue('.set-reps', 10);
setValue('.set-rir', 2);
click('[data-technique-quality="degraded"]');
assert.equal(window.document.querySelector('.set-technique').value, 'degraded');
click('.add-training-set');
await new Promise((resolve) => setTimeout(resolve, 20));
assert.match(window.document.querySelector('.logged-set-value').textContent, /Technique dégradée/);

click('.edit-set-button');
setValue('.edit-set-technique', 'solid');
click('.save-set-button');
assert.match(window.document.querySelector('.logged-set-value').textContent, /Technique solide/);

click('[data-technique-quality="pain"]');
assert.equal(window.document.querySelector('.technique-pain-warning').classList.contains('hidden'), false);

const stored = await new Promise((resolve, reject) => {
  const request = indexedDB.open('macroflow-training', 1);
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
    const read = request.result.transaction('training-state', 'readonly').objectStore('training-state').get('main');
    read.onsuccess = () => resolve(read.result);
    read.onerror = () => reject(read.error);
  };
});
assert.equal(stored.activeSession.sets[0].techniqueQuality, 'solid');
assert.equal(runtimeErrors.length, 0, `Erreurs JavaScript: ${runtimeErrors.map(String).join(' | ')}`);

dom.window.close();
console.log('Intégration technique v24 OK · fiche · qualité par série · édition · alerte douleur');
