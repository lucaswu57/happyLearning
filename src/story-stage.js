import {animals} from './story-animals.js';

// All artwork is authored here, never constructed from imported PDF text.
const shape=(d,fill,stroke='#655141',width=2.5)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const line=(d,c,w)=>shape(d,'none',c,w);
function person(kind,coat,hair){
  const girl=['girl','hood','princess'].includes(kind);
  return line('M68 94l-2 20h-8m36-20 1 20h9','#765644',6)+shape(girl?'M70 66q10-5 21 0l19 35q-30 8-57-1Z':'M65 64q16-7 32 0l7 35H59Z',coat)+line('M66 73l-13 13m44-12 12 8','#e5b48d',6)+shape('M61 48q-1-23 21-23t22 23q0 20-21 21t-22-21Z','#f2caa8')+shape('M60 48q-6-26 15-29 28-5 31 19l-1 11-6-9q-13 1-20-8-4 9-19 16Z',hair)+dot(78,49,2.4,'#413b34')+dot(94,48,2.4,'#413b34')+line('M82 57q5 4 9-1','#946951',1.9)+
    (kind==='king'||kind==='princess'?shape('M62 29l-6-18 15 7 9-15 9 14 16-8-3 20Z','#eabd58'):kind==='hood'?shape('M52 64q-1-47 25-51 24-5 34 36l-11-12q-27-15-40 28Z','#cb6958'):['gardener','shepherd'].includes(kind)?shape('M52 36l9-6q1-22 20-22 18 0 20 20l14 6q-29 9-63 2Z','#d7ae66'):'');
}
const grapes=shape('M76 53q3-22 23-26-4 18-23 26Z','#78935c')+line('M76 56q4-19-5-27','#755538',4)+[[62,55],[80,54],[96,56],[70,72],[88,72],[79,87]].map(([x,y])=>dot(x,y,11,'#966b83')+dot(x-3,y-4,2.7,'#d6afbb')).join('');
const props={
  house:shape('M33 64h91v53H33Z','#efd2a2')+shape('M19 66l59-48 61 48-8 7-52-38-53 38Z','#c9775b')+shape('M77 117V87q9-13 19 0v30Z','#93694c')+shape('M45 77h18v18H45Z','#b1d7d4')+line('M45 86h18m-9-9v18','#fff4dd',2),
  water:shape('M69 28h27v23q22 15 22 31v28q0 6-7 6H57q-7 0-7-6V81q0-16 19-29Z','#dceee7','#598681',4)+shape('M55 89q15-5 29 0t29 0v21H55Z','#89c9cc','none'),
  sun:dot(82,65,37,'#edb94f')+dot(72,62,3,'#695238')+dot(93,62,3,'#695238')+line('M75 75q8 7 15-1','#995e40',3)+Array.from({length:10},(_,i)=>`<g transform="rotate(${36*i} 82 65)">${line('M82 12v7','#d9943e',4)}</g>`).join(''),
  wind:shape('M24 73q-3-22 17-22 4-27 29-17 20-19 36 6 32-2 31 28-2 18-23 17H43q-14 0-19-12Z','#dce8e4')+line('M48 92h52q14 0 16 9m-53 1h25','#759c9e',3),
  flower:line('M79 64v51m0-11-21-16m21 7 24-16','#718b52',5)+Array.from({length:6},(_,i)=>`<g transform="rotate(${i*60} 79 54)">${shape('M75 58q-25-13-13-31 16-14 24 13Z','#e6a391')}</g>`).join('')+dot(79,54,12,'#edbb58'),
  porridge:shape('M30 77q46-17 95 0-7 37-46 39-37-3-49-39Z','#8fb7ae')+shape('M31 77q38-19 93 0-38 13-93 0Z','#e5bc7d')+line('M98 78l19-37','#8f714d',6),
  ball:dot(80,81,31,'#d89f45')+dot(78,76,25,'#f1c85c')+dot(69,67,6,'#fff2b8'),grapes,
  bean:shape('M34 117q23-17 47-5-8-39 5-91m-3 54Q45 74 43 43q37 0 40 32Zm1-21q4-29 35-32-1 26-35 32Z','#88a365','#648352',4),
  ladder:line('M36 118l35-98m20 98 35-98m-77 62h53M56 59h53M64 38h53','#906849',6),
  grain:shape('M44 90q8-32 62-48-6 40-62 48Z','#eab75b')+line('M51 84l48-34','#b47e3b',2),
  flag:line('M61 119V23','#85694d',5)+shape('M64 25h61l-13 15 14 15H64Z','#df8571'),
};
const people={girl:['#e6a767','#b87a3b'],hood:['#b96456','#7b5845'],boy:['#80a895','#72553e'],king:['#bd7d54','#805b44'],princess:['#e6a895','#ae794b'],shepherd:['#8aa276','#765641'],gardener:['#709688','#795e47']};
export const puppets={...animals,...props,...Object.fromEntries(Object.entries(people).map(([k,[c,h]])=>[k,person(k,c,h)]))};
export function storyCover({id,cast:[a,b]}){
  const small=id==='lion-mouse', water=id==='ugly-duckling';
  const art=(kind,x,y,scale,flip=false)=>`<g data-puppet="${kind}" transform="translate(${x} ${y}) scale(${flip?-scale:scale} ${scale}) translate(-80 -120)">${puppets[kind]}</g>`;
  return `<svg class="book-cover" aria-hidden="true" viewBox="0 0 280 160" stroke-linejoin="round" stroke-linecap="round"><path d="M-100 112Q30 62 130 86t250-8v99H-100" fill="#c1d4a7"/><path d="M-100 144Q69 100 150 114t230-11v74H-100" fill="${water?'#99c6be':'#a5be8b'}"/><g fill="#fffaf0"><path d="M20 45q0-9 9-10 3-13 14-8 9-3 13 6 11 0 12 12Z"/><circle cx="228" cy="31" r="13" fill="#f3cb78"/></g>${art(a,81,142,1.10)}${art(b,202,small?145:132,small?.69:.88,!!animals[b]&&b!=='swan')}<path d="M10 145l-3-6m5 7 4-6m235 3 4-5" stroke="#719667" stroke-width="2"/></svg>`;
}
