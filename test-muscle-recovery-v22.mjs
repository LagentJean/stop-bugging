import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';

const sourceHtml = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const source = fs.readFileSync(new URL('./muscle-recovery-v22.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('./muscle-recovery-v22.css', import.meta.url), 'utf8');
const serviceWorker = fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
const html = sourceHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<script\b[^>]*\/>/gi, '');
const dom = new JSDOM(html, { url: 'https://macroflow.test/', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;
const runtimeErrors = [];
window.addEventListener('error', (event) => runtimeErrors.push(event.error || event.message));
window.eval(source);
window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

const api = window.MacroFlowMuscleRecoveryV22;
assert.equal(api.version, 'MacroFlow-Muscle-Recovery-v22');
assert.equal(api.zoneDefinitions.length, 21);

const program = {
  days: [{ id: 'upper', exercises: [
    { id: 'pushdown', name: 'Extension triceps', muscle: 'arms', secondary: [], pattern: 'triceps' },
    { id: 'bench', name: 'Développé couché', muscle: 'chest', secondary: ['arms', 'shoulders'], pattern: 'horizontalPush' },
    { id: 'row', name: 'Rowing', muscle: 'back', secondary: ['arms'], pattern: 'horizontalPull' },
  ] }],
};
const completedAt = '2026-07-14T12:00:00Z';
const tricepsSession = {
  id: 'triceps-session', completedAt, exercises: program.days[0].exercises,
  sets: Array.from({ length: 3 }, (_, index) => ({ id: `t-${index}`, exerciseId: 'pushdown', exerciseMuscle: 'arms', exerciseSecondary: [], reps: 12, rir: 2 })),
};
const state = { profile: { recovery: 'normal', sleep: '7to9', stress: 'normal' }, program, sessions: [tricepsSession], trainingReviews: [] };
const oneHour = api.buildRecoveryModel(state, new Date('2026-07-14T13:00:00Z').getTime());
assert.equal(oneHour.triceps.status.key, 'very-high', 'Trois séries directes récentes doivent colorer les triceps en rouge.');
assert.equal(oneHour.biceps.score, 0, 'Une extension triceps ne doit pas fatiguer artificiellement les biceps.');

const twelveHours = api.buildRecoveryModel(state, new Date('2026-07-15T00:00:00Z').getTime());
assert.equal(twelveHours.triceps.status.key, 'high', 'Après douze heures, la couleur doit décroître vers l’orange.');
assert.ok(twelveHours.triceps.score < oneHour.triceps.score);
const fourDays = api.buildRecoveryModel(state, new Date('2026-07-18T12:00:00Z').getTime());
assert.equal(fourDays.triceps.status.key, 'neutral');

const compound = {
  id: 'compound', completedAt,
  sets: [
    { exerciseId: 'bench', exerciseMuscle: 'chest', exerciseSecondary: ['arms', 'shoulders'], reps: 8, rir: 2 },
    { exerciseId: 'row', exerciseMuscle: 'back', exerciseSecondary: ['arms'], reps: 8, rir: 2 },
  ],
};
const compoundModel = api.buildRecoveryModel({ ...state, sessions: [compound] }, new Date('2026-07-14T13:00:00Z').getTime());
assert.ok(compoundModel.chest.score > compoundModel.triceps.score, 'Le muscle primaire doit compter davantage que le secondaire.');
assert.ok(compoundModel.triceps.score > 0, 'Un développé doit contribuer aux triceps.');
assert.ok(compoundModel.biceps.score > 0, 'Un tirage doit contribuer aux biceps.');

const toFailure = { ...tricepsSession, sets: tricepsSession.sets.map((set) => ({ ...set, rir: 0 })) };
const failureModel = api.buildRecoveryModel({ ...state, sessions: [toFailure] }, new Date('2026-07-15T00:00:00Z').getTime());
assert.ok(failureModel.triceps.score > twelveHours.triceps.score, 'Le modèle doit conserver davantage de fatigue après des séries à l’échec.');
assert.ok(api.profileRecoveryMultiplier({ recovery: 'variable', sleep: 'under6', stress: 'high' }) > api.profileRecoveryMultiplier({ recovery: 'fast', sleep: '7to9', stress: 'low' }));

window.dispatchEvent(new window.CustomEvent('macroflow:training-state-rendered', { detail: state }));
assert.equal(window.document.querySelectorAll('.muscle-zone').length, 21);
assert.equal(window.document.querySelectorAll('.muscle-selector-button').length, 10);
assert.match(window.document.getElementById('muscleRecoveryOverview').textContent, /Triceps/);
window.document.querySelector('[data-muscle="triceps"]').click();
assert.match(window.document.getElementById('muscleRecoveryDetail').textContent, /Triceps/);
assert.match(window.document.getElementById('muscleRecoveryDetail').textContent, /Séries pondérées/);

assert.match(sourceHtml, /data-training-tab="recovery"/);
assert.match(sourceHtml, /muscle-map-body-v22\.png/);
assert.match(sourceHtml, /muscle-recovery-v22\.js\?v=34/);
assert.match(css, /\.muscle-zone/);
assert.match(serviceWorker, /macroflow-experience-v35/);
assert.match(serviceWorker, /muscle-map-body-v22\.png/);
assert.match(serviceWorker, /muscle-recovery-v22\.js/);
assert.ok(fs.statSync(new URL('./muscle-map-body-v22.png', import.meta.url)).size > 100000);
assert.equal(runtimeErrors.length, 0, `Erreurs JavaScript: ${runtimeErrors.map(String).join(' | ')}`);

dom.window.close();
console.log('Récupération v22 OK · face/dos · muscles interactifs · décroissance · RIR · prudence');
