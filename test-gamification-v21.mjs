import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';
import { indexedDB, IDBKeyRange } from '/tmp/macroflow-v15-test/node_modules/fake-indexeddb/build/esm/index.js';

const sourceHtml = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const source = fs.readFileSync(new URL('./gamification-v21.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('./gamification-v21.css', import.meta.url), 'utf8');
const serviceWorker = fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
const html = sourceHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<script\b[^>]*\/>/gi, '');
const dom = new JSDOM(html, { url: 'https://macroflow.test/', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;

window.indexedDB = indexedDB;
window.IDBKeyRange = IDBKeyRange;
window.localStorage.setItem('macroflow.momentum.v21', JSON.stringify({ initialized: true, badges: [], level: 1 }));
const runtimeErrors = [];
window.addEventListener('error', (event) => runtimeErrors.push(event.error || event.message));
window.eval(source);
await new Promise((resolve) => setTimeout(resolve, 35));

const api = window.MacroFlowGamificationV21;
assert.equal(api.version, 'MacroFlow-Gamification-v21');

const meal = (date, group, type, index) => ({
  id: `${date}-${group}-${index}`, date, createdAt: `${date}T12:00:00`, mealGroupId: group,
  mealType: type, name: 'Repas test', calories: 400, protein: 30, carbs: 40, fat: 12,
});
const meals = [
  meal('2026-07-14', 'a', 'breakfast', 1), meal('2026-07-14', 'b', 'dinner', 2),
  meal('2026-07-13', 'c', 'breakfast', 3), meal('2026-07-13', 'd', 'lunch', 4),
  meal('2026-07-11', 'e', 'lunch', 5), meal('2026-07-11', 'f', 'dinner', 6),
];
const general = {
  nutritionPlan: { calories: 2400, protein: 170 }, meals,
  weighIns: [{ date: '2026-07-14', value: 80 }],
  checkIns: [{ createdAt: '2026-07-13T19:00:00', note: 'Bilan nutrition' }],
};
const program = {
  days: [{
    id: 'day-1', weekday: 2, name: 'Haut du corps',
    exercises: [{ id: 'bench', sets: 4 }, { id: 'row', sets: 3 }, { id: 'raise', sets: 3 }],
  }],
};
const training = {
  program,
  sessions: [{
    id: 'session-1', dayId: 'day-1', completedAt: '2026-07-14T18:00:00',
    sets: Array.from({ length: 8 }, (_, index) => ({ id: `set-${index}`, weight: 50, reps: 10 })),
  }],
  trainingReviews: [{ createdAt: '2026-07-13T20:00:00', note: 'Bilan entraînement' }],
  activeSession: null,
};
const now = new Date('2026-07-14T12:00:00');
const model = api.buildModel(general, training, now);

assert.deepEqual(JSON.parse(JSON.stringify(model.sourcePoints)), {
  nutrition: 105, training: 110, reflection: 80, markers: 65,
});
assert.equal(model.points, 360);
assert.equal(model.level.level, 2);
assert.equal(model.level.current, 180);
assert.equal(model.level.requirement, 220);
assert.equal(model.streak.streak, 3);
assert.equal(model.streak.graceUsed, true, 'Une seule journée manquée doit être protégée.');
assert.equal(model.missions.find((mission) => mission.id === 'nutrition').complete, true);
assert.equal(model.missions.find((mission) => mission.id === 'training').complete, true);
assert.equal(model.missions.find((mission) => mission.id === 'training').rewardText, '+110 XP acquis');
assert.equal(model.missions.find((mission) => mission.id === 'reflection').complete, true);
assert.equal(model.missions.find((mission) => mission.id === 'reflection').rewardText, '+95 XP acquis');
assert.equal(model.achievements.find((badge) => badge.id === 'three_streak').unlocked, true);
assert.equal(model.achievements.find((badge) => badge.id === 'first_session').unlocked, true);
assert.equal(model.achievements.find((badge) => badge.id === 'first_review').unlocked, true);

const repeatedIngredients = Array.from({ length: 20 }, (_, index) => meal('2026-07-14', 'a', 'dinner', 100 + index));
const repeatedModel = api.buildModel({ ...general, meals: [...meals, ...repeatedIngredients] }, training, now);
assert.equal(repeatedModel.points, model.points, 'Multiplier les ingrédients d’un même repas ne doit pas donner plus de points.');
const extraSets = Array.from({ length: 30 }, (_, index) => ({ id: `extra-${index}`, weight: 50, reps: 10 }));
const extraSetModel = api.buildModel(general, { ...training, sessions: [{ ...training.sessions[0], sets: extraSets }] }, now);
assert.equal(extraSetModel.sourcePoints.training, 110, 'Une séance ne doit pas accumuler des points à l’infini par série.');

const malformedModel = api.buildModel({ meals: [{ id: 'bad' }], weighIns: [{ value: 80 }], checkIns: [{}] }, { sessions: [{ completedAt: 'invalide' }] }, now);
assert.equal(malformedModel.points, 0, 'Les anciennes entrées incomplètes ne doivent pas devenir des actions du jour.');

window.dispatchEvent(new window.CustomEvent('macroflow:general-state-rendered', { detail: general }));
window.dispatchEvent(new window.CustomEvent('macroflow:training-state-rendered', { detail: training }));
assert.equal(window.document.getElementById('levelText').textContent, 'Niv. 2');
assert.equal(window.document.getElementById('xpStat').textContent, '360');
assert.equal(window.document.getElementById('streakStat').textContent, '3');
assert.match(window.document.getElementById('momentumMissions').textContent, /Suivre deux moments de repas/);
assert.match(window.document.getElementById('momentumBadges').textContent, /Premier élan/);
assert.equal(window.document.getElementById('momentumCelebration').classList.contains('hidden'), false, 'Un nouveau badge doit produire une célébration discrète.');
window.document.getElementById('momentumCelebrationClose').click();
assert.equal(window.document.getElementById('momentumCelebration').classList.contains('hidden'), true);

assert.match(sourceHtml, /gamification-v21\.css\?v=1/);
assert.match(sourceHtml, /gamification-v21\.js\?v=1/);
assert.match(css, /\.momentum-card/);
assert.match(serviceWorker, /macroflow-experience-v35/);
assert.match(serviceWorker, /gamification-v21\.js/);
assert.equal(runtimeErrors.length, 0, `Erreurs JavaScript: ${runtimeErrors.map(String).join(' | ')}`);

console.log('Élan v21 OK · XP honnêtes · série protégée · missions · badges · anti-spam');
