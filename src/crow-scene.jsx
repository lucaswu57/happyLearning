import React from 'react';
import {interpolate} from 'remotion';

const range=(f,keys,values)=>interpolate(f,keys,values,{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
const groundX=[282,308,335];
const outline='M530 194 H570 V218 Q570 230 593 246 Q604 254 604 273 V324 Q604 343 585 343 H515 Q496 343 496 324 V273 Q496 254 507 246 Q530 230 530 218 Z';

export function CrowScene({frame:f,page}){
  const cycle=Math.min(2,Math.floor(f/75)), local=f-cycle*75, track=[0,15,24,45,51,69,75];
  // The bill tip is the rig origin: a carried pebble follows that point exactly.
  const x=page===0?range(f,[0,145,239],[164,410,477]):page===2?range(local,track,[430,groundX[cycle],groundX[cycle],550,550,430,430]):550;
  const y=page===0?205-45*Math.sin(f/63):page===2?range(local,track,[215,323,323,179,179,215,215]):range(f,[0,50,85,112,160,200,239],[171,173,page===3?222:214,173,173,page===3?222:214,171]);
  const stones=groundX.map((gx,i)=>{
    const t=f-75*i;
    if(page<2 || (page===2 && t<15))return [gx,324];
    if(page===2 && t<51)return [x,y];
    const fall=page===3?1:range(t,[51,66],[0,1]);
    return [550+(i-1)*17*fall,179+fall*fall*(146-(i%2)*5)];
  });
  const rise=page===3?3:page===2?groundX.reduce((n,_,i)=>n+range(f-i*75,[63,72],[0,1]),0):0;
  const water=312-30*rise;
  return <g data-crow-shot={page+1}>
    {page>0&&<><defs><clipPath id="crow-pitcher"><path d={outline}/></clipPath></defs>
      <path d={outline} fill="#f5feff" opacity=".65"/><g clipPath="url(#crow-pitcher)"><rect data-water-level={water} x="495" y={water} width="110" height="140" fill="#80cdd1"/><ellipse cx="550" cy={water} rx="55" ry="3" fill="#b9e8df"/></g>
      <path d={outline} fill="none" stroke="#467e7a" strokeWidth="5"/><ellipse cx="550" cy="194" rx="23" ry="5" fill="none" stroke="#467e7a" strokeWidth="4"/>
      {stones.map(([cx,cy],i)=><ellipse key={i} cx={cx} cy={cy} rx="9" ry="7" fill={['#9a8877','#858c82','#aa916b'][i]} stroke="#655d50" strokeWidth="2"/>)}</>}
    <g transform={`translate(${x} ${y}) rotate(${page===1||page===3?range(y,[171,214],[0,66]):0})`}>
      <path d="M-70 14l-42-5 25 20-20-2 29 17" fill="#354350"/><ellipse cx="-66" cy="19" rx="39" ry="26" fill="#334453"/>
      <g transform={`rotate(${Math.sin(f/5.8)*(page===0||page===2?25:3)} -60 11)`}><path d="M-56 10q-19-36-66-35 13 41 48 51z" fill="#526675" stroke="#344655" strokeWidth="3"/><path d="M-101-12l25 17m-17-8 12 9" stroke="#8196a2" strokeWidth="3" strokeLinecap="round"/></g>
      <circle cx="-40" cy="-3" r="23" fill="#344653"/><path d="M-22-7L0 0l-23 5" fill="#eab25f" stroke="#684f39" strokeWidth="2"/><ellipse cx="-32" cy="-9" rx="7" ry={f%81<4?1:7} fill="#fff9e9"/><circle cx="-30" cy="-8" r="3" fill="#23333a"/><circle cx="-41" cy="2" r="4" fill="#c18f83"/>
      <path d="M-75 41l-6 8m25-9-4 8" stroke="#725c43" strokeWidth="4" strokeLinecap="round"/>
    </g>
  </g>;
}
