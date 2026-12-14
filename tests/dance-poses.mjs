import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {timeline} from '../src/dance-art.js';
import {gesture} from '../src/dance/motion.js';

const songs=JSON.parse(readFileSync('src/songbook.json'));
const cues=id=>timeline(songs.find(s=>s.id===id));
const sample=(id,b)=>gesture(cues(id),b);
const left=sample('star',20),right=sample('star',28),hug=sample('star',44);
assert.ok(left.rx<-25 && left.lx<left.rx && right.lx>25 && right.rx>right.lx);
assert.ok(hug.lx>0 && hug.rx<0 && hug.shut===1);
assert.ok(sample('star',4).ly<sample('star',12).ly-25);
for(const b of [3.5,4.5,11.5,12.5]){
  const {liftL,liftR}=sample('tigers',b);
  assert.equal(Math.min(liftL,liftR),0);
  assert.equal(Math.max(liftL,liftR),b<10?21:8);
}
const clap=sample('tigers',24),apart=sample('tigers',24.5);
assert.ok(clap.rx-clap.lx<=13 && apart.rx-apart.lx>60);
for(let b=3;b<6;b+=.1){
  const {px,py,lx,ly,rx,ry,angle}=sample('boat',b);
  assert.ok(Math.abs((lx+rx)/2-px)<1e-8 && Math.abs((ly+ry)/2-py)<1e-8);
  assert.ok(Math.abs(Math.atan2(ry-ly,rx-lx)*180/Math.PI-angle)<1e-8);
}
for(const s of songs)for(const c of timeline(s)){
  const a=sample(s.id,c.start-.0001),b=sample(s.id,c.start+.0001);
  for(const key of Object.keys(a))assert.ok(Math.abs(a[key]-b[key])<.1,`${s.id}: ${c.pose} ${key} jumped`);
}
console.log('PASS directional reach, hug, footwork, clap contact, paddle alignment and cue transitions');
