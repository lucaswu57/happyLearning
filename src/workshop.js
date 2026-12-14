import { btn, icon } from "./ui.js";

const tiles = ["flower", "leaf"];
export const places = ["花园", "小桥", "小屋"];
const scenery = ["flower", "map", "house"];
export function canSubmit(s) {
  switch(s.task.type) {
    case "theatre": return s.role != null && s.selection.length===2;
    case "float": return !!s.observed && s.selection.length===1;
    case "bridge": return s.bridge != null && s.tree != null;
    case "chime": return s.heard && s.selection.length===1;
    case "pattern": return s.selection.length===2;
    default: return true;
  }
}
export function workshopBoard(s) {
  if(s.task.type === "bridge") {
    const tool=s.tool||"bridge";
    return `<div class="workbench"><div class="river-board">${Array.from({length:9},(_,i)=>btn(`place:${i}`, i===s.bridge?"桥":i===s.tree?"树":i%3===1?"河":"岸", i===s.bridge?"map":i===s.tree?"sprout":null, i%3===1?"river":"bank", `aria-label="第${Math.floor(i/3)+1}排第${i%3+1}格 ${i%3===1?'河面':'草地'}"`)).join('')}</div><div class="work-actions">${btn('tool:bridge','放小桥','map',tool==='bridge'?'chosen':'')}${btn('tool:tree','种小树','sprout',tool==='tree'?'chosen':'')}</div></div>`;
  }
  if(s.task.type === "float") {
    const picks=(action,value)=>['软木塞','小石子'].map((v,i)=>btn(`${action}:${i}`,v,['bean','circle-dot'][i], value===i?'chosen':'')).join('');
    return `<div class="workbench">${s.observed ? `<div class="water-bowl" role="img" aria-label="软木塞浮在水面，小石子沉到盆底"><span>${icon('bean')} 软木塞</span><span>${icon('circle-dot')} 小石子</span></div><b>你看到哪一样浮在水面？</b><div class="work-actions">${picks('choose',s.selection[0])}</div>` : `<b>猜一猜：谁会浮起来？</b><div class="work-actions">${picks('predict',s.prediction)}</div>${btn('observewater','放进水盆','glass-water','primary',s.prediction==null?'disabled':'')}`}</div>`;
  }
  if(s.task.type === "theatre") {
    const names=['小兔','小鸟'];
    return `<div class="workbench"><div class="work-actions">${names.map((v,i)=>btn(`role:${i}`,v,['rabbit','bird'][i],s.role===i?'chosen':'')).join('')}</div>${s.role==null?'':`<div class="work-actions">${places.map((v,i)=>btn(`choose:${i}`,v,scenery[i],'',s.selection.length===2?'disabled':'')).join('')}</div><div class="story-strip">${[0,1].map((_,i)=>{const x=s.selection[i];return `<span>${icon(x==null?'bookmark':scenery[x])}${x==null?'选场景':places[x]}</span>`}).join('')}</div>${s.selection.length===2?`<p>我是${names[s.role]}，先到了${places[s.selection[0]]}，后来……</p>`:''}`}</div>`;
  }
  if (s.task.type === "puzzle") {
    const halves = s.turns || [0, 1];
    return `<div class="workbench"><svg class="moon-plate" viewBox="0 0 140 140" role="img" aria-label="月饼拼盘"><circle cx="70" cy="70" r="63" fill="#fffdf5" stroke="#608878" stroke-width="3"/><circle cx="70" cy="70" r="52" fill="none" stroke="#93ada0" stroke-dasharray="4 4"/>${halves.map((turn,i)=>`<g transform="rotate(${turn*90} 70 70)"><path d="M18 70a52 52 0 0 1 104 0z" fill="${i ? '#f5bd67' : '#f29b87'}" stroke="#71573c" stroke-width="2"/><path d="M35 61q35-54 70 0" fill="none" stroke="#fff4d0" stroke-width="4" stroke-linecap="round"/></g>`).join("")}</svg><div class="work-actions">${btn("turn:0","转红色","rotate-ccw")}${btn("turn:1","转黄色","rotate-ccw")}</div></div>`;
  }
  if (s.task.type === "pattern") {
    const trail = [0,1,0,1,...s.selection];
    while (trail.length < 6) trail.push(null);
    return `<div class="workbench"><div class="tile-path" aria-label="花叶小路">${trail.map((v,i)=>`<span class="${v === null ? 'empty' : tiles[v]}" aria-label="${v===null?'空位':['花','叶'][v]}">${v===null?'?':icon(tiles[v])}</span>`).join("")}</div><div class="work-actions">${tiles.map((t,i)=>btn(`choose:${i}`, ["铺花","铺叶"][i], t, "", s.selection.length===2?"disabled":"")).join("")}</div></div>`;
  }
  if (s.task.type === "chime") return `<div class="workbench">${btn("chime",s.heard?"再听一次":"听铃声","volume-2","primary")}<div class="work-actions">${[1,2,3].map(n=>btn(`choose:${n}`, `${n} 下`,null, s.selection[0]===n?"chosen":"",s.heard?"":"disabled")).join("")}</div>${btn("games","换个游戏","arrow-left","link")}</div>`;
  return null;
}

// A locally synthesized bell avoids network and microphone dependencies.
let sounding;
export function stopChime() { sounding?.(); }
export async function ring(count) {
  stopChime();
  const ctx = new AudioContext();
  let release;
  const ended = new Promise(resolve => {release=resolve;});
  const stop = () => { release(false); if(ctx.state !== "closed") void ctx.close(); if(sounding===stop) sounding=null; };
  sounding=stop;
  try {
    await ctx.resume();
    if (sounding!==stop) return false;
    for(let i=0;i<count;i++) {
      const t=ctx.currentTime+.04+i*.55, tone=ctx.createOscillator(), gain=ctx.createGain();
      tone.frequency.value=880;
      gain.gain.setValueAtTime(.001,t); gain.gain.exponentialRampToValueAtTime(.16,t+.012); gain.gain.exponentialRampToValueAtTime(.001,t+.39);
      tone.connect(gain).connect(ctx.destination);
      if(i===count-1) tone.onended=()=>release(true);
      tone.start(t); tone.stop(t+.40);
    }
    return await ended;
  } finally { if(sounding===stop) stop(); }
}
