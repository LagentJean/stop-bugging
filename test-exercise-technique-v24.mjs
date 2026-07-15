import fs from 'node:fs';
import assert from 'node:assert/strict';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';
import { indexedDB, IDBKeyRange } from '/tmp/macroflow-v15-test/node_modules/fake-indexeddb/build/esm/index.js';

const sourceHtml = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const trainingSource = fs.readFileSync(new URL('./training.js', import.meta.url), 'utf8');
const techniqueSource = fs.readFileSync(new URL('./exercise-technique-v24.js', import.meta.url), 'utf8');
const serviceWorker = fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
const html = sourceHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<script\b[^>]*\/>/gi, '');
const dom = new JSDOM(html, { url: 'https://macroflow.test/', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;
window.indexedDB = indexedDB;
window.IDBKeyRange = IDBKeyRange;
window.structuredClone = globalThis.structuredClone;
window.crypto.randomUUID = globalThis.crypto.randomUUID.bind(globalThis.crypto);
window.scrollTo = () => {};
window.HTMLElement.prototype.scrollTo = () => {};
window.HTMLElement.prototype.scrollIntoView = () => {};
window.MacroFlowDelight = { haptic() {}, pulse() {} };

const runtimeErrors = [];
window.addEventListener('error', (event) => runtimeErrors.push(event.error || event.message));
window.eval(trainingSource);
window.eval(techniqueSource);
await new Promise((resolve) => setTimeout(resolve, 45));

const engine = window.MacroFlowTrainingEngine;
const coach = window.MacroFlowExerciseTechniqueV24;
assert.equal(coach.version, '24.0.0');
assert.equal(Object.keys(coach.patternGuides).length, 16, 'Les 16 familles de mouvements doivent avoir une fiche.');
assert.equal(Object.keys(engine.exerciseCatalog).length, 116, 'Le catalogue testé doit contenir les 116 exercices v24.');

for (const exercise of Object.values(engine.exerciseCatalog)) {
  const guide = coach.buildTechniqueGuide(exercise, { level: 'beginner', technique: 'learning', experienceMonths: 2 });
  assert.equal(guide.exerciseId, exercise.id);
  assert.ok(guide.goal.length >= 20, `${exercise.id}: objectif manquant`);
  assert.equal(guide.cues.length, 3, `${exercise.id}: exactement trois repères rapides sont attendus`);
  assert.ok(guide.setup.length >= 2, `${exercise.id}: préparation insuffisante`);
  assert.ok(guide.execution.length >= 2, `${exercise.id}: exécution insuffisante`);
  assert.ok(guide.mistakes.length >= 2, `${exercise.id}: erreurs fréquentes insuffisantes`);
  assert.ok(guide.safety.length >= 30, `${exercise.id}: consigne de sécurité insuffisante`);
  assert.match(guide.disclaimer, /sans analyse vidéo ni diagnostic/);
}

for (const id of ['deadlift', 'squat', 'bench', 'dip', 'nordicCurl', 'abWheel', 'kettlebellSwing']) {
  const guide = coach.buildTechniqueGuide(engine.exerciseCatalog[id], { technique: 'learning', level: 'beginner' });
  assert.ok(guide.specific.length >= 1, `${id}: consigne propre à la variante requise`);
}
assert.equal(coach.buildTechniqueGuide(engine.exerciseCatalog.deadlift, { level: 'beginner' }).highSkill, true);
assert.match(coach.buildTechniqueGuide(engine.exerciseCatalog.deadlift, { level: 'beginner' }).levelNote, /Mouvement technique/);

window.dispatchEvent(new window.CustomEvent('macroflow:open-technique-guide', { detail: { exercise: engine.exerciseCatalog.deadlift, profile: { level: 'beginner' } } }));
assert.equal(window.document.getElementById('exerciseTechniqueModal').classList.contains('hidden'), false);
assert.match(window.document.getElementById('exerciseTechniqueContent').textContent, /Soulevé de terre/);
assert.match(window.document.getElementById('exerciseTechniqueContent').textContent, /3 repères pendant la série/);
assert.equal(window.document.querySelectorAll('.technique-cues article').length, 3);
window.document.getElementById('exerciseTechniqueReadyBtn').click();
assert.equal(window.document.getElementById('exerciseTechniqueModal').classList.contains('hidden'), true);

assert.match(sourceHtml, /exercise-technique-v24\.css\?v=1/);
assert.match(sourceHtml, /exercise-technique-v24\.js\?v=1/);
assert.match(serviceWorker, /macroflow-experience-v35/);
assert.match(serviceWorker, /exercise-technique-v24\.css/);
assert.match(serviceWorker, /exercise-technique-v24\.js/);
assert.equal(runtimeErrors.length, 0, `Erreurs JavaScript: ${runtimeErrors.map(String).join(' | ')}`);

dom.window.close();
console.log('Coach technique v24 OK · 116 exercices · 16 familles · fiche interactive · sécurité honnête');
