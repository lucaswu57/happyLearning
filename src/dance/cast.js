import {P,L,E,G,at,PI,many,star} from './ink.js';
const ink='#504039',cream='#fff0ce';
const casts={
  maple:{fur:'#f5a94e',edge:'#9d623f',dark:'#694231',jacket:'#387e80',trim:'#96cdad',scarf:'#dc6448'},
  pip:{fur:'#ffd17d',edge:'#b67d4c',dark:'#845437',jacket:'#d87954',trim:'#ffba81',scarf:'#398b8a'},
  luna:{fur:'#fff1d8',edge:'#c09383',jacket:'#6095b0',trim:'#b4d2da',scarf:'#efad70'},
  nel:{fur:'#bd8260',edge:'#8a5845',jacket:'#f7e4b6',trim:'#64a3a2',scarf:'#db6c54'}
};
function ear(c,bunny,s,b){
  if(bunny)return G(`translate(${s*13} -85) rotate(${s*(14+4*Math.sin(b*PI-.4))})`,P('M-7 3C-15-15-12-48-4-51C5-56 13-26 9-4Q5 7-7 3Z',c.fur,c.edge,1.6)+P('M-3-5Q-10-31-4-43Q3-45 5-12Q5-3-3-5Z','#eeb5a3'));
  return at(s*26,-83,P('M-11 3Q-16-8-6-14Q5-20 13-10Q17-2 8 9Z',c.dark||c.edge,c.edge,1.3)+E(0,-4,7.5,7,'#f3bc98'),1,s*19);
}
function face(id,c,z,b){
  const bunny=id==='luna',otter=id==='nel',small=id==='pip',tiger=!otter&&!bunny;
  let head=ear(c,bunny,-1,b)+ear(c,bunny,1,b);
  head+=P(otter?'M-35-67C-35-91-17-98 1-97Q32-98 35-72Q48-55 31-43Q11-29-16-36Q-48-39-40-58Z':bunny?'M-31-63Q-35-89-9-95Q16-101 29-81Q32-76 33-64Q43-47 28-39Q7-27-16-34Q-41-36-37-51Z':'M-34-66Q-37-88-13-94Q5-99 22-91Q36-86 35-69L42-60 38-58 42-53Q39-38 17-34Q-7-28-27-38L-39-45-36-49-42-53Z',c.fur,c.edge,1.8);
  head+=P('M-29-77Q-32-59-24-50Q-22-42-9-37Q-29-39-34-48Q-39-55-33-65Z',otter?'#ab7458':bunny?'#f5dcc5':'#ecac69');
  if(tiger)head+=P('M-14-93q3 13 10 14l-1-15m8 0q-1 10 2 16 6-5 9-15M-36-67q7 4 15 4-4 5-15 3m-2 3 12 4-10 1m72-16-14 6q6 2 15-1m1 5-13 5q7 2 14-1Z',c.dark);
  if(otter)head+=P('M-26-52Q-27-65-11-64Q-3-66 0-62Q11-70 24-61Q35-52 25-44Q6-31-15-38Q-25-41-26-52Z','#f3d5b0');
  if(!otter)head+=P('M-20-49Q-21-58-11-60Q-4-62 0-58Q10-65 18-58Q27-50 17-43Q0-33-15-42Z',bunny?'#fffae9':cream);
  for(const s of [-1,1]){
    head+=E(s*25,-53,7,3.5,bunny?'#efb4a7':'#eaa076');
    const eyeX=s*(small?13:15)+2*z.gaze,closed=z.shut>.8||Math.cos((b+(small?.8:0))*PI/2.62)>.992;
    head+=closed?L(`M${eyeX-3.5} -64q3-4 7 0`,ink,2.2):E(eyeX,-65,3.3,4.4,ink)+E(eyeX-.8,-66.8,1,1.1,'#fffcdf');
    head+=L(`M${s*16-3}-73q3-2 6 0`,c.edge,1.6);
    if(!bunny){head+=L(`M${s*24} -49l${s*13} -3m${-s*12} 6l${s*11} 2`,c.edge,1);for(let i=0;i<3;i++)head+=E(s*(9+i*3),-50+i%2*2,.85,.9,c.edge);}
  }
  head+=P('M-5-57Q0-60 5-57Q6-54 0-52Q-6-54-5-57Z',bunny?'#bf8078':ink)+L('M0-52v3m0 0q-4 4-7 0m7 0q4 4 7 0',ink,1.5);
  if(bunny)head+=at(18,-89,P('M0 0Q-17-15-19-4Q-18 7-3 4Q9 14 13 6Q16-6 0 0Z','#e99883',c.edge,1.1)+L('M-12-3l7 3m6 1 5 3','#ce8174',1.4)+E(-1,1,4,4,'#ffc37e'),.85,-18);
  if(small)head+=at(-7,-91,P('M-17 2Q-20-5-12-12Q-3-19 10-13Q18-10 18-4Q26-5 29-1Q26 3 16 2Q0-3-17 2Z','#659d8d','#54796e',1.4)+L('M-5-12q6 1 9 7','#b1c8a1',1.4)+E(-4,-15,2.5,2,'#dfb97c'),.9,-8);
  if(otter)head+=G('translate(-2 -91) rotate(-9)',P('M-25 0Q-35-6-29-12Q-26-16-17-14Q-16-24-2-19Q10-27 19-17Q32-17 29-6Q25 0 17 1Z','#ffefd2',c.edge,1.6)+P('M-25-1Q1-9 24-3L23 3Q-4 2-23 6Z','#387e83')+L('M-13-11l3 5M4-15l1 7','#d7c2a2',1.2));
  return G(`rotate(${z.tilt} 0 -34)`,head);
}
function tail(c,z,b){const y1=3*Math.sin(b*PI),y2=z.tail*Math.sin(b*PI-.7),y3=z.tail*Math.sin(b*PI-1.2);
  const d=`M-15 4Q-41 ${21+y1} -48 ${-4+y2}T-58 ${-35+y3}`;
  return L(d,c.edge,13)+L(d,c.fur,10)+E(-58,-35+y3,5,5,c.dark)+L(`M-48 ${-6+y2}l-2 1m-4 ${-14+y3-y2}l-4 1`,c.dark,4);
}
function foot(c,s,z){const lift=s<0?z.liftL:z.liftR,x=s*(16+lift*.22),y=37-lift;
  const d=`M${s*13+z.dx} ${4+z.dy}Q${s*(18+lift*.7)} 18 ${x} ${y-4}`;
  const boot=P('M-7-7Q0-10 5-6Q17-5 16 1Q16 5 9 5H-5Q-10 4-7-7Z',c.jacket,ink,1.3)+L('M-5 2q10 2 19-1',c.trim,1.7)+L('M2-5l3-1',c.trim,1.4);
  return L(d,c.edge,14)+L(d,c.fur,11)+at(x,y,G(`scale(${s} 1)`,boot),1,s*(z.toe*16-lift*.55));}
