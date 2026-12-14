import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {picturebooks} from '../src/picturebooks.js';
import {timeline} from '../src/dance-art.js';
const songs=JSON.parse(await readFile('src/songbook.json')),base=process.env.GARDEN_URL||'http://127.0.0.1:5182';
await mkdir('.preview',{recursive:true});const browser=await chromium.launch({channel:process.env.PW_CHANNEL});
try{for(const width of [390,1280]){
  const ctx=await browser.newContext({viewport:{width,height:850}});const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6500);
  await p.addInitScript(()=>{const NativeAudio=window.Audio;window.Audio=class extends NativeAudio{constructor(src){super(src);if(src)window.lastAudio=this;}};});
  await p.goto(base);const click=id=>p.locator(`[data-act="${id}"]`).first().click();const submit=id=>p.locator(`#${id} button:not([type=button])`).click();const gate=async()=>{await click('gate');await p.locator('[name=pin]').fill('1234');await submit('gate');};
  await click('stage:garden');await p.locator('[name=nick]').fill('音乐测试');await p.locator('[name=pin]').fill('1234');await submit('profile');await click('music');
  const recording=p.getByLabel('小星星，英文真人清唱');await recording.waitFor();
  await recording.evaluate(a=>a.play());await p.waitForFunction(()=>document.querySelector('.free-music audio').currentTime>.1);
  assert.ok(await recording.evaluate(a=>new URL(a.currentSrc).origin===location.origin && a.duration>125 && a.duration<127));
  await recording.evaluate(a=>a.pause());assert.equal(await p.locator('.free-music a[target=_blank]').count(),0);
  await p.screenshot({path:`.preview/free-recording-${width}.png`});
  await gate();await click('musicsources');assert.equal(await p.locator('.listening-source').count(),3);await click('home');await click('music');
  for(const s of songs){
    await click('song:'+s.id);const v=p.locator('video.dance-media');await click('danceplay');await p.waitForFunction(()=>document.querySelector('.dance-media')?.currentTime>.1);
    await click('danceplay');assert.equal(await v.evaluate(a=>a.paused),true);await p.selectOption('#danceSpeed','0.8');assert.equal(await v.evaluate(a=>a.playbackRate),.8);
    const cue=timeline(s)[2];await v.evaluate((a,t)=>a.currentTime=t,(cue.start+.5)*60/s.bpm);await p.getByText(cue.lyric,{exact:true}).waitFor();
    await p.screenshot({path:`.preview/dance-${s.id}-${width}.png`});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await click('music');
  }
  await p.emulateMedia({reducedMotion:'reduce'});await click('song:boat');await p.locator('audio.dance-media').waitFor({state:'attached'});await click('danceplay');await p.waitForFunction(()=>document.querySelector('.dance-media').currentTime>.1);await click('go:stories');
  await click('picture:crow-water');await p.waitForFunction(()=>window.lastAudio?.currentTime>.2);await click('voice');const t=await p.evaluate(()=>lastAudio.currentTime);await p.waitForTimeout(150);assert.ok(Math.abs(await p.evaluate(()=>lastAudio.currentTime)-t)<.05);await click('voice');await p.waitForFunction(t=>window.lastAudio.currentTime>t+.05,t);
  await click('storynext');await p.waitForFunction(()=>lastAudio?.src.endsWith('crow-water/2.mp3')&&lastAudio.currentTime>.05);await click('stories');await click('go:home');await gate();await click('voices');
  await p.selectOption('#voicePace','slow');await p.locator('#voiceUpload').setInputFiles('public/narration/crow-water/1.mp3');await p.getByText('这一页已换成家人的声音。').waitFor();await click('home');await click('stories');await click('picture:crow-water');await click('storyprev');await p.waitForFunction(()=>lastAudio?.src.startsWith('blob:')&&lastAudio.currentTime>.1);assert.equal(await p.evaluate(()=>lastAudio.playbackRate),.88);
  await click('stories');await click('go:home');await gate();await click('voices');await click('forgetvoice');assert.ok(await p.locator('#voiceSample').getAttribute('src'));assert.deepEqual(errors,[]);
  if(width===390){for(const b of picturebooks)for(let i=1;i<=b.pages.length;i++){const r=await p.request.get(base+'/narration/'+b.id+'/'+i+'.mp3');assert.equal(r.status(),200);assert.match(r.headers()['content-type'],/audio/);assert.ok((await r.body()).length>1000);}}
  console.log('PASS music + narration '+width);await ctx.close();
}}finally{await browser.close();}
