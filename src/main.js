import "./styles.css";
import { randomId, sha256Hex } from './crypto.js';
import './study.css';
import './music.css';
import {musicShelf,musicSources,dancePage,bindDance,songById} from './nursery.js';
import {readPage,pauseReading,stopReading} from './narrator.js';
import {voiceEditor} from './voice-editor.js';
import {voiceFile} from './voice-store.js';
import {
  stages,
  stageBooks,
  key,
  builtIn,
  esc,
  makeProfile,
  activities,
  balance,
  createSession,
  observe,
  settle,
  dateKey,
  templates,
  modes,
  symbols,
  tips,
  helpLabel,
} from "./model.js";
import {
  header,
  entry,
  profileForm,
  nav,
  home,
  title,
  btn,
  tile,
  icon,
  cap,
} from "./ui.js";
import {
  hub,
  pocketPage,
  parents,
  shelf,
  unitPage,
  compose,
  settings,
  report,
  aiSettingsPage,
  weekRange,
} from "./parent.js";
import { play, valid, prompt, question } from "./play.js";
import { picturebooks } from "./picturebooks.js";
import {animals,animalNotes} from './story-animals.js';
import {storyCover} from './story-stage.js';
import {shot} from './story-shots.js';
import {footprints, stickerGarden, stickers, spots} from './journal.js';
import {pagePreview} from './parent.js';
import {nextAction,incomplete,chooseAcrossUnits} from './guidance.js';
import { ring, stopChime, canSubmit } from "./workshop.js";
import { homeNotes, hasWrittenQuestion } from "./model.js";
import {familyPage,siblings,switchChild,forgetChild,assertCurrent} from './family.js';
import {schoolHome,schoolLesson,schoolState,curriculum,beginLesson,markLesson,schoolTabs,stageSubjects,startChallenge,pickChallenge,submitChallenge,nextChallenge,challengePage,schoolReport} from './school.js';
import {diagram, lessonRead} from './lessons.js';
import {
  AI_PRESETS,
  DEMO_TEXTBOOKS,
  SAMPLE_MULTIMODAL_PACKS,
  OFFLINE_PHOTO_DEMO,
  buildPhotoDemoForStage,
  compressImageToBase64,
  analyzeTextbookImage,
  loadAiConfig,
  saveAiConfig,
  getServerAiStatus,
  hasLocalAiKey,
  testAiConnection,
  generateGardenUnit,
  generateSchoolLesson,
  generateWeeklyDiagnosis,
  decomposeTextbook,
  generatePointQuestions,
  evaluateFeynmanExplanation,
  askAiTutor,
  generateReadingStageFromText,
} from './ai.js';
import {
  pickInquiryPredict,
  markInquiryExplored,
  setInquiryStep,
  flipInquiryConclusion,
  resetInquiry,
} from './live-panel.js';
import {
  renderReadingStagePage,
  getReadingLesson,
  flattenSentences,
  findWordCard,
  findWordForEntity,
  DEMO_ENGLISH_PASSAGES,
} from './reading-stage.js';
import {
  renderStudioHome,
  renderKnowledgePointView,
  renderStudioQuizView,
} from './studio.js';
import {
  mountMultimodal3D,
  downloadDiagramPng,
  lessonToKnowledgePoint,
} from './multimodal.js';
import {
  studioState,
  stageKnowledgePoints,
  analyzeKnowledgePoint,
  buildStageAnalytics,
  exportAnalyticsMarkdown,
} from './mastery.js';
import { renderAnalyticsDashboard } from './analytics.js';
import {
  BUDDY_GUIDE_STEPS,
  currentBuddyGuideText,
  renderMedalsHub,
} from './buddy.js';
import {
  toggleVoiceDictation,
  stopVoiceDictation,
  getVoiceDictationState,
} from './voice-input.js';

const root = document.querySelector("#app");
let p = JSON.parse(localStorage.getItem(key) || "null");
let page = p ? "home" : "entry",
  stage,
  adult = false,
  active = null,
  paused = false,
  result,
  message = "",
  week = 0;
let bookId = builtIn.id,
  unitId,
  draft = null,
  busy = false,
  sourceURL = "",
  removeId,
  filter = "",
  statusFilter = "",
  unitFilter = "";
let lastTick = Date.now(),
  lastInput = lastTick;
