import {voiceFile} from './voice-store.js';
const BASE=import.meta.env.BASE_URL;
let track=null,source='',generation=0,localURL='',wanted=false;
export function narrationAsset(id,step){return `${BASE}narration/${id}/${step+1}.mp3`;}
export function stopReading(){
  ++generation;wanted=false;source='';if(track){track.onended=track.onerror=null;track.pause();track.removeAttribute('src');track.load();track=null;}
  if(localURL){URL.revokeObjectURL(localURL);localURL='';}
}
export function pauseReading(){wanted=false;track?.pause();}
export async function readPage(p,s,{restart=false,status=()=>{}}={}){
  if(!p?.settings.sound||!s?.storyId||s.voicePaused)return;
  const id=s.storyId+'/'+(s.step+1),key=p.id+'/'+id;
  if(key!==source){
    stopReading();source=key;wanted=true;const gen=generation;
    let url=narrationAsset(s.storyId,s.step),personal=false;
    if(p.voices?.includes(id))try{
      const blob=await voiceFile('get',key);
      if(gen!==generation)return;
      if(blob){localURL=URL.createObjectURL(blob);url=localURL;personal=true;}
    }catch{/* A missing family recording falls back to the bundled page. */}
    if(gen!==generation)return;
    track=new Audio(url);track.preload='auto';track.dataset.family=String(personal);
    track.onerror=()=>{if(gen===generation)status('音频暂时无法播放，可以重听或一起读文字。');};
    track.onended=()=>{if(gen===generation)status('这一页读完了。');};
  }else wanted=true;
  if(!wanted||!track)return;
  if(restart||track.ended)track.currentTime=0;
  track.playbackRate=p.settings.storyPace==='slow'?.88:1;
  const gen=generation;
  try{await track.play();if(gen===generation)status(track.dataset.family==='true'?'家人朗读':'故事旁白');}
  catch(e){if(gen===generation&&e.name!=='AbortError')status('点「听我读」开始播放。');}
}
