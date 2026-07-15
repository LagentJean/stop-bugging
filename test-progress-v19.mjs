import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('./progress-v14.js', import.meta.url), 'utf8');
const context = {
  window: {},
  console,
  Intl,
  Date,
  Math,
  Number,
  String,
  Map,
  Set,
  Array,
  Object,
};
vm.createContext(context);
vm.runInContext(source, context, { filename: 'progress-v14.js' });

const api = context.window.MacroFlowProgressV19;
assert.equal(api.version, 'MacroFlow-Progress-v19');

const now = new Date('2026-07-13T12:00:00');
const program = {
  days: [{
    id: 'day-a',
    exercises: [
      { id: 'bench', name: 'Développé couché', muscle: 'chest', secondary: ['arms'], sets: 3 },
      { id: 'row', name: 'Rowing', muscle: 'back', secondary: ['arms'], sets: 3 },
    ],
  }],
};

function exerciseSets(exerciseId, exerciseName, weight, count = 3) {
  return Array.from({ length: count }, (_, index) => ({
    exerciseId,
    exerciseName,
    exerciseMuscle: exerciseId === 'bench' ? 'chest' : 'back',
    weight: weight - index,
    reps: 8,
    rir: 2,
  }));
}

function session(date, benchWeight, rowWeight, setsPerExercise = 3) {
  return {
    id: date,
    dayId: 'day-a',
    name: 'Haut du corps',
    completedAt: `${date}T18:00:00`,
    sets: [
      ...exerciseSets('bench', 'Développé couché', benchWeight, setsPerExercise),
      ...exerciseSets('row', 'Rowing', rowWeight, setsPerExercise),
    ],
  };
}

function model(sessions) {
  return api.buildProgressModel({ program, sessions }, {}, 4, now);
}

const empty = api.summarizeProgress(model([]));
assert.equal(empty.tone, 'new');
assert.match(empty.title, /première séance/i);

const learning = api.summarizeProgress(model([session('2026-07-01', 60, 50)]));
assert.equal(learning.tone, 'learning');
assert.equal(learning.comparableCount, 0);

const positive = api.summarizeProgress(model([
  session('2026-07-01', 60, 50),
  session('2026-07-08', 65, 55),
]));
assert.equal(positive.tone, 'positive');
assert.equal(positive.improvedCount, 2);
assert.equal(positive.declinedCount, 0);
assert.equal(positive.comparableCount, 2);

const lowAdherence = api.summarizeProgress(model([
  session('2026-07-01', 60, 50, 1),
  session('2026-07-08', 65, 55, 1),
]));
assert.equal(lowAdherence.tone, 'attention');
assert.equal(lowAdherence.label, 'Priorité à la régularité');

const declining = api.summarizeProgress(model([
  session('2026-07-01', 65, 55),
  session('2026-07-08', 60, 50),
]));
assert.equal(declining.tone, 'attention');
assert.equal(declining.declinedCount, 2);
assert.match(declining.title, /baisse/i);

const steady = api.summarizeProgress(model([
  session('2026-07-01', 60, 50),
  session('2026-07-08', 60, 50),
]));
assert.equal(steady.tone, 'steady');
assert.equal(steady.stableCount, 2);

const html = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
assert.match(source, /data-v19-panel="summary"/);
assert.match(source, /data-v19-panel="exercise"/);
assert.match(source, /data-v19-panel="analysis"/);
assert.match(html, /class="card v19-support-disclosure"/);
assert.match(html, /progress-v14\.js\?v=34/);

const serviceWorker = fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
assert.match(serviceWorker, /macroflow-experience-v35/);

console.log('Progression v19: résumés, prudence des tendances et hiérarchie mobile validés.');
