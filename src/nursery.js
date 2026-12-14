import songs from './songbook.json';
import {btn,title,icon} from './ui.js';
import {currentCue} from './dance-art.js';
const media=import.meta.env.BASE_URL+'music/';
const openSong={file:media+'twinkle-dcoetzee.mp3',source:'https://commons.wikimedia.org/wiki/File:Twinkle_Twinkle_Little_Star_-_sung_with_full_lyrics.ogg'};
const listeningSources=[
  {title:'《一闪一闪小星星》童声合唱',source:'https://tv.cctv.com/2023/03/08/VIDEvdnvMGeju8OCmeJyzSMP230308.shtml',credit:'央视网 · 天使童声合唱团'},
  {title:'《两只老虎》普通话演唱',source:'https://www.mamalisa.com/?c=121&p=3422&t=es',credit:'Mama Lisa’s World · Yi Lin'},
  {title:'《划，划，划小船》中文版',source:'https://www.youtube.com/watch?v=0tZVuQ_9AOc',credit:'碰碰狐中文官方频道'},
];
export const songById=id=>songs.find(s=>s.id===id);
export function musicShelf(p){
  const recording=`<section class="free-music" aria-labelledby="recording-title"><img src="${media}star.png" alt=""><div><span class="free-track-label">真人清唱 · 英文</span><h2 id="recording-title">小星星</h2><p lang="en">Twinkle Twinkle Little Star</p><audio class="dance-media" controls preload="metadata" ${p.settings.sound?'':'muted'} src="${openSong.file}" aria-label="小星星，英文真人清唱"></audio><small>Derrick Coetzee 演唱 · CC0${p.settings.sound?'':' · 已静音'}</small></div></section>`;
  return title('花园地图 / 儿歌律动','一起唱，一起跳')+recording+`<h2 class="dance-list-title">动画跟跳 <small>中文合成歌声</small></h2><div class="music-shelf">${songs.map(s=>`<button class="song-tile" data-act="song:${s.id}"><img alt="" src="${media+s.id}.png"><span><b>${s.title}</b><small>${s.subtitle}</small></span>${icon('play')}</button>`).join('')}</div>`+btn('gate','家长空间 · 中文原站试听','lock-keyhole','link');
}
export function musicSources(){return title('家长空间 / 儿歌','中文原站试听','以下链接将在新窗口打开来源网站。')+`<div class="listening-sources">${listeningSources.map(item=>`<a class="listening-source" href="${item.source}" target="_blank" rel="noopener noreferrer"><span><b>${item.title}</b><small>${item.credit}</small></span>${icon('arrow-right')}</a>`).join('')}</div><p>站内英文录音：<a href="${openSong.source}" target="_blank" rel="noopener noreferrer">Derrick Coetzee《小星星》原始录音及 CC0 声明</a>。</p>`;}
export function dancePage(s,p){
  const still=!p.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches;
  return btn('music','回到儿歌','arrow-left','link')+title('儿歌律动 / 中文跟跳版',s.title)+`<div class="dance-floor"><div class="dance-screen"><img alt="${s.title}舞台" src="${media+s.id}.png"><${still?'audio':'video'} class="dance-media" preload="metadata" playsinline ${still?'':`poster="${media+s.id}.png"`} src="${media+s.id}.${still?'mp3':'mp4'}"></${still?'audio':'video'}></div><div class="dance-caption"><b id="danceLyric">准备好了吗？</b><span id="danceAction">${s.subtitle}</span></div><div class="dance-controls">${btn('danceplay','开始跟跳','play','primary')}${btn('danceagain','从头来','rotate-ccw')}<label>速度<select id="danceSpeed"><option value="1">原速</option><option value="0.8">慢一点</option></select></label></div><input aria-label="儿歌播放进度" class="dance-seek" type="range" min="0" max="1" step="0.05" value="0"><small class="dance-status" role="status">${p.settings.sound?'':'已静音 · '}${still?'静态跟唱':'中文合成歌声 · 原创动画'}</small></div>`;
}
export function bindDance(root,s,p){
  const a=root.querySelector('.dance-media'),seek=root.querySelector('.dance-seek'),play=root.querySelector('[data-act=danceplay]'),status=root.querySelector('.dance-status');
  a.muted=!p.settings.sound;
  function sync(){if(!a.isConnected)return;const cue=currentCue(s,a.currentTime);root.querySelector('#danceLyric').textContent=a.ended?'唱完啦':cue?.lyric||'听听前奏';root.querySelector('#danceAction').textContent=a.ended?'把双手放下来，休息一下。':cue?.action||'准备，跟上拍子';seek.value=a.currentTime;}
  function controls(){play.innerHTML=icon(a.paused?'play':'pause')+(a.ended?'再唱一次':a.paused?(a.currentTime?'继续跟跳':'开始跟跳'):'暂停');}
  a.onloadedmetadata=()=>{seek.max=a.duration;};a.ontimeupdate=sync;a.onplay=a.onpause=controls;a.onended=()=>{sync();controls();};
  a.onerror=()=>{status.textContent='儿歌加载失败，请返回后重试。';};
  const start=()=>a.play().catch(()=>{status.textContent='未能播放，请再点一次开始。';});
  play.onclick=()=>{if(a.paused){if(a.ended)a.currentTime=0;start();}else a.pause();};root.querySelector('[data-act=danceagain]').onclick=()=>{a.currentTime=0;start();};
  seek.oninput=()=>{if(Number.isFinite(a.duration))a.currentTime=Number(seek.value);sync();};root.querySelector('#danceSpeed').onchange=e=>{a.playbackRate=Number(e.target.value);};
}
