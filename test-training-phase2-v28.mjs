import fs from 'node:fs';
import assert from 'node:assert/strict';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';
import { indexedDB, IDBKeyRange } from '/tmp/macroflow-v15-test/node_modules/fake-indexeddb/build/esm/index.js';

const sourceHtml = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const trainingSource = fs.readFileSync(new URL('./training.js', import.meta.url), 'utf8');
const coachSource = fs.readFileSync(new URL('./daily-coach-v23.js', import.meta.url), 'utf8');
const html = sourceHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<script\b[^>]*\/>/gi, '');
const dom = new JSDOM(html, { url: 'https://macroflow.test/', runScripts: 'dangerously', pretendToBeVisual: true });
const { window } = dom;
window.indexedDB = indexedDB; window.IDBKeyRange = IDBKeyRange; window.structuredClone = globalThis.structuredClone;
window.crypto.randomUUID = globalThis.crypto.randomUUID.bind(globalThis.crypto); window.scrollTo = () => {}; window.HTMLElement.prototype.scrollTo = () => {};
window.MacroFlowDelight = { haptic() {}, pulse() {} };
window.eval(trainingSource); window.eval(coachSource);
await new Promise((resolve) => setTimeout(resolve, 50));
const engine = window.MacroFlowTrainingEngine;
const coach = window.MacroFlowDailyCoachV23;
assert.ok(engine && coach, 'Les moteurs entraînement et coach doivent être disponibles.');

const equipment = ['dumbbells','bench','barbell','rack','cable','smith','kettlebell','pullup','dipstation','bands','machine_legpress','machine_chestpress','machine_shoulderpress','machine_legcurl','machine_legextension','machine_calf','machine_hacksquat','machine_pendulum','machine_beltsquat','machine_tbar','machine_row','machine_assisted','machine_pullover','backextension','machine_lateral','machine_pecdeck','machine_preacher'];
const base = { name:'Vincent', age:17, ageGroup:'teen', sex:'male', heightCm:185, weightKg:77, units:'metric', experienceMonths:24, consistency:'steady2', technique:'basic', goal:'hypertrophy', bodyGoal:'lean_bulk', days:4, availableDays:[1,2,4,5], maxMinutes:75, maxConsecutive:2, equipmentPreset:'gym', equipment, loadIncrement:2.5, activityLoad:'none', activityTypes:[], activityDays:[], style:'mixed', variety:'stable', priorities:[], movementFocus:[], likes:[], dislikes:[], recovery:'normal', sleep:'7to9', stress:'normal', injury:'no', avoidPatterns:[] };
const program = engine.buildProgram(base);
assert.equal(program.days.length, 4);
assert.ok(program.days.every((day) => base.availableDays.includes(day.weekday)), 'Chaque séance doit rester sur un jour disponible.');
assert.ok(program.days.every((day) => engine.estimateMinutes(day.exercises, base) <= base.maxMinutes), 'Chaque séance doit respecter la durée maximale.');
assert.equal(program.qualityReport.recoveryPassed, true, program.qualityReport.recoveryWarnings?.join(' | '));

const serialized = JSON.stringify(program);
const light = engine.adaptExercisesForDailyCoach(program.days[0].exercises, { mode:'lighter', accessorySetReduction:1, rirAdd:1, suppressProgression:true }, {});
assert.equal(JSON.stringify(program), serialized, 'Une adaptation quotidienne ne doit jamais modifier le programme enregistré.');
assert.ok(light.exercises.length === program.days[0].exercises.length, 'La version allégée conserve tous les exercices.');
assert.ok(light.exercises.every((exercise) => exercise.targetRir >= (program.days[0].exercises.find((x) => x.id === exercise.id)?.targetRir || 0)));

const dates = [new Date('2026-07-13T12:00:00'), new Date('2026-07-14T12:00:00'), new Date('2026-07-19T12:00:00')];
for (const date of dates) {
  const map = engine.effectiveWeekdayMap(program, [], date);
  assert.equal(Object.keys(map).length, program.days.length, 'La carte hebdomadaire doit rester stable quel que soit le jour courant.');
}
const first = program.days[0], second = program.days[1];
const weekKey = engine.localWeekKey(new Date('2026-07-14T12:00:00'));
const swapped = engine.effectiveWeekdayMap(program, [{ weekKey, createdAt:'2026-07-14T12:00:00', scheduledDayId:first.id, chosenDayId:second.id, swapSchedule:true }], new Date('2026-07-14T12:00:00'));
assert.equal(swapped[second.id], first.weekday);
assert.equal(swapped[first.id], second.weekday);
assert.equal(JSON.stringify(program), serialized, 'Un échange hebdomadaire ne doit pas réécrire le plan de base.');

const state = { profile:base, program, sessions:[], trainingReviews:[], dailyCoachDecisions:[] };
const normal = coach.buildDailyRecommendation(state, { energy:4, sleep:4, motivation:4, soreness:1, sorenessArea:'none', pain:'no' }, new Date('2026-07-14T12:00:00').getTime());
assert.ok(['normal','rest','swap'].includes(normal.status), `Statut inattendu: ${normal.status}`);
const blocked = coach.buildDailyRecommendation(state, { energy:4, sleep:4, motivation:4, soreness:1, sorenessArea:'none', pain:'unexplained' }, new Date('2026-07-14T12:00:00').getTime());
assert.equal(blocked.status, 'blocked');
assert.equal(blocked.startable, false);
assert.match(blocked.title, /Douleur/i);
const tired = coach.buildDailyRecommendation(state, { energy:1, sleep:1, motivation:2, soreness:4, sorenessArea:'full', pain:'no' }, new Date('2026-07-14T12:00:00').getTime());
assert.ok(['lighter','swap','rest'].includes(tired.status));
if (tired.startable) assert.equal(tired.adjustment.suppressProgression, true);

const exercise = { id:'bench_press', name:'Développé couché', sets:3, minRep:6, maxRep:10, targetRir:2, increment:2.5 };
assert.equal(engine.nextPerformanceTarget(exercise, [{weight:80,reps:10,rir:2,techniqueQuality:'solid'},{weight:80,reps:10,rir:2,techniqueQuality:'solid'},{weight:80,reps:10,rir:2,techniqueQuality:'solid'}]).type, 'up');
assert.equal(engine.nextPerformanceTarget(exercise, [{weight:80,reps:10,rir:2,techniqueQuality:'solid'},{weight:80,reps:10,rir:2,techniqueQuality:'pain'},{weight:80,reps:10,rir:2,techniqueQuality:'solid'}]).type, 'caution');
assert.equal(engine.nextPerformanceTarget(exercise, [{weight:80,reps:10},{weight:80,reps:10},{weight:80,reps:10}]).type, 'missing');

assert.match(sourceHtml, /MacroFlow-PWA-v35-Experience/);
assert.match(fs.readFileSync(new URL('./sw.js', import.meta.url), 'utf8'), /macroflow-experience-v35/);
dom.window.close();
console.log('Phase 2 entraînement v28 OK · programme stable · durée · récupération · douleur · échanges · progression · cache');
