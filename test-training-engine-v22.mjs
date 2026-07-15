import fs from 'node:fs';
import assert from 'node:assert/strict';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';
import { indexedDB, IDBKeyRange } from '/tmp/macroflow-v15-test/node_modules/fake-indexeddb/build/esm/index.js';

const sourceHtml = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const source = fs.readFileSync(new URL('./training.js', import.meta.url), 'utf8');
const html = sourceHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<script\b[^>]*\/>/gi, '');
const dom = new JSDOM(html, { url: 'https://macroflow.test/', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;
window.indexedDB = indexedDB; window.IDBKeyRange = IDBKeyRange; window.structuredClone = globalThis.structuredClone;
window.crypto.randomUUID = globalThis.crypto.randomUUID.bind(globalThis.crypto); window.scrollTo = () => {}; window.HTMLElement.prototype.scrollTo = () => {};
window.MacroFlowDelight = { haptic() {}, pulse() {} };
window.eval(source);
await new Promise((resolve) => setTimeout(resolve, 35));
const engine = window.MacroFlowTrainingEngine;

const fullEquipment = ['dumbbells', 'bench', 'barbell', 'rack', 'cable', 'smith', 'kettlebell', 'pullup', 'dipstation', 'bands', 'machine_legpress', 'machine_chestpress', 'machine_shoulderpress', 'machine_legcurl', 'machine_legextension', 'machine_calf', 'machine_hacksquat', 'machine_pendulum', 'machine_beltsquat', 'machine_tbar', 'machine_row', 'machine_assisted', 'machine_pullover', 'backextension', 'machine_lateral', 'machine_pecdeck', 'machine_preacher'];
const profile = (overrides = {}) => ({
  name: 'Athlète test', age: 29, sex: 'male', heightCm: 180, weightKg: 82, units: 'metric', experienceMonths: 24,
  consistency: 'steady2', technique: 'basic', goal: 'hypertrophy', bodyGoal: 'recomp', days: 4,
  availableDays: [1, 2, 3, 4, 5, 6, 0], maxMinutes: 75, maxConsecutive: 2, equipmentPreset: 'gym', equipment: fullEquipment,
  loadIncrement: 2.5, activityLoad: 'none', activityTypes: [], activityDays: [], style: 'mixed', variety: 'stable',
  priorities: [], movementFocus: [], likes: [], dislikes: [], recovery: 'normal', sleep: '7to9', stress: 'normal', injury: 'no', avoidPatterns: [],
  ...overrides,
});

const athlete = profile({ activityLoad: 'high', activityTypes: ['cycling'], activityDays: [2, 5] });
const program = engine.buildProgram(athlete);
assert.equal(program.evidenceVersion, 'ACSM-2026-Training-v6');
assert.equal(program.layout.activityAware, true);
assert.ok(program.layout.maxConsecutive <= athlete.maxConsecutive, 'Le moteur doit respecter le maximum de jours consécutifs quand l’horaire le permet.');
assert.equal(program.qualityReport.recoveryPassed, true, program.qualityReport.recoveryWarnings.join(' | '));
assert.equal(program.qualityReport.activityConflicts.length, 0, program.qualityReport.activityConflicts.join(' | '));
assert.ok(program.rationales.some((text) => /autres activités|demande musculaire/.test(text)));
assert.ok(program.rationales.some((text) => /premières séances servent à calibrer/.test(text)));

const rawRows = engine.templateFor(athlete).rows;
const naiveScore = engine.layoutScore([1, 2, 3, 4], rawRows, athlete);
assert.ok(program.layout.score >= naiveScore, 'La disposition choisie ne doit pas être moins bonne que les quatre premiers jours placés naïvement.');

const repeat = engine.buildProgram(athlete);
assert.deepEqual(
  repeat.days.map((day) => [day.weekday, day.name, day.exercises.map((exercise) => exercise.id)]),
  program.days.map((day) => [day.weekday, day.name, day.exercises.map((exercise) => exercise.id)]),
  'Un même profil doit produire le même plan, sans hasard caché.',
);

const manualRecovery = engine.programRecoveryReport({ days: [
  { name: 'Push composé', weekday: 1, exercises: [{ muscle: 'chest', pattern: 'horizontalPush', secondary: ['arms', 'shoulders'], sets: 4 }] },
  { name: 'Triceps direct', weekday: 2, exercises: [{ muscle: 'arms', pattern: 'triceps', secondary: [], sets: 3 }] },
] }, profile());
assert.ok(manualRecovery.warnings.some((warning) => /Triceps/.test(warning)), 'Le rapport doit compter les triceps comme muscles secondaires des développés.');

const conservative = profile({ recovery: 'variable', sleep: 'under6', stress: 'high', consistency: 'starting', technique: 'learning' });
assert.ok(engine.volumeTargetFor('chest', conservative) < engine.volumeTargetFor('chest', profile()), 'Le volume initial doit être plus prudent quand plusieurs signaux de récupération sont défavorables.');
assert.ok(engine.volumeTargetFor('chest', profile({ priorities: ['chest'] })) > engine.volumeTargetFor('chest', profile()), 'Une priorité explicite doit recevoir davantage de volume initial.');

const emptyCalibration = engine.calibrationStatus(program, []);
assert.equal(emptyCalibration.complete, false);
const calibratedSessions = Array.from({ length: program.calibration.targetSessions }, (_, index) => {
  const day = program.days[index % program.days.length];
  return {
    id: `s-${index}`, programId: program.id, dayId: day.id, completedAt: new Date(Date.UTC(2026, 6, index + 1)).toISOString(),
    sets: day.exercises.flatMap((exercise) => Array.from({ length: exercise.sets }, () => ({ exerciseId: exercise.id, rir: 2 }))),
  };
});
const calibrated = engine.calibrationStatus(program, calibratedSessions);
assert.equal(calibrated.complete, true);
assert.equal(calibrated.adherence, 100);
assert.equal(calibrated.rirCoverage, 100);

const dailyAdaptation = engine.adaptExercisesForDailyCoach([
  { id: 'bench', name: 'Bench', compound: true, sets: 3, targetRir: 2, increment: 2.5 },
  { id: 'curl', name: 'Curl', compound: false, sets: 3, targetRir: 2, increment: 1 },
], { mode: 'lighter', accessorySetReduction: 1, rirAdd: 1, suppressProgression: true }, {
  bench: { type: 'up', weight: 82.5, title: '82.5 kg proposés' },
  curl: { type: 'same', weight: 12, title: '12 kg' },
});
assert.equal(dailyAdaptation.exercises[0].sets, 3, 'Le coach du jour ne doit pas retirer un mouvement principal.');
assert.equal(dailyAdaptation.exercises[1].sets, 2, 'Une version allégée peut retirer une seule série accessoire.');
assert.equal(dailyAdaptation.exercises[0].targetRir, 3);
assert.equal(dailyAdaptation.coachTargets.bench.weight, 80, 'Une hausse de charge doit être suspendue pour cette séance seulement.');
assert.equal(dailyAdaptation.coachTargets.bench.type, 'caution');

const progressionExercise = { id: 'bench', name: 'Développé couché', sets: 3, minRep: 6, maxRep: 10, targetRir: 2, increment: 2.5 };
const legacyProgression = engine.nextPerformanceTarget(progressionExercise, Array.from({ length: 3 }, () => ({ weight: 80, reps: 10, rir: 2 })));
assert.equal(legacyProgression.type, 'up', 'Les anciennes séries sans note technique doivent conserver le comportement v23.');
assert.equal(legacyProgression.weight, 82.5);
const degradedProgression = engine.nextPerformanceTarget(progressionExercise, [
  { weight: 80, reps: 10, rir: 2, techniqueQuality: 'solid' },
  { weight: 80, reps: 10, rir: 2, techniqueQuality: 'degraded' },
  { weight: 80, reps: 10, rir: 2, techniqueQuality: 'solid' },
]);
assert.equal(degradedProgression.type, 'caution');
assert.equal(degradedProgression.weight, 80);
assert.match(degradedProgression.text, /n’augmente pas/);
const painProgression = engine.nextPerformanceTarget(progressionExercise, Array.from({ length: 3 }, (_, index) => ({ weight: 80, reps: 10, rir: 2, techniqueQuality: index === 1 ? 'pain' : 'solid' })));
assert.equal(painProgression.type, 'caution');
assert.equal(painProgression.weight, 80);
assert.match(painProgression.text, /douleur/i);
const bodyweightProgression = engine.nextPerformanceTarget({ ...progressionExercise, id: 'pushup', increment: 0 }, Array.from({ length: 3 }, () => ({ weight: 0, reps: 10, rir: 2, techniqueQuality: 'uncertain' })));
assert.equal(bodyweightProgression.type, 'caution');
assert.match(bodyweightProgression.title, /Technique/);

const swapProgram = { days: [{ id: 'upper', weekday: 2 }, { id: 'lower', weekday: 4 }] };
const swapMap = engine.effectiveWeekdayMap(swapProgram, [{ weekKey: '2026-07-13', createdAt: '2026-07-14T12:00:00Z', scheduledDayId: 'upper', chosenDayId: 'lower', swapSchedule: true }], new Date('2026-07-14T12:00:00'));
assert.equal(swapMap.lower, 2);
assert.equal(swapMap.upper, 4);

assert.ok(window.document.querySelector('[name="trainingActivityDay"]'));
assert.match(sourceHtml, /récupération musculaire et tes autres activités/);
dom.window.close();
console.log('Moteur v23 OK · déterministe · récupération · adaptation quotidienne sans modifier le plan');
