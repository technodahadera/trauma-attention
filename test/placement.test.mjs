import test from 'node:test';
import assert from 'node:assert/strict';
import {cases} from '../public/cases.js';
import {budget,zones,first,blank,used,allocate,outcome,verifyAllocation} from '../public/placement.js';
test('every case has distinct available zones and exactly one priority zone',()=>{
 for(const c of cases){const z=zones(c.id);assert.equal(z.length,4);assert.equal(new Set(z.map(x=>x.id)).size,4);assert.equal(z.filter(x=>x.category===c.key).length,1);}
});
test('placing, moving and returning cannot duplicate or lose hearts',()=>{
 let s=blank();
 s=allocate(8,s,0,'lure');assert.equal(used(s),1);
 s=allocate(8,s,0,'air');assert.equal(used(s),1);assert.equal(s[0],'air');
 s=allocate(8,s,0,null);assert.equal(used(s),0);
 assert.equal(allocate(8,s,8,'air'),null);assert.equal(allocate(8,s,0,'unknown'),null);
});
test('debrief distinguishes best, tied, underweighted and overlooked',()=>{
 assert.equal(outcome(8,['air','air','air','air','air','lure','lure','breath']).kind,'priority');
 assert.equal(outcome(8,['air','air','air','air','lure','lure','lure','lure']).kind,'tie');
 assert.equal(outcome(8,['air','air','lure','lure','lure','lure','lure','lure']).kind,'secondary');
 assert.equal(outcome(8,Array(budget).fill('lure')).kind,'missed');
});
test('teacher independently validates totals and prioritization',()=>{
 const d={version:2,team:'a1b2c3d401020304',run:'1112233445566778',id:8,allocation:{air:5,lure:2,breath:1,surround:0}};
 assert.equal(verifyAllocation(d).priorityCount,5);
 assert.equal(verifyAllocation({...d,allocation:{...d.allocation,surround:1}}),null);
 assert.equal(verifyAllocation({...d,allocation:{...d.allocation,lure:-1,surround:3}}),null);
 assert.equal(verifyAllocation({...d,allocation:{...d.allocation,air:4.5,lure:2.5}}),null);
 assert.equal(first(14).category,'X');
});
