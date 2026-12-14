import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {key} from '../src/model.js';
import {lessons} from '../src/lessons.js';
const url=process.env.GARDEN_URL||'http://127.0.0.1:5182';
await mkdir('.preview',{recursive:true});
const browser=await chromium.launch({channel:process.env.PW_CHANNEL});
try{for(const width of [1280,390]){
  const ctx=await browser.newContext({viewport:{width,height:850}}),p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
  const click=a=>p.locator(`[data-act="${a}"]`).first().click();
  const send=f=>p.locator(`#${f} button:not([type=button])`).click();
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const gate=async()=>{await click('gate');await p.locator('[name=pin]').fill('2468');await send('gate');};
  const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.goto(url);await click('stage:garden');await p.locator('[name=nick]').fill('晴晴');await p.locator('[name=pin]').fill('2468');await send('profile');
  const first=(await state()).id;
  await click('stories');await click('picture:fox-grapes');await click('love');await click('stories');await click('shelffilter:loved');assert.equal(await p.locator('.picture-card').count(),1);
  await click('picture:fox-grapes');for(let i=0;i<3;i++)await click('storynext');await click('storyfinish');await click('keepnote');
  await click('home');await gate();await click('pocket');await p.locator('textarea').fill('她用手比画了梯子。');await p.locator('[data-observation] button').click();assert.equal((await state()).pocket[0].observation,'她用手比画了梯子。');
  await click('parent');await click('family');await p.locator('#addChild [name=nick]').fill('晨晨');await p.selectOption('#addChild [name=stage]','primary');await send('addChild');
  const second=(await state()).id;assert.notEqual(first,second);assert.ok(!(await state()).favorites);
  const paper=await browser.newPage();await paper.setContent('<h1>Garden tiles</h1><p>Each tile covers one square metre.</p>');const pdf=await paper.pdf();await paper.close();
  await gate();await click('shelf');await p.locator('#upload').setInputFiles({name:'花圃.pdf',mimeType:'application/pdf',buffer:pdf});await p.getByText('已读取教材，请逐页核对后发布。').waitFor();
  const b=(await state()).books[0];await click('unit:'+b.id+':1');await p.selectOption('[name=related]','area');await click('source:'+b.id+':1');await click('unit:'+b.id+':1');assert.equal(await p.locator('[name=related]').inputValue(),'area');await send('unit');
  await click('home');await click('schooltab:books');await click('extract:'+b.id+':1');await p.getByText(/Each tile covers/).waitFor();await click('lesson:area');await click('home');await click('schooltab:lessons');
  await click('lesson:fraction');assert.ok(await p.locator('[data-act=schoolsubmit]').isDisabled());await p.locator('#modelValue').focus();await p.keyboard.press('End');await p.getByText('取走 4 份，占整条的 4/4。',{exact:true}).waitFor();
  await p.reload();await click('lesson:fraction');assert.equal(await p.locator('#modelValue').inputValue(),'4');await click('schoolpick:0');await click('schoolsubmit');
  await click('schooltab:plan');await p.getByText('现在可以复习').waitFor();await click('schooltab:errors');await p.getByText(/当时选择：1\/3/).waitFor();await click('reviewlesson:fraction');await click('schoolpick:0');await click('schoolsubmit');
  await click('schooltab:plan');await p.getByText(/建议 .* 复习/).waitFor();assert.equal((await state()).school.primary.history.length,2);assert.equal(Object.keys((await state()).ledger).length,1);
  await click('schooltab:lessons');await click('lesson:area');await p.screenshot({path:`.preview/lesson-area-${width}.png`});await fits();await click('home');
  for(const l of lessons.filter(x=>x.stage==='primary'&&x.id!=='fraction')){await click('lesson:'+l.id);await click('schoolpick:'+l.questions[0][2]);await click('schoolsubmit');await click('home');}
  await gate();await click('settings');await p.selectOption('[name=stage]','junior');await send('settings');await click('schooltab:errors');await p.getByText(/还没有错题/).waitFor();await click('schooltab:lessons');
  for(const l of lessons.filter(x=>x.stage==='junior')){await click('lesson:'+l.id);await p.locator('#modelValue').focus();await p.keyboard.press('End');await fits();await click('schoolpick:'+l.questions[0][2]);await click('schoolsubmit');if(l.id==='equation')await p.screenshot({path:`.preview/lesson-equation-${width}.png`});await click('home');}
  assert.equal((await state()).school.junior.history.length,lessons.filter(x=>x.stage==='junior').length);
  await click('schooltab:books');await p.getByText(/尚无已开放的课文/).waitFor();
  await gate();await click('family');await click('child:'+first);await p.reload();assert.equal((await state()).nick,'晴晴');assert.deepEqual((await state()).favorites,['fox-grapes']);assert.equal((await state()).school,undefined);assert.equal(Object.keys((await state()).ledger).length,1);
  await click('stories');await click('picture:fox-grapes');await click('love');await click('stories');await click('shelffilter:loved');assert.equal(await p.locator('.picture-card').count(),0);
  await click('go:home');await gate();await click('family');await click('child:'+second);await gate();await click('settings');await click('deleteprofile');await p.locator('[name=pin]').fill('2468');await send('confirmRemove');await p.getByRole('heading',{name:'晴晴，来花园玩吧！'}).waitFor();assert.equal((await state()).pocket[0].observation,'她用手比画了梯子。');
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS expansion '+width+'px: saved notes, family isolation, six lessons, review, deletion');
}}finally{await browser.close();}
