// Primary / junior study flows: subject shelves, new interactive lessons,
// chapter challenge, cause-tagged error book and the parent weekly report.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {key} from '../src/model.js';
import {lessons,subjects} from '../src/lessons.js';
const url=process.env.GARDEN_URL||'http://127.0.0.1:5182';
await mkdir('.preview',{recursive:true});
const browser=await chromium.launch({channel:process.env.PW_CHANNEL});
try{for(const width of [1280,390]){
  const ctx=await browser.newContext({viewport:{width,height:850}}),p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
  const click=a=>p.locator(`[data-act="${a}"]`).first().click();
  const send=f=>p.locator(`#${f} button:not([type=button])`).click();
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const gate=async()=>{await click('gate');await p.locator('[name=pin]').fill('1357');await send('gate');};
  const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflows horizontally');
  const lesson=id=>lessons.find(l=>l.id===id);
  const study=async(id,pick)=>{await click('lesson:'+id);await p.locator('#modelValue').focus();await p.keyboard.press('End');await p.keyboard.press('Home');await fits();await click('schoolpick:'+pick);await click('schoolsubmit');await p.locator('.study-feedback').waitFor();await click('home');};
  const answerChallenge=async(stage,correct)=>{
    const c=(await state()).school[stage].challenge,it=c.items[c.step],q=lesson(it.lesson).questions[it.q];
    await click('challengepick:'+(correct?q[2]:(q[2]+1)%q[1].length));await click('challengesubmit');await p.locator('.study-feedback').waitFor();await click('challengenext');
  };

  await p.goto(url);await click('stage:primary');await p.locator('[name=nick]').fill('小禾');await p.locator('[name=pin]').fill('1357');await send('profile');
  const primary=lessons.filter(l=>l.stage==='primary');
  assert.equal(await p.locator('.chapter-row').count(),primary.length);
  await click('schoolsubject:语文');assert.equal(await p.locator('.chapter-row').count(),1);await p.getByText('会变身的「青」字').waitFor();
  await click('schoolsubject:all');assert.equal(await p.locator('.chapter-row').count(),primary.length);

  // Challenge stays closed until something has been studied.
  await click('schooltab:challenge');assert.equal(await p.locator('[data-act^="challengestart:"]').count(),0);await click('schooltab:lessons');

  await study('multiply',0);           // wrong: 方法不当
  await study('radical',lesson('radical').questions[0][2]);
  await study('plural',lesson('plural').questions[0][2]);
  await click('lesson:shadow');await p.locator('#modelValue').focus();await p.keyboard.press('End');await p.getByText(/太阳高度 70°/).waitFor();await p.screenshot({path:`.preview/lesson-shadow-${width}.png`});await fits();await click('home');
  let s=await state();
  assert.equal(s.school.primary.history.find(h=>h.lesson==='multiply').cause,'方法不当');
  assert.equal(s.records.filter(r=>r.stage==='primary').length,3);

  await click('schooltab:errors');await p.getByText('小提醒：方法不当').waitFor();await p.locator('.cause-board').waitFor();await p.getByText('待回顾',{exact:true}).first().waitFor();

  await click('schooltab:challenge');await click('challengestart:all');
  s=await state();assert.equal(s.school.primary.challenge.items.length,5);
  await p.screenshot({path:`.preview/challenge-primary-${width}.png`});await fits();
  await answerChallenge('primary',false);
  for(let i=1;i<5;i++)await answerChallenge('primary',true);
  await p.getByText('答对 4 / 5 题').waitFor();await p.getByText(/收获 3 颗种子/).waitFor();
  s=await state();
  const seeded=Object.keys(s.ledger).filter(k=>k.startsWith('school/primary/challenge/'));
  assert.equal(seeded.length,1);assert.equal(s.ledger[seeded[0]].amount,3);
  assert.equal(s.school.primary.history.filter(h=>h.from==='challenge').length,5);
  // Second round on the same day: no extra seeds.
  await click('challengestart:all');for(let i=0;i<5;i++)await answerChallenge('primary',true);
  await p.getByText('答对 5 / 5 题').waitFor();await p.getByText('今天的练习奖励已领过').waitFor();
  assert.equal(Object.keys((await state()).ledger).filter(k=>k.includes('/challenge/')).length,1);

  // Parent weekly report for the school stage.
  await click('home');await gate();await click('report');await p.getByRole('heading',{name:'错因分析'}).waitFor();await p.getByText(/作答 \d+ 次/).first().waitFor();await fits();
  await click('parent');await click('settings');await p.selectOption('[name=stage]','junior');await send('settings');

  const junior=lessons.filter(l=>l.stage==='junior');
  assert.equal(await p.locator('.chapter-row').count(),junior.length);
  await click('schoolsubject:物理');assert.equal(await p.locator('.chapter-row').count(),junior.filter(l=>l.subject==='物理').length);await click('schoolsubject:all');
  await study('lever',2);              // wrong: 计算失误
  await study('tense',0);              // wrong: 审题不清
  await study('pythagoras',0);
  await click('lesson:lever');await p.locator('#modelValue').focus();for(let i=0;i<2;i++)await p.keyboard.press('ArrowRight');await p.getByText(/两边相等，杠杆平衡/).waitFor();await p.screenshot({path:`.preview/lesson-lever-${width}.png`});await click('home');
  await click('schooltab:errors');await click('schoolcause:计算失误');assert.equal(await p.locator('.study-entry').count(),1);await p.getByText('归因：计算失误').waitFor();
  await click('schoolcause:all');assert.equal(await p.locator('.study-entry').count(),2);await p.screenshot({path:`.preview/errors-junior-${width}.png`});await fits();
  await click('schooltab:challenge');await click('challengestart:物理');
  s=await state();assert.equal(s.school.junior.challenge.items.length,2);assert.ok(s.school.junior.challenge.items.every(i=>i.lesson==='lever'));
  await answerChallenge('junior',true);await answerChallenge('junior',true);await p.getByText('答对 2 / 2 题').waitFor();
  s=await state();
  assert.equal(Object.keys(s.ledger).filter(k=>k.includes('/challenge/')).length,2,'each stage earns its own daily challenge seeds');
  assert.ok(s.school.primary.history.length>=13);assert.equal(s.school.junior.challenge.done,true);
  // Lever was answered correctly in the challenge, so its earlier mistake is now corrected.
  await click('home');await click('schooltab:errors');await click('schoolcause:计算失误');await p.getByText('已订正').waitFor();
  assert.ok(Object.values(subjects).flat().length>=7);
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS school '+width+'px: subjects, new lessons, challenge, causes, report');
}}finally{await browser.close();}
