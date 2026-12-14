// Content integrity for the primary / junior mini-lessons (runs without a browser).
import assert from 'node:assert/strict';
import {lessons,subjects,causeKinds,diagram} from '../src/lessons.js';

const ids=new Set();
for(const l of lessons){
  assert.ok(!ids.has(l.id),`duplicate lesson id ${l.id}`);ids.add(l.id);
  assert.ok(subjects[l.stage]?.includes(l.subject),`${l.id}: subject ${l.subject} not listed for ${l.stage}`);
  for(const k of ['topic','title','goal','intro','control'])assert.ok(l[k],`${l.id}: missing ${k}`);
  const [min,max,start]=l.range;
  assert.ok(min<max&&start>=min&&start<=max,`${l.id}: bad range`);
  assert.equal(l.questions.length,2,`${l.id}: needs a first question and a transfer question`);
  assert.notEqual(l.questions[0][0],l.questions[1][0],`${l.id}: transfer question repeats the first`);
  for(const [stem,options,answer,why,causes] of l.questions){
    assert.ok(stem&&why,`${l.id}: empty stem or explanation`);
    assert.equal(new Set(options).size,options.length,`${l.id}: duplicate options`);
    assert.ok(Number.isInteger(answer)&&options[answer],`${l.id}: answer index out of range`);
    assert.equal(causes?.length,options.length,`${l.id}: causes must align with options`);
    causes.forEach((c,i)=>i===answer?assert.equal(c,null,`${l.id}: correct option has a cause`):assert.ok(Object.hasOwn(causeKinds,c),`${l.id}: unknown cause ${c}`));
  }
  for(let n=min;n<=max;n++){
    const read=l.read(n),svg=diagram(l,n);
    assert.ok(read&&!read.includes('undefined')&&!read.includes('NaN'),`${l.id}@${n}: bad reading ${read}`);
    assert.ok(!/undefined|NaN/.test(svg),`${l.id}@${n}: diagram contains undefined/NaN`);
    assert.ok(!read.includes('"'),`${l.id}@${n}: reading would break the aria-label`);
  }
}
for(const [stage,list] of Object.entries(subjects))
  for(const s of list)assert.ok(lessons.some(l=>l.stage===stage&&l.subject===s),`${stage}/${s} has no lesson`);
const pass=lessons.find(l=>l.id==='lever');
assert.match(pass.read(3),/平衡/);assert.match(lessons.find(l=>l.id==='pythagoras').read(3),/= 5/);
console.log(`PASS lessons-data: ${lessons.length} lessons, ${Object.values(subjects).flat().length} subject shelves, causes aligned`);
