import {btn,title,icon} from './ui.js';
import {esc,stages,dateKey,stageBooks} from './model.js';
import {lessons,diagram,subjects,causeKinds,lessonRead} from './lessons.js';
import {weekRange, aiReportSection} from './parent.js';
import {seedJournal, stickerGarden} from './journal.js';
import {renderStudioHome} from './studio.js';
import {stageKnowledgePoints, studioState} from './mastery.js';
import {renderBuddyGuide, renderDailyAdventure, renderMedalsHub} from './buddy.js';
import {renderInquiryPanel} from './live-panel.js';

export const curriculum=(p,subject='')=>[...lessons,...(p.aiLessons||[])].filter(l=>l.stage===p.stage&&(!subject||l.subject===subject));
export const stageSubjects=p=>subjects[p.stage]||[];
export const schoolState=p=>((p.school??={})[p.stage]??={work:{},history:[],last:null});
const nextDay=day=>new Date(Date.parse(day+'T12:00:00Z')+86400000).toISOString().slice(0,10);
const lessonOf=(p,id)=>curriculum(p).find(l=>l.id===id);
const causeOf=(l,q,answer)=>l.questions[q][4]?.[answer]||null;
const CHALLENGE_SIZE=5, CHALLENGE_SEEDS=3;
// One footprint per study day: the report and the check-in strip read p.records.
function footprint(p,day,title,kind){
  p.records.push({day,title,kind,stage:p.stage,help:'独立完成',answers:[]});
}
function answerRecord(p,l,q,answer,from){
  const day=dateKey(Date.now(),p.zone),correct=answer===l.questions[q][2];
  const entry={day,lesson:l.id,q,answer,correct,earned:0,due:correct?nextDay(day):day,cause:correct?null:causeOf(l,q,answer)};
  if(from)entry.from=from;
  schoolState(p).history.push(entry);
  return entry;
}
export function beginLesson(p,l,review=false){
  const st=schoolState(p);st.last=l.id;
  if(!st.work[l.id] || (review&&st.work[l.id].answer!=null)){
    const prev=st.history.filter(h=>h.lesson===l.id).at(-1);
    st.work[l.id]={q:prev?1-prev.q:0,n:l.range[2],selection:null,answer:null};
  }
  return st.work[l.id];
}
export function markLesson(p,l){
  const st=schoolState(p),w=st.work[l.id];
  if(!w||w.answer!=null||!Number.isInteger(w.selection)||!l.questions[w.q][1][w.selection])return;
  w.answer=w.selection;
  const entry=answerRecord(p,l,w.q,w.answer);
  const ledgerKey='school/'+l.stage+'/'+l.id;
  if(entry.correct&&!p.ledger[ledgerKey]){
    entry.earned=2;
    p.ledger[ledgerKey]={title:l.title,day:entry.day,amount:2,stage:l.stage};
  }
  footprint(p,entry.day,`${l.subject} · ${l.title}`,'lesson');
}

