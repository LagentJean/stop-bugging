import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';

const root = process.cwd();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'experience-v35.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'experience-v35.css'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

assert.match(html, /experience-v35\.css\?v=35/);
assert.match(html, /experience-v35\.js\?v=35/);
assert.match(sw, /macroflow-experience-v35/);
assert.match(sw, /experience-v35\.css/);
assert.match(sw, /experience-v35\.js/);
assert.match(css, /flow-core-card/);
assert.match(css, /v35-program-spotlight/);
assert.match(css, /v35-help/);
assert.match(js, /const VERSION = 35/);
assert.match(js, /MacroFlowExperienceV35/);

const dom = new JSDOM(html, { url: 'https://macroflow.test/', runScripts: 'outside-only', pretendToBeVisual: true });
const { window } = dom;
window.MacroFlowDelight = { haptic() {} };
window.eval(js);
window.document.dispatchEvent(new window.Event('DOMContentLoaded', { bubbles: true }));
await new Promise((resolve) => setTimeout(resolve, 20));
const document = window.document;

assert.ok(document.querySelector('.flow-core-card'), 'Le nouveau Flow Core doit remplacer l’ancien cercle.');
assert.ok(document.getElementById('flowCoreProgress'));
assert.ok(document.getElementById('flowCaloriesNow'));
assert.ok(document.querySelector('.v35-macro-details'));
assert.equal(document.querySelector('.tab[data-tab="scan"] small')?.textContent, 'Scanner');
assert.equal(document.querySelector('.tab[data-tab="workout"] small')?.textContent, 'Entraînement');
assert.ok(document.querySelector('.tab[data-tab="home"] .mf-icon'));
assert.ok(document.querySelector('.v35-time-badge'));
assert.ok(document.querySelectorAll('.v35-help').length >= 10);
assert.ok(document.querySelectorAll('.v35-optional-picker').length >= 3);
assert.ok(document.querySelector('.v35-equipment-details'));

const homeOrder = [...document.querySelector('[data-view="home"]').children].map((el) => el.id || el.className);
assert.match(String(homeOrder[0]), /flow-core-card/);
assert.match(String(homeOrder[2]), /quick-actions/);
assert.ok(homeOrder.indexOf('momentumCard') > homeOrder.indexOf('mealList'), 'La gamification doit venir après le journal.');

window.dispatchEvent(new window.CustomEvent('macroflow:general-state-rendered', { detail: {
  goals: { calories: 3000, protein: 170, carbs: 400, fat: 80 },
  meals: [{ date: (() => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; })(), calories: 1200, protein: 80, carbs: 140, fat: 35 }],
} }));
await new Promise((resolve) => setTimeout(resolve, 10));
assert.equal(document.getElementById('flowCaloriesGoal')?.textContent, 'sur 3 000 kcal');
assert.match(document.getElementById('flow-protein-text')?.textContent || '', /80.*170/);

const program = { id: 'program-v35', days: [
  { id: 'day1', name: 'Upper A', weekday: new Date().getDay(), exercises: [{ sets: 3 }, { sets: 3 }] },
  { id: 'day2', name: 'Lower A', weekday: (new Date().getDay() + 2) % 7, exercises: [{ sets: 4 }] },
] };
document.getElementById('programDays').innerHTML = '<div class="day-card"><div class="day-head"><b>Lundi · Upper A</b><span>60–70 min</span></div><div class="exercise-line">Test</div><button class="start-day" data-start-day="day1">Commencer</button></div><div class="day-card"><div class="day-head"><b>Mercredi · Lower A</b><span>55–65 min</span></div><div class="exercise-line">Test</div><button class="start-day" data-start-day="day2">Commencer</button></div>';
document.getElementById('programSummary').classList.remove('hidden');
window.dispatchEvent(new window.CustomEvent('macroflow:training-state-rendered', { detail: { program } }));
await new Promise((resolve) => setTimeout(resolve, 20));
assert.ok(document.getElementById('v35ProgramSpotlight'));
assert.equal(document.querySelectorAll('#programDays details.v35-day-card').length, 2);
assert.ok(document.querySelector('#programDays details.v35-day-card[open]'));

assert.equal(document.documentElement.lang, 'fr');
window.MacroFlowExperienceV35.destroy();
dom.window.close();
console.log('v35 OK · Flow Core · accueil priorisé · onboarding simplifié · programme repliable · français · icônes');
