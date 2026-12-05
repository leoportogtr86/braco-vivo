import test from 'node:test';
import assert from 'node:assert/strict';
import {SCALES,CHORDS,TUNING,pitch,pc,nameOf,frequency,scaleNotes,chordNotes,identify,validState,initialState,keyOf} from './music.js';

test('standard guitar tuning and octaves',()=>{
 assert.deepEqual(TUNING.map(m=>nameOf(m)),['E','A','D','G','B','E']);
 assert.equal(frequency(69),440);
 TUNING.forEach((m,s)=>{assert.equal(pitch({s,f:12}),m+12);assert.ok(Math.abs(frequency(m+12)-2*frequency(m))<1e-9);});
 assert.equal(nameOf(pitch({s:0,f:5})),'A');
 assert.equal(nameOf(pitch({s:5,f:8})),'C');
});

test('all scales in all keys stay in requested region and contain exactly their pitch classes',()=>{
 for(let root=0;root<12;root++) for(const type of Object.keys(SCALES)) for(const max of [12,15,24]){
  const notes=scaleNotes(root,type,0,max),expected=SCALES[type].steps.map(x=>(x+root)%12).sort((a,b)=>a-b);
  assert.deepEqual([...new Set(notes.map(n=>pc(pitch(n))))].sort((a,b)=>a-b),expected);
  assert.ok(notes.every(n=>n.f>=0&&n.f<=max));assert.equal(new Set(notes.map(keyOf)).size,notes.length);
 }
 const box=scaleNotes(9,'pentMinor',5,8);assert.ok(box.every(n=>n.f>=5&&n.f<=8));
 assert.deepEqual([...new Set(box.map(n=>nameOf(pitch(n))))].sort(),['A','C','D','E','G']);
});

test('every chord in every key has a playable voicing and every required chord tone',()=>{
 for(let root=0;root<12;root++)for(const [type,chord] of Object.entries(CHORDS)){
  const notes=chordNotes(root,type,12);
  assert.ok(notes.length>=2,`${root} ${type} empty`);
  assert.ok(notes.every(n=>n.f>=0&&n.f<=12));
  assert.equal(new Set(notes.map(n=>n.s)).size,notes.length);
  assert.deepEqual([...new Set(notes.map(n=>pc(pitch(n))))].sort((a,b)=>a-b),chord.steps.map(x=>(root+x)%12).sort((a,b)=>a-b),`${root} ${type}`);
  const pressed=notes.filter(n=>n.f>0).map(n=>n.f);assert.ok(Math.max(...pressed)-Math.min(...pressed)<=3);
 }
 assert.deepEqual(chordNotes(9,'minor'),[{s:1,f:0},{s:2,f:2},{s:3,f:2},{s:4,f:1},{s:5,f:0}]);
 assert.match(identify(chordNotes(9,'minor')),/Am/);
});

test('saved data validation rejects malformed, duplicate and out of range notes',()=>{
 assert.equal(validState(initialState),true);
 for(const patch of [{root:12},{frets:13},{bpm:0},{volume:2},{mode:'bad'},{box:22},{notes:[{s:6,f:0}]},{notes:[{s:1,f:-1}]},{notes:[{s:1,f:13}]},{notes:[{s:0,f:0},{s:0,f:0}]},{scale:'fake'},{notes:null}])assert.equal(validState({...initialState,...patch}),false);
 assert.equal(validState(null),false);
});