/* ---------- 章节闯关 / 专题练习 ---------- */
const studied=(p,l)=>schoolState(p).history.some(h=>h.lesson===l.id);
export function challengePool(p,subject=''){
  return curriculum(p,subject).filter(l=>studied(p,l));
}
function shuffle(list){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
export function startChallenge(p,subject=''){
  if(subject&&!stageSubjects(p).includes(subject))subject='';
  const pool=challengePool(p,subject);
  if(!pool.length)throw Error(subject?`先学完一节${subject}微课，再来练习。`:'先学完一节微课，再来练习。');
  const items=shuffle(pool.flatMap(l=>l.questions.map((_,q)=>({lesson:l.id,q})))).slice(0,CHALLENGE_SIZE);
  schoolState(p).challenge={subject,items,step:0,selection:null,answers:[],done:false,earned:0,day:dateKey(Date.now(),p.zone)};
  return schoolState(p).challenge;
}
export function pickChallenge(p,i){
  const c=schoolState(p).challenge;
  if(!c||c.done||c.answers[c.step])return;
  const it=c.items[c.step],l=lessonOf(p,it.lesson);
  if(l?.questions[it.q][1][i]!=null)c.selection=i;
}
export function submitChallenge(p){
  const c=schoolState(p).challenge;
  if(!c||c.done||c.answers[c.step]||!Number.isInteger(c.selection))return;
  const it=c.items[c.step],l=lessonOf(p,it.lesson);
  if(!l)return;
  const entry=answerRecord(p,l,it.q,c.selection,'challenge');
  c.answers[c.step]={answer:c.selection,correct:entry.correct};
}
export function nextChallenge(p){
  const c=schoolState(p).challenge;
  if(!c||c.done||!c.answers[c.step])return;
  c.selection=null;
  if(c.step<c.items.length-1){c.step++;return;}
  c.done=true;
  const day=dateKey(Date.now(),p.zone),key=`school/${p.stage}/challenge/${day}`;
  if(!p.ledger[key]){c.earned=CHALLENGE_SEEDS;p.ledger[key]={title:challengeName(p)+'（每日首次）',day,amount:CHALLENGE_SEEDS,stage:p.stage};}
  footprint(p,day,`${challengeName(p)} · ${c.subject||'综合'}`,'challenge');
}
const challengeName=p=>p.stage==='primary'?'章节闯关':'专题练习';
export function challengePage(p){
  const c=schoolState(p).challenge,primary=p.stage==='primary';
  if(!c)return `<div class="school ${p.stage}">${btn('schooltab:challenge',challengeName(p),'arrow-left','link')}<p class="study-empty">还没有开始练习。</p></div>`;
  const back=btn('schooltab:challenge',challengeName(p),'arrow-left','link');
  if(c.done){
    const right=c.answers.filter(a=>a.correct).length;
    const wrong=c.items.map((it,i)=>({it,a:c.answers[i],l:lessonOf(p,it.lesson)})).filter(x=>!x.a.correct&&x.l);
    return `<div class="school ${p.stage}">${back}${title(`${challengeName(p)} / ${esc(c.subject||'综合')}`,`答对 ${right} / ${c.items.length} 题`,right===c.items.length?'全部答对，明天再来回顾一次。':'下面是需要再看一眼的题目，已经收进错题。')}<div class="study-summary challenge-result">${icon('trophy')}<span>${c.earned?`收获 <b>${c.earned}</b> 颗种子`:'今天的练习奖励已领过'}</span></div><div class="study-list">${wrong.map(({it,a,l})=>{const q=l.questions[it.q];return `<article class="study-entry"><small>${esc(l.subject)} · ${esc(l.title)}${causeOf(l,it.q,a.answer)?` · <span class="cause-tag">${causeOf(l,it.q,a.answer)}</span>`:''}</small><h3>${q[0]}</h3><p>当时选择：${q[1][a.answer]}。正确答案：${q[1][q[2]]}。${q[3]}</p>${btn('lesson:'+l.id,'回到微课','notebook')}</article>`;}).join('')||`<p class="study-empty">${icon('sparkles')} 这一组没有错题。</p>`}</div><div class="actions">${btn('challengestart:'+(c.subject||'all'),'再来一组','rotate-ccw','primary')}${btn('home',primary?'回到手册':'回到工作台','arrow-left')}</div></div>`;
  }
  const it=c.items[c.step],l=lessonOf(p,it.lesson),q=l.questions[it.q],a=c.answers[c.step];
  const dots=c.items.map((_,i)=>`<span class="${i<c.step||a&&i===c.step?(c.answers[i]?.correct?'ok':'miss'):i===c.step?'now':''}"></span>`).join('');
  return `<div class="school ${p.stage}">${back}${title(`${challengeName(p)} / ${esc(c.subject||'综合')}`,`第 ${c.step+1} 题 · 共 ${c.items.length} 题`,`来自「${esc(l.title)}」`)}<div class="challenge-dots" aria-label="第 ${c.step+1} 题，共 ${c.items.length} 题">${dots}</div><section class="study-question challenge-card"><small>${esc(l.subject)} · ${esc(l.goal)}</small><h2>${q[0]}</h2><div class="study-options">${q[1].map((s,i)=>btn('challengepick:'+i,s,c.selection===i?'circle-dot':'circle',c.selection===i?'chosen':'',`aria-pressed="${c.selection===i}" ${a?'disabled':''}`)).join('')}</div>${a?`<div class="study-feedback" role="status" tabindex="-1"><b>${a.correct?'答对了':'再看一步'}</b><p>${a.correct?'':`正确答案：${q[1][q[2]]}。`}${q[3]}</p>${!a.correct&&causeOf(l,it.q,a.answer)?`<p class="cause-note">${icon('lightbulb')} ${causeOf(l,it.q,a.answer)}：${causeKinds[causeOf(l,it.q,a.answer)]}</p>`:''}</div>${btn('challengenext',c.step<c.items.length-1?'下一题':'看结果','arrow-right','primary')}`:btn('challengesubmit','确认答案','check','primary',c.selection==null?'disabled':'')}</section></div>`;
}

/* ---------- 学生首页 ---------- */
const coreNav=[
  ['lessons','compass','今日冒险'],
  ['studio','camera','拍课本问小芽'],
  ['challenge','trophy','趣味闯关'],
  ['medals','medal','勋章花园'],
];
const toolNavLabels={
  primary:[['books','book-open','我的课本'],['errors','rotate-ccw','再试一次'],['plan','clock','复习日历']],
  junior:[['books','book-open','我的课本'],['errors','rotate-ccw','错题回顾'],['plan','clock','复习计划']],
  senior:[['books','book-open','我的课本'],['errors','rotate-ccw','错题归因'],['plan','clock','复习计划']],
};
export const schoolTabs=['lessons','studio','challenge','medals','books','errors','plan'];
function weekDays(p){
  const [a,b]=weekRange(p,0);
  return new Set(p.records.filter(r=>r.stage===p.stage&&r.day>=a&&r.day<=b).map(r=>r.day)).size;
}
// A wrong answer stays "待回顾" until the same lesson is answered correctly later.
function corrected(st,h,index){
  return st.history.slice(index+1).some(x=>x.lesson===h.lesson&&x.correct);
}
export function schoolHome(p,tab,view={}){
  const st=schoolState(p),ls=curriculum(p),today=dateKey(Date.now(),p.zone),primary=p.stage==='primary',senior=p.stage==='senior';
  const subject=stageSubjects(p).includes(view.subject)?view.subject:'';
  const recent=l=>st.history.filter(h=>h.lesson===l.id).at(-1);
  const mainNav=coreNav.map(([k,ic,label])=>btn('schooltab:'+k,label,ic,tab===k?'chosen':'',`aria-pressed="${tab===k}"`)).join('');
  const tools=(toolNavLabels[p.stage]||toolNavLabels.primary).map(([k,ic,label])=>btn('schooltab:'+k,label,ic,tab===k?'chosen quiet-pill':'quiet-pill',`aria-pressed="${tab===k}"`)).join('');
  const chips=(act,all,list,current,count=()=>'')=>`<div class="actions subject-chips" role="group">${[['',all],...list.map(s=>[s,s])].map(([k,v])=>btn(act+':'+(k||'all'),v+count(k),'',current===k?'chosen':'',`aria-pressed="${current===k}"`)).join('')}</div>`;
  let body='';
  if(tab==='studio')body=renderStudioHome(p,view.studioUi||{});
  if(tab==='medals')body=renderMedalsHub(p,stickerGarden(p,view.offer,view.moving,{embedded:true}));
  if(tab==='books')body=stageBooks(p).filter(b=>b.units.some(u=>u.ready)).map(b=>`<section><h2>${esc(b.title)}</h2>${b.units.filter(u=>u.ready).map(u=>`<div class="listrow"><span><b>${esc(u.title)}</b><small>教材原文 · 第 ${u.page} 页</small></span>${btn(`extract:${b.id}:${u.id}`,'阅读','book-open')}</div>`).join('')}</section>`).join('')||'<p class="study-empty">尚无已开放的课文。家长可在教材书架导入 PDF 并核对原页，或在「拍课本问小芽」直接拍图学习。</p>';
  if(tab==='lessons'){
    const shown=curriculum(p,subject);
    body=renderDailyAdventure(p,{includeGuide:true})+chips('schoolsubject',primary?'全部学科':'全部',stageSubjects(p),subject,k=>` ${curriculum(p,k).length}`)+shown.map((l,i)=>`<button class="chapter-row" data-act="lesson:${l.id}"><span class="folio">${String(i+1).padStart(2,'0')}</span><span><small><span class="subject-tag">${esc(l.subject)}</span>${l.ai?'<span class="ai-badge">AI</span>':''}${esc(l.topic)} · ${esc(l.goal)}</small><b>${esc(l.title)}</b></span><span class="chapter-state">${st.work[l.id]?.answer==null&&st.work[l.id]?'继续学习':recent(l)?(recent(l).correct?'已掌握 · 查看':'查看记录'):'打开'}</span>${icon('chevron-right')}</button>`).join('');
  }
  if(tab==='challenge'){
    const c=st.challenge,open=c&&!c.done;
    body=`<p class="study-intro">${primary?'从学过的微课里抽 5 道题连续趣味闯关，答完一起看结果。每天首次完成奖励 3 颗小种子！':'从已学专题中抽题做一组综合挑战，错题自动整理方便回顾。每天首次完成奖励 3 颗小种子。'}</p>${open?`<div class="listrow resume-row"><span><small>进行中 · ${esc(c.subject||'综合')}</small><b>第 ${c.step+1} / ${c.items.length} 题</b></span>${btn('challengeresume','继续','arrow-right','primary')}</div>`:''}`+[['',primary?'综合闯关':'综合练习'],...stageSubjects(p).map(s=>[s,s])].map(([s,label])=>{const n=challengePool(p,s).length,total=curriculum(p,s).length;return total?`<div class="listrow"><span><small>已学 ${n} / ${total} 课</small><b>${esc(label)}</b></span>${n?btn('challengestart:'+(s||'all'),open?'重新开始':'开始','play'):'<small class="muted">先学一课</small>'}</div>`:'';}).join('');
  }
  if(tab==='errors'){
    const wrong=st.history.map((h,i)=>({h,i})).filter(({h})=>!h.correct&&lessonOf(p,h.lesson));
    const counts=Object.fromEntries(Object.keys(causeKinds).map(k=>[k,wrong.filter(({h})=>h.cause===k).length]));
    const cause=Object.hasOwn(causeKinds,view.cause)?view.cause:'';
    const used=Object.keys(causeKinds).filter(k=>counts[k]);
    const list=wrong.filter(({h})=>!cause||h.cause===cause).reverse();
    const pending=wrong.filter(({h,i})=>!corrected(st,h,i)).length;
    body=(wrong.length?`<div class="cause-board">${used.map(k=>`<span><b>${counts[k]}</b>${k}</span>`).join('')}<span><b>${pending}</b>待回顾</span></div>${primary?'':chips('schoolcause','全部原因',used,cause)}${cause?`<p class="cause-note">${icon('lightbulb')} ${causeKinds[cause]}</p>`:''}`:'')+list.map(({h,i})=>{
      const l=lessonOf(p,h.lesson),q=l.questions[h.q],fixed=corrected(st,h,i);
      return `<article class="study-entry"><small>${h.day} · ${esc(l.subject)} · ${esc(l.title)}${h.from==='challenge'?' · 来自练习':''}</small><h3>${q[0]}</h3><p>当时选择：${q[1][h.answer]}。${q[3]}</p><div class="entry-tags">${h.cause?`<span class="cause-tag">${primary?'小提醒：':'归因：'}${h.cause}</span>`:''}<span class="status-tag ${fixed?'fixed':''}">${fixed?'已订正':'待回顾'}</span></div>${btn('reviewlesson:'+l.id,'再做一道','pencil')}</article>`;
    }).join('')||'<p class="study-empty">还没有错题。完成随堂题后，可以在这里回看作答。</p>';
  }
  if(tab==='plan'){
    const due=ls.filter(recent).sort((a,b)=>recent(a).due.localeCompare(recent(b).due));
    body=(due.length?`<p class="study-intro">到期 ${due.filter(l=>recent(l).due<=today).length} 课；答对的课程会排到隔天回顾。</p>`:'')+due.map(l=>`<div class="listrow"><span><small>${recent(l).due<=today?'现在可以复习':'建议 '+recent(l).due+' 复习'} · ${esc(l.subject)}</small><b>${l.goal}</b></span>${btn('reviewlesson:'+l.id,'换题练习','rotate-ccw')}</div>`).join('')||'<p class="study-empty">学完一课，就会留下下一次复习的日期。</p>';
  }
  const resume=ls.find(l=>l.id===st.last && st.work[l.id]?.answer==null);
  const summaryIcon=primary?'backpack':senior?'graduation-cap':'telescope';
  const studioAttemptCount=studioState(p).attempts.filter(a=>a.stage===p.stage).length;
  const standaloneGuide = !['lessons','studio','medals'].includes(tab) ? renderBuddyGuide(p) : '';
  return `<div class="school ${p.stage}">${title('',stages[p.stage][1],`${esc(p.nick)} · ${stageSubjects(p).join(' · ')} · AI 学伴小芽陪你学`)}<div class="study-summary"><span class="summary-lead">${icon(summaryIcon)}</span><span class="summary-pill">已探索 <b>${ls.filter(recent).length} / ${ls.length}</b> 课</span><span class="summary-pill">发现宝盒 <b>${stageKnowledgePoints(p).length}</b> 卡片</span><span class="summary-pill"><b>${st.history.length + studioAttemptCount}</b> 次闯关</span><span class="summary-pill">本周打卡 <b>${weekDays(p)}</b> 天</span>${resume?btn('lesson:'+resume.id,'接着学','arrow-right'):''}</div><div class="study-nav-bar"><div class="actions study-nav study-nav-main" aria-label="核心板块">${mainNav}</div></div>${standaloneGuide}<div class="study-list">${body}</div><div class="actions study-nav-tools" aria-label="书包小工具"><span class="tools-label">${icon('backpack')} 书包小工具：</span>${btn('reading','英语阅读小剧场','sparkles','quiet-pill')}${tools}</div>${btn('gate','家长空间与学段设置','settings','link')}</div>`;
}
export function schoolLesson(p,l){
  const st=schoolState(p),w=st.work[l.id],q=l.questions[w.q],done=w.answer!=null,correct=done&&w.answer===q[2],cause=done&&!correct?causeOf(l,w.q,w.answer):null;
  return `<div class="school ${p.stage}">${btn('home',stages[p.stage][1],'arrow-left','link')}${title(`${esc(l.subject)} · ${esc(l.topic)} / ${esc(l.goal)}`,esc(l.title),esc(l.intro))}<div class="study-spread"><section class="experiment"><div class="lab-index">${icon(l.ai?'sparkles':'hand')} ${l.ai?'AI 分步图解':'动手观察'}</div><div id="diagram">${diagram(l,w.n)}</div><label class="lab-control">${esc(l.control)}<input type="range" id="modelValue" min="${l.range[0]}" max="${l.range[1]}" value="${w.n}"></label><output id="modelRead">${esc(lessonRead(l,w.n))}</output><div class="lab-mm-bar">${btn('lessonmm:'+l.id,'切换到多模态 3D / 动画 / AI 追问','sparkles','quiet')}</div></section><section class="study-question"><small>${w.q?'迁移练习':'随堂题'}</small><h2>${esc(q[0])}</h2><div class="study-options">${q[1].map((s,i)=>btn('schoolpick:'+i,esc(s),w.selection===i?'circle-dot':'circle',w.selection===i?'chosen':'',`aria-pressed="${w.selection===i}" ${done?'disabled':''}`)).join('')}</div>${done?`<div class="study-feedback" role="status" tabindex="-1"><b>${correct?'答对了':'再看一步'}</b><p>${esc(q[3])}</p>${cause?`<p class="cause-note">${icon('lightbulb')} ${cause}：${causeKinds[cause]}</p>`:''}</div><div class="actions">${btn('reviewlesson:'+l.id,'换一道题','rotate-ccw')}${btn('schooltab:plan',p.stage==='primary'?'复习日历':'复习计划','clock')}</div>`:btn('schoolsubmit','确认答案','check','primary',w.selection==null?'disabled':'')}</section></div>${renderInquiryPanel(p,l)}</div>`;
}

/* ---------- 家长：学段成长手册 ---------- */
export function schoolReport(p,offset,aiBusy=false){
  const [a,b]=weekRange(p,offset),inside=d=>d>=a&&d<=b,st=schoolState(p),today=dateKey(Date.now(),p.zone);
  const hist=st.history.filter(h=>inside(h.day)&&lessonOf(p,h.lesson));
  const right=hist.filter(h=>h.correct).length;
  const days=new Set(p.records.filter(r=>r.stage===p.stage&&inside(r.day)).map(r=>r.day)).size;
  const challenges=p.records.filter(r=>r.stage===p.stage&&inside(r.day)&&r.kind==='challenge').length;
  const bySubject=stageSubjects(p).map(s=>{const hs=hist.filter(h=>lessonOf(p,h.lesson).subject===s);return [s,hs.length,hs.filter(h=>h.correct).length];}).filter(x=>x[1]);
  const causes=Object.entries(Object.groupBy(hist.filter(h=>!h.correct&&h.cause),h=>h.cause)).sort((x,y)=>y[1].length-x[1].length);
  const due=curriculum(p).filter(l=>{const r=st.history.filter(h=>h.lesson===l.id).at(-1);return r&&r.due<=today;});
  return title('成长手册',`${stages[p.stage][0]} · 一周学习记录`,`${a} 至 ${b}`)+
    `<div class="actions">${btn('prevweek','上一周','arrow-left')}${btn('nextweek','下一周','arrow-right','',offset===0?'disabled':'')}</div>`+
    `<section class="sheet"><h2>本周概览</h2><p>学习 ${days} 天 · 作答 ${hist.length} 次 · 答对 ${right} 次${hist.length?`（${Math.round(right/hist.length*100)}%）`:''} · 完成${challengeName(p)} ${challenges} 组</p>${bySubject.map(([s,n,r])=>`<p>${esc(s)}：作答 ${n} 次，答对 ${r} 次</p>`).join('')||'<p>这周还没有作答记录。</p>'}</section>`+
    aiReportSection(p,a,b,aiBusy)+
    `<section class="sheet"><h2>错因分析</h2>${causes.map(([k,hs])=>`<p><b>${k}</b> · ${hs.length} 次，涉及 ${[...new Set(hs.map(h=>lessonOf(p,h.lesson).title))].map(esc).join('、')}。${causeKinds[k]}</p>`).join('')||'<p>本周没有带归因的错题。</p>'}<small>归因依据孩子当时选择的选项推断，仅供家长参考，不代表整章掌握情况。</small></section>`+
    `<section class="sheet"><h2>待复习</h2>${due.map(l=>`<p>${esc(l.subject)} · ${esc(l.title)}（${esc(l.goal)}）</p>`).join('')||'<p>目前没有到期的复习。</p>'}</section>`+
    seedJournal(p,a,b)+
    `<section class="sheet"><h2>作答记录</h2>${hist.slice().reverse().map(h=>{const l=lessonOf(p,h.lesson);return `<p>${esc(h.day)} · ${esc(l.subject)} · ${esc(l.title)} · ${h.correct?'答对':'答错'}${h.cause?' · '+h.cause:''}${h.from==='challenge'?' · 练习':''}</p>`;}).join('')||'这周还没有作答。'}</section>`;
}
