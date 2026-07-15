import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';
import { indexedDB, IDBKeyRange } from '/tmp/macroflow-v15-test/node_modules/fake-indexeddb/build/esm/index.js';

const sourceHtml = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const trainingSource = fs.readFileSync(new URL('./training.js', import.meta.url), 'utf8');
const html = sourceHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<script\b[^>]*\/>/gi, '');
const dom = new JSDOM(html, { url: 'https://macroflow.test/', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;
window.indexedDB = indexedDB; window.IDBKeyRange = IDBKeyRange; window.structuredClone = globalThis.structuredClone;
window.crypto.randomUUID = globalThis.crypto.randomUUID.bind(globalThis.crypto); window.scrollTo = () => {}; window.HTMLElement.prototype.scrollIntoView = () => {};
window.MacroFlowDelight = { haptic() {}, pulse() {} };

const profile = {
  name: 'Coach test', age: 25, ageGroup: 'adult', sex: 'male', heightCm: 178, weightKg: 76,
  experienceMonths: 18, consistency: 'steady2', technique: 'basic', level: 'intermediate', goal: 'hypertrophy', bodyGoal: 'recomp',
  days: 2, maxMinutes: 75, maxConsecutive: 2, availableDays: [2, 4], equipment: ['dumbbells', 'bench'], style: 'mixed', variety: 'stable',
  likes: [], dislikes: [], movementFocus: [], priorities: [], avoidPatterns: [], recovery: 'normal', sleep: '7to9', stress: 'normal', activityLoad: 'none', activityTypes: [], loadIncrement: 2.5,
};
const bench = { id: 'bench', name: 'Développé couché haltères', pattern: 'horizontalPush', muscle: 'chest', secondary: ['arms', 'shoulders'], compound: true, requires: ['dumbbells', 'bench'], style: 'free', increment: 2.5, sets: 3, minRep: 6, maxRep: 10, restSeconds: 120, targetRir: 2, order: 0 };
const curl = { id: 'curl', name: 'Curl haltères', pattern: 'biceps', muscle: 'arms', secondary: [], compound: false, requires: ['dumbbells'], style: 'free', increment: 1, sets: 3, minRep: 8, maxRep: 12, restSeconds: 75, targetRir: 2, order: 1 };
const initialState = {
  localProfile: { name: profile.name, ageGroup: 'adult', createdAt: new Date().toISOString() }, profile,
  program: { id: 'program-coach', split: 'upperlower', createdAt: new Date().toISOString(), rationales: [], evidenceVersion: 'ACSM-2026-Training-v5', days: [{ id: 'upper', name: 'Upper', order: 0, weekday: 2, exercises: [bench, curl] }, { id: 'lower', name: 'Lower', order: 1, weekday: 4, exercises: [bench] }] },
  nutritionPlan: null, draftProfile: null, onboardingStep: 0, sessions: [], activeSession: null, sessionSummaryId: null, trainingReviews: [], trainingAdjustments: [], activeAdaptation: null, dailyCoachDecisions: [],
};

await new Promise((resolve, reject) => {
  const request = indexedDB.open('macroflow-training', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('training-state');
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
    const write = request.result.transaction('training-state', 'readwrite').objectStore('training-state').put(initialState, 'main');
    write.onsuccess = resolve; write.onerror = () => reject(write.error);
  };
});

const runtimeErrors = [];
window.addEventListener('error', (event) => runtimeErrors.push(event.error || event.message));
window.eval(trainingSource);
await new Promise((resolve) => setTimeout(resolve, 50));
window.dispatchEvent(new window.CustomEvent('macroflow:daily-coach-start', { detail: {
  dayId: 'lower', scheduledDayId: 'upper', swapSchedule: true, dateKey: '2026-07-14', weekKey: '2026-07-13',
  adjustment: { mode: 'lighter', accessorySetReduction: 1, rirAdd: 1, suppressProgression: true }, reasons: ['Fatigue du haut du corps.'],
} }));
await new Promise((resolve) => setTimeout(resolve, 55));

assert.equal(window.document.getElementById('activeSession').classList.contains('hidden'), false);
assert.match(window.document.querySelector('.session-daily-coach-banner').textContent, /Version allégée confirmée/);
assert.match(window.document.querySelector('.focused-exercise-card').textContent, /cible 3 RIR/);

const stored = await new Promise((resolve, reject) => {
  const request = indexedDB.open('macroflow-training', 1);
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
    const read = request.result.transaction('training-state', 'readonly').objectStore('training-state').get('main');
    read.onsuccess = () => resolve(read.result); read.onerror = () => reject(read.error);
  };
});
assert.equal(stored.dailyCoachDecisions.length, 1);
assert.equal(stored.dailyCoachDecisions[0].swapSchedule, true);
assert.equal(stored.activeSession.dailyCoach.mode, 'lighter');
assert.equal(stored.activeSession.dailyCoach.swapSchedule, true);
assert.equal(stored.activeSession.exercises[0].targetRir, 3);
assert.equal(initialState.program.days[1].exercises[0].targetRir, 2, 'Le programme permanent ne doit pas être muté.');
assert.equal(runtimeErrors.length, 0, `Erreurs JavaScript: ${runtimeErrors.map(String).join(' | ')}`);

dom.window.close();
console.log('Intégration coach v23 OK · confirmation · échange hebdomadaire · séance temporaire · programme intact');
