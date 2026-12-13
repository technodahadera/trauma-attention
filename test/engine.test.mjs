import test from 'node:test';
import assert from 'node:assert/strict';
import {cases} from '../public/cases.js';
import {fresh,play,deck,current,verifiedReport,maxHearts} from '../public/engine.js';
test('all 20 scenarios are reachable and end after the priority finding',()=>{
 assert.equal(new Set(deck()).size,20);
 for(const c of cases){let s=fresh(c.id);while(s.status==='active')s=play(s,current(s)).state;assert.equal(s.status,'done',c.t);assert.equal(s.events.at(-1).choice,c.key);assert.equal(s.hearts,maxHearts-s.events.length);assert.equal(play(s,'A'),null);}
});
test('catastrophic bleeding is checked ahead of A',()=>{const s=fresh(3);assert.equal(current(s),'X');assert.equal(play(s,'A').state.hearts,6);assert.equal(play(s,'X').state.status,'done');});
test('eye trap does not advance, and reaches debrief at zero',()=>{let s=fresh(8);for(let i=0;i<4;i++)s=play(s,'trap').state;assert.equal(s.status,'empty');assert.equal(s.step,0);assert.equal(play(s,'A'),null);});
test('teacher derives the count and discards invalid or impossible answers',()=>{const r={team:'1234567890abcdef',run:'fedcba0987654321',id:8,choices:['trap','A']};assert.equal(verifiedReport(r).hearts,5);assert.equal(verifiedReport({...r,choices:['A','B']}),null);assert.equal(verifiedReport({...r,team:'שם אמיתי'}),null);});
test('the ten supplied photographs are used first without duplicates',()=>{
 const photos=cases.filter(c=>c.photo);
 assert.equal(photos.length,10);
 assert.equal(new Set(photos.map(c=>c.photo)).size,10);
 for(const id of deck().slice(0,10))assert.ok(cases.find(c=>c.id===id).photo);
});
