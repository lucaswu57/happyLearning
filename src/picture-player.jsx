import React from "react";
import {CrowScene} from './crow-scene.jsx';
import { createRoot } from "react-dom/client";
import { Player } from "@remotion/player";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { picturebooks } from "./picturebooks.js";

import {puppets} from './story-stage.js';
import {shot} from './story-shots.js';

const Ink=React.memo(function Ink({kind}){return <g strokeLinejoin="round" strokeLinecap="round" dangerouslySetInnerHTML={{__html:puppets[kind]}}/>});
const Still=({kind,x,y,k=1})=><g transform={`translate(${x} ${y}) scale(${k}) translate(-80 -120)`}><Ink kind={kind}/></g>;
function Puppet({actor,frame,index,reflection=false}){
  const {kind,x,y,size,pose,to,flip}=actor;
  const t=Math.min(1,frame/212), progress=t*t*(3-2*t), px=x+(to-x)*progress;
  const f=frame+index*11, wave=Math.sin(f/(pose==='walk'?8:14)), stride=pose==='hop'?Math.max(0,Math.sin(f/11)):0;
  const feet=pose==='hop'?stride*24:pose==='walk'?wave*12:wave*1.8;
  const lift=pose==='hop'?-32*stride:pose==='fly'?wave*14:pose==='swim'?wave*2.5:pose==='walk'?-2*Math.abs(wave):0;
  const nod=pose==='nibble'?Math.sin(f/3)*7:pose==='sleep'?6:wave*2.5;
  const vars={'--leg':`${feet}deg`,'--far':`${-feet}deg`,'--head':`${nod}deg`,'--tail':`${wave*4}deg`,'--ear':`${pose==='fly'?wave*17:pose==='hop'?-stride*14:wave*3}deg`,'--eyes':pose==='sleep'||f%115>110?.1:1};
  return <g opacity={reflection?.22:1} transform={reflection?`translate(0 ${2*y-10}) scale(1 -1)`:undefined}>
    {!reflection&&pose!=='fly'&&pose!=='swim'&&<ellipse cx={px} cy={y-2} rx={size*40} ry={size*4} fill="#566d4f" opacity=".18"/>}
    <g data-puppet={kind} data-pose={pose} style={vars} transform={`translate(${px} ${y+lift}) scale(${flip?-size:size} ${size*(1+.008*wave)}) translate(-80 -120)`}><Ink kind={kind}/></g>
  </g>;
}
function SetDressing({id,n,f,front=false}){
  if(id==='lion-mouse' && n>=2 && front){const fall=n===3?Math.min(1,Math.max(0,(f-113)/88)):0;return <g transform={`translate(${302-80*fall} ${200+105*fall}) scale(1 ${1-.85*fall})`} stroke="#926849" fill="none" strokeWidth="4"><path d="M0 108Q-8-6 83 0q113 6 139 117"/>{[0,1,2,3,4].map(i=><g key={i}><path d={`M${14+i*31} ${18-Math.sin(i)*12}q15 60 57 100M${60+i*30} ${9+i*4}l-46 93`}/></g>)}</g>}
  if(front && (id==='ugly-duckling'||id==='frog-prince'))return <g strokeLinecap="round"><path d="M40 435q6-44-5-75m16 65q6-39 17-61m646 61q6-41 2-78m11 79q9-29 25-49" fill="none" stroke="#688e67" strokeWidth="5"/><path d="M35 361l-3-15m36 18 6-15m643-2-1-17" stroke="#9c7856" strokeWidth="9"/><path d="M58 395q29-18 64-3l-26 5 23 4q-34 12-61-6m566-33q20-12 44-4l-19 6 16 3q-27 7-41-5" fill="#80a77c"/></g>;
  if(front && id==='ant-grasshopper')return <g>{[18,72,692,742].map((x,i)=><g key={x} transform={`translate(${x} ${411-(i%2)*15}) scale(${i%2?.67:1})`}><path d="M0 0Q-5-58 2-89 10-37 0 0m0 0q-28-33-42-58Q-9-43 0 0m0 0q13-55 38-73Q31-27 0 0Z" fill="#779a67"/><path d="M1-8q10-47 25-89" fill="none" stroke="#acaa67" strokeWidth="3"/>{[0,1,2].map(j=><ellipse key={j} cx={24-j*3} cy={-95+j*9} rx="4" ry="8" transform={`rotate(23 ${24-j*3} ${-95+j*9})`} fill="#d6b96e"/>)}</g>)}</g>;
  if(front)return null;
  if(id==='ugly-duckling'||id==='frog-prince')return <><path d="M0 304q128-27 246-10t267 1q167-24 287 7v138H0Z" fill="#92c7c1"/>{[90,263,470,625,705].map((x,i)=><path key={x} d={`M${x} ${338+i%3*24}q18 3 38-1`} stroke="#deeee0" strokeWidth="3" fill="none"/>)}{id==='frog-prince'&&!n&&<Still kind="ball" x={450} y={330} k={.68}/>}</>;
  if(id==='hare-tortoise')return <><path d="M-40 366Q220 284 450 315t400-37" stroke="#e5d5a0" strokeWidth="35" fill="none"/>{n===3&&<Still kind="flag" x={680} y={317} k={1.85}/>}</>;
  if(id==='fox-grapes')return <><path d="M790 90q-128 12-204 53t-184-18" stroke="#749460" strokeWidth="12" fill="none"/><Still kind="grapes" x={447} y={212} k={1.42}/>{n>=2&&<Still kind="ladder" x={471} y={340} k={1.48}/>}</>;
  if(id==='three-pigs'||(id==='goldilocks'&&n<2))return <Still kind="house" x={595} y={308} k={2.42}/>;
  if(id==='goldilocks')return <Still kind="porridge" x={441} y={375} k={.9}/>;
  if(id==='ant-grasshopper'){
    const t=Math.min(1,f/212);return n===0?<Still kind="grain" x={219+168*t*t*(3-2*t)} y={233} k={.85}/>:n>=2?<><Still kind="house" x={670} y={264} k={1.5}/>{n===2&&[0,1,2,3,4,5,6,7,8].map(i=><path key={i} d={`M${60+i*90} ${(i*33+f*2)%178}l-9 21`} stroke="#7daab0" strokeWidth="3"/>)}</>:null;
  }
  if(id==='puss-boots'||id==='thumbelina')return <><Still kind="flower" x={126} y={314} k={1.2}/><Still kind="flower" x={668} y={345} k={1.47}/></>;
  if(id==='town-country-mouse'&&!n)return <Still kind="grain" x={397} y={353} k={.86}/>;
  return null;
}
function PictureScene({ storyId, pageIndex }) {
  const frame=useCurrentFrame(), story=picturebooks.find(b=>b.id===storyId);
  const scene={sky:['blue','mint'].includes(story.theme)?'#d9ece8':story.theme==='orange'?'#f5e5c5':'#e3eed3',ground:'#9dc781'};
  const caption=story.title, cloudsX=frame*.12, actors=shot(storyId,pageIndex);
  return <AbsoluteFill style={{ background: scene.sky, overflow: "hidden" }}>
    <svg viewBox="0 0 800 440" width="100%" height="100%" role="img" aria-label={`${caption}动画，第${pageIndex+1}页`}>
      <defs>
        <linearGradient id="skywash" x1="0" x2="0" y1="0" y2="1"><stop stopColor={scene.sky}/><stop offset="1" stopColor="#fff5d9"/></linearGradient>
        <linearGradient id="grasswash" x1="0" x2="0" y1="0" y2="1"><stop stopColor={scene.ground}/><stop offset="1" stopColor="#77a96e"/></linearGradient>
        <filter id="softshadow" x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <rect width="800" height="440" fill="url(#skywash)"/>
      <circle cx="690" cy="78" r="43" fill="#ffd477" opacity=".85"/><circle cx="690" cy="78" r="56" fill="#ffd477" opacity=".15"/>
      <g transform={`translate(${cloudsX} 0)`} fill="#fffdf4" opacity=".92"><path d="M70 105q2-24 27-23 11-32 45-14 23-5 29 20 25 0 25 23H75z"/><path d="M395 80q3-17 23-17 8-25 33-12 20-3 23 17 20 0 20 18H398z"/></g>
      <path d="M0 270q120-92 245-6 122-110 250-12 150-98 305 2v186H0z" fill="#bdd49b"/>
      <path d="M0 325q160-86 300-20 170-72 310-5 100-50 190-5v145H0z" fill="url(#grasswash)"/>
      <path d="M40 290v-95m-22 31q20-55 48 0m-44-14q18-45 40-4M740 290v-75m-20 28q20-50 45 0" stroke="#6f9b68" strokeWidth="8" strokeLinecap="round" fill="none"/>
      <g opacity=".35" fill="#fff7d8">{[80,145,220,600,670,735].map((cx,i)=><circle key={i} cx={cx} cy={330+(i%2)*37} r="3"/>)}</g>
      {storyId==='crow-water'? <CrowScene frame={frame} page={pageIndex}/>: <>
        <SetDressing id={storyId} n={pageIndex} f={frame}/>
        {storyId==='ugly-duckling'&&pageIndex>=2&&<Puppet actor={actors[0]} frame={frame} index={0} reflection/>}
        {actors.map((a,i)=><Puppet key={i} actor={a} index={i} frame={frame}/>)}
        <SetDressing id={storyId} n={pageIndex} f={frame} front/>
      </>}
      <rect x="24" y="24" width="168" height="35" rx="17" fill="#fffdf0d9"/><text x="42" y="47" fontSize="16" fill="#40594a" fontFamily="Nunito, Microsoft YaHei, sans-serif">{caption} · 分镜 {pageIndex+1}</text>
    </svg>
  </AbsoluteFill>;
}

const host = document.createElement("div");
host.className = "remotion-host";
const playerRef = React.createRef();
let root;
let currentKey = "";
export function showPictureAnimation(container, storyId, pageIndex, playing) {
  if (!root) root = createRoot(host);
  if (host.parentElement !== container) container.append(host);
  host.style.width = "100%";
  host.style.height = "100%";
  host.style.position = "absolute";
  host.style.inset = "0";
  const playerKey = `${storyId}:${pageIndex}`;
  const samePage = currentKey === playerKey;
  currentKey = playerKey;
  root.render(<Player
    key={playerKey}
    ref={playerRef}
    component={PictureScene}
    inputProps={{ storyId, pageIndex }}
    durationInFrames={240}
    compositionWidth={800}
    compositionHeight={440}
    fps={30}
    autoPlay={playing}
    initialFrame={playing ? 0 : 88}
    loop
    controls={false}
    clickToPlay={false}
    moveToBeginningWhenEnded={false}
    acknowledgeRemotionLicense
    style={{ width: "100%", height: "100%" }}
  />);
  if (samePage) {
    if (playing) playerRef.current?.play();
    else playerRef.current?.pause();
  }
}

export function pausePictureAnimation() {
  playerRef.current?.pause();
}

