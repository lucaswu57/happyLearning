export const PI = Math.PI;
export const mix = (a,b,k) => a+(b-a)*k;
export const smooth = t => { const k=Math.max(0, Math.min(1,t)); return k*k*(3-2*k); };
export const P = (d,fill,stroke='none',w=1.5) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
export const L = (d,ink,w=1.5) => P(d,'none',ink,w);
export const E = (x,y,rx,ry,fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
export const G = (tr,art) => `<g transform="${tr}">${art}</g>`;
export const at = (x,y,art,s=1,a=0) => G(`translate(${x} ${y}) rotate(${a}) scale(${s})`,art);
export const many = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
export const glint = (x,y,r,fill='#ffe498') => at(x,y,P('M0-10Q1-2 8 0Q1 1 0 10Q-1 2-8 0Q-2-1 0-10Z',fill),r/10);
export const star = (x,y,r,fill='#ffd875',angle=0) => at(x,y,P('M-2-10Q0-13 2-10L5-5 11-4Q14-3 10 1L7 4 8 10Q8 13 5 11L0 9-6 12Q-9 13-8 9L-7 4-12-1Q-14-4-10-4L-5-5Z',fill),r/12,angle);
// A fixed screen-print grain, shared by frames and posters so it never flickers.
let seed=731;const random=()=>((seed=seed*16807%2147483647)/2147483647);
const grain=many(2,i=>P(many(87,()=>`M${(random()*37).toFixed(1)} ${(random()*37).toFixed(1)}l${(.5+random()).toFixed(1)} -.2-.4 .7Z`),i?'#583f42':'#fff8da'));
export const wrap = art => `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="280" viewBox="0 0 520 280" stroke-linecap="round" stroke-linejoin="round"><defs><pattern id="paper" width="37" height="37" patternUnits="userSpaceOnUse">${grain}</pattern></defs>${art}<rect width="520" height="280" fill="url(#paper)" opacity=".15"/></svg>`;
export const gradient = (id,a,b) => `<linearGradient id="${id}" x2="0" y2="100%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
