import {wrap} from './dance/ink.js';
import {performance} from './dance/stage.js';
import {scenery} from './dance/scenery.js';
const b={1:1,2:2,h:.5,a:2/3,b:1/3};
export function timeline(song){let at=2;return song.lines.map(([lyric,action,pose,notes,durations])=>{const start=at;for(const d of durations)at+=b[d];return {lyric,action,pose,start,end:at};});}
export function currentCue(song,t){const beat=t*song.bpm/60;return timeline(song).find(x=>x.start<=beat&&beat<x.end);}
export function danceArt(song,t){return wrap(scenery(song.id)+performance(song.id,timeline(song),t*song.bpm/60));}