const books = () => [...(p.stage==='garden'?[builtIn]:[]), ...stageBooks(p)];
const book = () => books().find((x) => x.id === bookId);
const unit = () => book()?.units.find((x) => x.id === unitId);
const tasks = () => activities(p);
const session = () => p?.sessions[active];
let offer=null, moving=null, journalDay='', shelfFilter='all';
let pageEdits=null;
let songId='star',voiceBook='crow-water',voicePage=0,sampleURL='';
let aiBusy=false, aiServer={available:false,serverConfigured:false}, aiTest={busy:false,result:''};
let studioBusy=false, studioPdfPreview=null, studioDraftTitle='', studioDraftText='', studioDraftSubject='';
let studioPhotoDraft=null, studioPhotoQuestion='', studioAskDraft='', feynmanDraft='';
let voiceInlineTip=null;
let activeKpId=null, studioQuiz=null, anSubject='';
let mmState={mode:'animation',animStep:0,animPlaying:false,selectedNodeId:'',tutorHistory:[],tutorBusy:false};
let kpQuizGenBusy=false, kpFeynmanBusy=false;
let cleanup3D=null, mmAnimTimer=null;
let readingState={
  lessonId:'',
  sentenceIdx:0,
  playing:false,
  playMode:'sentence',
  speed:'normal',
  showZh:false,
  mood:'',
  selectedWord:null,
  activeEntity:'',
  replaying:false,
  anatomyIdx:0,
  anatomySplit:0,
  exAnswers:{},
  aiBusy:false,
  aiDraft:'',
};
let rsReplayTimer=null;
function stopReadingPlayback(){
  readingState.playing=false;
  readingState.replaying=false;
  if(rsReplayTimer){clearTimeout(rsReplayTimer);rsReplayTimer=null;}
  window.speechSynthesis?.cancel();
}
function speakEnglish(text, rate=1, onEnd=null){
  if(!text || !window.speechSynthesis){onEnd?.();return;}
  window.speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(String(text));
  u.lang='en-GB';
  u.rate=rate;
  if(onEnd)u.onend=onEnd;
  window.speechSynthesis.speak(u);
}
function startReadingSentence(idx){
  const lesson=getReadingLesson(p,readingState.lessonId);
  const sentences=flattenSentences(lesson);
  if(!sentences.length)return;
  const clamped=Math.max(0,Math.min(sentences.length-1,idx));
  readingState.lessonId=lesson.id;
  readingState.sentenceIdx=clamped;
  readingState.playing=true;
  readingState.selectedWord=null;
  readingState.activeEntity='';
  readingState.replaying=false;
  draw();
  const cur=sentences[clamped];
  const rate=readingState.speed==='slow'?0.76:0.98;
  speakEnglish(cur.text, rate, ()=>{
    if(!readingState.playing || page!=='reading')return;
    const next=sentences[clamped+1];
    if(readingState.playMode==='sentence' || !next){
      readingState.playing=false;draw();return;
    }
    if(readingState.playMode==='paragraph' && next.pIdx!==cur.pIdx){
      readingState.playing=false;draw();return;
    }
    startReadingSentence(clamped+1);
  });
}
function stopStudioTimers(){
  stopVoiceDictation();
  stopReadingPlayback();
  if(cleanup3D){cleanup3D();cleanup3D=null;}
  if(mmAnimTimer){clearInterval(mmAnimTimer);mmAnimTimer=null;}
  mmState.animPlaying=false;
}
function findKp(kpId){
  if(!p||!kpId)return null;
  const st=studioState(p);
  const direct=st.points.find(x=>x.id===kpId);
  if(direct)return direct;
  if(kpId.startsWith('lesson-kp-')){
    const lid=kpId.slice('lesson-kp-'.length);
    const l=curriculum(p).find(x=>x.id===lid);
    if(l)return lessonToKnowledgePoint(l);
  }
  return null;
}
function ensureKpInStudio(kpId){
  const st=studioState(p);
  const existing=st.points.find(x=>x.id===kpId);
  if(existing)return existing;
  const converted=findKp(kpId);
  if(converted){st.points.unshift(converted);save();return converted;}
  return null;
}
function startStudioQuizForKp(kp, focus='balanced'){
  const pool=[...(kp.questions||[])];
  if(!pool.length)throw Error('该知识点暂无题目，请先点击「AI 生成检验题」。');
  let ordered=pool;
  if(focus==='transfer')ordered=[...pool.filter(q=>q.dimension==='应用迁移'),...pool.filter(q=>q.dimension!=='应用迁移')];
  else if(focus==='trap'||focus==='verify')ordered=[...pool.filter(q=>q.dimension!=='概念理解'),...pool.filter(q=>q.dimension==='概念理解')];
  studioQuiz={
    kpId:kp.id,
    title:`${kp.subject} · ${kp.title}`,
    items:ordered.slice(0,5),
    step:0,
    selection:null,
    confidence:'unsure',
    hintShown:false,
    startedAt:Date.now(),
    results:[],
    done:false,
  };
  go('studioquiz');
}
function offlineFeynmanCheck(kp, explanation){
  const stopWords=new Set(['这个','那个','一个','因为','所以','就是','可以','以及','通过','我们','如果','但是','而且','没有','关于','什么','如何','核心','原理','条件','结论','案例','易错']);
  const nodeTerms=(kp.diagram?.nodes||[]).map(n=>({label:n.label,keys:(n.label+' '+n.detail).match(/[\u4e00-\u9fa5]{2,4}|[A-Za-z0-9]+/g)||[]}));
  const coreBigrams=[];
  const srcText=[kp.title,kp.summary,kp.keyFormula].join(' ');
  for(const seg of srcText.match(/[\u4e00-\u9fa5]{2,}/g)||[]){
    for(let i=0;i<=seg.length-2;i++){
      const bi=seg.slice(i,i+2);
      if(!stopWords.has(bi))coreBigrams.push(bi);
    }
  }
  const uniqBi=[...new Set(coreBigrams)];
  const matchedBi=uniqBi.filter(b=>explanation.includes(b));
  const matchedNodes=nodeTerms.filter(n=>n.keys.some(k=>k.length>=2&&!stopWords.has(k)&&explanation.includes(k)));
  const missingNodes=nodeTerms.filter(n=>!matchedNodes.includes(n));
  const coverage=Math.min(1,(matchedBi.length/Math.max(4,Math.min(10,uniqBi.length*0.45)))*0.65+(matchedNodes.length/Math.max(1,Math.min(3,nodeTerms.length)))*0.35);
  const lenFactor=Math.min(1,explanation.length/24);
  const score=Math.max(42,Math.min(96,Math.round(35+coverage*52+lenFactor*11)));
  const verdict=score>=80?'真懂了':score>=62?'基本理解':'有概念漏洞';
  return {
    score,
    verdict,
    grasped:matchedNodes.length?matchedNodes.slice(0,3).map(n=>`准确讲出了「${n.label}」的关键秘密`):['勇敢用自己的话讲出了核心想法'],
    missing:score>=85?[]:missingNodes.slice(0,2).map(n=>`还可以顺便提一下「${n.label}」哦`),
    feedback:score>=80?'太棒啦！小老师讲得清楚又有条理，关键秘密都抓住了，小芽给你鼓掌！':'讲得很勇敢哦！你已经说对了一部分，要是再结合一个生活里的小例子就更完美啦！',
    model:'小芽离线倾听',
    day:dateKey(Date.now(),p.zone),
  };
}
function offlineTutorReply(kp, q){
  if(/坑|错|易错/.test(q))return {answer:`小芽提醒你最容易踩的小陷阱是：${(kp.pitfalls||[]).join('；')||'注意看清条件再动笔哦。'}`,followUp:'你能自己出个小问题考考爸爸妈妈吗？',model:'小芽离线助教'};
  if(/例|生活/.test(q))return {answer:`举个身边的例子：${kp.analogy||kp.summary}`,followUp:'你在家里或公园里还见过类似的现象吗？',model:'小芽离线助教'};
  return {answer:`记住这个小秘密：${kp.summary}${kp.keyFormula?` 口诀：${kp.keyFormula}。`:''}`,followUp:'试着用你自己的话讲给小芽听听看？',model:'小芽离线助教'};
}
async function answerCuriosityQuestion(rawQ){
  const q=String(rawQ||'').trim();
  if(!q||studioBusy)return;
  const aiReady=aiServer.serverConfigured||hasLocalAiKey(loadAiConfig());
  studioBusy=true;
  message=aiReady?'小芽正在为你把这个问题变成动态动画与 3D 模型…':'小芽正在从魔法宝盒里为你挑出动画与 3D 模型…';
  draw();
  try{
    let targetKp=null;
    let replyText='';
    if(aiReady){
      const res=await decomposeTextbook({
        title:q.slice(0,24),
        text:`孩子提出了一个好奇心问题：「${q}」。请围绕这个问题背后的核心科学/数学/生活原理，用生动直观的童趣类比讲清楚，并拆解为 1 个高质量多模态知识点（含动画、图解、3D 立体模型与 3 道趣味闯关题）。`,
        stage:p.stage,
      });
      targetKp=res.knowledgePoints[0];
      replyText=`你问的「${q}」真是个好问题！${targetKp.summary} 就像${targetKp.analogy}`;
    }else{
      if(/彩虹|色散|七色/.test(q)){
        const demoRes=buildPhotoDemoForStage(p.stage);
        targetKp=demoRes.knowledgePoint;
        replyText=demoRes.tutorReply;
      }else{
        const matchLesson=curriculum(p).find(l=>
          (/分数|面包/.test(q)&&l.id==='fraction')||
          (/影|太阳/.test(q)&&l.id==='shadow')||
          (/杠杆|省力/.test(q)&&l.id==='lever')||
          (/正弦|三角/.test(q)&&l.id==='sine-wave'),
        );
        if(matchLesson){
          targetKp=lessonToKnowledgePoint(matchLesson);
        }else{
          const pack=SAMPLE_MULTIMODAL_PACKS[p.stage]||SAMPLE_MULTIMODAL_PACKS.primary;
          targetKp=structuredClone(pack.knowledgePoints[0]);
        }
        replyText=`你问「${q}」，小芽特别喜欢爱动脑筋的你！${targetKp.summary} ${targetKp.analogy}`;
      }
    }
    targetKp.photoReply=replyText;
    targetKp.photoFollowUp='看完下面的动画和 3D 模型后，你能当一回小老师讲给小芽听吗？';
    const st=studioState(p);
    st.points=st.points.filter(x=>x.id!==targetKp.id);
    st.points.unshift(targetKp);
    const today=dateKey(Date.now(),p.zone);
    (p.dailyFlags??={})[today]={...(p.dailyFlags?.[today]||{}),watch:true};
    studioAskDraft='';
    save();
    activeKpId=targetKp.id;
    mmState={mode:'animation',animStep:0,animPlaying:false,selectedNodeId:targetKp.diagram?.nodes?.[0]?.id||'',tutorHistory:[],tutorBusy:false};
    message=`小芽已经为你的提问「${q.slice(0,18)}」变出了动画、图解与 3D 模型！`;
    go('kpview');
    speak(replyText);
  }catch(err){
    message=String(err.message||err);
  }finally{
    studioBusy=false;
    if(page!=='kpview')draw();
  }
}
const voiceKey=()=>voiceBook+'/'+(voicePage+1);
function tell(s,restart=false){window.speechSynthesis?.cancel();return readPage(p,s,{restart,status:t=>{const label=root.querySelector('#voiceStatus');if(label)label.textContent=t;}});}
let schoolTab='lessons', lessonId=null, subjectFilter='', causeFilter='';
function adoptChild(next){
  stopStudioTimers();
  p=next;active=result=draft=pageEdits=null; adult=paused=false;
  bookId=builtIn.id;unitId=null;week=0;filter=statusFilter=unitFilter='';
  schoolTab='lessons';lessonId=null;subjectFilter=causeFilter='';shelfFilter='all';
  activeKpId=null;studioQuiz=null;anSubject='';studioPdfPreview=null;
  studioPhotoDraft=null;studioPhotoQuestion='';studioAskDraft='';feynmanDraft='';
  go(p?'home':'entry');
}
function lastBookmark(){
  const last=p.sessions[p.last];
  if(!last) return '';
  if(last.kind==='picture') return `${picturebooks.find(b=>b.id===last.storyId)?.title || '绘本'} · 第 ${last.step+1} 页`;
  if(last.kind==='quiz') return `章节练习 · 第 ${last.step+1} / ${last.tasks.length} 题`;
  return last.task?.title || last.task?.chapter;
}
function save() {
  if (!p) return;
  assertCurrent(p);
  try {
    localStorage.setItem(key, JSON.stringify(p));
  } catch (error) {
    p = JSON.parse(localStorage.getItem(key) || "null");
    if (!p) page = "profile";
    else if (["play","picture"].includes(page) && !session()) {
      active = p.last;
      page = "home";
    }
    throw error;
  }
}
function showError(err) {
  message =
    err?.name === "QuotaExceededError"
      ? "本机存储空间不足，请释放空间后重试。"
      : String(err.message || err);
  draw();
}
function tick(includeLastVisible = false) {
  const now = Date.now(),
    s = session();
  if (
    p &&
    ["play","picture"].includes(page) &&
    s &&
    !paused &&
    (includeLastVisible || !document.hidden) &&
    s.kind !== "demo"
  ) {
    const end = Math.min(now, lastInput + 60000);
    let start = lastTick;
    if (end - start > 0 && end - start <= 61000) {
      while (start < end) {
        const stop = Math.min(end, start + 1000),
          key = dateKey(start, p.zone),
          bucket = (p.time[key] ??= {});
        bucket[s.kind] = (bucket[s.kind] || 0) + (stop - start);
        start = stop;
      }
    }
    if (now - lastInput >= 60000) {
      paused = true;
      stopVoice();
      draw();
    }
  }
  lastTick = now;
}
function stopVoice() {
  stopReading();
  window.speechSynthesis?.cancel();
}
function speak(text) {
  stopVoice();
  if (p?.settings.sound && "speechSynthesis" in window) {
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = "zh-CN";
    voice.rate = 0.85;
    if(speechSynthesis.paused) speechSynthesis.resume();
    speechSynthesis.speak(voice);
  }
}
function go(dest) {
  stopVoiceDictation();
  voiceInlineTip=null;
  root.querySelector('.dance-media')?.pause();
  if(sampleURL){URL.revokeObjectURL(sampleURL);sampleURL='';}
  tick();
  if(dest!=='stickers' && !(dest==='home' && schoolTab==='medals')) offer=moving=null;
  if(dest!=='footprints') journalDay='';
  if(!['source','unit'].includes(dest)) pageEdits=null;
  stopChime();
  if (dest !== "kpview") stopStudioTimers();
  if (page === "picture" && dest !== "picture")
    import("./picture-player.jsx").then((player) => player.pausePictureAnimation());
  if (dest !== "picture") stopVoice();
  if (!parents.includes(dest)) adult = false;
  if (
    p &&
    p.stage !== "garden" &&
    !["home", "gate", "parent", "settings", "remove", "family", "lesson", "reading", "challenge", "report", "shelf", "unit", "source", "extract", "ai", "kpview", "studioquiz", "analytics", "studio", "stickers"].includes(dest)
  )
    dest = "home";
  if (parents.includes(dest) && !adult) dest = "gate";
  if (sourceURL && dest !== "source") {
    URL.revokeObjectURL(sourceURL);
    sourceURL = "";
  }
  message = "";
  page = dest;
  if (dest === "ai" || dest === "studio" || (dest === "home" && schoolTab === "studio")) {
    getServerAiStatus(dest === "ai").then((s) => {
      aiServer = s;
      if (page === dest) draw();
    });
  }
  draw();
  window.scrollTo(0, 0);
}
function start(kind, id, extras = {}) {
  const k = `${kind}/${id}`;
  const exists = p.sessions[k];
  if (extras.task?.type === "chime" && (!p.settings.sound || !window.AudioContext)) {
    message = "现在不能播放铃声，请选另一个游戏。这次不计成绩。";
    draw(); return;
  }
  if (!exists)
    p.sessions[k] = Object.assign(
      createSession(kind, id, extras.level || p.settings.level),
      extras,
    );
  active = k;
  if (extras.task?.type === "chime") p.sessions[k].rings ??= extras.task.rings ?? (1 + Math.floor(Math.random()*3));
  if (kind !== "demo") p.last = k;
  paused = kind !== "picture" && !!exists;
  lastTick = lastInput = Date.now();
  save();
  go(kind === "picture" ? "picture" : "play");
  if (!paused && kind !== "picture") speak(prompt(session(), session().tasks || []));
}
function finish(s, h, amount) {
  tick();
  const earned = settle(p, s, h, amount, s.task || s.tasks?.[0]);
  if (s.kind === "picture")
    p.reading[s.storyId] = picturebooks.find(
      (b) => b.id === s.storyId,
    ).pages.length;
  const revisit =
    s.tasks
      ?.filter((_, i) => s.answers[i] && !s.answers[i].ok)
      .map((t) => t.goal) || [];
  if (s.kind === "quiz" && p.assigned?.id === s.id) p.assigned = null;
  result = {
    noteId:s.kind==='picture'?'picture/'+s.storyId:'activity/'+(s.task?.id||s.task?.type||s.tasks?.find((_,i)=>!s.answers[i]?.ok)?.type||s.tasks?.[0]?.type||s.visual),
    note: s.kind === "picture" ? picturebooks.find(b=>b.id===s.storyId)?.prompt : (s.task?.homeNote || s.tasks?.find((_,i)=>!s.answers[i]?.ok)?.homeNote || s.tasks?.[0]?.homeNote || homeNotes[s.task?.type || s.tasks?.find((_,i)=>!s.answers[i]?.ok)?.type || s.tasks?.[0]?.type || s.visual]),
    title: h,
    earned,
    review: s.review,
    detail:
      s.kind === "quiz"
        ? `完成 ${s.answers.length} 题，其中 ${s.answers.filter((a) => a.ok).length} 题答对。${revisit.length ? "可以再玩一回：" + [...new Set(revisit)].join("、") + "。" : ""}`
        : helpLabel(s.help),
    task:
      s.kind === "story"
        ? tasks().find((t) => t.book === s.task.book && t.unit === s.task.unit)
        : null,
  };
  save();
  active = null;
  go("done");
}
function pictureArt(book) {
  return `<div class="picture-art ${book.theme}" aria-hidden="true">${storyCover(book)}</div>`;
}
function pageAnimals(id,n){
  return id==='crow-water'?['crow']:[...new Set(shot(id,n).map(a=>a.kind).filter(k=>animalNotes[k]))];
}
function fieldNotes(b,n){
  const cast=pageAnimals(b.id,n);
  if(!cast.length)return '';
  return `<section class="field-notes" aria-label="认识故事伙伴"><h2>认识故事伙伴</h2><div class="puppet-choices">${cast.map(k=>`<button data-act="meet:${k}" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 160 130" stroke-linejoin="round" stroke-linecap="round">${animals[k]}</svg>${animalNotes[k][0]}</button>`).join('')}</div><p class="animal-clue" role="status"></p></section>`;
}
function pictureLibrary() {
  p.reading ||= {};
  const progress = b => p.sessions[`picture/storybook:${b.id}`];
  const finished = b => !!p.ledger[`picture/storybook:${b.id}`] || p.reading[b.id]>=b.pages.length;
  const filters = [['all','全部','book-open'], ['reading','接着读','bookmark'], ['done','已读完','check'], ['loved','想再读','heart']];
  const list=picturebooks.filter(b=>shelfFilter==='all'||(shelfFilter==='reading'?progress(b):shelfFilter==='loved'?(p.favorites||[]).includes(b.id):finished(b)));
  return title('故事屋 / 绘本书架','挑一本故事，慢慢读',`${picturebooks.length} 篇经典故事新编 · 已读完 ${picturebooks.filter(finished).length} 篇`) +
    `<div class="actions shelf-filters">${filters.map(([k,v,i])=>btn('shelffilter:'+k,v,i,k===shelfFilter?'chosen':'',`aria-pressed="${k===shelfFilter}"`)).join('')}</div><div class="picture-grid">${list.map((b,i)=>`<button class="picture-card ${b.theme}" data-act="picture:${b.id}" style="--card-index:${i}">${pictureArt(b)}<span class="picture-info"><small>${esc(b.origin)}</small><b>${esc(b.title)}</b><span>${progress(b)?`读到第 ${progress(b).step+1} 页`:finished(b)?'再读一次':'开始阅读'}${icon('arrow-right')}</span></span></button>`).join('')}</div>${!list.length?`<p class="empty-shelf">${shelfFilter==='reading'?'目前没有读到一半的故事。':shelfFilter==='loved'?'还没有收藏。读绘本时点「想再读」就能收进来。':'还没有读完的故事。'}${btn('shelffilter:all','挑一本','book-open')}</p>`:''}`;
}
function picturePage(s) {
  const b = picturebooks.find((item) => item.id === s.storyId);
  if (!b)
    return (
      title("绘本书架", "这本绘本暂时找不到了。") +
      btn("stories", "回到书架", "arrow-left")
    );
  const pageNo = Math.min(s.step + 1, b.pages.length);
  return `<div class="reading-top">${btn("stories", "绘本书架", "arrow-left", "quiet")}<span>${icon("book-open")} ${esc(b.title)}</span><button class="voice-button" data-act="voice" aria-label="${s.voicePaused ? "继续朗读" : "暂停朗读"}">${icon(s.voicePaused ? "play" : "pause")}${s.voicePaused ? "继续朗读" : "暂停朗读"}</button></div><div class="reading-progress" aria-label="第 ${pageNo} 页，共 ${b.pages.length} 页"><span style="width:${(pageNo / b.pages.length) * 100}%"></span></div><div class="read-spread"><div class="read-illustration"><div class="picture-player" data-story="${esc(b.id)}" data-page="${s.step}"></div></div><article class="read-text"><span class="page-count">第 ${pageNo} 页　·　共 ${b.pages.length} 页</span><div class="page-copy" data-page="${pageNo}">${esc(b.pages[s.step])}</div><div class="read-tools">${btn("love",p.favorites?.includes(b.id)?"已收藏":"想再读","heart",p.favorites?.includes(b.id)?"chosen":"",`aria-pressed="${!!p.favorites?.includes(b.id)}"`)}${btn("speakpage", "听我读", "volume-2")}${btn("storyprev", "上一页", "arrow-left", "quiet", s.step === 0 ? "disabled" : "")}</div><small id="voiceStatus">${p.settings.sound?(p.voices?.includes(b.id+"/"+pageNo)?"家人朗读":"故事旁白"):"已静音"}</small><div class="reading-bottom">${pageNo < b.pages.length ? btn("storynext", "翻到下一页", "arrow-right", "primary") : btn("storyfinish", "读完啦", "flower", "primary")}</div></article></div>${fieldNotes(b,s.step)}<p class="story-thought">${s.step === b.pages.length - 1 ? icon("heart") + esc(b.prompt) : ""}</p>`;
}
function cards(stories) {
  if (stories)
    return (
      pictureLibrary() +
      `<section class="reader-activities">${title("TEXTBOOK STORIES / 教材故事", "读一读我的教材", "家长确认后的教材内容也可以在这里阅读。")}${bookCards(true)}</section>`
    );
  return (
    title(
      stories ? "花园地图 / 故事屋" : "花园地图 / 游戏屋",
      stories ? "故事屋" : "游戏屋",
      stories ? "挑一页想听的故事。" : "选一种玩法，来动动小手。",
    ) +
    books()
      .map(
        (b) =>
          `<section class="sheet"><h2>${esc(b.title)}</h2><small>${b.sample ? "内置绘本" : "我的教材"}</small><div class="menu-grid">${
            b.units
              .filter((u) => u.ready)
              .flatMap((u) =>
                stories
                  ? [
                      tile(
                        `read:${b.id}:${u.id}`,
                        "book-open",
                        esc(u.title),
                        `第 ${u.page} 页 · 听故事`,
                      ),
                    ]
                  : tasks()
                      .filter((t) => t.book === b.id && t.unit === u.id)
                      .map((t) =>
                        tile(
                          "start:" + t.id,
                          symbols[t.type],
                          t.title,
                          `${modes[t.type]} · 第 ${t.page} 页`,
                          t.type === "find"
                            ? "red"
                            : t.type === "order"
                              ? "yellow"
                              : "green",
                        ),
                      ),
              )
              .join("") || "<p>还没有适配活动，家长可去书架核对教材页。</p>"
          }</div></section>`,
      )
      .join("")
  );
}
function bookCards(stories) {
  return books()
    .map(
      (b) =>
        `<section class="sheet"><h2>${esc(b.title)}</h2><div class="menu-grid">${b.units
          .filter((u) => u.ready)
          .map((u) =>
            tile(
              `read:${b.id}:${u.id}`,
              "book-open",
              esc(u.title),
              `第 ${u.page} 页 · 听故事`,
            ),
          )
          .join("")}</div></section>`,
    )
    .join("");
}
function reviews(parent = false) {
  const all = Object.values(p.mistakes);
  const list = all.filter(
    (m) =>
      !parent ||
      ((!filter || m.task.book === filter) &&
        (!unitFilter || m.task.chapter === unitFilter) &&
        (!statusFilter || m.status === statusFilter)),
  );
  return (
    title(parent ? "成长手册" : "花园地图", parent ? "错题本" : "再玩一回") +
    (parent
      ? `<div class="row"><label>教材<select id="filter"><option value="">所有教材</option>${[...new Map(all.map((m) => [m.task.book, m.task.source]))].map(([id, v]) => `<option value="${esc(id)}" ${filter === id ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label><label>章节<select id="unitFilter"><option value="">所有章节</option>${[...new Set(all.filter((m) => !filter || m.task.book === filter).map((m) => m.task.chapter))].map((v) => `<option ${v === unitFilter ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label><label>状态<select id="statusFilter"><option value="">所有状态</option>${["待回顾", "已订正", "已巩固"].map((v) => `<option ${v === statusFilter ? "selected" : ""}>${v}</option>`).join("")}</select></label></div>`
      : "") +
    `<div class="sheet">${
      list
        .map((m) => {
          const available = tasks().some(
            (t) => t.id === m.task.baseId || t.id === m.task.id,
          );
          return `<article class="review"><h3>${esc(m.task.title)} · ${esc(m.status)}</h3><p>${esc(m.task.source)} · ${esc(m.task.chapter)} · 第 ${m.task.page} 页 ${available ? "" : "（原页已移除）"}</p>${parent ? m.history.map((h) => `<small>${h.day} · ${esc(h.answer)} · ${h.passed ? "已达成" : "待观察"} · ${esc(h.help.join("、") || "独立尝试")}</small>`).join("") : ""}${available ? `<div class="actions">${btn(`read:${m.task.book}:${m.task.unit}`, "先看讲解", "book-open")}${btn(`retry:${m.task.id}`, "再试原题", "rotate-ccw")}${m.task.type === "match" ? btn(`alt:${m.task.id}`, "换个场景", "sprout") : ""}${parent ? btn(`unit:${m.task.book}:${m.task.unit}`, "查看来源", "book-open") : ""}</div>` : ""}</article>`;
        })
        .join("") || "这里还没有待回顾的任务。"
    }</div>`
  );
}
function content() {
  switch (page) {
    case 'music':return musicShelf(p);
    case 'musicsources':return musicSources();
    case 'dance':return dancePage(songById(songId),p);
    case 'voices':return voiceEditor(p,voiceBook,voicePage);
    case "home":
      return p.stage === "garden"
        ? home(p, tasks().find((t) => t.book !== builtIn.id)?.id,lastBookmark())
        : schoolHome(p,schoolTab,{
            subject:subjectFilter,
            cause:causeFilter,
            anSubject,
            aiBusy,
            offer,
            moving,
            studioUi:{
              busy:studioBusy,
              aiServerConfigured:aiServer.serverConfigured,
              pdfPreview:studioPdfPreview,
              draftTitle:studioDraftTitle,
              draftText:studioDraftText,
              draftSubject:studioDraftSubject,
              photoDraft:studioPhotoDraft,
              photoQuestion:studioPhotoQuestion,
              askDraft:studioAskDraft,
              voiceState:getVoiceDictationState(),
              voiceTip:voiceInlineTip,
            },
          });
    case "studio":
      return renderStudioHome(p,{
        standalone:true,
        busy:studioBusy,
        aiServerConfigured:aiServer.serverConfigured,
        pdfPreview:studioPdfPreview,
        draftTitle:studioDraftTitle,
        draftText:studioDraftText,
        draftSubject:studioDraftSubject,
        photoDraft:studioPhotoDraft,
        photoQuestion:studioPhotoQuestion,
        askDraft:studioAskDraft,
        voiceState:getVoiceDictationState(),
        voiceTip:voiceInlineTip,
      });
    case "kpview":{
      const kp=findKp(activeKpId);
      if(!kp)return title("拍课本问小芽","找不到该知识卡片")+btn(p.stage==='garden'?'studio':'schooltab:studio','返回拍课本问小芽','arrow-left');
      const st=studioState(p);
      const rep=analyzeKnowledgePoint(kp,st.attempts,st.feynman[kp.id]||[],dateKey(Date.now(),p.zone));
      return renderKnowledgePointView(p,kp,rep,{mm:mmState,quizGenBusy:kpQuizGenBusy,feynmanBusy:kpFeynmanBusy,feynmanDraft,voiceState:getVoiceDictationState(),voiceTip:voiceInlineTip});
    }
    case "studioquiz":
      return renderStudioQuizView(p,studioQuiz);
    case "analytics":{
      const analytics=buildStageAnalytics(p,stageKnowledgePoints(p),p.stage==='garden'?[]:curriculum(p),dateKey(Date.now(),p.zone));
      return renderAnalyticsDashboard(p,analytics,{subjectFilter:anSubject,aiBusy,standalone:true});
    }
    case "lesson":return schoolLesson(p,curriculum(p).find(l=>l.id===lessonId));
    case "reading":return renderReadingStagePage(p,readingState);
    case "challenge":return challengePage(p);
    case "family":return familyPage(p);
    case 'extract':{
      const b=book(),u=unit(),linked=curriculum(p).find(l=>l.id===u?.related);
      if(!u?.ready)return btn('schooltab:books','返回我的课本','arrow-left');
      return btn('schooltab:books','我的课本','arrow-left','link')+title(`${esc(b.title)} · 第 ${u.page} 页`,esc(u.title))+`<article class="source-extract">${esc(u.text)}</article>${linked?btn('lesson:'+linked.id,'拓展微课：'+esc(linked.title),'notebook'):''}`;
    }
    case "pocket":return pocketPage(p);
    case "games":
    case "stories":
      return cards(page === "stories");
    case "play":
      return play(session(), paused);
    case "picture":
      return paused ? play(session(), true) : picturePage(session());
    case "done":
      return (
        title("活动完成", esc(result.title), esc(result.detail)) +
        `<div class="sheet reward">${icon("flower")}<h2>${result.demo ? "得到第一张纪念贴" : result.review ? "回顾记录已保存" : result.earned ? `收获 ${result.earned} 颗种子` : "这项活动已领过种子"}</h2><div class="actions">${btn("home", "回花园", "house", "primary")}${btn("stickers", "去贴贴纸", "flower")}${result.detail?.includes("再玩一回") ? btn("reviews", "再玩一回", "rotate-ccw") : ""}${result.task ? btn("start:" + result.task.id, "去玩配套游戏", "gamepad-2") : ""}</div></div>${result.note ? `<aside class="home-note">${icon("house")}<div><h3>带回家玩</h3><p>${esc(result.note)}</p>${p.pocket?.some(n=>n.id===result.noteId)?cap("bookmark","已收进亲子纸条"):btn("keepnote","收进口袋","bookmark")}</div></aside>` : ""}`
      );
    case "practice":
      return (
        title("花园地图", "试一试") +
        `<div class="sheet">${p.assigned ? `<h2>我的章节练习</h2><p>${esc(p.assigned.tasks[0].source)} · ${p.assigned.tasks.length} 题</p>${btn("quiz", "开始练习", "pencil", "primary")}` : "今天没有布置练习，去游戏屋自由选一局吧。"}</div>`
      );
    case "reviews":
    case "mistakes":
      return reviews(page === "mistakes");
    case "stickers": return renderMedalsHub(p, stickerGarden(p,offer,moving,{embedded:true}));
    case "footprints": return footprints(p,journalDay);
    case "gate":
      return !p.pin
        ? title("家庭管理", "首次进入家长空间", "请设置 4 位数字密码，保护教材与学习分析") +
            `<form class="sheet" id="setupPin"><label>设置 4 位数字家长密码<input name="pin" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required placeholder="如：2468"></label><small>密码仅保存在当前浏览器，设置后可直接进入家长空间与 AI 学情分析大屏。</small><button class="btn primary">${icon("lock-keyhole")}保存密码并进入家长空间</button></form>`
        : title("家庭管理", "请家长来开门") +
            `<form class="sheet" id="gate"><label>输入建档时设置的 4 位 PIN<input name="pin" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required></label><button class="btn primary">进入家长空间</button></form>`;
    case "parent":
      return hub(p);
    case "shelf":
      return shelf(p, busy);
    case "unit":
      return unitPage(book(),pageEdits?.id===unitId && pageEdits?.book===bookId ? {...unit(),text:pageEdits.text,title:pageEdits.title,related:pageEdits.related}:unit(),{aiBusy,aiLessons:p.aiLessons||[]});
    case "ai":
      return aiSettingsPage(loadAiConfig(), aiServer, aiTest);
    case "source":
      return (
        title("教材原页", esc(book().title)) + btn(`unit:${bookId}:${unitId}`,'回去继续核对','arrow-left')+
        `<object class="pdf" data="${esc(sourceURL)}#page=${Number(unit()?.page || 1)}" type="application/pdf"><a href="${esc(sourceURL)}" target="_blank" rel="noopener">打开原文件</a></object>`
      );
    case "compose":
      return compose(p, bookId, draft);
    case "settings":
      return settings(p);
    case "report":
      return p.stage === "garden" ? report(p, week, aiBusy) : schoolReport(p, week, aiBusy);
    case "remove":
      return (
        title(
          "家庭管理",
          removeId === "profile" ? "删除整份档案？" : "移除这本教材？",
          removeId === "profile"
            ? "教材、进度、积分和贴纸将一并删除，无法恢复。"
            : "关联活动与待办会移除。历史作答保留，并标注原页已移除。",
        ) +
        `<form id="confirmRemove" class="sheet"><label>再次输入家长 PIN<input type="password" name="pin" required maxlength="4" inputmode="numeric"></label><div class="actions">${btn("parent", "取消", "arrow-left")}<button class="btn danger">确认删除</button></div></form>`
      );
    default:
      return "";
  }
}
function draw() {
  if(sampleURL){URL.revokeObjectURL(sampleURL);sampleURL='';}
  if(cleanup3D){cleanup3D();cleanup3D=null;}
  document.body.dataset.motion = p?.settings.motion === false ? "off" : "on";
  const isParent = parents.includes(page);
  root.innerHTML =
    header(p, page === "picture" ? "play" : page, isParent) +
    (page === "entry"
      ? entry()
      : page === "profile"
        ? profileForm(stage)
        : `<main class="wrap ${["play", "gate", "settings", "unit", "remove"].includes(page) ? "narrow" : ""}">${isParent ? `<div class="actions">${btn("home", "返回儿童模式", "arrow-left", "link")}${page === "parent" ? "" : btn("parent", "家长空间", "lock-keyhole", "link")}</div>` : p.stage === "garden" && !["play", "picture", "gate", "done"].includes(page) ? nav(page) : page === "gate" ? btn("home", "返回首页", "arrow-left", "link") : ""}${content()}</main>`) +
    `<footer>${icon("sprout")} 小小发现园</footer>`;
  if(page==='dance')bindDance(root,songById(songId),p);
  if(page==='kpview' && mmState.mode==='3d'){
    const kp=findKp(activeKpId);
    if(kp){
      const reduced=p?.settings.motion===false || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      cleanup3D=mountMultimodal3D(root,kp,reduced,()=>{
        const prev=Boolean(p?._inquiry?.[kp.id]?.explored);
        markInquiryExplored(p,kp.id);
        if(!prev){
          const panelEl=root.querySelector('.live-panel');
          if(panelEl)panelEl.classList.add('is-explored-pulse');
        }
      });
    }
  }
  if(page==='voices'){
    const sample=root.querySelector('#voiceSample');sample.playbackRate=p.settings.storyPace==='slow'?.88:1;
    if(p.voices?.includes(voiceKey()))voiceFile('get',p.id+'/'+voiceKey()).then(blob=>{if(blob&&sample.isConnected){sampleURL=URL.createObjectURL(blob);sample.src=sampleURL;}}).catch(showError);
  }
  if (page === "picture" && session()?.storyId) {
    const player = root.querySelector(".picture-player");
    if (!player) import("./picture-player.jsx").then(({pausePictureAnimation})=>pausePictureAnimation());
    else
      import("./picture-player.jsx").then(({ showPictureAnimation }) => {
        if (page !== "picture" || !player.isConnected || !session()) return;
        showPictureAnimation(
          root.querySelector(".picture-player"),
          session().storyId,
          session().step,
          p.settings.motion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !session().voicePaused,
        );
      });
  }
  if (message) {
    const el = document.createElement("div");
    el.className = "notice";
    el.setAttribute("role", "status");
    el.textContent = message;
    root.querySelector("main")?.prepend(el);
  }
}
async function act(action) {
  const [cmd, ...args] = action.split(":"),
    id = args.join(":"),
    s = session();
  if(['danceplay','danceagain'].includes(cmd))return;
  if(cmd==='music'&&p.stage==='garden'){go('music');return;}
  if(cmd==='song'&&p.stage==='garden'&&songById(id)){songId=id;go('dance');return;}
  if(cmd==='forgetvoice'&&adult&&page==='voices'){const k=voiceKey();await voiceFile('delete',p.id+'/'+k);p.voices=(p.voices||[]).filter(x=>x!==k);save();draw();return;}
  if(cmd==='shelffilter' && ['all','reading','done','loved'].includes(id)){ shelfFilter=id;draw();return; }
  if(cmd==='love' && s?.kind==='picture'){
    const fav=p.favorites??=[];
    p.favorites=fav.includes(s.storyId)?fav.filter(k=>k!==s.storyId):[...fav,s.storyId];
    save();draw();root.querySelector('[data-act="love"]')?.focus();return;
  }
  if(cmd==='keepnote'&&page==='done'&&result?.note){
    const notes=p.pocket??=[];
    if(!notes.some(n=>n.id===result.noteId))notes.push({id:result.noteId,title:result.title,note:result.note,day:dateKey(Date.now(),p.zone)});
    save();draw();return;
  }
  if(cmd==='child' && adult && page==='family'){
    const next=siblings(p).find(c=>c.id===id);
    if(next){switchChild(p,next);adoptChild(next);}return;
  }
  if(cmd==='quickstart' && Object.hasOwn(stages,id)){
    const next=makeProfile('小芽伙伴','rabbit',id,'');
    next.salt=randomId();
    next.onboarded=false;
    next.guideStep=0;
    p=next;
    active=result=draft=pageEdits=null; adult=paused=false;
    bookId=builtIn.id; unitId=null; week=0; filter=statusFilter=unitFilter='';
    schoolTab='lessons'; lessonId=null; subjectFilter=causeFilter=''; shelfFilter='all';
    activeKpId=null; studioQuiz=null; anSubject=''; studioPdfPreview=null;
    studioPhotoDraft=null; studioPhotoQuestion=''; studioAskDraft=''; feynmanDraft='';
    save();
    go('home');
    speak(`嗨，小芽伙伴！欢迎来到${stages[id][1]}，点一下卡片，小芽陪你一起玩动画和趣味闯关！`);
    return;
  }
  if(cmd==='buddyspeak' && p){
    speak(currentBuddyGuideText(p));
    return;
  }
  if(cmd==='buddynext' && p){
    const nextStep=(Number(p.guideStep)||0)+1;
    if(nextStep>=BUDDY_GUIDE_STEPS.length){
      p.onboarded=true;
    }else{
      p.guideStep=nextStep;
    }
    save(); draw();
    if(!p.onboarded)speak(currentBuddyGuideText(p));
    return;
  }
  if(cmd==='buddydismiss' && p){
    p.onboarded=true;
    save(); draw();
    return;
  }
  if(cmd==='adventurewatch' && p){
    const today=dateKey(Date.now(),p.zone);
    (p.dailyFlags??={})[today]={...(p.dailyFlags?.[today]||{}),watch:true};
    const kps=stageKnowledgePoints(p);
    if(kps.length){
      save();
      activeKpId=kps[0].id;
      mmState={mode:'animation',animStep:0,animPlaying:false,selectedNodeId:kps[0].diagram?.nodes?.[0]?.id||'',tutorHistory:[],tutorBusy:false};
      go('kpview');
      return;
    }
    const ls=curriculum(p);
    if(ls.length){
      lessonId=ls[0].id;
      beginLesson(p,ls[0],false);
      save();
      go('lesson');
      return;
    }
    save();
    await act('studiosample');
    return;
  }
  if(cmd==='adventurequiz' && p){
    let kps=stageKnowledgePoints(p);
    if(!kps.length){
      const pack=SAMPLE_MULTIMODAL_PACKS[p.stage]||SAMPLE_MULTIMODAL_PACKS.primary;
      const st=studioState(p);
      for(const kp of pack.knowledgePoints){
        if(!st.points.some(x=>x.id===kp.id))st.points.unshift(structuredClone(kp));
      }
      save();
      kps=stageKnowledgePoints(p);
    }
    if(kps.length){
      startStudioQuizForKp(kps[0],'balanced');
      return;
    }
  }
  if(cmd==='adventurefeynman' && p){
    let kps=stageKnowledgePoints(p);
    if(!kps.length){
      const pack=SAMPLE_MULTIMODAL_PACKS[p.stage]||SAMPLE_MULTIMODAL_PACKS.primary;
      const st=studioState(p);
      for(const kp of pack.knowledgePoints){
        if(!st.points.some(x=>x.id===kp.id))st.points.unshift(structuredClone(kp));
      }
      save();
      kps=stageKnowledgePoints(p);
    }
    if(kps.length){
      activeKpId=kps[0].id;
      mmState={mode:'animation',animStep:0,animPlaying:false,selectedNodeId:kps[0].diagram?.nodes?.[0]?.id||'',tutorHistory:[],tutorBusy:false};
      go('kpview');
      setTimeout(()=>{
        const box=root.querySelector('#littleTeacherBox');
        box?.scrollIntoView({behavior:'smooth',block:'center'});
        root.querySelector('#feynmanInput')?.focus();
      },60);
      return;
    }
  }
  if(cmd==='studiophotoclear'){
    studioPhotoDraft=null; studioPhotoQuestion=''; draw(); return;
  }
  if(cmd==='studiophotodemo'){
    const demoRes=buildPhotoDemoForStage(p.stage);
    const st=studioState(p);
    st.points=st.points.filter(x=>x.id!==demoRes.knowledgePoint.id);
    st.points.unshift(demoRes.knowledgePoint);
    p.photoCount=(Number(p.photoCount)||0)+1;
    const today=dateKey(Date.now(),p.zone);
    (p.dailyFlags??={})[today]={...(p.dailyFlags?.[today]||{}),watch:true};
    save();
    activeKpId=demoRes.knowledgePoint.id;
    mmState={mode:'animation',animStep:0,animPlaying:false,selectedNodeId:demoRes.knowledgePoint.diagram?.nodes?.[0]?.id||'',tutorHistory:[],tutorBusy:false};
    message='小芽看完示例课本《雨后彩虹的秘密》啦！先听听启发线索，再点开动画、图解和 3D 水滴模型玩一玩吧！';
    go('kpview');
    speak(demoRes.tutorReply);
    return;
  }
  if(cmd==='studiospeakreply' && page==='kpview'){
    const kp=findKp(activeKpId);
    const reply=kp?.tutorReply||kp?.photoReply;
    if(reply)speak(`${reply} ${kp.photoFollowUp||''}`);
    return;
  }
  if(cmd==='feynmanspeak' && page==='kpview'){
    const kp=findKp(activeKpId);
    const latest=kp ? (studioState(p).feynman[kp.id]||[]).at(-1) : null;
    if(latest?.feedback)speak(`小老师讲得真棒，拿到了 ${latest.score} 分！${latest.feedback}`);
    return;
  }
  if(cmd==='feynmanchip' && page==='kpview'){
    const area=root.querySelector('#feynmanInput');
    const cur=area ? area.value : feynmanDraft;
    const sep=cur && !/[，。！？\s]$/.test(cur) ? '，' : '';
    const nextVal=(cur + sep + id).slice(0,800);
    feynmanDraft=nextVal;
    if(area){area.value=nextVal;area.focus();}
    return;
  }
  if(cmd==='studiomic'){
    const target=id||'ask';
    if(target==='ask')studioAskDraft=root.querySelector('#studioAskInput')?.value??studioAskDraft;
    if(target==='photo')studioPhotoQuestion=root.querySelector('#studioPhotoQuestion')?.value??studioPhotoQuestion;
    if(target==='feynman')feynmanDraft=root.querySelector('#feynmanInput')?.value??feynmanDraft;
    toggleVoiceDictation({
      target,
      onText:(txt)=>{
        voiceInlineTip={target,listening:true,text:`已听清：「${txt}」`};
        if(target==='ask'){
          studioAskDraft=txt;
          const el=root.querySelector('#studioAskInput');
          if(el)el.value=txt;
        }else if(target==='photo'){
          studioPhotoQuestion=txt;
          const el=root.querySelector('#studioPhotoQuestion');
          if(el)el.value=txt;
        }else if(target==='feynman'){
          feynmanDraft=txt;
          const el=root.querySelector('#feynmanInput');
          if(el)el.value=txt;
        }
      },
      onState:(active)=>{
        if(active)voiceInlineTip={target,listening:true,text:'小芽正在听你说，说完停一下或再次点击即可…'};
        else if(voiceInlineTip?.listening)voiceInlineTip=null;
        draw();
      },
      onError:(msg)=>{
        voiceInlineTip={target,listening:false,text:msg};
        message=msg;
        draw();
      },
    });
    return;
  }
  if(cmd==='studiocuriosity' && id){
    studioAskDraft=id;
    await answerCuriosityQuestion(id);
    return;
  }
  if(cmd==='studio'||cmd==='analytics'){go(cmd);return;}
  if(cmd==='studiosample'){
    const pack=SAMPLE_MULTIMODAL_PACKS[p.stage]||SAMPLE_MULTIMODAL_PACKS.primary;
    const st=studioState(p);
    let added=0;
    for(const kp of pack.knowledgePoints){
      if(!st.points.some(x=>x.id===kp.id)){st.points.unshift(structuredClone(kp));added++;}
    }
    const today=dateKey(Date.now(),p.zone);
    (p.dailyFlags??={})[today]={...(p.dailyFlags?.[today]||{}),watch:true};
    save();
    activeKpId=pack.knowledgePoints[0].id;
    mmState={mode:'animation',animStep:0,animPlaying:false,selectedNodeId:pack.knowledgePoints[0].diagram?.nodes?.[0]?.id||'',tutorHistory:[],tutorBusy:false};
    message=added?`已打开示范宝盒「${pack.packTitle}」（含动态动画、概念图解、3D 模型与趣味闯关题）！`:`已为你打开宝盒卡片「${pack.knowledgePoints[0].title}」。`;
    go('kpview');
    return;
  }
  if(cmd==='studiofilldemo'){
    const demo=DEMO_TEXTBOOKS[p.stage]||DEMO_TEXTBOOKS.primary;
    studioDraftTitle=demo.title; studioDraftText=demo.text;
    const form=root.querySelector('#studioDecompose');
    if(form){form.elements.title.value=demo.title;form.elements.text.value=demo.text;form.elements.text.focus();}
    return;
  }
  if(cmd==='studioopenkp'){
    const kp=findKp(id);
    if(!kp)return;
    activeKpId=kp.id;
    mmState={mode:'animation',animStep:0,animPlaying:false,selectedNodeId:kp.diagram?.nodes?.[0]?.id||'',tutorHistory:[],tutorBusy:false};
    go('kpview');
    return;
  }
  if(cmd==='lessonmm'){
    const kp=ensureKpInStudio('lesson-kp-'+id);
    if(!kp)return;
    p.viewed3dCount=(Number(p.viewed3dCount)||0)+1;
    save();
    activeKpId=kp.id;
    mmState={mode:'3d',animStep:0,animPlaying:false,selectedNodeId:kp.diagram?.nodes?.[0]?.id||'',tutorHistory:[],tutorBusy:false};
    go('kpview');
    return;
  }
  if(cmd==='studiodelkp'){
    const st=studioState(p);
    st.points=st.points.filter(x=>x.id!==id);
    save(); message='已从知识点库移除。'; draw(); return;
  }
  if(cmd==='studioquizkp'){
    const [kpId, focus='balanced']=args;
    const kp=ensureKpInStudio(kpId);
    if(!kp)return;
    startStudioQuizForKp(kp, focus);
    return;
  }
  if(cmd==='studioverify'){
    const kps=stageKnowledgePoints(p);
    const st=studioState(p);
    const items=[];
    for(const kp of kps){
      const rep=analyzeKnowledgePoint(kp,st.attempts,st.feynman[kp.id]||[]);
      if(rep.status==='伪掌握预警'||rep.status==='薄弱待突破'||rep.status==='初步掌握'||items.length<3){
        for(const q of (kp.questions||[]).slice(0,2))items.push({...q,kpId:kp.id});
      }
    }
    if(!items.length){message='请先在 AI 教材工坊加载示范包或拆解教材知识点。';draw();return;}
    studioQuiz={
      kpId:null,
      title:'真实掌握防伪综合复测',
      items:items.slice(0,6),
      step:0,
      selection:null,
      confidence:'unsure',
      hintShown:false,
      startedAt:Date.now(),
      results:[],
      done:false,
    };
    go('studioquiz');
    return;
  }
  if(cmd==='studiogenq'){
    const [kpId, focus='balanced']=args;
    if(kpQuizGenBusy)return;
    const kp=ensureKpInStudio(kpId);
    if(!kp)return;
    kpQuizGenBusy=true; message='Gemini AI 正在按本知识点生成多维变式检验题…'; draw();
    try{
      const res=await generatePointQuestions({kp,count:3,focus});
      kp.questions=[...res.questions,...(kp.questions||[])].slice(0,15);
      save();
      message=`AI（${res.model}）已生成 ${res.questions.length} 道全新专项检验题！`;
      if(page==='studioquiz')startStudioQuizForKp(kp,focus);
    }catch(err){
      message=String(err.message||err);
    }finally{kpQuizGenBusy=false;draw();}
    return;
  }
  if(cmd==='mmmode' && page==='kpview'){
    stopStudioTimers();
    mmState.mode=id;
    if(id==='3d'){
      p.viewed3dCount=(Number(p.viewed3dCount)||0)+1;
      save();
    }
    draw();return;
  }
  if(cmd==='mmanimstep' && page==='kpview'){
    mmState.animStep=Number(id)||0;
    if(activeKpId)markInquiryExplored(p,activeKpId);
    draw();return;
  }
  if((cmd==='mmanimprev'||cmd==='mmanimnext') && page==='kpview'){
    const kp=findKp(activeKpId), len=kp?.animation?.steps?.length||1;
    mmState.animStep=Math.max(0,Math.min(len-1,mmState.animStep+(cmd==='mmanimnext'?1:-1)));
    if(activeKpId)markInquiryExplored(p,activeKpId);
    draw();return;
  }
  if(cmd==='mmanimtoggle' && page==='kpview'){
    const kp=findKp(activeKpId), len=kp?.animation?.steps?.length||1;
    if(mmState.animPlaying){
      if(mmAnimTimer){clearInterval(mmAnimTimer);mmAnimTimer=null;}
      mmState.animPlaying=false;draw();return;
    }
    mmState.animPlaying=true;draw();
    mmAnimTimer=setInterval(()=>{
      if(page!=='kpview'||mmState.mode!=='animation'){stopStudioTimers();return;}
      mmState.animStep=(mmState.animStep+1)%len;
      draw();
    },2600);
    return;
  }
  if(cmd==='mmnode' && page==='kpview'){
    mmState.selectedNodeId=id;
    draw();return;
  }
  if(cmd==='mmdiagexport' && page==='kpview'){
    const kp=findKp(activeKpId);
    downloadDiagramPng(root.querySelector('#mmDiagramSvg'),`${kp?.title||'knowledge-diagram'}.png`);
    message='正在导出高清知识图解 PNG…';draw();return;
  }
  if((cmd==='mmspeak'||cmd==='mmspeakall') && page==='kpview'){
    const kp=findKp(activeKpId);
    if(!kp)return;
    if(cmd==='mmspeakall'){
      speak(`${kp.title}。${kp.summary} 生活类比：${kp.analogy}`);
    }else if(mmState.mode==='diagram'){
      const node=kp.diagram?.nodes?.find(n=>n.id===mmState.selectedNodeId)||kp.diagram?.nodes?.[0];
      if(node)speak(`${node.role}，${node.label}：${node.detail}`);
    }else{
      const step=kp.animation?.steps?.[mmState.animStep];
      if(step)speak(`${step.title}。${step.caption}`);
    }
    return;
  }
  if(cmd==='mmquickask' && page==='kpview'){
    const kp=findKp(activeKpId);
    if(!kp||mmState.tutorBusy)return;
    mmState.tutorBusy=true;draw();
    try{
      const reply=(aiServer.serverConfigured||hasLocalAiKey(loadAiConfig()))
        ? await askAiTutor({kp,question:id})
        : offlineTutorReply(kp,id);
      mmState.tutorHistory=[{q:id,...reply},...mmState.tutorHistory].slice(0,8);
    }catch(err){
      const fb=offlineTutorReply(kp,id);
      mmState.tutorHistory=[{q:id,answer:`${fb.answer}（DeepSeek 调用失败：${err.message}）`,followUp:fb.followUp},...mmState.tutorHistory].slice(0,8);
    }finally{mmState.tutorBusy=false;draw();}
    return;
  }
  if(page==='studioquiz' && studioQuiz){
    if(cmd==='sqpick' && !studioQuiz.results[studioQuiz.step]){studioQuiz.selection=Number(id);draw();return;}
    if(cmd==='sqconf' && !studioQuiz.results[studioQuiz.step]){studioQuiz.confidence=id;draw();return;}
    if(cmd==='sqhint' && !studioQuiz.results[studioQuiz.step]){studioQuiz.hintShown=true;draw();return;}
    if(cmd==='sqsubmit' && !studioQuiz.results[studioQuiz.step] && studioQuiz.selection!=null){
      const q=studioQuiz.items[studioQuiz.step];
      const correct=studioQuiz.selection===q.correctIndex;
      const durationMs=Math.max(400,Date.now()-(studioQuiz.startedAt||Date.now()));
      const cause=correct?null:(q.causes?.[studioQuiz.selection]||'概念混淆');
      const day=dateKey(Date.now(),p.zone);
      const entry={
        id:randomId(),
        kpId:studioQuiz.kpId||q.kpId,
        kpTitle:studioQuiz.title,
        stage:p.stage,
        subject:findKp(studioQuiz.kpId||q.kpId)?.subject||'综合',
        dimension:q.dimension,
        correct,
        answer:studioQuiz.selection,
        confidence:studioQuiz.confidence||'unsure',
        durationMs,
        usedHint:Boolean(studioQuiz.hintShown),
        cause,
        day,
        ts:Date.now(),
      };
      studioState(p).attempts.push(entry);
      studioQuiz.results[studioQuiz.step]=entry;
      p.records.push({day,title:`AI 自测 · ${studioQuiz.title}`,kind:'quiz',stage:p.stage,help:entry.usedHint?'提示后完成':'独立完成',answers:[]});
      save();draw();root.querySelector('.study-feedback')?.focus();return;
    }
    if(cmd==='sqnext' && studioQuiz.results[studioQuiz.step]){
      if(studioQuiz.step+1<studioQuiz.items.length){
        studioQuiz.step++;
        studioQuiz.selection=null;
        studioQuiz.confidence='unsure';
        studioQuiz.hintShown=false;
        studioQuiz.startedAt=Date.now();
      }else{
        studioQuiz.done=true;
        const day=dateKey(Date.now(),p.zone);
        const seedKey=`studioquiz/${p.stage}/${day}`;
        if(!p.ledger[seedKey]){
          p.ledger[seedKey]={title:`趣味闯关 · ${studioQuiz.title}`,day,amount:2,stage:p.stage};
          studioQuiz.earnedSeeds=2;
          save();
        }
      }
      draw();window.scrollTo(0,0);return;
    }
  }
  if(cmd==='ansubject'){
    anSubject=id==='all'?'':id;
    draw();return;
  }
  if(cmd==='anexportmd'){
    const analytics=buildStageAnalytics(p,stageKnowledgePoints(p),p.stage==='garden'?[]:curriculum(p),dateKey(Date.now(),p.zone));
    const md=exportAnalyticsMarkdown(p,analytics);
    const blob=new Blob([md],{type:'text/markdown;charset=utf-8'});
    const u=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=u;a.download=`${p.nick}-学情分析-${analytics.today}.md`;a.click();
    setTimeout(()=>URL.revokeObjectURL(u),1000);
    message='已导出详细学情分析报告（Markdown）。';draw();return;
  }
  if(cmd==='anairun'){
    if(aiBusy)return;
    const analytics=buildStageAnalytics(p,stageKnowledgePoints(p),p.stage==='garden'?[]:curriculum(p),dateKey(Date.now(),p.zone));
    aiBusy=true;message='Gemini AI 正在综合五维掌握度、伪掌握预警与错因分布生成深度诊断…';draw();
    try{
      const diag=await generateWeeklyDiagnosis({
        nick:p.nick,
        stage:p.stage,
        range:[analytics.trend14[0]?.day||analytics.today,analytics.today],
        summary:{
          rawAccuracy:analytics.rawAccuracy,
          trueMasteryAvg:analytics.trueMasteryAvg,
          verifiedKps:analytics.verifiedCount,
          pseudoMasteryAlerts:analytics.kpReports.filter(r=>r.status==='伪掌握预警').map(r=>({title:r.title,flags:r.pseudoMasteryFlags})),
          weakKps:analytics.kpReports.filter(r=>r.status==='薄弱待突破').map(r=>r.title),
          radar:analytics.radar,
          errorCauses:analytics.causeCounts.filter(c=>c.count>0),
        },
      });
      p.aiReports??={};
      p.aiReports[`${p.stage}/analytics`]=diag;
      save();
      message=`AI（${diag.model}）深度学情诊断已生成！`;
    }catch(err){
      message=String(err.message||err);
    }finally{aiBusy=false;draw();}
    return;
  }
  if(cmd==='aidemo' && adult && page==='shelf'){
    const demo=DEMO_TEXTBOOKS[p.stage]||DEMO_TEXTBOOKS.garden;
    const form=root.querySelector('#quickText');
    if(form){form.elements.title.value=demo.title;form.elements.text.value=demo.text;form.elements.text.focus();}
    return;
  }
  if(cmd==='aitest' && adult && page==='ai'){
    if(aiTest.busy)return;
    const form=root.querySelector('#aiConfig');
    const override=form?saveAiConfig({preset:form.elements.preset.value,baseUrl:form.elements.baseUrl.value,model:form.elements.model.value,apiKey:form.elements.apiKey.value}):loadAiConfig();
    aiTest={busy:true,result:'正在连接 Gemini / AI 测试接口…'};draw();
    try{
      const r=await testAiConnection(override);
      aiTest={busy:false,result:`连接成功！模型：${r.model}，响应耗时 ${r.ms} ms。`};
    }catch(err){
      aiTest={busy:false,result:String(err.message||err)};
    }
    draw();return;
  }
  if(cmd==='aigenunit' && adult && page==='unit'){
    if(aiBusy || book()?.sample)return;
    const form=root.querySelector('#unit'), u=unit();
    const curTitle=form?form.elements.title.value.trim():u.title;
    const curText=form?form.elements.text.value.trim():u.text;
    if(!curText){message='请先输入或核对教材正文，再点击 AI 生成。';draw();return;}
    aiBusy=true; message='DeepSeek 正在解析教材并生成结构化互动内容，请稍候…';
    pageEdits={book:bookId,id:unitId,title:curTitle,text:curText,related:form?.elements.related?.value};
    draw();
    try{
      if(p.stage==='garden'){
        const aiData=await generateGardenUnit({title:curTitle,text:curText,level:p.settings.level});
        u.title=curTitle; u.text=curText; u.ai=aiData;
        pageEdits=null; save();
        message=`DeepSeek（${aiData.model}）已生成 ${aiData.games.length} 个互动关卡与 ${aiData.questions.length} 道练习题！核对后点击「确认并发布」即可给孩子玩。`;
      }else{
        const lesson=await generateSchoolLesson({title:curTitle,text:curText,stage:p.stage,unitId:u.id});
        p.aiLessons=(p.aiLessons||[]).filter(l=>l.id!==u.aiLessonId);
        p.aiLessons.push(lesson);
        u.title=curTitle; u.text=curText; u.aiLessonId=lesson.id; u.related=lesson.id;
        pageEdits=null; save();
        message=`DeepSeek（${lesson.model}）已生成交互微课「${lesson.title}」（${lesson.steps.length} 步图解 + ${lesson.questions.length} 道错因题）！点击「确认并开放阅读」即可上线。`;
      }
    }catch(err){
      message=String(err.message||err);
    }finally{
      aiBusy=false; draw();
    }
    return;
  }
  if(cmd==='aireport' && adult && page==='report'){
    if(aiBusy)return;
    const [a,b]=weekRange(p,week), inside=d=>d>=a&&d<=b;
    let summary;
    if(p.stage==='garden'){
      const rec=p.records.filter(r=>inside(r.day)&&r.stage==='garden');
      const mistakes=Object.values(p.mistakes).filter(m=>m.history.some(h=>inside(h.day))).map(m=>({goal:m.task.goal,title:m.task.title,status:m.status,attempts:m.history.filter(h=>inside(h.day)).length}));
      summary={
        completedActivities:rec.length,
        activeDays:new Set(rec.map(r=>r.day)).size,
        independence:{
          independent:rec.filter(r=>r.help==='独立完成').length,
          withHint:rec.filter(r=>r.help==='提示后完成').length,
          withParent:rec.filter(r=>r.help==='亲子共玩').length,
        },
        recentTitles:rec.slice(-10).map(r=>r.title),
        observedDifficulties:mistakes,
      };
    }else{
      const st=schoolState(p), all=curriculum(p);
      const hist=st.history.filter(h=>inside(h.day));
      const byCause={};
      hist.filter(h=>!h.correct&&h.cause).forEach(h=>{byCause[h.cause]=(byCause[h.cause]||0)+1;});
      summary={
        totalAnswers:hist.length,
        correctAnswers:hist.filter(h=>h.correct).length,
        errorCauses:byCause,
        lessonsTouched:[...new Set(hist.map(h=>all.find(l=>l.id===h.lesson)?.title).filter(Boolean))],
      };
    }
    aiBusy=true; message='DeepSeek 正在整理本周学习轨迹并生成家庭陪伴诊断…'; draw();
    try{
      const diag=await generateWeeklyDiagnosis({nick:p.nick,stage:p.stage,range:[a,b],summary});
      p.aiReports??={};
      p.aiReports[`${p.stage}/${a}_${b}`]=diag;
      save();
      message=`已更新本周 AI 成长诊断（模型：${diag.model}）。`;
    }catch(err){
      message=String(err.message||err);
    }finally{
      aiBusy=false; draw();
    }
    return;
  }
  // Livebook 3-Step Inquiry Panel actions (Predict -> Hands-on Explore -> Flip & Stamp)
  if(p && ['lppredict','lpstep','lpexplore','lpflip','lpreset'].includes(cmd)){
    if(cmd==='lppredict'){
      const targetId=args.slice(0,-1).join(':')||args[0];
      const optIdx=Number(args.at(-1));
      pickInquiryPredict(p,targetId,optIdx);
      draw();return;
    }
    if(cmd==='lpstep'){
      const targetId=args.slice(0,-1).join(':')||args[0];
      const stepIdx=Number(args.at(-1));
      setInquiryStep(p,targetId,stepIdx);
      draw();return;
    }
    const targetId=id;
    if(cmd==='lpexplore'){
      markInquiryExplored(p,targetId);
      setInquiryStep(p,targetId,2);
      draw();return;
    }
    if(cmd==='lpflip'){
      const titleName=findKp(targetId)?.title || curriculum(p).find(l=>l.id===targetId)?.title || targetId;
      const res=flipInquiryConclusion(p,targetId,titleName);
      if(res.flipped){
        save();
        if(res.newlyStamped)message=`太棒啦！已掀开课本结论并盖下「${titleName}」活页验证印章！`;
      }
      draw();return;
    }
    if(cmd==='lpreset'){
      resetInquiry(p,targetId);
      draw();return;
    }
  }

  // English Reading Stage actions (Livebook reading-stage skill)
  if(p && cmd==='reading'){
    stopReadingPlayback();
    const targetLesson=getReadingLesson(p,id||readingState.lessonId);
    readingState={
      ...readingState,
      lessonId:targetLesson.id,
      mood:targetLesson.mood||'storybook',
      sentenceIdx:0,
      selectedWord:null,
      activeEntity:'',
      replaying:false,
      anatomyIdx:0,
      anatomySplit:0,
      exAnswers:{},
    };
    go('reading');return;
  }
  if(p && page==='reading'){
    const lesson=getReadingLesson(p,readingState.lessonId);
    if(cmd==='rsselect'){
      stopReadingPlayback();
      const next=getReadingLesson(p,id);
      readingState={
        ...readingState,
        lessonId:next.id,
        mood:next.mood||'storybook',
        sentenceIdx:0,
        selectedWord:null,
        activeEntity:'',
        replaying:false,
        anatomyIdx:0,
        anatomySplit:0,
        exAnswers:{},
      };
      draw();return;
    }
    if(cmd==='rsplay'){startReadingSentence(readingState.sentenceIdx);return;}
    if(cmd==='rspause'){stopReadingPlayback();draw();return;}
    if(cmd==='rssent'){
      stopReadingPlayback();
      readingState.sentenceIdx=Math.max(0,Number(id)||0);
      readingState.selectedWord=null;
      readingState.activeEntity='';
      draw();return;
    }
    if(cmd==='rssentplay'){startReadingSentence(Number(id)||0);return;}
    if(cmd==='rsmode'){readingState.playMode=id;draw();return;}
    if(cmd==='rsspeed'){readingState.speed=readingState.speed==='slow'?'normal':'slow';draw();return;}
    if(cmd==='rstogglezh'){readingState.showZh=!readingState.showZh;draw();return;}
    if(cmd==='rsmood'){readingState.mood=id;draw();return;}
    if(cmd==='rsword'){
      stopReadingPlayback();
      const fIdx=Number(args[0])||0;
      const wStr=args.slice(1).join(':');
      const found=findWordCard(lesson,fIdx,wStr);
      if(found){
        readingState.sentenceIdx=found.flatIdx;
        readingState.selectedWord=found;
        readingState.activeEntity=found.word.ent||'';
      }
      draw();return;
    }
    if(cmd==='rsent'){
      stopReadingPlayback();
      const found=findWordForEntity(lesson,id,readingState.sentenceIdx);
      if(found){
        readingState.sentenceIdx=found.flatIdx;
        readingState.selectedWord=found;
        readingState.activeEntity=id;
        speakEnglish(found.word.w,readingState.speed==='slow'?0.8:1);
      }else{
        readingState.activeEntity=id;
      }
      draw();return;
    }
    if(cmd==='rsspeakword'){
      speakEnglish(args.join(':'),readingState.speed==='slow'?0.78:0.96);
      return;
    }
    if(cmd==='rsreplay' && readingState.selectedWord?.word?.replay){
      readingState.replaying=true;
      draw();
      speakEnglish(readingState.selectedWord.word.w,0.86);
      if(rsReplayTimer)clearTimeout(rsReplayTimer);
      rsReplayTimer=setTimeout(()=>{
        readingState.replaying=false;
        if(page==='reading')draw();
      },2400);
      return;
    }
    if(cmd==='rsclearword'){
      readingState.selectedWord=null;
      readingState.activeEntity='';
      readingState.replaying=false;
      draw();return;
    }
    if(cmd==='rsanatidx'){
      readingState.anatomyIdx=Number(id)||0;
      readingState.anatomySplit=Math.max(readingState.anatomySplit,80);
      draw();return;
    }
    if(cmd==='rsanatchunk'){
      const aIdx=Number(args[0])||0, pIdx=Number(args[1])||0;
      const part=lesson.anatomy?.[aIdx]?.parts?.[pIdx];
      if(part){
        readingState.activeEntity=part.ent||'';
        readingState.selectedWord=null;
        speakEnglish(part.text,readingState.speed==='slow'?0.78:0.95);
        draw();
      }
      return;
    }
    if(cmd==='rsex'){
      const exIdx=Number(args[0])||0;
      const val=args.slice(1).join(':');
      readingState.exAnswers={...readingState.exAnswers,[exIdx]:val};
      draw();return;
    }
    if(cmd==='rsaidemo'){
      const sample=DEMO_ENGLISH_PASSAGES[p.stage==='garden'?'primary':p.stage]||DEMO_ENGLISH_PASSAGES.primary;
      readingState.aiDraft=sample;
      const ta=root.querySelector('#rsAiPassage');
      if(ta){ta.value=sample;ta.focus();}
      return;
    }
  }

  if(p && p.stage!=='garden'){
    if(cmd==='schooltab' && schoolTabs.includes(id)){schoolTab=id;go('home');return;}
    if(cmd==='schoolsubject'){subjectFilter=stageSubjects(p).includes(id)?id:'';draw();root.querySelector(`[data-act="schoolsubject:${CSS.escape(id)}"]`)?.focus();return;}
    if(cmd==='schoolcause'){causeFilter=id==='all'?'':id;draw();root.querySelector(`[data-act="schoolcause:${CSS.escape(id)}"]`)?.focus();return;}
    if(cmd==='challengestart'){startChallenge(p,id==='all'?'':id);save();go('challenge');return;}
    if(cmd==='challengeresume'&&schoolState(p).challenge){go('challenge');return;}
    if(page==='challenge' && ['challengepick','challengesubmit','challengenext'].includes(cmd)){
      if(cmd==='challengepick')pickChallenge(p,Number(id));else if(cmd==='challengesubmit')submitChallenge(p);else nextChallenge(p);
      save();draw();
      root.querySelector(cmd==='challengepick'?`[data-act="challengepick:${Number(id)}"]`:cmd==='challengesubmit'?'.study-feedback':'h1')?.focus();
      if(cmd==='challengenext')window.scrollTo(0,0);
      return;
    }
    if(cmd==='extract'){
      [bookId,unitId]=args;if(unit()?.ready)go('extract');return;
    }
    if(cmd==='lesson'||cmd==='reviewlesson'){
      const l=curriculum(p).find(l=>l.id===id);if(!l)return;
      lessonId=id;beginLesson(p,l,cmd==='reviewlesson');save();go('lesson');return;
    }
    if(page==='lesson' && ['schoolpick','schoolsubmit'].includes(cmd)){
      const l=curriculum(p).find(l=>l.id===lessonId),w=schoolState(p).work[lessonId];
      if(w.answer!=null)return;
      if(cmd==='schoolpick')w.selection=Number(id);else markLesson(p,l);
      save();draw();root.querySelector(cmd==='schoolpick'?`[data-act="schoolpick:${Number(id)}"]`:'.study-feedback')?.focus();return;
    }
  }
  if(cmd==='stamp' && page==='footprints'){journalDay=id;draw();root.querySelector(`[data-act="stamp:${CSS.escape(id)}"]`)?.focus();return;}
  if(page==='play' && s?.kind==='game' && !paused){
    const fields=['selection','slots','held','turns','tree','bridge','tool','role','prediction'];
    if(cmd==='backone' && s.back?.length){
      const previous=s.back.pop();
      fields.forEach(k=>{if(k in previous)s[k]=previous[k];else delete s[k];});
      s.message='撤回了上一步。'; save();draw();return;
    }
    if(['turn','role','place','predict','choose','cup'].includes(cmd)){
      s.back??=[]; s.back.push(structuredClone(Object.fromEntries(fields.filter(k=>k in s).map(k=>[k,s[k]]))));
      if(s.back.length>12)s.back.shift();
    }
    if(['check','chime','observewater','undo'].includes(cmd))s.back=[];
  }
  if (cmd === "stage") {
    stage = id;
    go("profile");
    return;
  }
  if (cmd === "entry") {
    go("entry");
    return;
  }
  if (cmd === "go") {
    go(id);
    return;
  }
  if (cmd === "gate") {
    go(adult ? "parent" : "gate");
    return;
  }
  if (
    [
      "home",
      "games",
      "stories",
      "practice",
      "reviews",
      "stickers",
      "footprints",
      ...parents.filter((v) => !["unit", "source", "remove"].includes(v)),
    ].includes(cmd)
  ) {
    if (cmd === "compose") {
      bookId = builtIn.id;
      draft = null;
    }
    go(cmd);
    return;
  }
  if (cmd === "demo") {
    start("demo", "seed");
    return;
  }
  if (cmd === "demostep") {
    if (!s.step) {
      s.step++;
      save();
      draw();
      speak(prompt(s, []));
    } else {
      p.demo = true;
      p.stickers.star ??= 0;
      delete p.sessions[active];
      active = null;
      result = {
        demo: true,
        title: "种子住进花盆啦",
        detail: "入园示例完成，不计入教材记录。",
      };
      save();
      go("done");
    }
    return;
  }
  if (cmd === "start") {
    const t = tasks().find((t) => t.id === id);
    if (t) start("game", id, { task: t });
    return;
  }
  if (cmd === "picture") {
    const story = picturebooks.find((b) => b.id === id);
    if (!story) return;
    p.reading ||= {};
    const savedPage = p.reading[id] || 0;
    const pageIndex = savedPage >= story.pages.length ? 0 : Math.min(savedPage, story.pages.length - 1);
    start("picture", "storybook:" + id, {
      storyId: id,
      step: pageIndex,
      text: story.pages[pageIndex],
      voicePaused: false,
    });
    if (!session().voicePaused) tell(session());
    return;
  }
  if(cmd==='meet' && s?.kind==='picture' && pageAnimals(s.storyId,s.step).includes(id)){
    const label=animalNotes[id].join('。');
    root.querySelectorAll('.puppet-choices button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.act==='meet:'+id)));
    root.querySelector('.animal-clue').textContent=label+(!p.settings.sound?'（已静音）':'');
    speak(label);
    return;
  }
  if (cmd === "speakpage") {
    const story = picturebooks.find((b) => b.id === s.storyId);
    s.voicePaused = false;
    draw();
    tell(s,true);
    return;
  }
  if (cmd === "voice") {
    if (s.voicePaused) {
      s.voicePaused = false;
      tell(s);
    } else {
      s.voicePaused = true;
      pauseReading();window.speechSynthesis?.cancel();
    }
    draw();
    return;
  }
  if (cmd === "storyprev") {
    if (s.step > 0) {
      s.step--;
      s.text = picturebooks.find((b) => b.id === s.storyId).pages[s.step];
      p.reading[s.storyId] = Math.max(p.reading[s.storyId] || 0, s.step);
      save();
      draw();
      if (!s.voicePaused) tell(s);else stopVoice();
    }
    return;
  }
  if (cmd === "storyfinish") {
    const story = picturebooks.find((b) => b.id === s.storyId);
    p.reading[s.storyId] = story.pages.length;
    finish(s, "读完了：《" + story.title + "》", 2);
    return;
  }
  if (cmd === "read") {
    const [bid, uid] = args,
      b = books().find((x) => x.id === bid),
      u = b.units.find((x) => x.id === uid);
    const task = {
      book: bid,
      unit: uid,
      page: u.page,
      chapter: u.title,
      source: b.title,
    };
    start("story", id, {
      task,
      visual: u.games[0],
      text: u.text.split(/(?<=[。！？.!?])\s*/)[0] || u.text,
      fullText: u.text,
    });
    return;
  }
  if (cmd === "storynext") {
    if (s.kind === "picture") {
      const story = picturebooks.find((b) => b.id === s.storyId);
      s.step = Math.min(s.step + 1, story.pages.length - 1);
      s.text = story.pages[s.step];
      p.reading[s.storyId] = Math.max(p.reading[s.storyId] || 0, s.step);
      save();
      draw();
      if (!s.voicePaused) tell(s);else stopVoice();
      return;
    }
    if (s.step) finish(s, "听完了：" + s.task.chapter, 2);
    else {
      s.step++;
      s.text = s.fullText;
      save();
      draw();
      speak(s.text);
    }
    return;
  }
  if (cmd === "resume") {
    if (!p.sessions[p.last]) return;
    active = p.last;
    if (session().kind === "picture") {
      paused = false;
      lastTick = lastInput = Date.now();
      go("picture");
      if (!session().voicePaused) tell(session());
      return;
    }
    if(session().task?.type === "chime" && !p.settings.sound) {
      go("games"); message="语音已关闭，换个游戏吧。这次不计成绩。"; draw(); return;
    }
    paused = true;
    go("play");
    return;
  }
  if (cmd === "pause") {
    stopChime();
    tick();
    paused = true;
    stopVoice();
    save();
    draw();
    return;
  }
  if (cmd === "unpause") {
    paused = false;
    lastTick = lastInput = Date.now();
    draw();
    if(s.kind === "picture" && !s.voicePaused) tell(s);
    return;
  }
  if (cmd === "listen") {
    speak(prompt(s, s.tasks || []));
    return;
  }
  if (cmd === "together" || cmd === "hint") {
    const h = cmd === "together" ? "亲子共玩" : "提示后完成";
    if (!s.help.includes(h)) s.help.push(h);
    s.itemHelp ??= [];
    if (!s.itemHelp.includes(h)) s.itemHelp.push(h);
    const curTask = s.task || s.tasks[s.step];
    s.message =
      cmd === "together"
        ? "一起玩吧！请孩子指一指，再和家长轮流摆。"
        : curTask.aiQuestion?.tip || curTask.aiGame?.tip || tips[curTask.type];
    speak(s.message);
  } else if (cmd === "hold") {
    s.held = +id;
    s.message = "再点一个位置放进去。";
  } else if (cmd === "cup") {
    if (s.held !== null) {
      s.slots[s.held] = +id;
      s.held = null;
      s.message = "放好了，可以换个位置。";
    } else s.message = "先选一件要放的物件。";
  } else if (cmd === "tool") { s.tool=id;
  } else if (cmd === "place") {
    const tool=s.tool||"bridge", other=tool==="bridge"?"tree":"bridge";
    if(s[other]===+id) s[other]=null;
    s[tool]=+id; s.tool=other; s.message="";
  } else if (cmd === "role") { s.role=+id;
  } else if (cmd === "predict") { s.prediction=+id;
  } else if (cmd === "observewater" && s.prediction!=null) { s.observed=true;
  } else if (cmd === "turn") {
    s.turns ??= [0,1]; s.turns[+id] = (s.turns[+id]+1)%4; s.message="";
  } else if (cmd === "chime") {
    stopVoice();
    s.heard=false; s.selection=[]; s.message="仔细听……"; draw();
    let played;
    try { played=await ring(s.rings); } catch { if (page === "play" && session()===s) { s.message="铃声未能播放，可以重试或换个游戏。这次不计成绩。"; draw(); } return; }
    if (!played || page !== "play" || session()!==s || paused) return;
    s.heard=true; s.message="你听见了几下？";
  } else if (cmd === "choose") {
    if (["find","chime","float","ai-pick"].includes(s.task.type)) s.selection = [+id];
    else if (["pattern","theatre"].includes(s.task.type)) { if(s.selection.length<2) s.selection.push(+id); }
    else if (s.selection.includes(+id))
      s.selection = s.selection.filter((n) => n !== +id);
    else s.selection.push(+id);
    s.message = "";
  } else if (cmd === "undo") {
    s.slots.fill(null);
    s.held = null;
    s.selection = [];
    if(s.task?.type === "puzzle") s.turns=[0,1];
    for(const key of ["tree","bridge","tool","observed","prediction","role"]) delete s[key];
    s.message = "再来摆一摆。";
  } else if (cmd === "check") {
    if(incomplete(s)){s.message=nextAction(s); speak(s.message); draw(); return;}
    if(!canSubmit(s)) return;
    if(s.task.type==="theatre") { finish(s,"讲完了我的花园故事",3); return; }
    if(s.task.type === "chime" && (!s.heard || !s.selection.length || !p.settings.sound)) return;
    const ok = valid(s),
      a =
        s.task.type === "ai-pick"
          ? s.task.aiGame?.items?.[s.selection[0]] || "未选择"
          : s.task.type === "ai-order"
            ? s.selection.map((x) => s.task.aiGame?.items?.[x] || "").join(" → ") || "未选择"
            : s.task.type === "bridge" ? `桥在第${s.bridge+1}格，树在第${s.tree+1}格` : s.task.type === "float" ? ['软木塞','小石子'][s.selection[0]] : s.task.type === "puzzle" ? `红片、黄片的朝向：${(s.turns||[0,1]).map(n=>n*90+'°').join('、')}` : s.task.type === "pattern" ? s.selection.map(i=>['花','叶'][i]).join('、') : s.task.type === "chime" ? `响了 ${s.rings} 下，选择 ${s.selection[0]} 下` : s.task.type === "match"
          ? s.slots
              .map((x) => (x === null ? "未放" : `位置${x + 1}`))
              .join("、")
          : s.selection
              .map(
                (x) =>
                  (s.task.type === "find"
                    ? ["三角形", "圆形", "正方形"]
                    : ["种子", "发芽", "开花"])[x],
              )
              .join("、") || "未选择";
    observe(p, s.task.type === "chime" ? {...s.task, rings:s.rings} : s.task, ok, a, s.help, s.alt);
    s.answers.push({ ok, answer: a, help: [...s.help] });
    if (ok) {
      finish(s, s.task.title, 3);
      return;
    }
    s.message = s.task.aiGame?.tip || tips[s.task.type];
    speak(s.message);
    if (!s.help.includes("提示后完成")) s.help.push("提示后完成");
  } else if (cmd === "quiz") {
    const q = p.assigned;
    if (q) start("quiz", q.id, { tasks: q.tasks, level: q.level });
    return;
  } else if (cmd === "answer") {
    s.held = +id;
  } else if (cmd === "answercheck") {
    if (s.feedback || s.held === null) return;
    const t = s.tasks[s.step],
      q = question(t),
      ok = s.held === q[2];
    s.feedback = { ok };
    const t2 = t.baseId ? t : { ...t, id: `${t.id}:question`, baseId: t.id };
    observe(p, t2, ok, q[1][s.held], s.itemHelp || []);
    s.answers.push({
      task: t2.id,
      ok,
      answer: q[1][s.held],
      help: [...(s.itemHelp || [])],
    });
  } else if (cmd === "next") {
    if (!s.feedback) return;
    if (s.step + 1 >= s.tasks.length) {
      finish(s, s.review ? "原题回顾" : "章节练习", s.review ? 0 : 3);
      return;
    }
    s.step++;
    s.held = null;
    s.feedback = null;
    s.message = "";
    s.itemHelp = [];
    speak(prompt(s, s.tasks));
  } else if (cmd === "retry" || cmd === "alt") {
    const t = p.mistakes[id]?.task;
    if (!t) return;
    if (cmd === "retry" && t.baseId)
      start("quiz", `review:${id}`, { tasks: [t], review: true });
    else
      start("game", cmd === "alt" ? `${id}:alt` : id, {
        task: t,
        alt: cmd === "alt",
      });
    return;
  } else if (cmd === "buy") {
    if(!Object.hasOwn(stickers,id)) return;
    offer=moving=null;
    if(id in p.stickers) moving=id;
    else if(balance(p)<stickers[id][1]) message=`还差 ${stickers[id][1]-balance(p)} 颗种子。`;
    else offer=id;
  } else if(cmd === 'cancelsticker') { offer=moving=null;
  } else if(cmd === 'exchange' && (page==='stickers' || (page==='home' && schoolTab==='medals')) && offer===id) {
    offer=null;
    if (!(id in p.stickers) && balance(p)>=stickers[id][1]) {
      p.ledger["sticker/" + id] = {
        amount: -stickers[id][1],
        day: dateKey(Date.now(), p.zone),
        title: stickers[id][0],
      };
      p.stickers[id] = spots.findIndex((_,i)=>!Object.values(p.stickers).includes(i));
      message = "贴纸种好啦！";
    }
  } else if (cmd === "move") {
    if(Object.hasOwn(p.stickers,id)) { moving=id; offer=null; }
  } else if(cmd==='plant' && moving && spots[+id] && !Object.entries(p.stickers).some(([k,pos])=>k!==moving && pos===+id)) {
    p.stickers[moving]=+id; moving=null; message='换好位置啦。';
  } else if (cmd === "unit" && adult) {
    [bookId, unitId] = args;
    go("unit");
    return;
  } else if (cmd === "source" && adult) {
    const form=root.querySelector('#unit');
    if(form) pageEdits={book:bookId,id:unitId,title:form.elements.title.value,text:form.elements.text.value,related:form.elements.related?.value};
    const { sourceFile } = await import("./pdf.js");
    const f = await sourceFile("get", `${p.id}/${args[0]}`);
    if (!adult || !f) return;
    sourceURL = URL.createObjectURL(f);
    go("source");
    return;
  } else if (cmd === "assign" && adult && draft?.tasks.length) {
    if (p.assigned && p.sessions[`quiz/${p.assigned.id}`]) {
      message = "已有练习正在进行，请先完成。";
      draw();
      return;
    }
    p.assigned = {
      id: randomId(),
      tasks: draft.tasks,
      level: draft.level,
    };
    save();
    draft = null;
    go("home");
    return;
  } else if (cmd === "prevweek" || cmd === "nextweek") {
    week = Math.min(0, week + (cmd === "prevweek" ? -1 : 1));
  } else if ((cmd === "deleteprofile" || cmd === "remove") && adult) {
    removeId = cmd === "deleteprofile" ? "profile" : id;
    go("remove");
    return;
  }
  save();
  draw();
}
function invalidate(bid, uid) {
  const touches = (t) => t?.book === bid && (!uid || t?.unit === uid);
  for (const [key, val] of Object.entries(p.sessions))
    if (touches(val.task) || val.tasks?.some(touches)) delete p.sessions[key];
  if (p.assigned?.tasks.some(touches)) p.assigned = null;
  if (!p.sessions[p.last])
    p.last =
      Object.keys(p.sessions)
        .filter((k) => !k.startsWith("demo/"))
        .at(-1) || null;
}
async function digestPin(pin, salt) {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  return sha256Hex(data);
}
async function submit(form) {
  const data = new FormData(form),
    field = (k) => String(data.get(k) || "").trim();
  if(form.hasAttribute('data-observation')&&adult&&page==='pocket'){
    const item=p.pocket?.find(n=>n.id===form.dataset.key);
    if(item){item.observation=field('observation').slice(0,240);save();message='观察已保存。';draw();}return;
  }
  switch (form.id) {
    case "profile": {
      if (!field("nick")) throw Error("请填写昵称。");
      const salt = randomId();
      p = makeProfile(
        field("nick"),
        field("avatar"),
        stage,
        await digestPin(field("pin"), salt),
      );
      p.salt = salt;
      save();
      go("home");
      break;
    }
    case 'addChild':{
      if(!adult||page!=='family')return;
      if(!field('nick')||!Object.hasOwn(stages,field('stage')))throw Error('请填写昵称并选择学段。');
      const next=makeProfile(field('nick'),'rabbit',field('stage'),p.pin);next.salt=p.salt;
      switchChild(p,next);adoptChild(next);break;
    }
    case "setupPin": {
      const pin = field("pin");
      if (!/^[0-9]{4}$/.test(pin)) throw Error("请输入 4 位数字密码。");
      p.salt = p.salt || randomId();
      p.pin = await digestPin(pin, p.salt);
      adult = true;
      save();
      message = "家长密码已设置好啦！";
      go("parent");
      break;
    }
    case "gate":
      if ((await digestPin(field("pin"), p.salt)) !== p.pin)
        throw Error("PIN 没有对上，请家长再试一次。");
      adult = true;
      go("parent");
      break;
    case "settings":
      if (!adult) return;
      if (!field("nick")) throw Error("请填写昵称。");
      p.nick = field("nick");
      if(['rabbit','cat','bird'].includes(field('avatar'))) p.avatar=field('avatar');
      if(Object.hasOwn(stages,field("stage"))) p.stage = field("stage");
      schoolTab='lessons';lessonId=null;subjectFilter=causeFilter='';
      p.settings = {
        ...p.settings,
        level: field("level"),
        sound: data.has("sound"),
        motion: data.has("motion"),
      };
      save();
      go("home");
      break;
    case "studioDecompose": {
      if (studioBusy) return;
      const t = field("title"), txt = field("text"), sub = field("subject");
      if (!t || txt.length < 10) throw Error("请填写教材标题与至少 10 字正文内容。");
      studioDraftTitle = t; studioDraftText = txt; studioDraftSubject = sub;
      if (!aiServer.serverConfigured && !hasLocalAiKey(loadAiConfig())) {
        throw Error("尚未配置 Gemini API Key。可点上方「一键加载示范包」直接体验多模态效果，或在「家长空间 → AI 引擎」填入密钥后实时拆解任意教材。");
      }
      studioBusy = true;
      message = "Gemini AI 正在拆解知识点并生成动画、图解、3D 模型与检验题（约 8-20 秒）…";
      draw();
      try {
        const res = await decomposeTextbook({ title: t, text: txt, stage: p.stage, subject: sub });
        const st = studioState(p);
        st.packs.unshift({ id: randomId(), title: res.packTitle, overview: res.overview, stage: p.stage, createdAt: new Date().toISOString() });
        for (const kp of res.knowledgePoints.slice().reverse()) st.points.unshift(kp);
        studioDraftTitle = ""; studioDraftText = ""; studioPdfPreview = null;
        save();
        activeKpId = res.knowledgePoints[0].id;
        mmState = { mode: "animation", animStep: 0, animPlaying: false, selectedNodeId: res.knowledgePoints[0].diagram?.nodes?.[0]?.id || "", tutorHistory: [], tutorBusy: false };
        message = `Gemini AI（${res.model}）已成功拆解出 ${res.knowledgePoints.length} 个多模态知识点！`;
        go("kpview");
      } finally {
        studioBusy = false;
        if (page !== "kpview") draw();
      }
      break;
    }
    case "mmTutorForm": {
      const kp = findKp(activeKpId);
      const q = field("question");
      if (!kp || !q || mmState.tutorBusy) return;
      mmState.tutorBusy = true;
      draw();
      try {
        const reply = (aiServer.serverConfigured || hasLocalAiKey(loadAiConfig()))
          ? await askAiTutor({ kp, question: q })
          : offlineTutorReply(kp, q);
        mmState.tutorHistory = [{ q, ...reply }, ...mmState.tutorHistory].slice(0, 8);
      } catch (err) {
        const fb = offlineTutorReply(kp, q);
        mmState.tutorHistory = [{ q, answer: `${fb.answer}（DeepSeek 失败：${err.message}）`, followUp: fb.followUp }, ...mmState.tutorHistory].slice(0, 8);
      } finally {
        mmState.tutorBusy = false;
        draw();
      }
      break;
    }
    case "studioPhotoForm": {
      if (studioBusy) return;
      if (!studioPhotoDraft?.data) throw Error("请先选择或拍摄一张课本照片。");
      const q = field("question");
      studioPhotoQuestion = q;
      const aiReady = aiServer.serverConfigured || hasLocalAiKey(loadAiConfig());
      studioBusy = true;
      message = aiReady
        ? "小芽正在仔细看你的课本照片，准备启发线索、动态动画与 3D 模型…"
        : "正在用离线识图引擎为你生成多模态动画与 3D 演示…";
      draw();
      try {
        const res = aiReady
          ? await analyzeTextbookImage({ image: studioPhotoDraft, question: q, stage: p.stage })
          : buildPhotoDemoForStage(p.stage);
        if (studioPhotoDraft?.dataUrl) {
          res.knowledgePoint.sourceImage = studioPhotoDraft.dataUrl;
        }
        res.knowledgePoint.tutorReply = res.tutorReply;
        res.knowledgePoint.photoReply = res.tutorReply;
        const st = studioState(p);
        st.points = st.points.filter((x) => x.id !== res.knowledgePoint.id);
        st.points.unshift(res.knowledgePoint);
        p.photoCount = (Number(p.photoCount) || 0) + 1;
        const today = dateKey(Date.now(), p.zone);
        (p.dailyFlags ??= {})[today] = { ...(p.dailyFlags?.[today] || {}), watch: true };
        studioPhotoDraft = null;
        studioPhotoQuestion = "";
        save();
        activeKpId = res.knowledgePoint.id;
        mmState = { mode: "animation", animStep: 0, animPlaying: false, selectedNodeId: res.knowledgePoint.diagram?.nodes?.[0]?.id || "", tutorHistory: [], tutorBusy: false };
        message = aiReady
          ? `小芽（${res.model}）已看懂照片，为你生成了启发讲解、动画、图解与 3D 模型！`
          : "当前未配置云端密钥，小芽已用《雨后彩虹》示例为你展示识图变 3D 动画全流程（在家长空间填入 Gemini 密钥即可识别任意照片）！";
        go("kpview");
        speak(res.tutorReply);
      } finally {
        studioBusy = false;
        if (page !== "kpview") draw();
      }
      break;
    }
    case "rsAiForm": {
      if (readingState.aiBusy) return;
      const passage = field("passage");
      if (!passage) throw Error("请先粘贴一段英文短文再生成小剧场哦。");
      readingState.aiDraft = passage;
      const aiReady = aiServer.serverConfigured || hasLocalAiKey(loadAiConfig());
      if (!aiReady) {
        throw Error("生成自定义英语小剧场需要连接 Gemini / AI 引擎。你可以先体验上方 3 篇内置互动小剧场，或在「家长空间 → AI 引擎」配置密钥。");
      }
      readingState.aiBusy = true;
      message = "小芽正在按阅读小剧场规范搭建互动舞台、五行词卡与长难句拆解…";
      draw();
      try {
        const res = await generateReadingStageFromText({
          passage,
          stage: p.stage === "garden" ? "primary" : p.stage,
        });
        p.readingLessons = [res.lesson, ...(p.readingLessons || []).filter((x) => x.id !== res.lesson.id)].slice(0, 8);
        save();
        readingState = {
          ...readingState,
          lessonId: res.lesson.id,
          mood: res.lesson.mood || "storybook",
          sentenceIdx: 0,
          selectedWord: null,
          activeEntity: "",
          replaying: false,
          anatomyIdx: 0,
          anatomySplit: 0,
          exAnswers: {},
          aiDraft: "",
        };
        message = `Gemini AI（${res.model}）已把这段英文变成了互动阅读小剧场！点单词或点画面开始探索吧。`;
      } finally {
        readingState.aiBusy = false;
        draw();
      }
      break;
    }
    case "studioQuickAskForm": {
      if (studioBusy) return;
      const q = field("question");
      if (!q) throw Error("请先输入或说出你想问小芽的问题哦。");
      studioAskDraft = q;
      await answerCuriosityQuestion(q);
      break;
    }
    case "feynmanForm": {
      const kpId = form.dataset.kp || activeKpId;
      const kp = ensureKpInStudio(kpId);
      const explanation = field("explanation");
      if (!kp || explanation.length < 6 || kpFeynmanBusy) throw Error("请至少说或写 6 个字，把你的想法讲给小芽听哦。");
      kpFeynmanBusy = true;
      feynmanDraft = explanation;
      message = "小芽正在认真听你的讲解…";
      draw();
      try {
        const verdict = (aiServer.serverConfigured || hasLocalAiKey(loadAiConfig()))
          ? await evaluateFeynmanExplanation({ kp, explanation })
          : offlineFeynmanCheck(kp, explanation);
        verdict.day = dateKey(Date.now(), p.zone);
        const st = studioState(p);
        st.feynman[kp.id] ??= [];
        st.feynman[kp.id].push(verdict);
        feynmanDraft = "";
        save();
        message = `小芽听完啦！给小老师打出 ${verdict.score} 分，成长星级已点亮更新！`;
        speak(`小老师讲得真好！${verdict.feedback}`);
      } finally {
        kpFeynmanBusy = false;
        draw();
      }
      break;
    }
    case "aiConfig": {
      if (!adult) return;
      saveAiConfig({
        preset: field("preset"),
        baseUrl: field("baseUrl"),
        model: field("model"),
        apiKey: field("apiKey"),
      });
      aiTest = { busy: false, result: "" };
      message = "AI 引擎配置已保存到本机。";
      draw();
      break;
    }
    case "quickText": {
      if (!adult) return;
      const t = field("title"), txt = field("text");
      if (!t || !txt) throw Error("请填写教材标题与正文内容。");
      const id = `${p.stage}-txt-${Date.now().toString(36)}`;
      const b = {
        id,
        title: t,
        stage: p.stage,
        textOnly: true,
        units: [{
          id: "1",
          page: 1,
          title: `${t} · 第 1 页`,
          text: txt,
          ready: false,
          games: p.stage === "garden" ? templates(txt) : [],
        }],
      };
      p.books.push(b);
      save();
      bookId = b.id;
      unitId = "1";
      go("unit");
      break;
    }
    case "unit": {
      if (!adult || book().sample) return;
      const u = unit(),
        text = field("text");
      if (!text || !field("title")) throw Error("请先填写原页内容和活动名称。");
      if (u.ready && (text !== u.text || field("title") !== u.title)) {
        invalidate(bookId, u.id);
        u.id = String(u.page) + "v" + Date.now();
        unitId = u.id;
      }
      Object.assign(u, {
        title: field("title"),
        text,
        games: p.stage==='garden'?templates(text):[],
        related:curriculum(p).find(l=>l.id===field('related'))?.id,
        ready: true,
      });
      save();
      go("shelf");
      break;
    }
    case "compose": {
      if (!adult) return;
      const units = data.getAll("unit"),
        count = +field("count");
      if (!units.length) throw Error("请至少勾选一个可用章节。");
      draft = {
        units,
        count,
        level: field("level"),
        tasks: chooseAcrossUnits(tasks().filter(t=>hasWrittenQuestion(t.type) && t.book===bookId), units,count),
      };
      message = "";
      draw();
      break;
    }
    case "confirmRemove": {
      if (!adult || (await digestPin(field("pin"), p.salt)) !== p.pin)
        throw Error("请输入正确的家长 PIN。");
      const { sourceFile } = await import("./pdf.js");
      if (removeId === "profile") {
        for(const k of p.voices||[])await voiceFile('delete',p.id+'/'+k);
        for (const b of p.books) await sourceFile("delete", `${p.id}/${b.id}`);
        const next=forgetChild(p);stage=null;adoptChild(next);
      } else {
        await sourceFile("delete", `${p.id}/${removeId}`);
        invalidate(removeId);
        const targetBook = p.books.find((b) => b.id === removeId);
        const removedAiIds = new Set((targetBook?.units || []).map((u) => u.aiLessonId).filter(Boolean));
        if (removedAiIds.size && p.aiLessons)
          p.aiLessons = p.aiLessons.filter((l) => !removedAiIds.has(l.id));
        p.books = p.books.filter((b) => b.id !== removeId);
        save();
        go("shelf");
      }
      break;
    }
  }
}
async function importFile(file) {
  if (!file || busy || !adult) return;
  const owner = p.id, importStage=p.stage;
  busy = true;
  message = "";
  draw();
  try {
    const { parseBook, sourceFile } = await import("./pdf.js");
    const b = await parseBook(file);
    if (p?.id !== owner||p.stage!==importStage) return;
    b.stage=importStage;
    if(importStage!=='garden'){b.id=importStage+'-'+b.id;b.units.forEach(u=>{u.games=[];});}
    if (p.books.some((x) => x.id === b.id))
      throw Error("这份教材已经在书架上了。");
    await sourceFile("put", `${owner}/${b.id}`, file);
    if(p?.id!==owner||p.stage!==importStage){ await sourceFile('delete',`${owner}/${b.id}`);return; }
    p.books.push(b);
    save();
    if (adult && page === "shelf") message = "已读取教材，请逐页核对后发布。";
  } catch (e) {
    if (adult && page === "shelf")
      message =
        e.name === "PasswordException"
          ? "这份 PDF 需要密码，请选择可读取的版本。"
          : e.name === "InvalidPDFException"
            ? "文件无法识别，请更换完整的 PDF。"
            : e.message;
  } finally {
    busy = false;
    draw();
  }
}
async function loadFamilyVoice(file){
  if(file.size>8*1024*1024)throw Error('录音超过 8 MB，请选择较短的一段。');
  const owner=p.id,k=voiceKey(),url=URL.createObjectURL(file),probe=new Audio();
  try{
    const duration=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('无法读取录音。')),8000);probe.onloadedmetadata=()=>{clearTimeout(timer);resolve(probe.duration);};probe.onerror=()=>{clearTimeout(timer);reject(Error('这段录音无法解码，请试试 MP3 或 WAV。'));};probe.src=url;});
    if(!Number.isFinite(duration)||duration<=0||duration>180)throw Error('请选择不超过 3 分钟的音频。');
    if(p?.id!==owner||!adult||page!=='voices'||voiceKey()!==k)return;
    await voiceFile('put',owner+'/'+k,file);
    if(p?.id!==owner)return;
    p.voices=[...new Set([...(p.voices||[]),k])];save();message='这一页已换成家人的声音。';draw();
  }finally{probe.removeAttribute('src');probe.load();URL.revokeObjectURL(url);}
}
root.addEventListener("click", async (e) => {
  const target = e.target.closest("[data-act]");
  if (!target || target.disabled) return;
  lastInput = Date.now();
  message = "";
  try {
    await act(target.dataset.act);
  } catch (err) {
    showError(err);
  }
});
root.addEventListener("keydown", async (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const target = e.target.closest('[role="button"][data-act]');
  if (!target) return;
  e.preventDefault();
  lastInput = Date.now();
  message = "";
  try {
    await act(target.dataset.act);
  } catch (err) {
    showError(err);
  }
});
root.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const button = form.querySelector('button:not([type="button"])');
  if (button?.disabled) return;
  if (button) button.disabled = true;
  try {
    await submit(form);
  } catch (err) {
    showError(err);
  } finally {
    if (button) button.disabled = false;
  }
});
root.addEventListener("change", (e) => {
  const el = e.target;
  if(adult&&page==='voices'){
    if(el.id==='voiceBook'){voiceBook=el.value;voicePage=0;draw();return;}
    if(el.id==='voicePage'){voicePage=Number(el.value);draw();return;}
    if(el.id==='voicePace'){p.settings.storyPace=el.value;save();draw();return;}
    if(el.id==='voiceUpload'&&el.files[0])loadFamilyVoice(el.files[0]).catch(showError);
  }
  if(el.id==='journalDay') {journalDay=el.value; draw(); return;}
  if(el.id==='settingsStage') {
    const row=root.querySelector('#gardenLevelRow');
    if(row)row.style.display=el.value==='garden'?'':'none';
    return;
  }
  if (el.id === "aiPreset") {
    const preset = AI_PRESETS[el.value];
    const form = root.querySelector("#aiConfig");
    if (preset && form) {
      form.elements.baseUrl.value = preset.baseUrl;
      form.elements.model.value = preset.model;
    }
    return;
  }
  if (el.id === "studioPhoto" && el.files[0]) {
    const file = el.files[0];
    studioBusy = true;
    message = "小芽正在帮你把照片整理清晰…";
    draw();
    compressImageToBase64(file, 1280, 0.82)
      .then((compressed) => {
        studioPhotoDraft = { ...compressed, name: file.name };
        message = "照片准备好啦！点「让小芽看图讲给我听」就能变出动画和 3D 模型！";
      })
      .catch((err) => {
        message = String(err.message || err);
      })
      .finally(() => {
        studioBusy = false;
        draw();
      });
    return;
  }
  if (el.id === "studioFile" && el.files[0]) {
    const file = el.files[0];
    if (/\.pdf$/i.test(file.name)) {
      studioBusy = true; message = "正在读取教材 PDF 并渲染原页缩略图…"; draw();
      import("./pdf.js").then(async ({ parseBook, renderPdfPagePreview }) => {
        try {
          const parsed = await parseBook(file);
          const firstUnit = parsed.units.find((u) => u.text.trim()) || parsed.units[0];
          const thumb = await renderPdfPagePreview(file, firstUnit?.page || 1).catch(() => "");
          studioDraftTitle = parsed.title;
          studioDraftText = parsed.units.slice(0, 3).map((u) => u.text).filter(Boolean).join("\n\n").slice(0, 4000);
          studioPdfPreview = thumb ? { name: file.name, totalPages: parsed.units.length, page: firstUnit?.page || 1, thumb } : null;
          message = `已提取《${parsed.title}》前 ${Math.min(3, parsed.units.length)} 页内容，点击下方按钮即可由 DeepSeek 智能拆解！`;
        } catch (err) {
          message = String(err.message || err);
        } finally {
          studioBusy = false; draw();
        }
      });
    } else {
      file.text().then((txt) => {
        studioDraftTitle = file.name.replace(/\.(txt|md)$/i, "");
        studioDraftText = txt.slice(0, 4000);
        studioPdfPreview = null;
        message = `已导入文本文件《${studioDraftTitle}》，点击下方按钮开始拆解。`;
        draw();
      }).catch(showError);
    }
    return;
  }
  if (el.id === "upload") {
    importFile(el.files[0]);
    return;
  }
  if (el.id === "bookSelect") {
    bookId = el.value;
    draft = null;
    draw();
    return;
  }
  if (el.closest("#compose") && draft) {
    draft = null;
    root.querySelector("#compose + section")?.remove();
  }
  if (el.id === "filter") {
    filter = el.value;
    unitFilter = "";
    draw();
  }
  if (el.id === "unitFilter") {
    unitFilter = el.value;
    draw();
  }
  if (el.id === "statusFilter") {
    statusFilter = el.value;
    draw();
  }
});
root.addEventListener('input',e=>{
  if(e.target.id==='studioAskInput'){studioAskDraft=e.target.value;return;}
  if(e.target.id==='studioPhotoQuestion'){studioPhotoQuestion=e.target.value;return;}
  if(e.target.id==='feynmanInput'){feynmanDraft=e.target.value;return;}
  if(e.target.id==='rsAiPassage'){readingState.aiDraft=e.target.value;return;}
  if(page==='reading' && e.target.id==='rsAnatomySlider'){
    readingState.anatomySplit=Number(e.target.value)||0;
    const stage=root.querySelector('.rs-anat-stage');
    if(stage){
      stage.style.setProperty('--split',(readingState.anatomySplit/100).toFixed(2));
      stage.classList.toggle('is-split',readingState.anatomySplit>=35);
    }
    const labelSpan=e.target.nextElementSibling;
    if(labelSpan)labelSpan.textContent=`完全拆开（${readingState.anatomySplit}%）`;
    return;
  }
  if(page==='lesson' && e.target.id==='modelValue'){
    const l=curriculum(p).find(l=>l.id===lessonId),w=schoolState(p).work[lessonId];
    w.n=Number(e.target.value);root.querySelector('#diagram').innerHTML=diagram(l,w.n);root.querySelector('#modelRead').textContent=lessonRead(l,w.n);
    const wasExplored=Boolean(p?._inquiry?.[lessonId]?.explored);
    markInquiryExplored(p,lessonId);
    try{save();}catch(err){showError(err);}
    if(!wasExplored){draw();}
    return;
  }
  if(e.target.matches('#unit textarea[name=text]')&&root.querySelector('#unitPreview'))root.querySelector('#unitPreview').textContent=pagePreview(e.target.value,unit()?.ai);
});
root.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ') && e.target.matches('g[data-act], [role="button"][data-act]:not(button)')){
    e.preventDefault();
    e.target.click();
  }
});
document.addEventListener("visibilitychange", () => {
  if(document.hidden){root.querySelector('.dance-media')?.pause();root.querySelector('#voiceSample')?.pause();}
  if (document.hidden && ["play","picture"].includes(page)) {
    stopChime();
    tick(true);
    paused = true;
    stopVoice();
    try {
      save();
    } catch (err) {
      showError(err);
    }
    draw();
  }
  lastTick = Date.now();
});
window.addEventListener("pagehide", () => {
  if(p && JSON.parse(localStorage.getItem(key))?.id!==p.id)return;
  tick();
  save();
});
window.addEventListener('storage',e=>{if(e.key===key && JSON.parse(e.newValue)?.id!==p?.id) location.reload();});
setInterval(() => {
  if (["play","picture"].includes(page) && !paused && !document.hidden) {
    tick();
    try {
      save();
    } catch (err) {
      paused = true;
      showError(err);
    }
  }
}, 3000);
draw();
getServerAiStatus().then((s) => {
  aiServer = s;
  if (["studio", "ai"].includes(page) || (page === "home" && schoolTab === "studio")) draw();
});

root.addEventListener("dragstart", (e) => {
  const item = e.target.closest("[data-piece]");
  if (item)
    e.dataTransfer.setData("application/x-garden-piece", item.dataset.piece);
});
root.addEventListener("dragover", (e) => {
  if (e.target.closest("[data-target]")) e.preventDefault();
});
root.addEventListener("drop", async (e) => {
  const target = e.target.closest("[data-target]");
  const value = e.dataTransfer.getData("application/x-garden-piece");
  if (!target || !/^\d+$/.test(value) || !session() || paused) return;
  e.preventDefault();
  lastInput = Date.now();
  session().held = Number(value);
  try {
    await act("cup:" + target.dataset.target);
  } catch (err) {
    showError(err);
  }
});


