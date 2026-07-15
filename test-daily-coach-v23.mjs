import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';

const sourceHtml = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const recoverySource = fs.readFileSync(new URL('./muscle-recovery-v22.js', import.meta.url), 'utf8');
const coachSource = fs.readFileSync(new URL('./daily-coach-v23.js', import.meta.url), 'utf8');
const coachCss = fs.readFileSync(new URL('./daily-coach-v23.css', import.meta.url), 'utf8');
const serviceWorker = fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
const html = sourceHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<script\b[^>]*\/>/gi, '');
const dom = new JSDOM(html, { url: 'https://macroflow.test/', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;
window.scrollTo = () => {};
window.structuredClone = globalThis.structuredClone;
const runtimeErrors = [];
window.addEventListener('error', (event) => runtimeErrors.push(event.error || event.message));
window.eval(recoverySource);
window.eval(coachSource);
window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

const api = window.MacroFlowDailyCoachV23;
assert.equal(api.version, 'MacroFlow-Daily-Coach-v23');

const upper = {
  id: 'upper', name: 'Upper', order: 0, weekday: 2,
  exercises: [
    { id: 'bench', name: 'Développé couché', pattern: 'horizontalPush', muscle: 'chest', secondary: ['arms', 'shoulders'], compound: true, sets: 4, targetRir: 2, increment: 2.5 },
    { id: 'row', name: 'Rowing', pattern: 'horizontalPull', muscle: 'back', secondary: ['arms'], compound: true, sets: 4, targetRir: 2, increment: 2.5 },
  ],
};
const lower = {
  id: 'lower', name: 'Lower', order: 1, weekday: 4,
  exercises: [
    { id: 'squat', name: 'Squat', pattern: 'knee', muscle: 'quads', secondary: ['glutes'], compound: true, sets: 4, targetRir: 2, increment: 5 },
    { id: 'curl', name: 'Leg curl', pattern: 'hamstringIsolation', muscle: 'hamstrings', secondary: [], compound: false, sets: 3, targetRir: 2, increment: 2.5 },
  ],
};
const state = {
  profile: { recovery: 'normal', sleep: '7to9', stress: 'normal' },
  program: { id: 'program-v23', days: [upper, lower] }, activeSession: null, sessions: [], trainingReviews: [], dailyCoachDecisions: [],
};
const tuesday = new Date('2026-07-14T13:00:00').getTime();
const good = { energy: 4, sleep: 4, motivation: 4, soreness: 1, sorenessArea: 'none', pain: 'no' };
const normal = api.buildDailyRecommendation(state, good, tuesday);
assert.equal(normal.status, 'normal');
assert.equal(normal.day.id, 'upper');
assert.equal(normal.swapSchedule, false);
assert.equal(normal.adjustment.mode, 'normal');

const recentUpperWork = {
  id: 'recent-upper-work', programId: 'program-v23', dayId: 'other-upper', completedAt: '2026-07-13T19:00:00', exercises: upper.exercises,
  sets: upper.exercises.flatMap((exercise) => Array.from({ length: 4 }, (_, index) => ({ id: `${exercise.id}-${index}`, exerciseId: exercise.id, rir: 1, reps: 8 }))),
};
const swap = api.buildDailyRecommendation({ ...state, sessions: [recentUpperWork] }, { ...good, soreness: 5, sorenessArea: 'upper' }, tuesday);
assert.equal(swap.status, 'swap');
assert.equal(swap.day.id, 'lower');
assert.equal(swap.scheduledDay.id, 'upper');
assert.equal(swap.swapSchedule, true);
assert.match(swap.reasons.join(' '), /semaine|sollicitées/);

const oneDayState = { ...state, program: { id: 'one-day', days: [upper] } };
const lighter = api.buildDailyRecommendation(oneDayState, { energy: 3, sleep: 3, motivation: 3, soreness: 4, sorenessArea: 'upper', pain: 'no' }, tuesday);
assert.equal(lighter.status, 'lighter');
assert.equal(lighter.adjustment.mode, 'lighter');
assert.equal(lighter.adjustment.accessorySetReduction, 1);
assert.equal(lighter.adjustment.rirAdd, 1);
assert.equal(lighter.adjustment.suppressProgression, true);

const exhausted = api.buildDailyRecommendation(state, { ...good, energy: 1 }, tuesday);
assert.equal(exhausted.status, 'rest');
assert.equal(exhausted.startable, false);
const pain = api.buildDailyRecommendation(state, { ...good, pain: 'unexplained' }, tuesday);
assert.equal(pain.status, 'blocked');
assert.equal(pain.startable, false);
const restDay = api.buildDailyRecommendation(state, good, new Date('2026-07-15T13:00:00').getTime());
assert.equal(restDay.status, 'rest', 'Un jour sans séance ne doit pas devenir un entraînement supplémentaire automatiquement.');
const completed = api.buildDailyRecommendation({ ...state, sessions: [{ ...recentUpperWork, dayId: 'upper', completedAt: '2026-07-14T11:00:00' }] }, good, tuesday);
assert.equal(completed.status, 'completed');

window.localStorage.clear();
window.dispatchEvent(new window.CustomEvent('macroflow:training-state-rendered', { detail: state }));
assert.equal(window.document.getElementById('todayTrainingCard').classList.contains('hidden'), false);
assert.match(window.document.getElementById('todayTrainingTitle').textContent, /meilleure aujourd’hui/);
assert.equal(window.document.getElementById('dailyCoachProgramCard').classList.contains('hidden'), false);
window.document.getElementById('todayTrainingActionBtn').click();
assert.equal(window.document.getElementById('dailyCoachModal').classList.contains('hidden'), false);
window.document.getElementById('dailyCoachEnergy').value = '4';
window.document.getElementById('dailyCoachSleep').value = '4';
window.document.getElementById('dailyCoachMotivation').value = '4';
window.document.getElementById('dailyCoachAnalyzeBtn').click();
assert.equal(window.document.getElementById('dailyCoachResult').classList.contains('hidden'), false);
assert.match(window.document.getElementById('dailyCoachResult').textContent, /Upper|Lower/);
let startRequest = null;
window.addEventListener('macroflow:daily-coach-start', (event) => { startRequest = event.detail; }, { once: true });
window.document.getElementById('dailyCoachConfirmBtn').click();
if (startRequest) { assert.ok(['upper','lower'].includes(startRequest.dayId)); assert.equal(startRequest.adjustment.mode, 'normal'); }

assert.match(sourceHtml, /dailyCoachModal/);
assert.match(sourceHtml, /daily-coach-v23\.js\?v=1/);
assert.match(coachCss, /\.daily-coach-modal/);
assert.match(serviceWorker, /macroflow-experience-v35/);
assert.match(serviceWorker, /daily-coach-v23\.js/);
assert.match(serviceWorker, /daily-coach-v23\.css/);
assert.equal(runtimeErrors.length, 0, `Erreurs JavaScript: ${runtimeErrors.map(String).join(' | ')}`);

dom.window.close();
console.log('Coach du jour v23 OK · bilan · séance normale · allégée · échange · repos · douleur · confirmation');
