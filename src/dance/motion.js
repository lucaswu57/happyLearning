import {PI,mix,smooth} from './ink.js';
const lerpPose=(a,b,k)=>Object.fromEntries(Object.keys(a).map(key=>[key,mix(a[key],b[key],k)]));

// Wrist targets are in hip space. The boat uses these same two points for its grip.
function sample(p,b){
  const w=Math.sin(PI*b),bounce=(1-Math.cos(PI*2*b))/2;
  const z={lx:-32,ly:-11,rx:32,ry:-11,dx:0,dy:-2*bounce,tilt:2*w,gaze:0,open:0,liftL:0,liftR:0,toe:0,tail:5,paddle:0,px:54,py:2,angle:80,splash:0,shut:0};
  if(p==='march'||p==='tiptoe'){
    const soft=p==='tiptoe',height=soft?8:21;
    Object.assign(z,{liftL:height*Math.max(0,w),liftR:height*Math.max(0,-w),dx:4*w,dy:-(soft?4:0)-3*Math.abs(w),toe:soft?1:0,tilt:3*w,lx:-32-6*w,rx:32-6*w,ly:(soft?-34:-17)+9*w,ry:(soft?-34:-17)-9*w});
  }else if(p==='sway') Object.assign(z,{dx:5*w,tilt:8*w,tail:17,lx:-23,rx:23,ly:-10,ry:-10});
  else if(p==='clap'){
    const apart=smooth(Math.min(1,bounce*1.25));
    Object.assign(z,{lx:-6-33*apart,rx:6+33*apart,ly:-23-8*apart,ry:-23-8*apart,open:.35});
  }else if(p==='spark'||p==='palms'){
    const high=p==='spark';Object.assign(z,{lx:-47-4*w,rx:47-4*w,ly:(high?-91:-52)+4*w,ry:(high?-91:-52)-4*w,open:.15+.85*bounce});
  }else if(p==='left'||p==='right'){
    const s=p==='left'?-1:1;Object.assign(z,{lx:50*s-13+2*w,rx:50*s+13+2*w,ly:-49+12*s+3*w,ry:-49-12*s+3*w,dx:6*s,tilt:9*s,gaze:s,open:.85});
  }else if(p==='hug')Object.assign(z,{lx:19,rx:-19,ly:-31,ry:-35,tilt:4*w,shut:1});
  else if(p==='row'){
    const a=43-26*w,rad=a*PI/180,px=11+23*w,py=-20+7*Math.cos(b*PI);
    Object.assign(z,{px,py,angle:a,paddle:1,lx:px-15*Math.cos(rad),ly:py-15*Math.sin(rad),rx:px+15*Math.cos(rad),ry:py+15*Math.sin(rad),tilt:5*w,gaze:.45*w});
  }else if(p==='splash')Object.assign(z,{lx:-57,rx:57,ly:34*Math.max(0,w)-17*Math.max(0,-w),ry:34*Math.max(0,-w)-17*Math.max(0,w),tilt:-7*w,dx:-4*w,splash:1});
  return z;
}
export function gesture(cues,b,offset=0){
  const pose=i=>i<0?'ready':cues[i].pose==='spark'&&i===1?'palms':cues[i].pose;
  let i=cues.findIndex(c=>b<c.end);if(i<0)i=cues.length-1;
  const since=b-cues[i].start,now=sample(pose(i),b+offset);
  if(since>=.72)return now;
  return lerpPose(sample(pose(i-1),b+offset),now,smooth(since/.72));
}
