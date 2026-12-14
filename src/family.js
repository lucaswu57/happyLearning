import {key,esc,stages} from './model.js';
import {title,btn,icon} from './ui.js';

// Keep the legacy active-profile key. Write the outgoing snapshot before the
// active pointer changes, so a full storage device cannot lose that profile.
const prefix=key+'.child.';
export function siblings(current){
  return Object.keys(localStorage).filter(k=>k.startsWith(prefix)&&k!==prefix+current.id)
    .map(k=>JSON.parse(localStorage.getItem(k))).filter(Boolean);
}
export function switchChild(current,next){
  assertCurrent(current);
  localStorage.setItem(prefix+current.id,JSON.stringify(current));
  localStorage.setItem(key,JSON.stringify(next));
  localStorage.removeItem(prefix+next.id);
}
export function assertCurrent(current){
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved && saved.id!==current.id) throw Error('另一页已经切换孩子，请刷新后继续。');
}
export function forgetChild(current){
  assertCurrent(current);
  const next=siblings(current)[0];
  if(next){localStorage.setItem(key,JSON.stringify(next));localStorage.removeItem(prefix+next.id);}
  else localStorage.removeItem(key);
  localStorage.removeItem(prefix+current.id);
  return next||null;
}
export function familyPage(current){
  return title('家庭设置','家庭成员','每个孩子有自己的学习记录。')+`<div class="family-list">${[current,...siblings(current)].map(c=>`<div class="listrow"><span class="family-name">${icon(c.avatar)}<span><b>${esc(c.nick)}</b><small>${stages[c.stage][0]}</small></span></span>${c.id===current.id?'正在使用':btn('child:'+c.id,'切换','arrow-right')}</div>`).join('')}</div><form class="sheet" id="addChild"><h2>添加孩子</h2><label>昵称<input name="nick" required maxlength="14" autocomplete="off"></label><label>学习阶段<select name="stage">${Object.entries(stages).map(([id,[label]])=>`<option value="${id}">${label}</option>`).join('')}</select></label><small>使用同一个家长 PIN。</small><button class="btn primary">添加并进入首页</button></form>`;
}