function clothes(id,c,b){let d=P('M-18-35Q0-41 18-34Q24-28 24-15L26 5Q6 16-25 7Q-25-9-22-25Z',c.jacket,c.edge,1.8);
  if(id==='nel')d+=P('M-23-16q24 4 47 0v5q-23 5-48 0Zm-1 11q23 5 49 0v5q-22 5-50 0Z',c.trim);
  else if(id==='luna')d+=star(-10,-15,3.8,'#ffe0a2',12)+star(12,-4,4,'#ffe0a2',-7)+E(7,-18,1.8,1.8,'#e9dbb3')+L('M-21 3q20 7 43 0',c.trim,2);
  else d+=P('M-15-34l6 2-1 12q11 3 20 0l-1-13 6-1 4 37q-18 10-38 1Z',c.trim)+P('M-6-12H8q0 12-7 12t-7-12Z',c.jacket)+E(-10,-21,1.7,1.7,'#fff1c2')+E(13,-21,1.7,1.7,'#fff1c2');
  return d+P('M-21-24q4 16 3 31l-6-1q-1-17 3-30Z',id==='luna'?'#5585a2':c.trim)+P(`M-19-34Q1-28 19-35L13-27 2-23Q8-18 ${11+2*Math.sin(PI*b)} -17L3-14-4-24Q-15-25-19-34Z`,c.scarf,c.edge,1.1)+L('M-8-30q8 4 16 0','#ffe2b2',1);
}
function limb(c,s,x,y,z){const ax=s*20,ay=-26,dx=x-ax,dy=y-ay,len=Math.hypot(dx,dy)||1;
  // The relaxed elbow bends away from the chest; near full reach its bend fades.
  const bend=Math.sqrt(Math.max(0,26*26-(len/2)**2));
  const normal=Math.tanh((-dy*s+dx)/12);
  const ex=(ax+x)/2-normal*dy/len*bend,ey=(ay+y)/2+normal*dx/len*bend;
  const arm=`M${ax} ${ay}L${ex} ${ey}L${x} ${y}`;
  return L(arm,c.edge,13)+L(arm,c.fur,10)+L(`M${ax} ${ay}Q${(ax+ex)/2} ${(ay+ey)/2} ${ax+(ex-ax)*.45} ${ay+(ey-ay)*.45}`,c.jacket,14);
}
function palm(c,s,x,y,z){let a='';for(let i=-1;i<=1;i++)a+=at(i*(2.4+z.open*1.2),-3,E(0,-2-z.open*1.3,2.6,3+z.open*2.8,c.fur),1,i*(10+z.open*12));
  return at(x,y,E(0,0,6.8,6.5,c.edge)+a+E(0,-.7,6.3,6.2,c.fur)+E(0,.4,3,2.3,'#e6a58d'),1,s*9);}
export function actor(id,z,b,{front='',oar=''}={}){
  const c=casts[id],boat=id==='nel',tiger=id==='maple'||id==='pip';
  const body=clothes(id,c,b)+face(id,c,z,b);
  const arms=limb(c,-1,z.lx,z.ly,z)+limb(c,1,z.rx,z.ry,z)+oar+palm(c,-1,z.lx,z.ly,z)+palm(c,1,z.rx,z.ry,z);
  return (tiger?at(z.dx,z.dy,tail(c,z,b)):'')+(!boat?foot(c,-1,z)+foot(c,1,z):'')+at(z.dx,z.dy,body)+front+at(z.dx,z.dy,arms);
}
