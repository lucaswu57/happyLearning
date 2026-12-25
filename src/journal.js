import {balance, dateKey, esc} from './model.js';
import {btn, cap, icon, tile, title} from './ui.js';

const labels={game:'玩游戏',picture:'读绘本',story:'学教材',quiz:'做练习'};
export const spots=['左边草坪','小路边','右边草坪','花坛旁','花园中央'];
export const stickers={sprout:['小苗',2],flower:['小花',3],rabbit:['兔兔',5]};
const label=k=>stickers[k]?.[0] || '纪念星';
export function stickerGarden(p,offer,moving,opts={}){
  const seeds=balance(p);
  const owns=k=>Object.hasOwn(p.stickers,k);
  const bed=`<div class="stickerbed">${Object.entries(p.stickers).map(([k,pos])=>`<button class="placed spot${pos}" data-act="move:${k}" aria-label="移动${label(k)}">${icon(k)}</button>`).join('')||'这里等着你的第一张贴纸'}</div>`;
  let choices='';
  if(offer && !owns(offer)){
    const [name,price]=stickers[offer];
    choices=`<section class="decision" aria-label="兑换确认"><h3>${icon(offer)} 要把${name}带回花园吗？</h3><p>现在有 ${seeds} 颗，花 ${price} 颗，还剩 ${seeds-price} 颗。</p><div class="actions">${btn('exchange:'+offer,'确认兑换','check','primary')}${btn('cancelsticker','先不换','arrow-left')}</div></section>`;
  } else if(moving && owns(moving)){
    choices=`<section class="decision"><h3>把${label(moving)}放在哪里？</h3><div class="actions">${spots.map((name,i)=>btn('plant:'+i,name,i===p.stickers[moving]?'check':'sprout','',Object.entries(p.stickers).some(([k,n])=>k!==moving&&n===i)?'disabled':'' )).join('')}${btn('cancelsticker','先不移动','arrow-left')}</div></section>`;
  }
  const head = opts.embedded
    ? `<div class="sheet sticker-embed-head"><h2>${icon('flower')} 贴纸花园 · 用小种子装扮草坪（当前 ${seeds} 颗种子）</h2><p>每次完成故事、微课或趣味闯关都能收获种子，点下方喜欢的贴纸种进草坪里吧！</p>${bed}${choices}<div class="menu-grid">${Object.entries(stickers).map(([k,[name,price]])=>tile(owns(k)?'move:'+k:'buy:'+k,k,name,owns(k)?'已拥有 · 换位置':`${price} 颗种子`)).join('')}</div></div>`
    : title('花园地图','贴纸花园',`我的种子：${seeds} 颗`)+bed+choices+`<div class="menu-grid">${Object.entries(stickers).map(([k,[name,price]])=>tile(owns(k)?'move:'+k:'buy:'+k,k,name,owns(k)?'已拥有 · 换位置':`${price} 颗种子`)).join('')}</div>`;
  return head;
}
export function footprints(p, selected){
  const today=dateKey(Date.now(),p.zone), records=p.records.filter(r=>r.stage==='garden');
  const stamp=Date.parse(today+'T12:00:00Z');
  const week=Array.from({length:7},(_,i)=>new Date(stamp-(6-i)*86400000).toISOString().slice(0,10));
  const completed=new Set(records.map(r=>r.day));
  const days=[...new Set([...week,...completed,...Object.keys(p.time)])].sort().reverse();
  const d=days.includes(selected)?selected:today, rows=records.filter(r=>r.day===d),time=p.time[d]||{};
  const weekStrip=`<div class="stamp-week" aria-label="近七天的脚印">${week.map(day=>`<button data-act="stamp:${day}" aria-label="${day}，${completed.has(day)?'已打卡':'没有脚印'}" aria-pressed="${day===d}" class="${completed.has(day)?'stamped':''}">${icon(completed.has(day)?'footprints':'circle')}<span>${day===today?'今天':day.slice(5).replace('-','/')}</span></button>`).join('')}</div>`;
  return title('花园地图','我的脚印',`有 ${new Set(records.map(r=>r.day)).size} 天留下了脚印`)+weekStrip+`<label class="day-picker">哪一天<select id="journalDay">${days.map(day=>`<option ${d===day?'selected':''} value="${day}">${today===day?'今天 · ':''}${day}</option>`).join('')}</select></label><section class="sheet">${cap('footprints', rows.length?'已留下脚印':'还没有脚印')}<h2>${d===today?'今天':'这天'}的小发现</h2><div class="time-strip">${Object.entries(labels).map(([k,v])=>`<span>${v}<b>${duration(time[k]||0)}</b></span>`).join('')}</div>${rows.map(r=>`<p>${icon('check')} ${esc(r.title)}</p>`).join('')||'<p>完成一次阅读、游戏或练习，就会留下脚印。</p>'}${btn('stories','去读一本','book-open')}</section>`;
}
export function duration(ms){const sec=Math.floor(ms/1000); return sec<60?`${sec} 秒`:`${Math.floor(sec/60)} 分 ${sec%60} 秒`;}
export function seedJournal(p,a,b){
  const entries=Object.values(p.ledger).filter(x=>x.day>=a&&x.day<=b).reverse();
  return `<details class="sheet"><summary>种子收支 · 本周 ${entries.length} 笔</summary>${entries.map(x=>`<p>${esc(x.day)} · ${x.amount<0?'兑换：':''}${esc(x.title)} <b>${x.amount>0?'+':''}${x.amount}</b></p>`).join('')||'<p>本周没有种子收支。</p>'}</details>`;
}
