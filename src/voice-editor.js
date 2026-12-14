import {picturebooks} from './picturebooks.js';
import {btn,title} from './ui.js';
import {esc} from './model.js';
import {narrationAsset} from './narrator.js';
export function voiceEditor(p,id,index){
  const b=picturebooks.find(b=>b.id===id),k=id+'/'+(index+1),own=p.voices?.includes(k);
  return title('家长空间','故事声音')+`<section class="sheet"><label>内置旁白语速<select id="voicePace"><option value="normal">自然讲述</option><option value="slow" ${p.settings.storyPace==='slow'?'selected':''}>慢一点</option></select></label><label>绘本<select id="voiceBook">${picturebooks.map(x=>`<option value="${x.id}" ${x===b?'selected':''}>${esc(x.title)}</option>`).join('')}</select></label><label>页码<select id="voicePage">${b.pages.map((_,i)=>`<option value="${i}" ${i===index?'selected':''}>第 ${i+1} 页</option>`).join('')}</select></label><p class="voice-script">${esc(b.pages[index])}</p><small>${own?'当前使用家人录音':'当前使用内置合成旁白'}</small><audio id="voiceSample" controls preload="metadata" ${own?'':`src="${narrationAsset(id,index)}"`}></audio><label>为本页选一段家人录音<input id="voiceUpload" type="file" accept="audio/*,.m4a,.mp3,.wav,.ogg"></label><small>仅保存到此浏览器；每页最长 3 分钟、最大 8 MB。</small>${own?btn('forgetvoice','恢复内置旁白','rotate-ccw'):''}</section>`;
}
