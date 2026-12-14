import {P,L,E,G,at,PI,star,glint,many,mix} from './ink.js';
import {actor} from './cast.js';
import {gesture} from './motion.js';

function starlight(z,b){const x=260, y=191, size=1.11;
  const wish=(s)=>{let k=Math.max(0,z.gaze*s);return at(x+s*(102-13*k),y-94-4*Math.sin(b*PI/2+s),star(0,0,8+6*k,'#ffdb83',s*9)+E(-2,-.6,.8,1,'#8e6844')+E(2,-.6,.8,1,'#8e6844')+glint(s*17,-8,3+2*k));};
  return wish(-1)+wish(1)+E(x,239,41,4,'#8c665f')+at(x,y,actor('luna',z,b),size)+many(4,i=>{let f=(1+Math.cos(2*PI*b+i))/2;let side=i%2?1:-1,hx=side<0?z.lx:z.rx,hy=side<0?z.ly:z.ry;return glint(x+(hx+z.dx)*size+side*(10+i*2),y+(hy+z.dy)*size-10-i*2,4*f*z.open);});}
function clearing(cues,b){return [[174,187,1.2,'maple',0],[348,191,1.02,'pip',.08]].map(([x,y,s,id,lag])=>{
  const z=gesture(cues,b,-lag);return E(x,y+s*42,31*s,4*s,'#daae7f')+at(x,y,actor(id,z,b-lag),s);
}).join('');}

const hull=P('M-99-14Q-75-2-43 0Q29 8 96-12Q83 19 56 28Q-6 43-60 26Q-83 20-99-14Z','#bb6151','#805845',1.9)+P('M-98-14Q-10 13 96-12L91-5Q3 21-91-5Z','#efa46d')+L('M-93-12Q-6 16 92-11','#ffda98',3)+L('M-71 15Q-19 35 47 23','#dd8864',1.7)+many(7,i=>at(-53+i*17,15+5*Math.sin((i/6)*PI),P('M-4-1q4-1 5-5 1 4 5 4-4 1-5 5-2-3-5-4Z','#ffe1a2'),.61));
const paddle=P('M-31-2Q-35-2-35 0T-31 2L37 2Q42 2 47 6L59 9Q66 10 69 3L70-2Q69-7 62-8L48-6Q42-3 36-2Z','#cb905c','#765740',1.5)+L('M43 0l20 1','#f7cc92',2);
function waves(x,y,r,k){return at(x,y,G(`scale(${r} ${r*.32})`,L('M-13-2q-8 4 4 7m8 1q22-1 18-7','#d4f0d9',2.7)),k);}
function skiff(z,b){const x=245+13*Math.sin(b*PI/8),y=190+2*Math.sin(b*PI-.23),angle=2.2*Math.sin(b*PI-.42),scale=1.14;
  const deck=P('M-98-15Q-46-7-10-9Q57-6 96-13Q37 8-20 4Q-72 3-98-15Z','#795a4a')+P('M-71-6Q-59-18-47-12L-47-3Z','#b89c62');
  const zangle=mix(6,z.angle,z.paddle),px=mix(10,z.px+z.dx,z.paddle),py=mix(3,z.py+z.dy,z.paddle);
  const oar=at(px-z.dx,py-z.dy,paddle,1,zangle);
  let spray='';for(const side of [-1,1]){const hx=side<0?z.lx:z.rx,hy=side<0?z.ly:z.ry,k=z.splash*Math.max(0,Math.min(1,(hy-24)/7));if(k>0)spray+=waves(hx+z.dx,hy+5,1,k)+at(hx+z.dx,hy,many(3,i=>E((i-1)*10,-9-5*(i%2),1.7,3,'#e2f8e3')),k);}
  return waves(x-56,y+36,1.8,1)+waves(x+65,y+28,1.25,1)+at(x,y,deck+actor('nel',z,b,{front:hull,oar})+spray,scale,angle);
}
export function performance(id,cues,b){const z=gesture(cues,b);return id==='star'?starlight(z,b):id==='boat'?skiff(z,b):clearing(cues,b);}
