import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {picturebooks} from '../src/picturebooks.js';
import {animals} from '../src/story-animals.js';
import {puppets} from '../src/story-stage.js';
import {shot} from '../src/story-shots.js';
import {makeProfile,key} from '../src/model.js';

const browser=await chromium.launch({channel:process.env.PW_CHANNEL});
try{
  await mkdir('.preview',{recursive:true});
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const errors=[], frames=[];
  page.on('pageerror',e=>errors.push(e.message));
  const profile=makeProfile('绘本校对','bird','garden','2468');profile.settings.sound=false;
  await page.addInitScript(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,profile]);
  await page.goto(process.env.GARDEN_URL||'http://127.0.0.1:5182');
  const act=id=>page.locator(`[data-act="${id}"]`).first().click();
  await act('stories');
  assert.equal(await page.locator('.book-cover').count(),17);
  const covers=await page.locator('.book-cover [data-puppet]').evaluateAll(gs=>gs.every(g=>g.children.length>0));assert.ok(covers);
  for(const b of picturebooks){
    await act('picture:'+b.id);
    for(let i=0;i<b.pages.length;i++){
      const stage=page.locator('.picture-player svg[role=img]');
      await page.locator(`.picture-player svg[aria-label$="第${i+1}页"]`).waitFor();
      const actors=shot(b.id,i),expected=b.id==='crow-water'?['crow']:[...new Set(actors.map(a=>a.kind).filter(k=>animals[k]))];
      for(const a of actors){assert.ok(puppets[a.kind]);assert.ok(await stage.locator(`[data-puppet="${a.kind}"] path`).count());}
      assert.deepEqual(await page.locator('.puppet-choices button').evaluateAll(bs=>bs.map(b=>b.dataset.act.slice(5))),expected);
      if(expected.length){await act('meet:'+expected[0]);assert.match(await page.locator('.animal-clue').innerText(),/已静音/);}
      if((i===0&&['hare-tortoise','lion-mouse','ant-grasshopper','fox-grapes','ugly-duckling'].includes(b.id))||(b.id==='ugly-duckling'&&i===2)){
        frames.push([b.title,i+1,await stage.screenshot()]);
      }
      if(i<3)await act('storynext');
    }
    await act('stories');
  }
  await page.emulateMedia({reducedMotion:'no-preference'});await act('picture:hare-tortoise');
  const leg=page.locator('.picture-player [data-puppet="rabbit"] [data-joint="leg"]').first();
  const before=await leg.evaluate(g=>getComputedStyle(g).transform);await page.waitForFunction(old=>getComputedStyle(document.querySelector('.picture-player [data-puppet="rabbit"] [data-joint="leg"]')).transform!==old,before);
  assert.deepEqual(errors,[]);
  const sheet=await browser.newPage({viewport:{width:760,height:785}});
  await sheet.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:16px;background:#faf7ec;color:#344c40;display:grid;grid-template-columns:1fr 1fr;gap:14px;font:16px 'Microsoft YaHei'}figure{margin:0}img{width:100%;display:block;border-radius:12px}figcaption{padding:5px 1px}</style>${frames.map(([title,n,bytes])=>`<figure><img src="data:image/png;base64,${bytes.toString('base64')}"><figcaption>${title} · 第 ${n} 页</figcaption></figure>`).join('')}`);
  await sheet.locator('body').screenshot({path:'.preview/animal-scenes-mobile.png'});
  console.log('PASS: 17 covers, 68 page casts, silent character clues and moving limb.');
}finally{await browser.close();}
