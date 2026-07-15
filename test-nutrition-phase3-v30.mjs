import assert from 'node:assert/strict';
import engine from './nutrition-engine-v30.js';

const teen={age:17,sex:'male',heightCm:185,weightKg:77,dailyMovement:'average',days:4,maxMinutes:75,activityLoad:'moderate',bodyGoal:'lean_bulk',goal:'hypertrophy',weightTrend:'stable'};
const bulk=engine.estimatePlan(teen);
assert.ok(bulk.maintenanceCalories>2400 && bulk.maintenanceCalories<3800);
assert.ok(bulk.goals.calories>bulk.maintenanceCalories);
assert.ok(bulk.goals.calories-bulk.maintenanceCalories<=200);
assert.ok(bulk.goals.protein>=120 && bulk.goals.protein<=155);
assert.ok(bulk.goals.fat>=69);
assert.equal(bulk.evidenceVersion,'MacroFlow-Nutrition-v30');

const cut=engine.estimatePlan({...teen,bodyGoal:'fat_loss'});
assert.ok(cut.maintenanceCalories-cut.goals.calories<=200);
assert.ok(cut.warnings.length>0);

const reliable=engine.recommendAdjustment({goal:'lean_bulk',youth:true,changePercent:-0.1,trackedDays:7,adherence:'high',energy:4,hunger:2,recovery:4,dataQuality:.9});
assert.equal(reliable.delta,100);
const unreliable=engine.recommendAdjustment({goal:'lean_bulk',youth:true,changePercent:-0.1,trackedDays:7,adherence:'high',energy:4,hunger:2,recovery:4,dataQuality:.5});
assert.equal(unreliable.status,'hold');
const tired=engine.recommendAdjustment({goal:'fat_loss',youth:false,changePercent:0,trackedDays:7,adherence:'high',energy:2,hunger:5,recovery:2,dataQuality:.9});
assert.equal(tired.delta,0);

const good=engine.scoreDay({totals:{calories:2950,protein:145,carbs:380,fat:75},goals:{calories:3000,protein:150,carbs:390,fat:75},meals:[{source:'manual'},{source:'manual'}]});
assert.ok(good.score>=85);
const guessed=engine.scoreDay({totals:{calories:2950,protein:145,carbs:380,fat:75},goals:{calories:3000,protein:150,carbs:390,fat:75},meals:[{source:'smart-local-scan',estimateSource:'generic'}]});
assert.ok(guessed.score<good.score);
console.log('nutrition phase 3 v30: ok');
